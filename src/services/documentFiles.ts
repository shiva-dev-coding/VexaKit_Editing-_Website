import type { DownloadResult, ProgressCallback } from "./fileProcessing";
import { createTextPdf, formatBytes } from "./fileProcessing";

const MAX_DOCUMENT_BYTES = 50 * 1024 * 1024;
const MAX_SHEET_ROWS = 1000;
const MAX_SHEET_COLUMNS = 50;

export async function processDocumentFileTool(
  toolId: string,
  file: File,
  report: ProgressCallback,
  signal?: AbortSignal,
): Promise<DownloadResult> {
  if (file.size === 0) throw new Error("This document is empty.");
  if (file.size > MAX_DOCUMENT_BYTES) throw new Error("For browser memory safety, documents must be under 50 MB.");
  throwIfAborted(signal);

  if (toolId === "word-to-pdf") {
    if (!file.name.toLowerCase().endsWith(".docx")) throw new Error("Word to PDF supports DOCX files only.");
    const { default: JSZip } = await import("jszip");
    const archive = await JSZip.loadAsync(file);
    const xml = await archive.file("word/document.xml")?.async("text");
    if (!xml) throw new Error("This DOCX file does not contain a readable Word document.");
    const source = new DOMParser().parseFromString(xml, "application/xml");
    if (source.querySelector("parsererror")) throw new Error("The Word document contains invalid XML.");
    const paragraphs = Array.from(source.getElementsByTagNameNS("*", "p"));
    const text = paragraphs.map((paragraph) => readWordParagraph(paragraph)).join("\n");
    if (!text.trim()) throw new Error("No readable text was found in the Word document.");
    throwIfAborted(signal);
    report(75, "Extracted plain text from the DOCX file");
    const result = await createTextPdf(text, `${file.name.replace(/\.docx$/i, "") || "document"}.pdf`);
    return {
      ...result,
      description: "Basic text-only PDF · original layout, images, tables, and fonts are not preserved",
    };
  }

  if (toolId !== "excel-viewer" && toolId !== "excel-to-pdf") {
    throw new Error("This document operation is not available.");
  }
  if (!file.name.toLowerCase().endsWith(".xlsx")) throw new Error("Excel tools currently support XLSX files only.");
  const { readSheet } = await import("read-excel-file/browser");
  const data = await readSheet(file);
  throwIfAborted(signal);
  if (!data.length) throw new Error("This workbook does not contain a readable worksheet.");
  const rows = data.slice(0, MAX_SHEET_ROWS).map((row) => row.slice(0, MAX_SHEET_COLUMNS));
  if (!rows.length) throw new Error("The first worksheet is empty.");
  const columnCount = Math.max(...rows.map((row) => row.length));
  const description = `First worksheet · showing ${rows.length} of ${data.length} rows · ${columnCount} columns`;
  report(80, "Read the first worksheet");

  if (toolId === "excel-to-pdf") {
    const lines = rows.map((row) => row.map(formatCell).join("  |  "));
    const pdf = await createTextPdf(lines.join("\n"), `${file.name.replace(/\.xlsx$/i, "") || "workbook"}.pdf`);
    return { ...pdf, description: `${description} · plain text layout only` };
  }

  const table = rows.map((row) => `<tr>${Array.from({ length: columnCount }, (_, index) => {
    const cell = escapeHtml(formatCell(row[index]));
    return `<td>${cell || "&nbsp;"}</td>`;
  }).join("")}</tr>`).join("");
  const truncated = data.length > rows.length
    ? `<p>Preview limited to the first ${MAX_SHEET_ROWS} rows.</p>`
    : "";
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>First worksheet</title><style>body{font:14px system-ui,sans-serif;margin:16px;color:#1b2340}h1{font-size:18px}p{color:#65708a}div{overflow:auto}table{border-collapse:collapse;min-width:100%}td{border:1px solid #d9deea;padding:7px;white-space:pre-wrap;min-width:90px}tr:first-child{font-weight:700;background:#eef1fa}</style><h1>First worksheet</h1><p>${rows.length} rows · ${columnCount} columns · ${formatBytes(file.size)}</p>${truncated}<div><table>${table}</table></div></html>`;
  return {
    blob: new Blob([html], { type: "text/html;charset=utf-8" }),
    name: `${file.name.replace(/\.xlsx$/i, "") || "workbook"}-preview.html`,
    description,
  };
}

function readWordParagraph(paragraph: Element) {
  const readNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const element = node as Element;
    const name = element.localName;
    if (name === "tab") return "\t";
    if (name === "br" || name === "cr") return "\n";
    return Array.from(node.childNodes).map(readNode).join("");
  };
  return Array.from(paragraph.childNodes).map(readNode).join("");
}

function formatCell(value: unknown) {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toLocaleString();
  return String(value);
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Operation cancelled.", "AbortError");
}
