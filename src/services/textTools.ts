export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  let closedQuote = false;
  const source = input.replace(/^\uFEFF/, "");

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
        closedQuote = true;
      } else {
        cell += character;
      }
      continue;
    }

    if (closedQuote && character !== "," && character !== "\n" && character !== "\r") {
      throw new Error("Unexpected content after a quoted CSV field.");
    }

    if (character === '"') {
      if (cell.length !== 0 || closedQuote) {
        throw new Error("A quote must start a CSV field and be escaped inside quoted fields.");
      }
      quoted = true;
    } else if (character === ",") {
      row.push(cell);
      cell = "";
      closedQuote = false;
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      row.push(cell);
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
      cell = "";
      closedQuote = false;
    } else {
      cell += character;
    }
  }

  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  row.push(cell);
  if (row.some((value) => value.length > 0)) rows.push(row);
  if (!rows.length) throw new Error("Paste CSV content to convert.");
  return rows;
}

export function csvToJson(input: string) {
  const [header, ...rows] = parseCsv(input);
  const headers = header.map((name, index) => name.trim() || `column_${index + 1}`);
  if (new Set(headers).size !== headers.length) {
    throw new Error("CSV column names must be unique to create unambiguous JSON.");
  }
  const extraCells = rows.findIndex((row) => row.length > headers.length);
  if (extraCells !== -1) {
    throw new Error(`CSV row ${extraCells + 2} has more values than the ${headers.length} header columns.`);
  }
  return JSON.stringify(
    rows.map((row) =>
      Object.fromEntries(headers.map((name, index) => [name, row[index] ?? ""])),
    ),
    null,
    2,
  );
}

