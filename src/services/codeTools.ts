export type CodeFormat = "html" | "css" | "javascript";

export async function formatCode(input: string, format: CodeFormat) {
  if (!input.trim()) throw new Error("Paste source code to format.");
  if (input.length > 1_000_000) throw new Error("Source code is limited to 1 MB.");
  const prettier = await import("prettier/standalone");
  if (format === "html") {
    const plugin = await import("prettier/plugins/html");
    return prettier.format(input, { parser: "html", plugins: [plugin], printWidth: 100 });
  }
  if (format === "css") {
    const plugin = await import("prettier/plugins/postcss");
    return prettier.format(input, { parser: "css", plugins: [plugin], printWidth: 100 });
  }
  const [babel, estree] = await Promise.all([
    import("prettier/plugins/babel"),
    import("prettier/plugins/estree"),
  ]);
  return prettier.format(input, { parser: "babel", plugins: [babel, estree], printWidth: 100 });
}

export function formatXml(input: string) {
  if (!input.trim()) throw new Error("Paste XML to format.");
  if (input.length > 1_000_000) throw new Error("XML input is limited to 1 MB.");
  const document = new DOMParser().parseFromString(input, "application/xml");
  if (document.getElementsByTagName("parsererror").length) {
    throw new Error("The XML is invalid. Check tag names, nesting, and quoted attributes.");
  }
  const render = (node: Node, depth: number, indentChildren: boolean): string => {
    const prefix = indentChildren ? "  ".repeat(depth) : "";
    if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node as Element;
      const attributes = Array.from(element.attributes)
        .map((attribute) => ` ${attribute.name}="${escapeXmlAttribute(attribute.value)}"`)
        .join("");
      const children = Array.from(element.childNodes);
      if (!children.length) return `${prefix}<${element.tagName}${attributes}/>`;
      const hasSignificantText = children.some((child) =>
        child.nodeType === Node.TEXT_NODE && Boolean(child.textContent?.trim()),
      );
      if (!hasSignificantText && children.some((child) => child.nodeType === Node.ELEMENT_NODE)) {
        return `${prefix}<${element.tagName}${attributes}>\n${children
          .filter((child) => !(child.nodeType === Node.TEXT_NODE && !child.textContent?.trim()))
          .map((child) => render(child, depth + 1, true))
          .join("\n")}\n${prefix}</${element.tagName}>`;
      }
      return `${prefix}<${element.tagName}${attributes}>${children.map((child) => render(child, depth + 1, false)).join("")}</${element.tagName}>`;
    }
    if (node.nodeType === Node.TEXT_NODE) return escapeXmlText(node.textContent ?? "");
    if (node.nodeType === Node.CDATA_SECTION_NODE) return `<![CDATA[${node.textContent ?? ""}]]>`;
    if (node.nodeType === Node.COMMENT_NODE) return `${prefix}<!--${node.textContent ?? ""}-->`;
    if (node.nodeType === Node.PROCESSING_INSTRUCTION_NODE) return `${prefix}<?${node.nodeName} ${node.nodeValue ?? ""}?>`;
    return "";
  };
  const declaration = /^\s*<\?xml\b[^?]*\?>/i.test(input) ? '<?xml version="1.0" encoding="UTF-8"?>\n' : "";
  const root = document.documentElement;
  return `${declaration}${render(root, 0, true)}`;
}

function escapeXmlText(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeXmlAttribute(value: string) {
  return escapeXmlText(value).replace(/"/g, "&quot;").replace(/\r/g, "&#13;").replace(/\n/g, "&#10;");
}
