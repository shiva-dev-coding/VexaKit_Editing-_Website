import { readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const outputDirectory = fileURLToPath(new URL("../dist/", import.meta.url));
const indexPath = path.join(outputDirectory, "index.html");
const robotsPath = path.join(outputDirectory, "robots.txt");
const sitemapPath = path.join(outputDirectory, "sitemap.xml");
const robots = ["User-agent: *", "Allow: /", ""].join("\n");
const siteSetting = process.env.VEXAKIT_SITE_URL?.trim();
let html = await readFile(indexPath, "utf8");

html = html
  .replace(/\s*<link rel="canonical" href="[^"]*"\s*\/?>/gi, "")
  .replace(/\s*<meta property="og:url" content="[^"]*"\s*\/?>/gi, "");

if (!siteSetting) {
  await writeFile(robotsPath, robots);
  await rm(sitemapPath, { force: true });
  await writeFile(indexPath, html);
  console.warn("VEXAKIT_SITE_URL is not set; canonical metadata and sitemap.xml were omitted. Set it before production deployment.");
} else {
  let siteUrl;
  try {
    siteUrl = new URL(siteSetting);
  } catch {
    throw new Error("VEXAKIT_SITE_URL must be an absolute HTTPS site URL.");
  }
  if (siteUrl.protocol !== "https:" || siteUrl.username || siteUrl.password || siteUrl.search || siteUrl.hash) {
    throw new Error("VEXAKIT_SITE_URL must use HTTPS and must not contain credentials, query parameters, or a fragment.");
  }

  siteUrl.pathname = `${siteUrl.pathname.replace(/\/+$/, "")}/`;
  const canonicalUrl = siteUrl.href;
  const escapeXml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const escapeHtml = (value) => escapeXml(value).replace(/"/g, "&quot;");
  const metadata = `\n    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`;
  if (!html.includes("</head>")) throw new Error("Could not add SEO metadata because dist/index.html has no closing head tag.");
  html = html.replace("</head>", `${metadata}\n  </head>`);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${escapeXml(canonicalUrl)}</loc></url>\n</urlset>\n`;
  await writeFile(robotsPath, `${robots}Sitemap: ${new URL("sitemap.xml", siteUrl).href}\n`);
  await writeFile(sitemapPath, sitemap);
  await writeFile(indexPath, html);
}