export function jsonToCsv(input: string) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (error) {
    throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : "check the syntax."}`);
  }
  if (!Array.isArray(parsed) || parsed.some((row) => row === null || typeof row !== "object" || Array.isArray(row))) {
    throw new Error("JSON to CSV requires an array of objects.");
  }
  const rows = parsed as Record<string, unknown>[];
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  if (!headers.length) throw new Error("The JSON array has no object properties to use as CSV columns.");
  const toCell = (value: unknown) => {
    const text = value === null || value === undefined
      ? ""
      : typeof value === "object" ? JSON.stringify(value) : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [headers, ...rows.map((row) => headers.map((header) => row[header] ?? ""))]
    .map((row) => row.map(toCell).join(","))
    .join("\r\n");
}

export function createLineDiff(original: string, updated: string) {
  const before = original.split(/\r?\n/);
  const after = updated.split(/\r?\n/);
  if (before.length > 500 || after.length > 500) {
    throw new Error("Line diff is limited to 500 lines per input to protect browser memory.");
  }
  const matrix = Array.from({ length: before.length + 1 }, () => new Uint16Array(after.length + 1));
  for (let left = before.length - 1; left >= 0; left -= 1) {
    for (let right = after.length - 1; right >= 0; right -= 1) {
      matrix[left][right] = before[left] === after[right]
        ? matrix[left + 1][right + 1] + 1
        : Math.max(matrix[left + 1][right], matrix[left][right + 1]);
    }
  }
  const diff = ["--- Original", "+++ Updated"];
  let left = 0;
  let right = 0;
  while (left < before.length || right < after.length) {
    if (left < before.length && right < after.length && before[left] === after[right]) {
      diff.push(`  ${before[left]}`);
      left += 1;
      right += 1;
    } else if (left < before.length && (right === after.length || matrix[left + 1][right] >= matrix[left][right + 1])) {
      diff.push(`- ${before[left]}`);
      left += 1;
    } else {
      diff.push(`+ ${after[right]}`);
      right += 1;
    }
  }
  return diff.join("\n");
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

function generatePasswords(options: Record<string, string>) {
  const length = Number(options.length ?? "16");
  const count = Number(options.count ?? "1");
  if (!Number.isSafeInteger(length) || length < 8 || length > 128) {
    throw new Error("Password length must be between 8 and 128 characters.");
  }
  if (!Number.isSafeInteger(count) || count < 1 || count > 20) {
    throw new Error("Generate between 1 and 20 passwords at a time.");
  }
  const groups = [
    options.lower !== "false" ? "abcdefghijklmnopqrstuvwxyz" : "",
    options.upper !== "false" ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "",
    options.numbers === "true" ? "0123456789" : "",
    options.symbols === "true" ? "!@#$%^&*()-_=+[]{}?" : "",
  ].filter(Boolean);
  if (!groups.length) throw new Error("Choose at least one character type.");
  if (groups.length > length) throw new Error("Password length must allow at least one character from each chosen type.");
  if (!globalThis.crypto?.getRandomValues) throw new Error("Secure random generation is unavailable in this browser.");
  const alphabet = groups.join("");
  const randomIndex = (maximum: number) => {
    const limit = Math.floor(256 / maximum) * maximum;
    const byte = new Uint8Array(1);
    do { crypto.getRandomValues(byte); } while (byte[0] >= limit);
    return byte[0] % maximum;
  };
  return Array.from({ length: count }, () => {
    const characters = groups.map((group) => group[randomIndex(group.length)]);
    while (characters.length < length) characters.push(alphabet[randomIndex(alphabet.length)]);
    for (let index = characters.length - 1; index > 0; index -= 1) {
      const swap = randomIndex(index + 1);
      [characters[index], characters[swap]] = [characters[swap], characters[index]];
    }
    return characters.join("");
  }).join("\n");
}

function convertHexColor(input: string) {
  const match = input.trim().match(/^#?([a-f\d]{3}|[a-f\d]{6})$/i);
  if (!match) throw new Error("Enter a 3- or 6-digit hexadecimal color, for example #7C3AED.");
  const hex = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
  const red = parseInt(hex.slice(0, 2), 16);
  const green = parseInt(hex.slice(2, 4), 16);
  const blue = parseInt(hex.slice(4, 6), 16);
  const maximum = Math.max(red, green, blue) / 255;
  const minimum = Math.min(red, green, blue) / 255;
  const delta = maximum - minimum;
  let hue = 0;
  if (delta) {
    if (maximum === red / 255) hue = ((green - blue) / 255 / delta) % 6;
    else if (maximum === green / 255) hue = (blue - red) / 255 / delta + 2;
    else hue = (red - green) / 255 / delta + 4;
  }
  hue = (hue * 60 + 360) % 360;
  const lightness = (maximum + minimum) / 2;
  const saturation = delta ? delta / (1 - Math.abs(2 * lightness - 1)) : 0;
  return `HEX: #${hex.toUpperCase()}\nRGB: rgb(${red}, ${green}, ${blue})\nHSL: hsl(${Math.round(hue)}, ${Math.round(saturation * 100)}%, ${Math.round(lightness * 100)}%)`;
}

function convertTimestamp(input: string, mode: string) {
  if (mode === "to-unix") {
    const milliseconds = Date.parse(input.trim());
    if (!Number.isFinite(milliseconds)) throw new Error("Enter a valid date and time, such as 2026-12-03T12:00:00Z.");
    return `Unix seconds: ${Math.floor(milliseconds / 1000)}\nUnix milliseconds: ${milliseconds}`;
  }
  if (!/^-?\d+(?:\.\d+)?$/.test(input.trim())) {
    throw new Error("Enter a Unix timestamp in seconds or milliseconds.");
  }
  const timestamp = Number(input.trim());
  if (!Number.isFinite(timestamp)) throw new Error("Enter a valid Unix timestamp.");
  const milliseconds = Math.abs(timestamp) < 100_000_000_000 ? timestamp * 1000 : timestamp;
  const date = new Date(milliseconds);
  if (Number.isNaN(date.getTime())) throw new Error("This timestamp is outside the supported date range.");
  return `UTC: ${date.toISOString()}\nLocal time: ${date.toLocaleString()}`;
}

