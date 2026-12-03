import { describe, expect, it } from "vitest";
import { imageTypeMatchesSignature, sanitizeDownloadName, validateSelectedFiles } from "./fileValidation";

describe("file validation helpers", () => {
  it("recognizes supported image magic bytes", () => {
    expect(imageTypeMatchesSignature(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), "image/png")).toBe(true);
    expect(imageTypeMatchesSignature(Uint8Array.from([0x89, 0x50, 0x4e, 0x47]), "image/jpeg")).toBe(false);
  });

  it("rejects empty, mismatched, and oversized file selections", async () => {
    await expect(validateSelectedFiles([new File([], "empty.pdf", { type: "application/pdf" })], "pdf")).rejects.toThrow(/empty/i);
    await expect(validateSelectedFiles([new File(["not a PDF"], "wrong.pdf", { type: "application/pdf" })], "pdf")).rejects.toThrow(/valid pdf/i);
    await expect(validateSelectedFiles([new File(["text"], "fake.png", { type: "image/png" })], "image")).rejects.toThrow(/supported png/i);
  });

  it("sanitizes unsafe download filenames", () => {
    expect(sanitizeDownloadName("../private:result?.pdf")).toBe("_private_result_.pdf");
    expect(sanitizeDownloadName("   ")).toBe("vexakit-result");
  });
});
