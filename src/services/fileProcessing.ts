import type { PDFDocumentProxy } from "pdfjs-dist";

export interface DownloadResult {
  blob: Blob;
  name: string;
  description?: string;
}

export type ProgressCallback = (value: number, message: string) => void;

function bytesBlob(bytes: Uint8Array, mime: string) {
  return new Blob([new Uint8Array(bytes).buffer as ArrayBuffer], { type: mime });
}

export function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function parsePageSelection(value: string, pageCount: number) {
  const pages = new Set<number>();
  const segments = value.split(",").map((part) => part.trim()).filter(Boolean);
  if (!segments.length) throw new Error("Enter page numbers or ranges, for example 1-3, 5.");

  for (const segment of segments) {
    const match = segment.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error(`Invalid page selection: "${segment}". Use values like 1, 3-5.`);
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > pageCount) {
      throw new Error(`Page selection must be between 1 and ${pageCount}.`);
    }
    for (let page = start; page <= end; page += 1) pages.add(page - 1);
  }
  return [...pages].sort((a, b) => a - b);
}

export function parsePageOrder(value: string, pageCount: number) {
  const parts = value.split(",").map((part) => part.trim());
  if (!parts.length || parts.some((part) => !/^\d+$/.test(part))) {
    throw new Error("Enter every page number in the new order, separated by commas.");
  }
  const pages = parts.map(Number);
  if (pages.some((page) => page < 1 || page > pageCount)) {
    throw new Error(`Page order must use numbers between 1 and ${pageCount}.`);
  }
  if (new Set(pages).size !== pageCount || pages.length !== pageCount) {
    throw new Error(`Enter each page from 1 to ${pageCount} exactly once.`);
  }
  return pages.map((page) => page - 1);
}

async function loadPdf(file: File) {
  if (file.size === 0) throw new Error(`${file.name} is empty.`);
  if (file.size > 100 * 1024 * 1024) throw new Error("For browser memory safety, PDF files must be under 100 MB.");
  try {
    const { PDFDocument } = await import("pdf-lib");
    return await PDFDocument.load(await file.arrayBuffer());
  } catch {
    throw new Error(`${file.name} could not be opened. It may be damaged, encrypted, or not a valid PDF.`);
  }
}

async function loadPdfJs(file: File): Promise<PDFDocumentProxy> {
  if (file.size === 0) throw new Error(`${file.name} is empty.`);
  if (file.size > 100 * 1024 * 1024) throw new Error("For browser memory safety, PDF files must be under 100 MB.");
  try {
    const [{ GlobalWorkerOptions, getDocument }, worker] = await Promise.all([
      import("pdfjs-dist"),
      import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
    ]);
    GlobalWorkerOptions.workerSrc = worker.default;
    return await getDocument({ data: await file.arrayBuffer() }).promise;
  } catch {
    throw new Error("This PDF could not be rendered in your browser. It may be damaged or encrypted.");
  }
}