function numberToWords(input: string) {
  const source = input.trim();
  if (!/^-?\d+$/.test(source)) throw new Error("Enter a whole number without decimals.");
  const parsed = BigInt(source);
  if (parsed > 999_999_999_999n || parsed < -999_999_999_999n) {
    throw new Error("Numbers must be between -999,999,999,999 and 999,999,999,999.");
  }
  if (parsed === 0n) return "Zero";
  const small = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const belowThousand = (value: number): string => {
    const parts: string[] = [];
    if (value >= 100) {
      parts.push(`${small[Math.floor(value / 100)]} Hundred`);
      value %= 100;
    }
    if (value >= 20) {
      parts.push(tens[Math.floor(value / 10)]);
      value %= 10;
    }
    if (value > 0) parts.push(small[value]);
    return parts.join(" ");
  };
  let remainder = parsed < 0n ? -parsed : parsed;
  const parts: string[] = [];
  for (const [size, label] of [[1_000_000_000n, "Billion"], [1_000_000n, "Million"], [1_000n, "Thousand"], [1n, ""]] as const) {
    const group = Number(remainder / size);
    remainder %= size;
    if (group) parts.push(`${belowThousand(group)}${label ? ` ${label}` : ""}`);
  }
  return `${parsed < 0n ? "Minus " : ""}${parts.join(" ")}`;
}

