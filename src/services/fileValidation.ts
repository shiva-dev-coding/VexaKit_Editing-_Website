export type ExpectedFileKind = "pdf" | "image" | "video" | "audio" | "any";

const MiB = 1024 * 1024;
const MAX_BATCH_SIZE = 200 * MiB;

const imageFormats = [
  { mime: "image/png", extensions: ["png"], matches: (bytes: Uint8Array) => bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a },
  { mime: "image/jpeg", extensions: ["jpg", "jpeg"], matches: (bytes: Uint8Array) => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  { mime: "image/webp", extensions: ["webp"], matches: (bytes: Uint8Array) => ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP" },
  { mime: "image/bmp", extensions: ["bmp"], matches: (bytes: Uint8Array) => ascii(bytes, 0, 2) === "BM" },
];

export async function validateSelectedFiles(files: File[], kind: ExpectedFileKind, existingFiles: File[] = []) {
  const maxFileSize = kind === "pdf" ? 100 * MiB
    : kind === "image" ? 80 * MiB
      : kind === "audio" ? 50 * MiB
        : kind === "video" ? 100 * MiB
          : MAX_BATCH_SIZE;

  if (existingFiles.length + files.length > 20) {
    throw new Error("Choose no more than 20 files for this operation.");
  }

  for (const file of files) {
    if (file.size === 0) throw new Error(`${file.name || "A selected file"} is empty.`);
    if (file.size > maxFileSize) {
      throw new Error(`${file.name} is too large. The limit for this file type is ${Math.round(maxFileSize / MiB)} MB.`);
    }

    if (kind === "pdf") await validatePdf(file);
    if (kind === "image") await validateImage(file);
    if (kind === "video") validateMedia(file, "video", ["mp4", "m4v", "mov", "webm", "ogv", "ogg", "avi", "mkv"]);
    if (kind === "audio") validateMedia(file, "audio", ["mp3", "wav", "ogg", "oga", "opus", "m4a", "aac", "flac", "weba"]);
  }

  const totalSize = [...existingFiles, ...files].reduce((total, file) => total + file.size, 0);
  if (totalSize > MAX_BATCH_SIZE) {
    throw new Error("The combined file size must be 200 MB or less to protect browser memory.");
  }
}

export function imageTypeMatchesSignature(bytes: Uint8Array, mime: string) {
  if (mime === "image/gif") return ascii(bytes, 0, 6) === "GIF87a" || ascii(bytes, 0, 6) === "GIF89a";
  return imageFormats.some((format) => format.mime === mime && format.matches(bytes));
}

export function sanitizeDownloadName(name: string) {
  const safeName = name
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
    .replace(/^\.+/, "")
    .trim()
    .slice(0, 180);
  return safeName || "vexakit-result";
}

async function validatePdf(file: File) {
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Choose a file with a .pdf extension.");
  }
  if (file.type && file.type !== "application/pdf") {
    throw new Error("The selected file's type does not match a PDF.");
  }
  const header = new TextDecoder("ascii").decode(await file.slice(0, 1024).arrayBuffer());
  if (!header.includes("%PDF-")) {
    throw new Error(`${file.name} is not a valid PDF file.`);
  }
}

async function validateImage(file: File) {
  const extension = file.name.toLowerCase().split(".").pop() ?? "";
  const bytes = new Uint8Array(await file.slice(0, Math.min(file.size, 256 * 1024)).arrayBuffer());
  const format = imageFormats.find((candidate) => candidate.matches(bytes));
  if (!format) {
    throw new Error(`${file.name} is not a supported PNG, JPG, WebP or BMP image.`);
  }
  if (!format.extensions.includes(extension)) {
    throw new Error(`${file.name} has an extension that does not match its image format.`);
  }
  if (file.type && file.type !== format.mime && !(format.mime === "image/bmp" && file.type === "image/x-ms-bmp")) {
    throw new Error(`${file.name} has a MIME type that does not match its image content.`);
  }
  const dimensions = imageDimensions(bytes, format.mime);
  if (dimensions && dimensions.width * dimensions.height > 40_000_000) {
    throw new Error(`${file.name} exceeds the 40-megapixel browser processing limit.`);
  }
}

function validateMedia(file: File, kind: "audio" | "video", extensions: string[]) {
  const extension = file.name.toLowerCase().split(".").pop() ?? "";
  if (!extensions.includes(extension)) {
    throw new Error(`Choose a supported ${kind} file format.`);
  }
  if (!file.type.startsWith(`${kind}/`)) {
    throw new Error(`The selected file does not have a valid ${kind} MIME type.`);
  }
}

function ascii(bytes: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...bytes.slice(start, end));
}

function imageDimensions(bytes: Uint8Array, mime: string) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (mime === "image/png" && bytes.length >= 24) {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (mime === "image/bmp" && bytes.length >= 26) {
    return { width: Math.abs(view.getInt32(18, true)), height: Math.abs(view.getInt32(22, true)) };
  }
  if (mime === "image/webp" && bytes.length >= 30) {
    const chunk = ascii(bytes, 12, 16);
    if (chunk === "VP8X") {
      return {
        width: 1 + bytes[24] + (bytes[25] << 8) + (bytes[26] << 16),
        height: 1 + bytes[27] + (bytes[28] << 8) + (bytes[29] << 16),
      };
    }
    if (chunk === "VP8 " && ascii(bytes, 23, 26) === "\x9d\x01\x2a") {
      return {
        width: view.getUint16(26, true) & 0x3fff,
        height: view.getUint16(28, true) & 0x3fff,
      };
    }
    if (chunk === "VP8L" && bytes[20] === 0x2f) {
      return {
        width: 1 + bytes[21] + ((bytes[22] & 0x3f) << 8),
        height: 1 + (bytes[22] >> 6) + (bytes[23] << 2) + ((bytes[24] & 0x0f) << 10),
      };
    }
  }
  if (mime === "image/jpeg") {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      offset += 2;
      if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      const segmentLength = view.getUint16(offset);
      if (segmentLength < 2 || offset + segmentLength > bytes.length) break;
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return { height: view.getUint16(offset + 3), width: view.getUint16(offset + 5) };
      }
      offset += segmentLength;
    }
  }
  return undefined;
}