export async function renderPdfPage(file: File, pageNumber = 1, scale = 1.15) {
  const pdf = await loadPdfJs(file);
  try {
    if (pageNumber < 1 || pageNumber > pdf.numPages) {
      throw new Error("That page number is outside this PDF.");
    }
    const page = await pdf.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    const safeScale = Math.min(scale, Math.sqrt(10_000_000 / (base.width * base.height)));
    const viewport = page.getViewport({ scale: safeScale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable in this browser.");
    await page.render({ canvasContext: context, viewport }).promise;
    return {
      canvas,
      pageCount: pdf.numPages,
      width: Math.round(base.width),
      height: Math.round(base.height),
    };
  } finally {
    await pdf.destroy();
  }
}

export async function renderPdfThumbnails(file: File, limit = 20, signal?: AbortSignal) {
  const pdf = await loadPdfJs(file);
  const thumbnails: { pageNumber: number; image: string }[] = [];
  try {
    const count = Math.min(pdf.numPages, limit);
    for (let pageNumber = 1; pageNumber <= count; pageNumber += 1) {
      throwIfAborted(signal);
      const page = await pdf.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(0.24, Math.sqrt(100_000 / (base.width * base.height)));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable in this browser.");
      const task = page.render({ canvasContext: context, viewport });
      const cancelRender = () => task.cancel();
      signal?.addEventListener("abort", cancelRender, { once: true });
      try {
        await task.promise;
        thumbnails.push({ pageNumber, image: canvas.toDataURL("image/png") });
      } finally {
        signal?.removeEventListener("abort", cancelRender);
        canvas.width = 0;
        canvas.height = 0;
      }
    }
    return { pageCount: pdf.numPages, thumbnails };
  } finally {
    await pdf.destroy();
  }
}

export async function getPdfPageCount(file: File) {
  const pdf = await loadPdf(file);
  return pdf.getPageCount();
}

export async function createDocxFromPages(pages: string[][]) {
  const { Document, HeadingLevel, PageBreak, Packer, Paragraph, TextRun } = await import("docx");
  const children = pages.flatMap((lines, index) => [
    ...(index > 0 ? [new Paragraph({ children: [new PageBreak()] })] : []),
    new Paragraph({ text: `Page ${index + 1}`, heading: HeadingLevel.HEADING_2 }),
    ...lines.map((line) => new Paragraph({ children: [new TextRun(line)] })),
  ]);
  return Packer.toBlob(new Document({ sections: [{ children }] }));
}

export async function createDocxFromText(text: string) {
  const { Document, Packer, Paragraph, TextRun } = await import("docx");
  const paragraphs = text.split(/\r?\n/).map((line) => new Paragraph({ children: [new TextRun(line)] }));
  return Packer.toBlob(new Document({ sections: [{ children: paragraphs }] }));
}

async function renderPdfPagesToZip(
  file: File,
  format: "jpg" | "png",
  report: ProgressCallback,
  signal?: AbortSignal,
): Promise<DownloadResult> {
  const pdf = await loadPdfJs(file);
  try {
    if (pdf.numPages > 100) {
      throw new Error(`PDF-to-${format.toUpperCase()} is limited to 100 pages per operation to protect browser memory.`);
    }
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    const mimeType = format === "jpg" ? "image/jpeg" : "image/png";
    for (let number = 1; number <= pdf.numPages; number += 1) {
      throwIfAborted(signal);
      const page = await pdf.getPage(number);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(1.5, Math.sqrt(12_000_000 / (base.width * base.height)));
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable in this browser.");
      const task = page.render({ canvasContext: context, viewport });
      const cancelRender = () => task.cancel();
      signal?.addEventListener("abort", cancelRender, { once: true });
      try {
        await task.promise;
        const image = await canvasBlob(canvas, mimeType, format === "jpg" ? 0.9 : undefined);
        zip.file(`page-${String(number).padStart(3, "0")}.${format}`, image);
        report(Math.round((number / pdf.numPages) * 75), `Rendered page ${number} of ${pdf.numPages}`);
      } catch (error) {
        throwIfAborted(signal);
        throw error;
      } finally {
        signal?.removeEventListener("abort", cancelRender);
        canvas.width = 0;
        canvas.height = 0;
      }
    }
    const blob = await zip.generateAsync({ type: "blob" }, (metadata) => {
      report(75 + Math.round(metadata.percent * 0.2), `Packing ${format.toUpperCase()} pages into a ZIP`);
    });
    const basename = file.name.replace(/\.pdf$/i, "") || "pages";
    return { blob, name: `${basename}-${format}.zip` };
  } finally {
    await pdf.destroy();
  }
}

async function grayscalePdf(file: File, report: ProgressCallback, signal?: AbortSignal): Promise<DownloadResult> {
  const source = await loadPdfJs(file);
  const { PDFDocument } = await import("pdf-lib");
  const output = await PDFDocument.create();
  let totalPixels = 0;
  try {
    if (source.numPages > 50) throw new Error("Grayscale conversion is limited to 50 pages to protect browser memory.");
    for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber += 1) {
      throwIfAborted(signal);
      const page = await source.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(1.25, Math.sqrt(4_000_000 / (base.width * base.height)));
      const viewport = page.getViewport({ scale });
      const width = Math.ceil(viewport.width);
      const height = Math.ceil(viewport.height);
      totalPixels += width * height;
      if (totalPixels > 80_000_000) throw new Error("This PDF would exceed the 80-megapixel total rendering limit.");
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      try {
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("Canvas is unavailable in this browser.");
        const task = page.render({ canvasContext: context, viewport });
        const cancelRender = () => task.cancel();
        signal?.addEventListener("abort", cancelRender, { once: true });
        try {
          await task.promise;
        } catch (error) {
          throwIfAborted(signal);
          throw error;
        } finally {
          signal?.removeEventListener("abort", cancelRender);
        }
        const pixels = context.getImageData(0, 0, width, height);
        for (let index = 0; index < pixels.data.length; index += 4) {
          const gray = Math.round(pixels.data[index] * 0.299 + pixels.data[index + 1] * 0.587 + pixels.data[index + 2] * 0.114);
          pixels.data[index] = gray;
          pixels.data[index + 1] = gray;
          pixels.data[index + 2] = gray;
        }
        context.putImageData(pixels, 0, 0);
        const image = await output.embedJpg(await (await canvasBlob(canvas, "image/jpeg", 0.82)).arrayBuffer());
        const outputPage = output.addPage([base.width, base.height]);
        outputPage.drawImage(image, { x: 0, y: 0, width: base.width, height: base.height });
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
      report(Math.round((pageNumber / source.numPages) * 90), `Converted page ${pageNumber} of ${source.numPages} to grayscale`);
    }
    return {
      blob: bytesBlob(await output.save(), "application/pdf"),
      name: `${file.name.replace(/\.pdf$/i, "") || "document"}-grayscale.pdf`,
      description: `Rasterized grayscale pages at up to 1.25× scale; selectable text is not preserved`,
    };
  } finally {
    await source.destroy();
  }
}

export async function createTextPdf(text: string, name = "document.pdf"): Promise<DownloadResult> {
  if (!text.trim()) throw new Error("Enter some text to create a PDF.");
  if (text.length > 200_000) throw new Error("PDF text input is limited to 200,000 characters.");
  const { PDFDocument, StandardFonts } = await import("pdf-lib");
  const document = await PDFDocument.create();
  const font = await document.embedFont(StandardFonts.Helvetica);
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 44;
  const fontSize = 11;
  const lineHeight = 16;
  const maxWidth = pageWidth - margin * 2;
  const measure = (value: string) => {
    try {
      return font.widthOfTextAtSize(value, fontSize);
    } catch {
      throw new Error("The built-in PDF font cannot represent one or more characters. Use standard Latin characters.");
    }
  };
  let page = document.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  const writeLine = (line: string) => {
    if (y < margin) {
      page = document.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
    if (line) page.drawText(line, { x: margin, y, size: fontSize, font });
    y -= lineHeight;
  };
  const wrapLongWord = (word: string) => {
    let segment = "";
    for (const character of word) {
      const candidate = segment + character;
      if (segment && measure(candidate) > maxWidth) {
        writeLine(segment);
        segment = character;
      } else {
        segment = candidate;
      }
    }
    return segment;
  };
  for (const paragraph of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (!paragraph) {
      writeLine("");
      continue;
    }
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && measure(candidate) > maxWidth) {
        writeLine(line);
        line = wrapLongWord(word);
      } else {
        line = measure(word) > maxWidth ? wrapLongWord(word) : candidate;
      }
    }
    writeLine(line);
  }
  return { blob: bytesBlob(await document.save(), "application/pdf"), name };
}

export async function processPdfTool(
  toolId: string,
  files: File[],
  options: Record<string, string>,
  report: ProgressCallback,
  signal?: AbortSignal,
): Promise<DownloadResult> {
  throwIfAborted(signal);
  if (!files.length) throw new Error("Choose a file to continue.");

  if (toolId === "merge-pdf") {
    if (files.length < 2) throw new Error("Choose at least two PDF files to merge.");
    const { PDFDocument } = await import("pdf-lib");
    const merged = await PDFDocument.create();
    for (let index = 0; index < files.length; index += 1) {
      throwIfAborted(signal);
      const source = await loadPdf(files[index]);
      const copied = await merged.copyPages(source, source.getPageIndices());
      copied.forEach((page) => merged.addPage(page));
      report(Math.round(((index + 1) / files.length) * 90), `Added pages from ${files[index].name}`);
    }
    return { blob: bytesBlob(await merged.save(), "application/pdf"), name: "merged.pdf" };
  }

  if (toolId === "jpg-to-pdf" || toolId === "image-to-pdf") {
    if (files.some((file) => file.size > 80 * 1024 * 1024)) {
      throw new Error("For browser memory safety, image files must be under 80 MB each.");
    }
    if (files.reduce((total, file) => total + file.size, 0) > 200 * 1024 * 1024) {
      throw new Error("The combined image size must be 200 MB or less.");
    }
    const { PDFDocument } = await import("pdf-lib");
    const pdfDocument = await PDFDocument.create();
    for (let index = 0; index < files.length; index += 1) {
      throwIfAborted(signal);
      const bitmap = await createImageBitmap(files[index]);
      try {
        if (bitmap.width * bitmap.height > 40_000_000) {
          throw new Error(`${files[index].name} exceeds the 40-megapixel browser processing limit.`);
        }
        if (bitmap.width * bitmap.height > 36_000_000) {
          throw new Error(`${files[index].name} is too large to safely add to a PDF.`);
        }
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas is unavailable in this browser.");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, 0, 0);
        const jpeg = await canvasBlob(canvas, "image/jpeg", 0.94);
        const embedded = await pdfDocument.embedJpg(await jpeg.arrayBuffer());
        const pageSize = options.pageSize ?? "a4";
        const landscape = embedded.width > embedded.height;
        const pageDimensions: [number, number] = pageSize === "letter"
          ? (landscape ? [792, 612] : [612, 792])
          : pageSize === "image"
            ? [embedded.width * 0.75, embedded.height * 0.75]
            : (landscape ? [841.89, 595.28] : [595.28, 841.89]);
        const page = pdfDocument.addPage(pageDimensions);
        const margin = Math.max(0, Number(options.margin ?? "10")) * 72 / 25.4;
        const availableWidth = Math.max(1, page.getWidth() - margin * 2);
        const availableHeight = Math.max(1, page.getHeight() - margin * 2);
        const scale = Math.min(availableWidth / embedded.width, availableHeight / embedded.height);
        const imageWidth = embedded.width * scale;
        const imageHeight = embedded.height * scale;
        page.drawImage(embedded, {
          x: (page.getWidth() - imageWidth) / 2,
          y: (page.getHeight() - imageHeight) / 2,
          width: imageWidth,
          height: imageHeight,
        });
      } finally {
        bitmap.close();
      }
      report(Math.round(((index + 1) / files.length) * 90), `Added image ${index + 1} of ${files.length}`);
    }
    return { blob: bytesBlob(await pdfDocument.save(), "application/pdf"), name: "images.pdf" };
  }

  if (toolId === "compare-pdf") {
    if (files.length !== 2) throw new Error("Choose exactly two PDFs to compare.");
    const extractPages = async (source: File, label: string) => {
      const pdf = await loadPdfJs(source);
      try {
        if (pdf.numPages > 100) throw new Error("PDF text comparison is limited to 100 pages per file.");
        const extracted: string[] = [];
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          throwIfAborted(signal);
          const page = await pdf.getPage(pageNumber);
          const content = await page.getTextContent();
          extracted.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" ").replace(/\s+/g, " ").trim());
          report(Math.round((pageNumber / pdf.numPages) * 40 + (label === "second" ? 40 : 0)), `Read ${label} PDF page ${pageNumber} of ${pdf.numPages}`);
        }
        return extracted;
      } finally {
        await pdf.destroy();
      }
    };
    const firstPages = await extractPages(files[0], "first");
    const secondPages = await extractPages(files[1], "second");
    if (![...firstPages, ...secondPages].some(Boolean)) {
      throw new Error("Neither PDF contains selectable text. Scanned pages cannot be compared by this tool.");
    }
    const lines = [
      `Text comparison: ${files[0].name} vs ${files[1].name}`,
      `Pages: ${firstPages.length} vs ${secondPages.length}`,
      "",
    ];
    const count = Math.max(firstPages.length, secondPages.length);
    for (let index = 0; index < count; index += 1) {
      const firstText = firstPages[index];
      const secondText = secondPages[index];
      const status = firstText === undefined ? "Only in second PDF"
        : secondText === undefined ? "Only in first PDF"
          : firstText === secondText ? "Selectable text matches" : "Selectable text differs";
      lines.push(`Page ${index + 1}: ${status}`);
    }
    lines.push("", "This compares extracted text and page counts only. It does not compare visual layout or verify byte-for-byte equality.");
    return { blob: new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }), name: "pdf-text-comparison.txt" };
  }

  const file = files[0];
  if (toolId === "pdf-to-jpg" || toolId === "pdf-to-png") {
    return renderPdfPagesToZip(file, toolId === "pdf-to-jpg" ? "jpg" : "png", report, signal);
  }

  if (toolId === "pdf-page-counter") {
    const pdf = await loadPdf(file);
    const pageCount = pdf.getPageCount();
    report(90, `Counted ${pageCount} page${pageCount === 1 ? "" : "s"}`);
    const reportText = `File: ${file.name}\nPages: ${pageCount}\n`;
    return {
      blob: new Blob([reportText], { type: "text/plain;charset=utf-8" }),
      name: `${file.name.replace(/\.pdf$/i, "") || "document"}-page-count.txt`,
    };
  }

  if (toolId === "pdf-to-word") {
    const pdf = await loadPdfJs(file);
    try {
      if (pdf.numPages > 100) {
        throw new Error("PDF-to-Word is limited to 100 pages per operation to protect browser memory.");
      }
      const pages: string[][] = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        throwIfAborted(signal);
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const lines: string[] = [];
        let line = "";
        let lineY: number | null = null;
        let previousEndX: number | null = null;
        let previousFontSize = 12;
        const finishLine = () => {
          if (line.trim()) lines.push(line.trim());
          line = "";
          lineY = null;
          previousEndX = null;
        };
        for (const item of content.items) {
          if (!("str" in item)) continue;
          const text = item.str.replace(/\s+/g, " ").trim();
          if (!text) {
            if (item.hasEOL) finishLine();
            continue;
          }
          const x = item.transform[4] ?? 0;
          const y = item.transform[5] ?? 0;
          const fontSize = Math.hypot(item.transform[0] ?? 0, item.transform[1] ?? 0) || 12;
          if (line && lineY !== null && Math.abs(y - lineY) > Math.max(2, fontSize * 0.25)) finishLine();
          if (line && previousEndX !== null && x - previousEndX > previousFontSize * 0.18) line += " ";
          line += text;
          lineY = y;
          previousEndX = x + item.width;
          previousFontSize = fontSize;
          if (item.hasEOL) finishLine();
        }
        finishLine();
        pages.push(lines);
        report(Math.round((pageNumber / pdf.numPages) * 75), `Extracted text from page ${pageNumber} of ${pdf.numPages}`);
      }
      if (!pages.some((lines) => lines.length)) {
        throw new Error("No selectable text was found. Scanned PDFs need OCR, which is not included in this browser-only tool.");
      }
      const blob = await createDocxFromPages(pages);
      report(90, "Created a DOCX with extracted page text");
      return { blob, name: `${file.name.replace(/\.pdf$/i, "") || "document"}.docx` };
    } finally {
      await pdf.destroy();
    }
  }

  if (toolId === "pdf-to-text") {
    const pdf = await loadPdfJs(file);
    try {
      const pages: string[] = [];
      for (let pageNo = 1; pageNo <= pdf.numPages; pageNo += 1) {
        throwIfAborted(signal);
        const page = await pdf.getPage(pageNo);
        const content = await page.getTextContent();
        const text = content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .replace(/[ \t]+/g, " ")
          .trim();
        pages.push(`--- Page ${pageNo} ---\n${text}`);
        report(Math.round((pageNo / pdf.numPages) * 90), `Extracted text from page ${pageNo} of ${pdf.numPages}`);
      }
      const blob = new Blob([pages.join("\n\n")], { type: "text/plain;charset=utf-8" });
      return { blob, name: `${file.name.replace(/\.pdf$/i, "") || "document"}.txt` };
    } finally {
      await pdf.destroy();
    }
  }

  if (toolId === "compress-pdf") {
    const pdf = await loadPdf(file);
    const blob = bytesBlob(await pdf.save({ useObjectStreams: true }), "application/pdf");
    const difference = file.size - blob.size;
    const sizeChange = difference > 0
      ? `${formatBytes(difference)} smaller`
      : difference < 0 ? `${formatBytes(Math.abs(difference))} larger` : "same file size";
    report(90, "Re-saved PDF with compact object streams");
    return {
      blob,
      name: `${file.name.replace(/\.pdf$/i, "") || "document"}-optimized.pdf`,
      description: `Actual output ${formatBytes(blob.size)} · ${sizeChange}; content-level image compression is not performed`,
    };
  }

  if (toolId === "grayscale-pdf") return grayscalePdf(file, report, signal);

  const pdfDocument = await loadPdf(file);
  const pages = pdfDocument.getPages();
  throwIfAborted(signal);

  if (toolId === "edit-pdf" || toolId === "sign-pdf") {
    const pageNumber = Number(options.page ?? "1");
    if (!Number.isSafeInteger(pageNumber) || pageNumber < 1 || pageNumber > pages.length) {
      throw new Error(`Choose a page number between 1 and ${pages.length}.`);
    }
    const text = (toolId === "sign-pdf" ? options.signature : options.text)?.trim();
    if (!text) throw new Error(toolId === "sign-pdf" ? "Enter the name to place as a typed signature." : "Enter text to place on the PDF.");
    if (text.length > 200) throw new Error("The overlay text is limited to 200 characters.");
    const { StandardFonts, rgb } = await import("pdf-lib");
    const font = await pdfDocument.embedFont(StandardFonts.Helvetica);
    const page = pages[pageNumber - 1];
    const size = Number(options.fontSize ?? "14");
    const x = Number(options.x ?? "48");
    const y = Number(options.y ?? "48");
    if (!Number.isFinite(size) || size < 8 || size > 36) throw new Error("Font size must be between 8 and 36 points.");
    if (!Number.isFinite(x) || x < 0 || x >= page.getWidth()) throw new Error(`X position must be between 0 and ${Math.floor(page.getWidth() - 1)} points.`);
    if (!Number.isFinite(y) || y < size || y > page.getHeight() - size) {
      throw new Error(`Y position must leave the text inside the page, between ${size} and ${Math.floor(page.getHeight() - size)} points.`);
    }
    const overlay = toolId === "sign-pdf" ? `Signed by: ${text}` : text;
    page.drawText(overlay, { x, y, size, font, color: rgb(0.08, 0.1, 0.18), maxWidth: page.getWidth() - x });
    report(85, `Placed text on page ${pageNumber} of ${pages.length}`);
    return {
      blob: bytesBlob(await pdfDocument.save(), "application/pdf"),
      name: `${file.name.replace(/\.pdf$/i, "") || "document"}-${toolId}.pdf`,
      description: toolId === "sign-pdf" ? "Visible typed signature only; not a cryptographic signature" : "Added text overlay; existing page text is unchanged",
    };
  }

  if (toolId === "delete-pdf-pages") {
    const removed = new Set(parsePageSelection(options.pages ?? "", pages.length));
    const retainedIndices = pages.map((_, index) => index).filter((index) => !removed.has(index));
    if (!retainedIndices.length) throw new Error("You cannot delete every page from a PDF.");
    const { PDFDocument } = await import("pdf-lib");
    const result = await PDFDocument.create();
    const copied = await result.copyPages(pdfDocument, retainedIndices);
    copied.forEach((page) => result.addPage(page));
    report(85, `Kept ${copied.length} page${copied.length === 1 ? "" : "s"}`);
    return { blob: bytesBlob(await result.save(), "application/pdf"), name: `${file.name.replace(/\.pdf$/i, "") || "document"}-pages-removed.pdf` };
  }

  if (toolId === "organize-pdf") {
    const order = parsePageOrder(options.order ?? "", pages.length);
    const { PDFDocument } = await import("pdf-lib");
    const result = await PDFDocument.create();
    const copied = await result.copyPages(pdfDocument, order);
    copied.forEach((page) => result.addPage(page));
    report(85, `Reordered ${copied.length} pages`);
    return { blob: bytesBlob(await result.save(), "application/pdf"), name: `${file.name.replace(/\.pdf$/i, "") || "document"}-organized.pdf` };
  }

  if (toolId === "crop-pdf") {
    const margin = Number(options.margin ?? "12");
    if (!Number.isFinite(margin) || margin < 0) throw new Error("Enter a non-negative crop margin in points.");
    for (let index = 0; index < pages.length; index += 1) {
      throwIfAborted(signal);
      const page = pages[index];
      const box = page.getCropBox();
      if (margin * 2 >= Math.min(box.width, box.height)) {
        throw new Error(`Crop margin is too large for page ${index + 1}.`);
      }
      page.setCropBox(box.x + margin, box.y + margin, box.width - margin * 2, box.height - margin * 2);
      report(Math.round(((index + 1) / pages.length) * 90), `Cropped page ${index + 1} of ${pages.length}`);
    }
  } else if (toolId === "pdf-metadata") {
    if (options.title?.trim()) pdfDocument.setTitle(options.title.trim());
    if (options.author?.trim()) pdfDocument.setAuthor(options.author.trim());
    if (options.subject?.trim()) pdfDocument.setSubject(options.subject.trim());
    const keywords = options.keywords?.split(",").map((keyword) => keyword.trim()).filter(Boolean) ?? [];
    if (keywords.length) pdfDocument.setKeywords(keywords);
    if (![options.title, options.author, options.subject, options.keywords].some((value) => value?.trim())) {
      throw new Error("Enter at least one metadata field to update.");
    }
    report(85, "Updated PDF metadata");
  } else if (toolId === "split-pdf") {
    const indices = parsePageSelection(options.pages ?? "1", pages.length);
    throwIfAborted(signal);
    const { PDFDocument } = await import("pdf-lib");
    const extracted = await PDFDocument.create();
    const copied = await extracted.copyPages(pdfDocument, indices);
    copied.forEach((page) => extracted.addPage(page));
    report(85, `Prepared ${copied.length} page${copied.length === 1 ? "" : "s"}`);
    return { blob: bytesBlob(await extracted.save(), "application/pdf"), name: `${file.name.replace(/\.pdf$/i, "") || "document"}-pages.pdf` };
  } else if (toolId === "rotate-pdf") {
    const { degrees } = await import("pdf-lib");
    const rotation = Number(options.rotation ?? "90");
    for (let index = 0; index < pages.length; index += 1) {
      throwIfAborted(signal);
      const page = pages[index];
      page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
      report(Math.round(((index + 1) / pages.length) * 90), `Rotated page ${index + 1} of ${pages.length}`);
    }
  } else if (toolId === "number-pdf" || toolId === "watermark-pdf") {
    const { degrees, rgb, StandardFonts } = await import("pdf-lib");
    const font = await pdfDocument.embedFont(StandardFonts.Helvetica);
    const label = options.label?.trim() || (toolId === "number-pdf" ? "Page" : "DRAFT");
    for (let index = 0; index < pages.length; index += 1) {
      throwIfAborted(signal);
      const page = pages[index];
      const { width, height } = page.getSize();
      if (toolId === "number-pdf") {
        const text = `${label} ${index + 1}`;
        page.drawText(text, {
          x: Math.max(24, width - font.widthOfTextAtSize(text, 10) - 24),
          y: 18,
          size: 10,
          font,
          color: rgb(0.3, 0.32, 0.38),
        });
      } else {
        const textWidth = font.widthOfTextAtSize(label, 38);
        page.drawText(label, {
          x: (width - textWidth) / 2,
          y: height / 2,
          size: 38,
          font,
          color: rgb(0.72, 0.72, 0.76),
          opacity: 0.25,
          rotate: degrees(-35),
        });
      }
      report(Math.round(((index + 1) / pages.length) * 90), `Updated page ${index + 1} of ${pages.length}`);
    }
  } else {
    throw new Error("This PDF operation is not available.");
  }

  return {
    blob: bytesBlob(await pdfDocument.save(), "application/pdf"),
    name: `${file.name.replace(/\.pdf$/i, "") || "document"}-${toolId}.pdf`,
  };
}

