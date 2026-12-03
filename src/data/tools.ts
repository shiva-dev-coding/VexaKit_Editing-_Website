import {
  AudioLines,
  Binary,
  Braces,
  Calculator,
  CaseSensitive,
  ChartNoAxesColumn,
  Clapperboard,
  Clock3,
  Combine,
  Crop,
  FileImage,
  FileOutput,
  FileText,
  FileType,
  Hash,
  Image,
  Layers,
  Maximize2,
  Mic,
  QrCode,
  Regex,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Split,
  Trash2,
  WandSparkles,
  WholeWord,
  Workflow,
  Volume2,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory =
  | "PDF"
  | "Images"
  | "Documents"
  | "Video"
  | "Audio"
  | "Developer"
  | "Calculators";

export type ToolKind =
  | "pdf"
  | "image"
  | "text"
  | "developer"
  | "calculator"
  | "media"
  | "document";

export interface ToolDefinition {
  id: string;
  name: string;
  category: ToolCategory;
  kind: ToolKind;
  description: string;
  icon: LucideIcon;
  accept?: string;
  multiple?: boolean;
  featured?: boolean;
}

const rasterImages = "image/jpeg,image/png,image/webp,image/bmp,.jpg,.jpeg,.png,.webp,.bmp";

export const categories: { name: ToolCategory; icon: LucideIcon }[] = [
  { name: "PDF", icon: FileText },
  { name: "Images", icon: Image },
  { name: "Documents", icon: FileType },
  { name: "Video", icon: Clapperboard },
  { name: "Audio", icon: AudioLines },
  { name: "Developer", icon: Braces },
  { name: "Calculators", icon: Calculator },
];

export const tools: ToolDefinition[] = [
  { id: "merge-pdf", name: "Merge PDF", category: "PDF", kind: "pdf", description: "Combine PDF files in the exact order you choose.", icon: Combine, accept: "application/pdf,.pdf", multiple: true, featured: true },
  { id: "split-pdf", name: "Split PDF", category: "PDF", kind: "pdf", description: "Extract selected pages into a downloadable PDF.", icon: Split, accept: "application/pdf,.pdf", featured: true },
  { id: "delete-pdf-pages", name: "Delete PDF pages", category: "PDF", kind: "pdf", description: "Remove selected pages and save the remaining pages as a new PDF.", icon: Trash2, accept: "application/pdf,.pdf" },
  { id: "organize-pdf", name: "Organize PDF pages", category: "PDF", kind: "pdf", description: "Reorder every page by entering its new page sequence.", icon: Layers, accept: "application/pdf,.pdf" },
  { id: "crop-pdf", name: "Crop PDF", category: "PDF", kind: "pdf", description: "Adjust the visible crop box on every page without deleting hidden content.", icon: Crop, accept: "application/pdf,.pdf" },
  { id: "pdf-metadata", name: "PDF metadata editor", category: "PDF", kind: "pdf", description: "Update PDF title, author, subject, and keywords.", icon: FileText, accept: "application/pdf,.pdf" },
  { id: "compare-pdf", name: "Compare PDF text", category: "PDF", kind: "pdf", description: "Compare selectable text and page counts in two PDFs.", icon: Workflow, accept: "application/pdf,.pdf", multiple: true },
  { id: "compress-pdf", name: "PDF optimizer", category: "PDF", kind: "pdf", description: "Re-save a PDF with compact object streams and report the actual size change.", icon: Zap, accept: "application/pdf,.pdf" },
  { id: "grayscale-pdf", name: "PDF grayscale converter", category: "PDF", kind: "pdf", description: "Rasterize pages into grayscale images. Selectable text and vector quality are not preserved.", icon: WandSparkles, accept: "application/pdf,.pdf" },
  { id: "edit-pdf", name: "Add text to PDF", category: "PDF", kind: "pdf", description: "Place a new text annotation on a selected page. Existing PDF text is not edited.", icon: FileText, accept: "application/pdf,.pdf" },
  { id: "sign-pdf", name: "Sign PDF", category: "PDF", kind: "pdf", description: "Place a visible typed signature on a selected page; this is not a cryptographic signature.", icon: ShieldCheck, accept: "application/pdf,.pdf" },
  { id: "rotate-pdf", name: "Rotate PDF", category: "PDF", kind: "pdf", description: "Rotate every page by 90, 180 or 270 degrees.", icon: RotateCw, accept: "application/pdf,.pdf" },
  { id: "number-pdf", name: "Add PDF page numbers", category: "PDF", kind: "pdf", description: "Stamp page numbers onto a copy of your document.", icon: Hash, accept: "application/pdf,.pdf" },
  { id: "watermark-pdf", name: "Add PDF watermark", category: "PDF", kind: "pdf", description: "Add a light text watermark to every page.", icon: ShieldCheck, accept: "application/pdf,.pdf" },
  { id: "pdf-to-jpg", name: "PDF to JPG", category: "PDF", kind: "pdf", description: "Render PDF pages as JPG images and download them together.", icon: FileImage, accept: "application/pdf,.pdf", featured: true },
  { id: "pdf-to-png", name: "PDF to PNG", category: "PDF", kind: "pdf", description: "Render PDF pages as PNG images and download them together.", icon: FileImage, accept: "application/pdf,.pdf" },
  { id: "pdf-to-text", name: "PDF to text", category: "PDF", kind: "pdf", description: "Extract selectable text from a PDF. Scanned pages need OCR.", icon: FileText, accept: "application/pdf,.pdf" },
  { id: "pdf-page-counter", name: "PDF page counter", category: "PDF", kind: "pdf", description: "Count the pages in a PDF and download a text report.", icon: WholeWord, accept: "application/pdf,.pdf" },
  { id: "pdf-to-word", name: "PDF to Word", category: "PDF", kind: "pdf", description: "Extract selectable text into a basic DOCX. Complex layouts and scanned pages are not preserved.", icon: FileText, accept: "application/pdf,.pdf" },
  { id: "jpg-to-pdf", name: "JPG to PDF", category: "PDF", kind: "pdf", description: "Turn one or more images into a multi-page PDF.", icon: FileOutput, accept: "image/jpeg,.jpg,.jpeg,image/png,.png,image/webp,.webp", multiple: true },

  { id: "compress-image", name: "Image compressor", category: "Images", kind: "image", description: "Compress an image and compare the real file sizes.", icon: Zap, accept: rasterImages, featured: true },
  { id: "resize-image", name: "Image resizer", category: "Images", kind: "image", description: "Resize an image to exact pixel dimensions.", icon: Maximize2, accept: rasterImages },
  { id: "convert-image", name: "Image converter", category: "Images", kind: "image", description: "Convert images to PNG, JPEG or WebP.", icon: Workflow, accept: rasterImages },
  { id: "crop-image", name: "Image cropper", category: "Images", kind: "image", description: "Crop an image using precise pixel coordinates.", icon: Crop, accept: rasterImages },
  { id: "rotate-image", name: "Rotate or flip image", category: "Images", kind: "image", description: "Rotate, mirror or flip an image without uploading it.", icon: RotateCw, accept: rasterImages },
  { id: "grayscale-image", name: "Image grayscale", category: "Images", kind: "image", description: "Create a grayscale copy of an image.", icon: WandSparkles, accept: rasterImages },
  { id: "watermark-image", name: "Image watermark", category: "Images", kind: "image", description: "Stamp custom text onto an image and download a PNG copy.", icon: ShieldCheck, accept: rasterImages },
  { id: "blur-image", name: "Image blur", category: "Images", kind: "image", description: "Apply a controllable Canvas blur effect to an image.", icon: WandSparkles, accept: rasterImages },
  { id: "image-filters", name: "Image filters", category: "Images", kind: "image", description: "Apply vivid, warm, cool, vintage, or grayscale Canvas filters.", icon: Sparkles, accept: rasterImages },
  { id: "favicon-generator", name: "Favicon generator", category: "Images", kind: "image", description: "Create a ZIP of common square PNG favicon sizes from an image.", icon: FileImage, accept: rasterImages },
  { id: "color-picker", name: "Image color picker", category: "Images", kind: "image", description: "Click a pixel in your image to read its HEX, RGB, and HSL color.", icon: Workflow, accept: rasterImages },
  { id: "image-metadata", name: "Image metadata viewer", category: "Images", kind: "image", description: "Inspect local image format, dimensions, file size, and timestamps.", icon: FileImage, accept: rasterImages },
  { id: "image-to-pdf", name: "Image to PDF", category: "Images", kind: "image", description: "Arrange images as pages in one PDF document.", icon: FileOutput, accept: rasterImages, multiple: true },
  { id: "image-to-base64", name: "Image to Base64", category: "Images", kind: "image", description: "Create a data URL from an image file locally.", icon: Binary, accept: rasterImages },
  { id: "base64-to-image", name: "Base64 to image", category: "Images", kind: "image", description: "Decode an image data URL and save the image.", icon: FileImage },

  { id: "word-counter", name: "Word counter", category: "Documents", kind: "text", description: "Count words, characters, sentences and estimated reading time.", icon: WholeWord, featured: true },
  { id: "character-counter", name: "Character counter", category: "Documents", kind: "text", description: "Count characters, visible Unicode characters, and words.", icon: WholeWord },
  { id: "case-converter", name: "Case converter", category: "Documents", kind: "text", description: "Convert text between common letter cases.", icon: CaseSensitive },
  { id: "text-cleaner", name: "Text cleaner", category: "Documents", kind: "text", description: "Remove duplicate lines and tidy extra whitespace.", icon: Sparkles },
  { id: "text-diff-checker", name: "Text diff checker", category: "Documents", kind: "text", description: "Compare two texts line by line and show additions and removals.", icon: FileText },
  { id: "text-sorter", name: "Text sorter", category: "Documents", kind: "text", description: "Sort lines alphabetically with natural number ordering.", icon: FileText },
  { id: "text-to-docx", name: "Text to DOCX", category: "Documents", kind: "text", description: "Create a real Word document from plain text lines.", icon: FileOutput },
  { id: "markdown-to-html", name: "Markdown to HTML", category: "Documents", kind: "text", description: "Convert a safe Markdown subset to an HTML file.", icon: FileText },
  { id: "html-to-markdown", name: "HTML to Markdown", category: "Documents", kind: "text", description: "Convert common HTML text elements to Markdown locally.", icon: FileText },
  { id: "text-to-pdf", name: "Text to PDF", category: "Documents", kind: "text", description: "Create a paginated PDF from plain text using a standard built-in font.", icon: FileOutput },
  { id: "html-to-pdf", name: "HTML to PDF", category: "Documents", kind: "text", description: "Extract safe HTML text into a basic paginated PDF; styling and images are not preserved.", icon: FileOutput },
  { id: "word-to-pdf", name: "Word to PDF", category: "Documents", kind: "document", description: "Convert DOCX text into a basic PDF. Complex layout, images, tables, and fonts are not preserved.", icon: FileOutput, accept: ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  { id: "excel-viewer", name: "Excel viewer", category: "Documents", kind: "document", description: "Preview the first worksheet of a local XLSX file in a sandboxed table.", icon: FileType, accept: ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  { id: "excel-to-pdf", name: "Excel to PDF", category: "Documents", kind: "document", description: "Export the first worksheet of an XLSX file as a basic text PDF.", icon: FileOutput, accept: ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  { id: "json-formatter", name: "JSON formatter", category: "Developer", kind: "developer", description: "Validate, pretty-print or minify JSON.", icon: Braces, featured: true },
  { id: "json-validator", name: "JSON validator", category: "Developer", kind: "developer", description: "Check JSON syntax and report parse errors.", icon: Braces },
  { id: "csv-to-json", name: "CSV to JSON", category: "Developer", kind: "developer", description: "Convert a header-based CSV into a JSON array.", icon: Layers },
  { id: "json-to-csv", name: "JSON to CSV", category: "Developer", kind: "developer", description: "Convert an array of JSON objects to quoted CSV.", icon: Layers },
  { id: "xml-formatter", name: "XML formatter", category: "Developer", kind: "developer", description: "Validate XML and format it with readable indentation.", icon: Braces },
  { id: "html-formatter", name: "HTML formatter", category: "Developer", kind: "developer", description: "Format HTML using a browser-compatible Prettier parser.", icon: Braces },
  { id: "css-formatter", name: "CSS formatter", category: "Developer", kind: "developer", description: "Format CSS using a browser-compatible Prettier parser.", icon: Braces },
  { id: "javascript-formatter", name: "JavaScript formatter", category: "Developer", kind: "developer", description: "Format JavaScript using a browser-compatible Prettier parser.", icon: Braces },
  { id: "markdown-preview", name: "Markdown preview", category: "Documents", kind: "text", description: "Preview basic Markdown safely as formatted text.", icon: FileText },
  { id: "reading-time", name: "Reading time calculator", category: "Documents", kind: "text", description: "Estimate reading and speaking time from a text passage.", icon: Clock3 },
  { id: "base64-text", name: "Base64 encoder", category: "Developer", kind: "developer", description: "Encode or decode UTF-8 text with Base64.", icon: Binary },
  { id: "url-encoder", name: "URL encoder", category: "Developer", kind: "developer", description: "Encode or decode URL components.", icon: Workflow },
  { id: "hash-generator", name: "SHA hash generator", category: "Developer", kind: "developer", description: "Generate SHA-256 or SHA-512 digests in this browser.", icon: Hash },
  { id: "uuid-generator", name: "UUID generator", category: "Developer", kind: "developer", description: "Create cryptographically random UUID v4 values.", icon: Sparkles },
  { id: "regex-tester", name: "Regex tester", category: "Developer", kind: "developer", description: "Test a JavaScript regular expression against sample text.", icon: Regex },
  { id: "jwt-decoder", name: "JWT decoder", category: "Developer", kind: "developer", description: "Decode JWT header and payload without claiming to verify signatures.", icon: Braces },
  { id: "password-generator", name: "Password generator", category: "Developer", kind: "developer", description: "Generate secure random passwords locally with browser crypto.", icon: ShieldCheck },
  { id: "color-converter", name: "Color converter", category: "Developer", kind: "developer", description: "Convert hexadecimal colors to RGB and HSL values.", icon: Workflow },
  { id: "timestamp-converter", name: "Unix timestamp converter", category: "Developer", kind: "developer", description: "Convert Unix seconds or milliseconds to date and back.", icon: Clock3 },
  { id: "qr-generator", name: "QR code generator", category: "Developer", kind: "developer", description: "Create and download a QR code from text or a URL.", icon: QrCode },
  { id: "url-parser", name: "URL parser", category: "Developer", kind: "developer", description: "Break an absolute URL into its protocol, host, path, query, and fragment.", icon: Workflow },
  { id: "html-entities", name: "HTML entity encoder / decoder", category: "Developer", kind: "developer", description: "Encode special characters as HTML entities or decode entities to readable text.", icon: Braces },

  { id: "percentage-calculator", name: "Percentage calculator", category: "Calculators", kind: "calculator", description: "Calculate a percentage or percentage change.", icon: ChartNoAxesColumn },
  { id: "bmi-calculator", name: "BMI calculator", category: "Calculators", kind: "calculator", description: "Estimate adult BMI from height and weight.", icon: Calculator },
  { id: "emi-calculator", name: "EMI calculator", category: "Calculators", kind: "calculator", description: "Estimate monthly loan instalments and total interest.", icon: Calculator },
  { id: "simple-interest-calculator", name: "Simple interest calculator", category: "Calculators", kind: "calculator", description: "Calculate simple interest and total amount from principal, rate, and time.", icon: Calculator },
  { id: "compound-interest-calculator", name: "Compound interest calculator", category: "Calculators", kind: "calculator", description: "Estimate compound interest with selectable compounding frequency.", icon: Calculator },
  { id: "time-calculator", name: "Time calculator", category: "Calculators", kind: "calculator", description: "Add or subtract hours, minutes, and seconds.", icon: Clock3 },
  { id: "scientific-calculator", name: "Scientific calculator", category: "Calculators", kind: "calculator", description: "Calculate roots, powers, trigonometric functions, and logarithms.", icon: Calculator },
  { id: "gst-calculator", name: "GST calculator", category: "Calculators", kind: "calculator", description: "Add GST to a base amount or extract GST from an inclusive total.", icon: Calculator },
  { id: "discount-calculator", name: "Discount calculator", category: "Calculators", kind: "calculator", description: "Calculate the discount savings and final price.", icon: ChartNoAxesColumn },
  { id: "age-calculator", name: "Age calculator", category: "Calculators", kind: "calculator", description: "Calculate age in years, months and days.", icon: Clock3 },
  { id: "date-calculator", name: "Date calculator", category: "Calculators", kind: "calculator", description: "Calculate the exact number of calendar days between two dates.", icon: Clock3 },
  { id: "unit-converter", name: "Unit converter", category: "Calculators", kind: "calculator", description: "Convert common length, mass, temperature, area, storage, volume, and speed units.", icon: Workflow },
  { id: "temperature-converter", name: "Temperature converter", category: "Calculators", kind: "calculator", description: "Convert Celsius, Fahrenheit, and Kelvin.", icon: Workflow },
  { id: "length-converter", name: "Length converter", category: "Calculators", kind: "calculator", description: "Convert metric and imperial length units.", icon: Workflow },
  { id: "weight-converter", name: "Weight converter", category: "Calculators", kind: "calculator", description: "Convert kilograms, grams, pounds, and ounces.", icon: Workflow },
  { id: "area-converter", name: "Area converter", category: "Calculators", kind: "calculator", description: "Convert square units, hectares, and acres.", icon: Workflow },
  { id: "storage-converter", name: "Data storage converter", category: "Calculators", kind: "calculator", description: "Convert decimal and binary data storage units.", icon: Binary },
  { id: "volume-converter", name: "Volume converter", category: "Calculators", kind: "calculator", description: "Convert liters, gallons, and cubic meters.", icon: Workflow },
  { id: "speed-converter", name: "Speed converter", category: "Calculators", kind: "calculator", description: "Convert meters per second, kilometers per hour, miles per hour, and knots.", icon: Workflow },
  { id: "number-to-words", name: "Number to words", category: "Calculators", kind: "text", description: "Spell out whole numbers in English up to 999,999,999,999.", icon: WholeWord },

  { id: "video-thumbnail", name: "Video thumbnail", category: "Video", kind: "media", description: "Capture a frame from a browser-supported video file.", icon: Clapperboard, accept: "video/*" },
  { id: "video-to-frames", name: "Video to frames", category: "Video", kind: "media", description: "Extract timestamped JPG frames from a browser-decodable video into a ZIP.", icon: Clapperboard, accept: "video/*" },
  { id: "audio-trim-wav", name: "Audio cutter / trimmer to WAV", category: "Audio", kind: "media", description: "Cut a selected audio range and export uncompressed WAV.", icon: AudioLines, accept: "audio/*" },
  { id: "audio-merger", name: "Audio merger to WAV", category: "Audio", kind: "media", description: "Join two or more browser-decodable audio files in order as WAV.", icon: AudioLines, accept: "audio/*", multiple: true },
  { id: "audio-metadata", name: "Audio metadata viewer", category: "Audio", kind: "media", description: "Inspect decoded duration, sample rate, channels, and estimated bitrate.", icon: AudioLines, accept: "audio/*" },
  { id: "audio-converter", name: "Audio converter to WAV", category: "Audio", kind: "media", description: "Decode browser-supported audio and convert it to standard PCM WAV.", icon: Workflow, accept: "audio/*" },
  { id: "audio-compressor", name: "Audio compressor", category: "Audio", kind: "media", description: "Reduce WAV output size with mono 8-bit PCM and report the actual size change.", icon: Zap, accept: "audio/*" },
  { id: "audio-volume", name: "Audio volume changer", category: "Audio", kind: "media", description: "Adjust audio gain and export a local WAV copy.", icon: Volume2, accept: "audio/*" },
  { id: "audio-speed", name: "Audio speed changer", category: "Audio", kind: "media", description: "Change playback speed and pitch, then export a WAV copy.", icon: AudioLines, accept: "audio/*" },
  { id: "audio-recorder", name: "Audio recorder", category: "Audio", kind: "media", description: "Record microphone audio in your browser and download the local recording.", icon: Mic },
];

export const getTool = (id: string) => tools.find((tool) => tool.id === id);
