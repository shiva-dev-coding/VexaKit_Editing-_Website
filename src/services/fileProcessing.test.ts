import { afterEach, describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";
import { createDocxFromPages, getImagePdfPageDimensions, parsePageOrder, parsePageSelection, processAudioWav, processPdfTool } from "./fileProcessing";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("image-to-PDF page layout", () => {
  it("uses identical A4 portrait dimensions for every selected image", () => {
    expect(getImagePdfPageDimensions("a4", "portrait")).toEqual([595.28, 841.89]);
  });

  it("supports a consistent landscape frame when requested", () => {
    expect(getImagePdfPageDimensions("a4", "landscape")).toEqual([841.89, 595.28]);
    expect(getImagePdfPageDimensions("letter", "landscape")).toEqual([792, 612]);
  });
});

describe("PDF page selection", () => {
  it("expands ranges, removes duplicates, and orders selected pages", () => {
    expect(parsePageSelection("5, 1-3, 3", 5)).toEqual([0, 1, 2, 4]);
  });

  describe("browser-local audio conversion", () => {
    const samples = new Float32Array([-1, -0.5, 0.5, 1]);
    const decodedAudio = {
      duration: 1,
      length: samples.length,
      numberOfChannels: 1,
      sampleRate: 4,
      getChannelData: () => samples,
    } as unknown as AudioBuffer;

    function stubAudioContext() {
      class FakeAudioContext {
        async decodeAudioData() {
          return decodedAudio;
        }

        async close() {}
      }

      vi.stubGlobal("window", { AudioContext: FakeAudioContext });
    }

    it("adjusts speed while keeping the WAV sample rate and shortening duration", async () => {
      stubAudioContext();
      const file = new File([new Uint8Array(16)], "sample.mp3", { type: "audio/mpeg" });

      const result = await processAudioWav(file, "speed", 2, () => {});
      const view = new DataView(await result.blob.arrayBuffer());

      expect(result.name).toBe("sample-speed.wav");
      expect(view.getUint32(24, true)).toBe(4);
      expect(view.getUint16(34, true)).toBe(16);
      expect(result.blob.size).toBe(48);
      expect(result.description).toContain("2× speed");
    });

    it("produces mono 8-bit WAV and reports the measured compression result", async () => {
      stubAudioContext();
      const file = new File([new Uint8Array(100)], "sample.mp3", { type: "audio/mpeg" });

      const result = await processAudioWav(file, "compress", 1, () => {});
      const view = new DataView(await result.blob.arrayBuffer());

      expect(view.getUint16(22, true)).toBe(1);
      expect(view.getUint16(34, true)).toBe(8);
      expect(result.blob.size).toBe(48);
      expect(result.description).toContain("52% smaller");
    });

    it("rejects out-of-range volume values before decoding the file", async () => {
      stubAudioContext();
      const file = new File([new Uint8Array(1)], "sample.mp3", { type: "audio/mpeg" });

      await expect(processAudioWav(file, "volume", 3, () => {})).rejects.toThrow("Volume must be between 0 and 2.");
    });
  });

  it.each(["", "0", "4-2", "1-6", "1,x"])("rejects an invalid selection: %s", (input) => {
    expect(() => parsePageSelection(input, 5)).toThrow();
  });

  it("requires a complete page order and converts it to zero-based indexes", () => {
    expect(parsePageOrder("3, 1, 2", 3)).toEqual([2, 0, 1]);
    expect(() => parsePageOrder("1, 1, 2", 3)).toThrow(/exactly once/i);
  });

  it("uses the displayed first-page default when splitting without explicit options", async () => {
    const source = await PDFDocument.create();
    source.addPage();
    source.addPage();
    const file = new File([new Uint8Array(await source.save())], "sample.pdf", { type: "application/pdf" });

    const result = await processPdfTool("split-pdf", [file], {}, () => {});
    const output = await PDFDocument.load(await result.blob.arrayBuffer());

    expect(output.getPageCount()).toBe(1);
  });

  it("writes the exact page count to a text report", async () => {
    const source = await PDFDocument.create();
    source.addPage();
    source.addPage();
    const file = new File([new Uint8Array(await source.save())], "sample.pdf", { type: "application/pdf" });

    const result = await processPdfTool("pdf-page-counter", [file], {}, () => {});

    expect(result.name).toBe("sample-page-count.txt");
    expect(await result.blob.text()).toBe("File: sample.pdf\nPages: 2\n");
  });

  it("deletes selected pages while retaining the other pages", async () => {
    const source = await PDFDocument.create();
    source.addPage([200, 300]);
    source.addPage([400, 500]);
    source.addPage([600, 700]);
    const file = new File([new Uint8Array(await source.save())], "sample.pdf", { type: "application/pdf" });

    const result = await processPdfTool("delete-pdf-pages", [file], { pages: "2" }, () => {});
    const output = await PDFDocument.load(await result.blob.arrayBuffer());

    expect(output.getPageCount()).toBe(2);
    expect(output.getPage(1).getWidth()).toBe(600);
  });

  it("creates a DOCX with extracted page text and page breaks", async () => {
    const blob = await createDocxFromPages([["First page line"], ["Second page line"]]);
    const archive = await JSZip.loadAsync(blob);
    const documentXml = await archive.file("word/document.xml")?.async("text");

    expect(documentXml).toContain("First page line");
    expect(documentXml).toContain("Second page line");
    expect(documentXml).toContain("<w:br w:type=\"page\"/>");
  });
});