export interface ImageOptions {
  width?: number;
  height?: number;
  maintainRatio?: boolean;
  quality?: number;
  format?: string;
  cropX?: number;
  cropY?: number;
  cropWidth?: number;
  cropHeight?: number;
  rotation?: number;
  flip?: string;
  label?: string;
  color?: string;
  watermarkSize?: number;
  opacity?: number;
  blurRadius?: number;
  filter?: string;
}

export async function processImageTool(
  toolId: string,
  file: File,
  options: ImageOptions,
  signal?: AbortSignal,
): Promise<DownloadResult> {
  throwIfAborted(signal);
  if (file.size === 0) throw new Error("This image file is empty.");
  if (file.size > 80 * 1024 * 1024) throw new Error("For browser memory safety, image files must be under 80 MB.");

  if (toolId === "image-to-base64") {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the image."));
      reader.onerror = () => reject(new Error("Could not read the selected image."));
      reader.readAsDataURL(file);
    });
    return {
      blob: new Blob([dataUrl], { type: "text/plain;charset=utf-8" }),
      name: `${file.name.replace(/\.[^.]+$/, "") || "image"}-data-url.txt`,
      description: "Data URL text",
    };
  }

  if (toolId === "image-metadata") {
    const bitmap = await createImageBitmap(file).catch(() => {
      throw new Error("This image format cannot be decoded by your browser.");
    });
    try {
      const metadata = [
        `File: ${file.name}`,
        `Format: ${file.type || "unknown"}`,
        `Dimensions: ${bitmap.width} × ${bitmap.height} px`,
        `File size: ${formatBytes(file.size)}`,
        `Last modified: ${file.lastModified ? new Date(file.lastModified).toLocaleString() : "not provided"}`,
        "",
        "Embedded EXIF/IPTC metadata is not exposed by the browser image decoder and is not included in this report.",
      ].join("\n");
      return {
        blob: new Blob([metadata], { type: "text/plain;charset=utf-8" }),
        name: `${file.name.replace(/\.[^.]+$/, "") || "image"}-metadata.txt`,
        description: `${bitmap.width} × ${bitmap.height} px · ${file.type || "unknown format"}`,
      };
    } finally {
      bitmap.close();
    }
  }

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This image format cannot be decoded by your browser.");
  });
  let canvas: HTMLCanvasElement | null = null;
  try {
    if (bitmap.width * bitmap.height > 40_000_000) {
      throw new Error("This image exceeds the 40-megapixel browser processing limit.");
    }
    if (toolId === "favicon-generator") {
      const { default: JSZip } = await import("jszip");
      const archive = new JSZip();
      for (const size of [16, 32, 48, 180, 192, 512]) {
        throwIfAborted(signal);
        const icon = document.createElement("canvas");
        icon.width = size;
        icon.height = size;
        const iconContext = icon.getContext("2d");
        if (!iconContext) throw new Error("Canvas is unavailable in this browser.");
        const scale = Math.max(size / bitmap.width, size / bitmap.height);
        const drawWidth = bitmap.width * scale;
        const drawHeight = bitmap.height * scale;
        iconContext.drawImage(bitmap, (size - drawWidth) / 2, (size - drawHeight) / 2, drawWidth, drawHeight);
        archive.file(`icon-${size}.png`, await canvasBlob(icon, "image/png"));
        icon.width = 0;
        icon.height = 0;
      }
      const blob = await archive.generateAsync({ type: "blob" });
      return { blob, name: "favicon-icons.zip", description: "PNG icons at 16, 32, 48, 180, 192, and 512 px" };
    }
    canvas = document.createElement("canvas");
    const sourceWidth = bitmap.width;
    const sourceHeight = bitmap.height;
    let width = sourceWidth;
    let height = sourceHeight;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable in this browser.");

    if (toolId === "resize-image") {
      const requestedWidth = (options.width ?? 0) > 0 ? Math.round(options.width!) : sourceWidth;
      const requestedHeight = (options.height ?? 0) > 0 ? Math.round(options.height!) : sourceHeight;
      if (requestedWidth < 1 || requestedHeight < 1) {
        throw new Error("Image width and height must each be at least one pixel.");
      }
      width = requestedWidth;
      height = requestedHeight;
      if (options.maintainRatio) {
        if (requestedWidth !== sourceWidth && requestedHeight === sourceHeight) {
          height = Math.max(1, Math.round(requestedWidth * sourceHeight / sourceWidth));
        } else if (requestedHeight !== sourceHeight && requestedWidth === sourceWidth) {
          width = Math.max(1, Math.round(requestedHeight * sourceWidth / sourceHeight));
        } else {
          const scale = Math.min(requestedWidth / sourceWidth, requestedHeight / sourceHeight);
          width = Math.max(1, Math.round(sourceWidth * scale));
          height = Math.max(1, Math.round(sourceHeight * scale));
        }
      }
      if (width * height > 40_000_000) throw new Error("The requested output is too large. Keep it under 40 megapixels.");
    }
    if (toolId === "crop-image") {
      const x = Math.round(options.cropX ?? 0);
      const y = Math.round(options.cropY ?? 0);
      if (x < 0 || y < 0 || x >= sourceWidth || y >= sourceHeight) {
        throw new Error(`Crop coordinates must be within the image dimensions (${sourceWidth} × ${sourceHeight}).`);
      }
      const requestedWidth = (options.cropWidth ?? 0) > 0 ? Math.round(options.cropWidth!) : sourceWidth - x;
      const requestedHeight = (options.cropHeight ?? 0) > 0 ? Math.round(options.cropHeight!) : sourceHeight - y;
      if (requestedWidth < 1 || requestedHeight < 1 || x + requestedWidth > sourceWidth || y + requestedHeight > sourceHeight) {
        throw new Error(`Crop width and height must fit inside the image dimensions (${sourceWidth} × ${sourceHeight}).`);
      }
      width = requestedWidth;
      height = requestedHeight;
      canvas.width = width;
      canvas.height = height;
      context.drawImage(bitmap, x, y, width, height, 0, 0, width, height);
    } else if (toolId === "rotate-image") {
      const rotation = ((options.rotation ?? 90) % 360 + 360) % 360;
      const sideways = rotation === 90 || rotation === 270;
      canvas.width = sideways ? sourceHeight : sourceWidth;
      canvas.height = sideways ? sourceWidth : sourceHeight;
      context.translate(canvas.width / 2, canvas.height / 2);
      context.rotate((rotation * Math.PI) / 180);
      if (options.flip === "horizontal") context.scale(-1, 1);
      if (options.flip === "vertical") context.scale(1, -1);
      context.drawImage(bitmap, -sourceWidth / 2, -sourceHeight / 2);
      width = canvas.width;
      height = canvas.height;
    } else {
      canvas.width = width;
      canvas.height = height;
      if (toolId === "grayscale-image") context.filter = "grayscale(1)";
      if (toolId === "blur-image") {
        const radius = Math.max(1, Math.min(24, options.blurRadius ?? 8));
        const filter = `blur(${radius}px)`;
        context.filter = filter;
        if (context.filter !== filter) throw new Error("Canvas blur filters are not supported in this browser.");
      }
      if (toolId === "image-filters") {
        const filters: Record<string, string> = {
          vivid: "saturate(1.45) contrast(1.06)",
          warm: "sepia(0.25) saturate(1.15)",
          cool: "hue-rotate(12deg) saturate(1.08)",
          vintage: "sepia(0.55) contrast(0.92) saturate(0.78)",
          grayscale: "grayscale(1)",
        };
        const filter = filters[options.filter ?? "vivid"] ?? filters.vivid;
        context.filter = filter;
        if (context.filter !== filter) throw new Error("Canvas image filters are not supported in this browser.");
      }
      if (toolId === "convert-image") context.fillStyle = "#fff";
      if (toolId === "convert-image" && options.format === "image/jpeg") {
        context.fillRect(0, 0, width, height);
      }
      context.drawImage(bitmap, 0, 0, width, height);
      if (toolId === "watermark-image") {
        const label = options.label?.trim();
        if (!label) throw new Error("Enter text for the image watermark.");
        const size = Math.min(96, Math.max(12, options.watermarkSize ?? 36), Math.max(12, Math.min(width, height) * 0.18));
        context.font = `700 ${size}px sans-serif`;
        context.textAlign = "right";
        context.textBaseline = "bottom";
        context.lineJoin = "round";
        context.strokeStyle = "rgba(0,0,0,.65)";
        context.lineWidth = Math.max(2, size / 10);
        const padding = Math.min(size * 0.45, width / 4, height / 4);
        const x = width - padding;
        const y = height - padding;
        context.globalAlpha = Math.max(0.1, Math.min(1, options.opacity ?? 0.65));
        context.strokeText(label, x, y, Math.max(1, width - padding * 2));
        context.fillStyle = /^#[\da-f]{6}$/i.test(options.color ?? "") ? options.color! : "#ffffff";
        context.fillText(label, x, y, Math.max(1, width - padding * 2));
        context.globalAlpha = 1;
      }
    }

    const mime = toolId === "compress-image"
      ? "image/webp"
      : toolId === "convert-image"
        ? options.format ?? "image/webp"
        : "image/png";
    const quality = toolId === "compress-image"
      ? Math.min(0.95, Math.max(0.1, options.quality ?? 0.78))
      : 0.92;
    const blob = await canvasBlob(canvas, mime, quality);
    throwIfAborted(signal);
    if (blob.type !== mime) {
      throw new Error(`This browser did not support ${mime.split("/")[1].toUpperCase()} output. Choose a different format.`);
    }
    const extension = mime === "image/jpeg" ? "jpg" : mime.split("/")[1];
    let description = `${sourceWidth} × ${sourceHeight} → ${width} × ${height}`;
    if (toolId === "compress-image") {
      const difference = file.size - blob.size;
      const percentage = Math.abs(difference) / file.size * 100;
      description += difference >= 0
        ? ` · ${formatBytes(file.size)} → ${formatBytes(blob.size)} · ${percentage.toFixed(1)}% smaller`
        : ` · ${formatBytes(file.size)} → ${formatBytes(blob.size)} · ${percentage.toFixed(1)}% larger (no size reduction)`;
    }
    if (toolId === "blur-image") description += ` · blur radius ${Math.max(1, Math.min(24, options.blurRadius ?? 8))} px`;
    if (toolId === "image-filters") description += ` · ${options.filter ?? "vivid"} filter`;
    if (toolId === "watermark-image") description += " · PNG output";
    return {
      blob,
      name: `${file.name.replace(/\.[^.]+$/, "") || "image"}-${toolId}.${extension}`,
      description,
    };
  } finally {
    bitmap.close();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

export async function createVideoThumbnail(file: File, seconds: number, signal?: AbortSignal): Promise<DownloadResult> {
  throwIfAborted(signal);
  if (file.size > 100 * 1024 * 1024) throw new Error("For browser memory safety, video files must be under 100 MB.");
  if (!Number.isFinite(seconds)) throw new Error("Enter a valid frame time in seconds.");
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  let canvas: HTMLCanvasElement | null = null;
  try {
    video.preload = "metadata";
    video.muted = true;
    const metadata = waitForVideoEvent(video, "loadedmetadata", signal);
    video.src = url;
    await metadata;
    if (!Number.isFinite(video.duration) || video.videoWidth === 0) {
      throw new Error("Video duration or dimensions are unavailable.");
    }
    if (video.videoWidth * video.videoHeight > 40_000_000) {
      throw new Error("This video frame exceeds the 40-megapixel browser processing limit.");
    }
    const target = Math.min(Math.max(0, seconds), Math.max(0, video.duration - 0.05));
    if (target > 0) {
      const seek = waitForVideoEvent(video, "seeked", signal);
      video.currentTime = target;
      await seek;
    } else {
      if (video.readyState < 2) await waitForVideoEvent(video, "loadeddata", signal);
    }
    throwIfAborted(signal);
    const scale = Math.min(1, Math.sqrt(12_000_000 / (video.videoWidth * video.videoHeight)));
    canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable in this browser.");
    context.drawImage(video, 0, 0);
    return {
      blob: await canvasBlob(canvas, "image/jpeg", 0.92),
      name: `${file.name.replace(/\.[^.]+$/, "") || "video"}-thumbnail.jpg`,
      description: `${video.videoWidth} × ${video.videoHeight} at ${target.toFixed(2)}s`,
    };
  } finally {
    URL.revokeObjectURL(url);
    video.removeAttribute("src");
    video.load();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

export async function extractVideoFrames(
  file: File,
  startSeconds: number,
  endSeconds: number,
  intervalSeconds: number,
  report: ProgressCallback,
  signal?: AbortSignal,
): Promise<DownloadResult> {
  throwIfAborted(signal);
  if (file.size > 100 * 1024 * 1024) throw new Error("For browser memory safety, video files must be under 100 MB.");
  if (!Number.isFinite(startSeconds) || !Number.isFinite(endSeconds)) throw new Error("Enter valid start and end times in seconds.");
  if (!Number.isFinite(intervalSeconds) || intervalSeconds <= 0) throw new Error("Frame interval must be greater than zero.");
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  let canvas: HTMLCanvasElement | null = null;
  try {
    video.preload = "auto";
    video.muted = true;
    video.playsInline = true;
    const metadata = waitForVideoEvent(video, "loadedmetadata", signal);
    video.src = url;
    await metadata;
    if (!Number.isFinite(video.duration) || !video.videoWidth || !video.videoHeight) {
      throw new Error("Video duration or dimensions are unavailable.");
    }
    if (video.videoWidth * video.videoHeight > 40_000_000) {
      throw new Error("This video frame exceeds the 40-megapixel browser processing limit.");
    }
    const start = Math.max(0, Math.min(video.duration, startSeconds));
    const end = Math.max(0, Math.min(video.duration, endSeconds));
    if (!(end > start)) throw new Error("End time must be after start time and within the video duration.");
    const timestamps: number[] = [];
    for (let time = start; time <= end && timestamps.length < 120; time += intervalSeconds) timestamps.push(time);
    if (!timestamps.length) throw new Error("No frames fall within the selected time range.");
    if (timestamps.length === 120 && timestamps[timestamps.length - 1] + intervalSeconds <= end) {
      throw new Error("Frame extraction is limited to 120 images per operation. Increase the interval or shorten the range.");
    }
    const scale = Math.min(1, Math.sqrt(4_000_000 / (video.videoWidth * video.videoHeight)));
    canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable in this browser.");
    const { default: JSZip } = await import("jszip");
    const zip = new JSZip();
    for (let index = 0; index < timestamps.length; index += 1) {
      throwIfAborted(signal);
      const time = Math.min(timestamps[index], Math.max(0, video.duration - 0.05));
      if (video.readyState < 2) await waitForVideoEvent(video, "loadeddata", signal);
      if (Math.abs(video.currentTime - time) > 0.01) {
        const seek = waitForVideoEvent(video, "seeked", signal);
        video.currentTime = time;
        await seek;
      }
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const frame = await canvasBlob(canvas, "image/jpeg", 0.9);
      zip.file(`frame-${String(index + 1).padStart(3, "0")}-${time.toFixed(2)}s.jpg`, frame);
      report(Math.round(((index + 1) / timestamps.length) * 80), `Captured frame ${index + 1} of ${timestamps.length}`);
    }
    const blob = await zip.generateAsync({ type: "blob" }, (metadata) => {
      report(80 + Math.round(metadata.percent * 0.15), "Packing frames into a ZIP");
    });
    return {
      blob,
      name: `${file.name.replace(/\.[^.]+$/, "") || "video"}-frames.zip`,
      description: `${timestamps.length} JPG frames · ${canvas.width} × ${canvas.height} px`,
    };
  } finally {
    URL.revokeObjectURL(url);
    video.removeAttribute("src");
    video.load();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

function waitForVideoEvent(
  video: HTMLVideoElement,
  eventName: "loadedmetadata" | "loadeddata" | "seeked",
  signal?: AbortSignal,
) {
  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      video.removeEventListener(eventName, onSuccess);
      video.removeEventListener("error", onFailure);
      signal?.removeEventListener("abort", onAbort);
    };
    const onSuccess = () => { cleanup(); resolve(); };
    const onFailure = () => { cleanup(); reject(new Error("Your browser cannot decode or seek this video format.")); };
    const onAbort = () => { cleanup(); reject(new DOMException("Operation cancelled.", "AbortError")); };
    video.addEventListener(eventName, onSuccess, { once: true });
    video.addEventListener("error", onFailure, { once: true });
    signal?.addEventListener("abort", onAbort, { once: true });
    if (signal?.aborted) onAbort();
  });
}

export async function inspectAudioMetadata(file: File, signal?: AbortSignal): Promise<DownloadResult> {
  throwIfAborted(signal);
  if (file.size > 50 * 1024 * 1024) throw new Error("For browser memory safety, audio files must be under 50 MB.");
  if (!window.AudioContext) throw new Error("Web Audio is not supported by this browser.");
  const context = new window.AudioContext();
  try {
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    throwIfAborted(signal);
    if (!Number.isFinite(audio.duration) || audio.duration <= 0 || !audio.length) {
      throw new Error("The audio contains no decodable samples.");
    }
    const metadata = [
      `File: ${file.name}`,
      `Format: ${file.type || "unknown"}`,
      `Duration: ${audio.duration.toFixed(3)} seconds`,
      `Sample rate: ${audio.sampleRate.toLocaleString()} Hz`,
      `Channels: ${audio.numberOfChannels}`,
      `Decoded samples: ${audio.length.toLocaleString()} per channel`,
      `File size: ${formatBytes(file.size)}`,
      `Estimated average bitrate: ${Math.round(file.size * 8 / audio.duration / 1000)} kbps`,
      "",
      "Embedded artist, album, and artwork tags are not read by this report.",
    ].join("\n");
    return { blob: new Blob([metadata], { type: "text/plain;charset=utf-8" }), name: `${file.name.replace(/\.[^.]+$/, "") || "audio"}-metadata.txt` };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error(error instanceof Error ? `Audio metadata could not be read: ${error.message}` : "Audio metadata could not be read.");
  } finally {
    await context.close();
  }
}

export async function mergeAudioToWav(
  files: File[],
  report: ProgressCallback,
  signal?: AbortSignal,
): Promise<DownloadResult> {
  if (files.length < 2) throw new Error("Choose at least two audio files to merge.");
  if (files.some((file) => file.size > 50 * 1024 * 1024)) throw new Error("Audio files must be under 50 MB each.");
  if (files.reduce((total, file) => total + file.size, 0) > 100 * 1024 * 1024) {
    throw new Error("The combined audio file size must be 100 MB or less.");
  }
  if (!window.AudioContext) throw new Error("Web Audio is not supported by this browser.");
  const context = new window.AudioContext();
  try {
    const decoded: AudioBuffer[] = [];
    for (let index = 0; index < files.length; index += 1) {
      throwIfAborted(signal);
      const audio = await context.decodeAudioData(await files[index].arrayBuffer());
      if (!Number.isFinite(audio.duration) || audio.duration <= 0 || !audio.length) {
        throw new Error(`${files[index].name} contains no decodable audio samples.`);
      }
      decoded.push(audio);
      report(Math.round(((index + 1) / files.length) * 25), `Decoded ${index + 1} of ${files.length} audio files`);
    }
    const sampleRate = Math.min(48_000, Math.max(...decoded.map((audio) => audio.sampleRate)));
    const channels = Math.min(2, Math.max(...decoded.map((audio) => audio.numberOfChannels)));
    const segmentFrames = decoded.map((audio) => Math.ceil(audio.duration * sampleRate));
    const frameCount = segmentFrames.reduce((total, count) => total + count, 0);
    if (frameCount * channels > 18_000_000) throw new Error("The merged audio would exceed the browser memory limit.");
    const channelData = Array.from({ length: channels }, () => new Float32Array(frameCount));
    let outputOffset = 0;
    decoded.forEach((audio, audioIndex) => {
      const count = segmentFrames[audioIndex];
      for (let channel = 0; channel < channels; channel += 1) {
        const source = audio.getChannelData(Math.min(channel, audio.numberOfChannels - 1));
        const ratio = audio.sampleRate / sampleRate;
        for (let frame = 0; frame < count; frame += 1) {
          const position = Math.min(source.length - 1, frame * ratio);
          const first = Math.floor(position);
          const second = Math.min(source.length - 1, first + 1);
          const fraction = position - first;
          channelData[channel][outputOffset + frame] = source[first] * (1 - fraction) + source[second] * fraction;
        }
      }
      outputOffset += count;
      report(25 + Math.round(((audioIndex + 1) / decoded.length) * 55), `Joined ${audioIndex + 1} of ${decoded.length} files`);
    });
    throwIfAborted(signal);
    const blob = encodeWav(channelData, sampleRate, 16);
    return {
      blob,
      name: "merged-audio.wav",
      description: `${(frameCount / sampleRate).toFixed(2)} seconds · ${sampleRate.toLocaleString()} Hz · ${channels} channels`,
    };
  } finally {
    await context.close();
  }
}

function encodeWav(channels: Float32Array[], sampleRate: number, bitDepth: 8 | 16) {
  const channelCount = channels.length;
  const frameCount = channels[0]?.length ?? 0;
  const bytesPerSample = bitDepth / 8;
  const dataBytes = frameCount * channelCount * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const write = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channelCount, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channelCount * bytesPerSample, true);
  view.setUint16(32, channelCount * bytesPerSample, true);
  view.setUint16(34, bitDepth, true);
  write(36, "data");
  view.setUint32(40, dataBytes, true);
  let offset = 44;
  for (let frame = 0; frame < frameCount; frame += 1) {
    for (let channel = 0; channel < channelCount; channel += 1) {
      const sample = Math.max(-1, Math.min(1, channels[channel][frame]));
      if (bitDepth === 8) {
        view.setUint8(offset, Math.round((sample + 1) * 127.5));
        offset += 1;
      } else {
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
  }
  return new Blob([buffer], { type: "audio/wav" });
}

export async function processAudioWav(
  file: File,
  operation: "convert" | "compress" | "volume" | "speed",
  amount: number,
  report: ProgressCallback,
  signal?: AbortSignal,
): Promise<DownloadResult> {
  throwIfAborted(signal);
  if (file.size > 50 * 1024 * 1024) throw new Error("For browser memory safety, audio files must be under 50 MB.");
  if (operation === "volume" && (!Number.isFinite(amount) || amount < 0 || amount > 2)) {
    throw new Error("Volume must be between 0 and 2.");
  }
  if (operation === "speed" && (!Number.isFinite(amount) || amount < 0.5 || amount > 2)) {
    throw new Error("Speed must be between 0.5× and 2×.");
  }
  const AudioContextCtor = window.AudioContext;
  if (!AudioContextCtor) throw new Error("Web Audio is not supported by this browser.");
  const context = new AudioContextCtor();
  try {
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    throwIfAborted(signal);
    if (!Number.isFinite(audio.duration) || audio.duration <= 0 || !audio.length) {
      throw new Error("The audio contains no decodable samples.");
    }

    const sampleRate = operation === "compress" ? Math.min(audio.sampleRate, 22_050) : Math.min(audio.sampleRate, 48_000);
    const channels = operation === "compress" ? 1 : Math.min(2, audio.numberOfChannels);
    const speed = operation === "speed" ? amount : 1;
    const frameCount = Math.ceil(audio.duration / speed * sampleRate);
    if (frameCount * channels > 18_000_000) {
      throw new Error("The converted audio would exceed the browser memory limit.");
    }
    const channelData = Array.from({ length: channels }, () => new Float32Array(frameCount));
    const sourceRatio = audio.sampleRate / sampleRate * speed;
    for (let frame = 0; frame < frameCount; frame += 1) {
      if (frame % 100_000 === 0) {
        throwIfAborted(signal);
        report(20 + Math.round(frame / frameCount * 65), "Converting audio samples");
      }
      const position = Math.min(audio.length - 1, frame * sourceRatio);
      const first = Math.floor(position);
      const second = Math.min(audio.length - 1, first + 1);
      const fraction = position - first;
      for (let channel = 0; channel < channels; channel += 1) {
        let sample: number;
        if (channels === 1 && audio.numberOfChannels > 1) {
          sample = 0;
          for (let sourceChannel = 0; sourceChannel < audio.numberOfChannels; sourceChannel += 1) {
            const source = audio.getChannelData(sourceChannel);
            sample += source[first] * (1 - fraction) + source[second] * fraction;
          }
          sample /= audio.numberOfChannels;
        } else {
          const source = audio.getChannelData(Math.min(channel, audio.numberOfChannels - 1));
          sample = source[first] * (1 - fraction) + source[second] * fraction;
        }
        channelData[channel][frame] = sample * (operation === "volume" ? amount : 1);
      }
    }
    throwIfAborted(signal);
    const bitDepth = operation === "compress" ? 8 : 16;
    const blob = encodeWav(channelData, sampleRate, bitDepth);
    const duration = frameCount / sampleRate;
    const description = operation === "compress"
      ? `${sampleRate.toLocaleString()} Hz · mono · 8-bit PCM · ${blob.size <= file.size ? `${Math.round((1 - blob.size / Math.max(file.size, 1)) * 100)}% smaller` : `${Math.round((blob.size / Math.max(file.size, 1) - 1) * 100)}% larger`}`
      : operation === "volume"
        ? `${sampleRate.toLocaleString()} Hz · ${channels} channel${channels === 1 ? "" : "s"} · ${amount}× gain`
        : operation === "speed"
          ? `${duration.toFixed(2)} seconds · ${amount}× speed (pitch changes)`
          : `${sampleRate.toLocaleString()} Hz · ${channels} channel${channels === 1 ? "" : "s"} · 16-bit PCM`;
    const suffix = operation === "compress" ? "compressed" : operation === "volume" ? "volume" : operation === "speed" ? "speed" : "converted";
    return {
      blob,
      name: `${file.name.replace(/\.[^.]+$/, "") || "audio"}-${suffix}.wav`,
      description,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error(error instanceof Error ? `Audio could not be processed: ${error.message}` : "Audio could not be processed.");
  } finally {
    await context.close();
  }
}

export async function trimAudioToWav(
  file: File,
  startSeconds: number,
  endSeconds: number,
  report: ProgressCallback,
  signal?: AbortSignal,
): Promise<DownloadResult> {
  throwIfAborted(signal);
  if (file.size > 50 * 1024 * 1024) throw new Error("For browser memory safety, audio files must be under 50 MB.");
  const AudioContextCtor = window.AudioContext;
  if (!AudioContextCtor) throw new Error("Web Audio is not supported by this browser.");
  const context = new AudioContextCtor();
  try {
    const decoded = await context.decodeAudioData(await file.arrayBuffer());
    const start = Math.max(0, Math.min(decoded.duration, startSeconds));
    const end = Math.max(0, Math.min(decoded.duration, endSeconds));
    if (!(end > start)) throw new Error("End time must be after start time and within the audio duration.");
    const first = Math.floor(start * decoded.sampleRate);
    const last = Math.floor(end * decoded.sampleRate);
    const frameCount = last - first;
    const channels = Math.min(2, decoded.numberOfChannels);
    if (frameCount * channels > 36_000_000) throw new Error("The selected audio range is too large to process safely.");
    report(25, "Decoded audio in this browser");

    const dataBytes = frameCount * channels * 2;
    const buffer = new ArrayBuffer(44 + dataBytes);
    const view = new DataView(buffer);
    const write = (offset: number, value: string) => {
      for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
    };
    write(0, "RIFF");
    view.setUint32(4, 36 + dataBytes, true);
    write(8, "WAVE");
    write(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, decoded.sampleRate, true);
    view.setUint32(28, decoded.sampleRate * channels * 2, true);
    view.setUint16(32, channels * 2, true);
    view.setUint16(34, 16, true);
    write(36, "data");
    view.setUint32(40, dataBytes, true);

    let offset = 44;
    for (let frame = 0; frame < frameCount; frame += 1) {
      if (frame % 100_000 === 0) throwIfAborted(signal);
      for (let channel = 0; channel < channels; channel += 1) {
        const sample = Math.max(-1, Math.min(1, decoded.getChannelData(channel)[first + frame]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
      if (frame % 100_000 === 0) report(25 + Math.round((frame / frameCount) * 65), "Encoding WAV samples");
    }
    return {
      blob: new Blob([buffer], { type: "audio/wav" }),
      name: `${file.name.replace(/\.[^.]+$/, "") || "audio"}-trimmed.wav`,
      description: `${(end - start).toFixed(2)} seconds, ${channels} channel${channels === 1 ? "" : "s"}`,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    if (error instanceof Error && error.message.includes("End time")) throw error;
    throw new Error(error instanceof Error ? `Audio could not be processed: ${error.message}` : "Audio could not be processed.");
  } finally {
    await context.close();
  }
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Operation cancelled.", "AbortError");
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("The browser could not create the output file."));
    }, type, quality);
  });
}
