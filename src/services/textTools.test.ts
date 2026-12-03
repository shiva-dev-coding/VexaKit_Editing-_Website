import { describe, expect, it } from "vitest";
import { csvToJson, parseCsv, transformText } from "./textTools";

describe("CSV parsing and conversion", () => {
  it("preserves commas, escaped quotes, and line breaks inside quoted fields", () => {
    const input = 'name,notes\r\n"Asha, K","Said ""hello"""\r\nMohan,"first line\nsecond line"';

    expect(JSON.parse(csvToJson(input))).toEqual([
      { name: "Asha, K", notes: 'Said "hello"' },
      { name: "Mohan", notes: "first line\nsecond line" },
    ]);
  });

  it("fills missing fields with an empty value and rejects data beyond the header", () => {
    expect(JSON.parse(csvToJson("name,city\nAsha"))).toEqual([{ name: "Asha", city: "" }]);
    expect(() => csvToJson("name\nAsha,Delhi")).toThrow(/more values/i);
  });

  it.each([
    ['name,notes\nAsha,"unfinished', /unclosed quoted field/i],
    ["name,notes\nAs\"ha,Delhi", /quote must start/i],
    ['name,notes\nAsha,"Delhi"x', /unexpected content/i],
    ["name,name\nAsha,Delhi", /column names must be unique/i],
  ])("rejects malformed or ambiguous CSV: %s", (input, message) => {
    expect(() => csvToJson(input)).toThrow(message);
  });

  it("handles a byte-order mark and empty input rows", () => {
    expect(parseCsv("\uFEFFname,city\r\n\r\nAsha,Delhi")).toEqual([
      ["name", "city"],
      ["Asha", "Delhi"],
    ]);
  });
});

describe("text transformations", () => {
  it("formats or minifies valid JSON and surfaces invalid JSON", () => {
    expect(transformText("json-formatter", '{"a":1}', { mode: "minify" })).toBe('{"a":1}');
    expect(transformText("json-formatter", '{"a":1}', {})).toBe('{\n  "a": 1\n}');
    expect(() => transformText("json-formatter", "{", {})).toThrow(/invalid json/i);
  });

  it("preserves non-Latin letters in camel and snake case conversion", () => {
    expect(transformText("case-converter", "नमस्ते दुनिया", { case: "camel" })).toBe("नमस्तेदुनिया");
    expect(transformText("case-converter", "नमस्ते दुनिया", { case: "snake" })).toBe("नमस्ते_दुनिया");
  });

  it("round-trips Unicode through Base64", () => {
    const encoded = transformText("base64-text", "नमस्ते 🌍", { mode: "encode" });
    expect(transformText("base64-text", encoded, { mode: "decode" })).toBe("नमस्ते 🌍");
    expect(() => transformText("base64-text", "%%%=", { mode: "decode" })).toThrow(/valid base64/i);
  });

  it("quotes CSV values and escapes embedded double quotes", () => {
    expect(transformText("json-to-csv", '[{"name":"Asha, K","note":"said \\"hello\\""}]', {}))
      .toBe('name,note\r\n"Asha, K","said ""hello"""');
  });

  it("reports line additions and removals and enforces the diff limit", () => {
    const diff = transformText("text-diff-checker", "", { original: "one\nold", updated: "one\nnew" });
    expect(diff).toContain("- old");
    expect(diff).toContain("+ new");
    expect(() => transformText("text-diff-checker", "", {
      original: Array(501).fill("a").join("\n"),
      updated: "a",
    })).toThrow(/500 lines/i);
  });

  it("decodes JWT content without claiming signature verification", () => {
    const decoded = transformText("jwt-decoder", "eyJhbGciOiJub25lIn0.eyJzdWIiOiIxMjMifQ.signature", {});
    expect(decoded).toContain('"alg": "none"');
    expect(decoded).toContain('"sub": "123"');
    expect(decoded).toContain("Signature: not verified.");
  });

  it("generates passwords with each selected character class", () => {
    const password = transformText("password-generator", "", {
      length: "24",
      lower: "true",
      upper: "true",
      numbers: "true",
      symbols: "true",
    });
    expect(password).toHaveLength(24);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[A-Z]/);
    expect(password).toMatch(/\d/);
    expect(password).toMatch(/[!@#$%^&*()[\]{}?_=+-]/);
  });
});


describe("additional local text tools", () => {
  it("estimates reading and speaking time", () => {
    const result = transformText("reading-time", Array(200).fill("word").join(" "), {});
    expect(result).toContain("Words: 200");
    expect(result).toContain("reading time (200 words/min): 1 min 0 sec");
  });

  it("parses URL components without exposing a supplied password", () => {
    const result = transformText("url-parser", "https://user:secret@example.com:8443/a?x=1#top", {});
    expect(result).toContain("Protocol: https:");
    expect(result).toContain("Hostname: example.com");
    expect(result).toContain("Path: /a");
    expect(result).toContain("Password: (present; hidden)");
    expect(result).not.toContain("secret");
    expect(() => transformText("url-parser", "not a URL", {})).toThrow(/absolute URL/i);
  });

  it("encodes HTML special characters", () => {
    expect(transformText("html-entities", '<p>Tom & Jerry "rocks"</p>', {})).toBe("&lt;p&gt;Tom &amp; Jerry &quot;rocks&quot;&lt;/p&gt;");
  });
});