function markdownInlineToHtml(line: string) {
  const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  return escape(line)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

export function markdownToHtml(source: string) {
  const lines = source.split(/\r?\n/);
  const output: string[] = [];
  let inList = false;
  const closeList = () => {
    if (inList) output.push("</ul>");
    inList = false;
  };
  for (const line of lines) {
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    const listItem = line.match(/^\s*[-*]\s+(.+)$/);
    if (heading) {
      closeList();
      const level = heading[1].length;
      output.push(`<h${level}>${markdownInlineToHtml(heading[2])}</h${level}>`);
    } else if (listItem) {
      if (!inList) output.push("<ul>");
      inList = true;
      output.push(`<li>${markdownInlineToHtml(listItem[1])}</li>`);
    } else if (!line.trim()) {
      closeList();
    } else {
      closeList();
      output.push(`<p>${markdownInlineToHtml(line)}</p>`);
    }
  }
  closeList();
  return `<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Markdown export</title></head>\n<body>\n${output.join("\n")}\n</body>\n</html>`;
}

export function htmlToMarkdown(source: string) {
  const parser = new DOMParser();
  const document = parser.parseFromString(source, "text/html");
  const convert = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
    if (!(node instanceof Element)) return Array.from(node.childNodes).map(convert).join("");
    const tag = node.tagName.toLowerCase();
    if (["script", "style", "iframe", "object", "svg"].includes(tag)) return "";
    const content = Array.from(node.childNodes).map(convert).join("");
    if (/^h[1-6]$/.test(tag)) return `${"#".repeat(Number(tag[1]))} ${content.trim()}\n\n`;
    if (tag === "br") return "\n";
    if (tag === "li") return `- ${content.trim()}\n`;
    if (tag === "strong" || tag === "b") return `**${content.trim()}**`;
    if (tag === "em" || tag === "i") return `*${content.trim()}*`;
    if (tag === "code") return `\`${content.trim()}\``;
    if (tag === "pre") return `\`\`\`\n${node.textContent?.trim() ?? ""}\n\`\`\`\n\n`;
    if (tag === "a") {
      const href = node.getAttribute("href")?.trim() ?? "";
      const safeHref = /^(https?:|mailto:|\/|#|\.\/|\.\.\/)/i.test(href) ? href : "";
      return safeHref ? `[${content.trim()}](${safeHref})` : content;
    }
    if (tag === "p" || tag === "div" || tag === "ul" || tag === "ol" || tag === "blockquote") return `${content.trim()}\n\n`;
    return content;
  };
  return convert(document.body).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function extractPlainTextFromHtml(source: string) {
  const document = new DOMParser().parseFromString(source, "text/html");
  const ignoredTags = new Set(["script", "style", "iframe", "object", "embed", "svg", "template", "noscript"]);
  const blockTags = new Set(["address", "article", "blockquote", "div", "h1", "h2", "h3", "h4", "h5", "h6", "li", "main", "ol", "p", "section", "table", "tr", "ul"]);
  const readNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
    if (node.nodeType !== Node.ELEMENT_NODE) return Array.from(node.childNodes).map(readNode).join("");
    const element = node as Element;
    const tag = element.tagName.toLowerCase();
    if (ignoredTags.has(tag)) return "";
    if (tag === "br") return "\n";
    const text = Array.from(element.childNodes).map(readNode).join("");
    if (tag === "td" || tag === "th") return `${text}\t`;
    return blockTags.has(tag) ? `${text}\n` : text;
  };
  return readNode(document.body)
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function transformText(toolId: string, input: string, options: Record<string, string>) {
  switch (toolId) {
    case "reading-time": {
      const words = input.trim() ? input.trim().split(/\s+/u).length : 0;
      const estimate = (rate: number) => {
        if (!words) return "0 min";
        const seconds = Math.max(1, Math.ceil(words / rate * 60));
        const minutes = Math.floor(seconds / 60);
        return minutes ? `${minutes} min ${seconds % 60} sec` : `${seconds} sec`;
      };
      return `Words: ${words}\nEstimated reading time (200 words/min): ${estimate(200)}\nEstimated speaking time (130 words/min): ${estimate(130)}\nThese times are approximate.`;
    }
    case "url-parser": {
      let url: URL;
      try { url = new URL(input.trim()); } catch { throw new Error("Enter a valid absolute URL, including https:// or another protocol."); }
      const safeUrl = new URL(url.href);
      const hasCredentials = Boolean(url.username || url.password);
      safeUrl.username = "";
      safeUrl.password = "";
      return [
        `Full URL: ${safeUrl.href}`, `Protocol: ${url.protocol}`,
        `Username: ${url.username ? "(present; hidden)" : "(none)"}`,
        `Password: ${url.password ? "(present; hidden)" : "(none)"}`,
        `Credentials: ${hasCredentials ? "redacted" : "none"}`,
        `Host: ${url.host}`, `Hostname: ${url.hostname}`,
        `Port: ${url.port || "(default)"}`, `Path: ${url.pathname}`,
        `Query: ${url.search || "(none)"}`, `Fragment: ${url.hash || "(none)"}`,
      ].join("\n");
    }
    case "html-entities": {
      if (options.mode === "decode") {
        const textarea = document.createElement("textarea");
        textarea.innerHTML = input;
        return textarea.value;
      }
      return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
    }
    case "word-counter": {
      const words = input.trim() ? input.trim().split(/\s+/u).length : 0;
      const sentences = (input.match(/[.!?]+(?=\s|$)/g) ?? []).length;
      const paragraphs = input.trim() ? input.trim().split(/\n\s*\n/).length : 0;
      const minutes = words ? Math.ceil(words / 200) : 0;
      return `Words: ${words}\nCharacters: ${input.length}\nCharacters without spaces: ${input.replace(/\s/g, "").length}\nSentences: ${sentences}\nParagraphs: ${paragraphs}\nEstimated reading time: ${minutes} min`;
    }
    case "case-converter": {
      switch (options.case ?? "title") {
        case "upper": return input.toLocaleUpperCase();
        case "lower": return input.toLocaleLowerCase();
        case "sentence": return input.toLocaleLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (value) => value.toLocaleUpperCase());
        case "title": return input.toLocaleLowerCase().replace(/(^|[\s([{])\p{L}/gu, (value) => value.toLocaleUpperCase());
        case "camel": return input.toLocaleLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean)
          .map((part, index) => index === 0 ? part : part.charAt(0).toLocaleUpperCase() + part.slice(1)).join("");
        case "snake": return input.trim().toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
        default: return input;
      }
    }
    case "text-cleaner": {
      const deduplicated = options.dedupe === "true"
        ? [...new Set(input.split(/\r?\n/))]
        : input.split(/\r?\n/);
      return deduplicated
        .map((line) => line.replace(/[ \t]+/g, " ").trim())
        .filter((line) => options.empty !== "true" || line.length > 0)
        .join("\n");
    }
    case "character-counter": {
      const codePoints = Array.from(input).length;
      return `Characters: ${input.length}\nCharacters (excluding spaces): ${input.replace(/\s/g, "").length}\nUnicode code points: ${codePoints}\nWords: ${input.trim() ? input.trim().split(/\s+/u).length : 0}`;
    }
    case "text-sorter": {
      const collator = new Intl.Collator(undefined, { sensitivity: options.caseSensitive === "true" ? "variant" : "base", numeric: true });
      const lines = input.split(/\r?\n/);
      lines.sort((left, right) => collator.compare(left, right));
      if (options.order === "descending") lines.reverse();
      return lines.join("\n");
    }
    case "text-diff-checker":
      return createLineDiff(options.original ?? "", options.updated ?? "");
    case "json-formatter": {
      let parsed: unknown;
      try {
        parsed = JSON.parse(input);
      } catch (error) {
        throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : "check the syntax."}`);
      }
      return JSON.stringify(parsed, null, options.mode === "minify" ? 0 : 2);
    }
    case "json-validator": {
      try { JSON.parse(input); } catch (error) {
        throw new Error(`Invalid JSON: ${error instanceof Error ? error.message : "check the syntax."}`);
      }
      return "Valid JSON.";
    }
    case "csv-to-json":
      return csvToJson(input);
    case "json-to-csv":
      return jsonToCsv(input);
    case "markdown-to-html":
      return markdownToHtml(input);
    case "html-to-markdown":
      return htmlToMarkdown(input);
    case "jwt-decoder": {
      const parts = input.trim().split(".");
      if (parts.length !== 3) throw new Error("Enter a JWT with header, payload, and signature sections.");
      try {
        const header = JSON.parse(decodeBase64Url(parts[0]));
        const payload = JSON.parse(decodeBase64Url(parts[1]));
        return `Header:\n${JSON.stringify(header, null, 2)}\n\nPayload:\n${JSON.stringify(payload, null, 2)}\n\nSignature: not verified. Decoding a JWT does not validate its authenticity.`;
      } catch {
        throw new Error("The JWT header or payload is not valid Base64URL-encoded JSON.");
      }
    }
    case "password-generator":
      return generatePasswords(options);
    case "color-converter":
      return convertHexColor(input);
    case "timestamp-converter":
      return convertTimestamp(input, options.mode ?? "to-date");
    case "number-to-words":
      return numberToWords(input);
    case "base64-text": {
      if (options.mode === "decode") {
        try {
          const bytes = Uint8Array.from(atob(input.trim()), (character) => character.charCodeAt(0));
          return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        } catch {
          throw new Error("Enter valid Base64-encoded UTF-8 text.");
        }
      }
      const bytes = new TextEncoder().encode(input);
      let binary = "";
      bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
      return btoa(binary);
    }
    case "url-encoder":
      if (options.mode === "decode") {
        try {
          return decodeURIComponent(input);
        } catch {
          throw new Error("The input contains invalid URL encoding.");
        }
      }
      return encodeURIComponent(input);
    default:
      return input;
  }
}

export function createMarkdownBlocks(source: string) {
  return source.split(/\r?\n/).map((line, index) => {
    if (line.startsWith("### ")) return { key: index, kind: "h3", text: line.slice(4) };
    if (line.startsWith("## ")) return { key: index, kind: "h2", text: line.slice(3) };
    if (line.startsWith("# ")) return { key: index, kind: "h1", text: line.slice(2) };
    if (line.startsWith("- ") || line.startsWith("* ")) return { key: index, kind: "li", text: line.slice(2) };
    if (!line.trim()) return { key: index, kind: "space", text: "" };
    return { key: index, kind: "p", text: line };
  });
}
