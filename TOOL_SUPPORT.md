# VexaKit tool support

## Inventory and verification status

The current source registry contains 101 tools: 20 PDF, 15 image, 16 document, 20 developer, 20 calculator, 2 video, and 8 audio tools. All listed tools have a local processing path in the source code; this does not mean every codec, file variant, device, or edge case has been verified. The JPG-to-PDF workflow now uses one selected A4/Letter page size and one selected portrait/landscape orientation for every image, fitting each image proportionally within the same page frame.

TypeScript type-checking passed during this review. The automated test runner and fresh production build could not be run in this Linux review container because the supplied dependency archive does not contain Rollup's Linux native optional package. The project archive intentionally excludes `node_modules`; run `npm ci`, `npm test`, and `npm run build` on the deployment/build environment before publishing. Do not treat the old generated `dist/` folder from the supplied archive as current.

No external API key, backend, account, or paid processing API is required. File processing is designed to stay in the browser.

## PDF — 20 tools

Merge, split, delete pages, organize pages, crop, edit metadata, compare selectable text, optimize, convert to grayscale, add text, typed signature, rotate, page numbers, watermark, convert to JPG/PNG, extract text, count pages, convert to Word, and JPG to PDF.

PDF inputs show a rendered page preview with navigation, zoom, and up to 20 thumbnails. PDF optimization re-saves and reports the measured size change; it does not recompress embedded images and may produce a larger file. Grayscale conversion rasterizes pages, so text selection and vector quality are lost. PDF text overlays do not edit existing text. The typed signature is visual text, not a cryptographic signature. Page cropping changes the visible crop box and does not erase hidden content. PDF-to-Word extracts selectable text into a basic DOCX; scanned pages, complex layout, tables, and fonts are not preserved. OCR, encryption, and password-protected operations are not included.

## Images — 15 tools

Compress, resize, convert, crop, rotate/flip, grayscale, watermark, blur, filters, favicon generation, color picking, metadata report, image to PDF, image to Base64, and Base64 to image.

Supported raster input formats are PNG, JPEG, WebP, and BMP. Processing uses browser decoding and Canvas; image metadata reports do not read embedded EXIF/IPTC camera or location tags. Image compression re-encodes to WebP and reports actual sizes; simple images can become larger. Favicon output contains center-cropped square PNGs at 16, 32, 48, 180, 192, and 512 pixels.

## Documents — 16 tools

Word and character counters, case conversion, text cleaning, line diff, sorting, text-to-DOCX, Markdown-to-HTML, HTML-to-Markdown, text-to-PDF, HTML-to-PDF, DOCX-to-PDF, XLSX preview, XLSX-to-PDF, Markdown preview, and reading-time estimate.

Text input is capped at 1 MB (text-to-PDF at 200,000 characters). Reading and speaking times are estimates based on fixed average rates. DOCX-to-PDF extracts paragraph text only; images, table layout, styles, and embedded fonts are not preserved. XLSX tools support `.xlsx` and the first worksheet only; the preview is capped at 1,000 rows and 50 columns. XLSX-to-PDF exports plain text, not spreadsheet formatting, formulas, charts, or other sheets. The PDF generator uses a standard built-in font and reports unsupported characters.

## Developer — 20 tools

JSON format/validation, CSV-to-JSON, JSON-to-CSV, XML/HTML/CSS/JavaScript formatters, Base64 and URL encode/decode, SHA-256/SHA-512 hashes, UUID generation, regex testing, JWT decoding, password generation, color conversion, timestamp conversion, QR generation, URL parsing, and HTML entity encode/decode.

The regex tool tests JavaScript regular-expression syntax in a short-lived worker; it does not execute supplied JavaScript. JWT decoding does not verify signatures. HTML formatting formats source but does not execute it. URL parsing requires an absolute URL and hides any supplied password in its report. HTML entity decoding uses the browser's built-in HTML parser; it does not execute scripts.

## Calculators — 20 tools

Percentage, adult BMI estimate, EMI estimate, simple interest, compound interest, time arithmetic, scientific operations, GST, discount, age, date difference, general unit conversion, dedicated temperature/length/weight/area/storage/volume/speed conversion, and number to words.

Inputs are validated and invalid or out-of-range results are rejected. BMI is an adult screening estimate, not a diagnosis; EMI and interest outputs are estimates. Calculators do not replace professional, financial, or medical advice.

## Video — 2 tools; Audio — 8 tools

Video tools capture a thumbnail or export timestamped JPG frames into a ZIP. Audio tools trim or merge locally decoded audio into uncompressed 16-bit PCM WAV, convert supported audio to WAV, reduce audio to mono 8-bit PCM, adjust volume or playback speed, record microphone audio, or report decoded technical properties. The speed adjustment also changes pitch. Compression can reduce quality and may produce a larger file; output sizes are measured. Merging follows the displayed file order and is limited to 10 files and 100 MB combined input. Audio metadata does not include embedded artist, album, or artwork tags. Microphone recording requires browser permission and HTTPS, is limited to five minutes, and uses a browser-supported recording format.

Video and audio decoding depends on codecs available in the browser and operating system. Video frame extraction is limited to 120 frames; audio operations are memory-limited and WAV output may be larger than its inputs. Video transcoding, GIF conversion, waveform editing, and OCR are not included.

## Search and common conversion terms

The existing 101-tool library already includes both **PDF to JPG** and **JPG to PDF** (the latter also accepts PNG and WebP images). Search recognizes common alternate phrases such as JPEG to PDF, PNG to PDF, JPG to JPEG, JPG to PNG, PDF to image, DOCX to PDF, and reduce PDF size. A live suggestion list appears as the user types (including short prefixes such as `j`), and selecting a suggestion opens its tool. Search is case-insensitive, tolerates small typing mistakes in result filtering, and searches across categories. Alternate phrases are search aliases for existing tools, not separate conversion engines.

## Project-wide limits and launch notes

- Processing is browser-only; there is no backend, upload service, account, API key, or external processing API.
- Files stay on the device. Browser memory and codec support still limit which files can be processed.
- PDF/media libraries and other large dependencies are loaded only when their tools are used. Offline access to lazy-loaded libraries requires loading them once while online.
- Smart TV compatibility is not certified; PWA installation and offline behavior vary by browser and operating system.
- Reliable OCR, faithful Office layout conversion, password-protected PDF operations, advanced PDF editing, and video/audio transcoding remain unsupported and are not represented as working features.
- Build and test the current source before deployment. The GitHub Actions workflow reads the Pages base URL and supplies it to the build for canonical metadata and sitemap generation.
