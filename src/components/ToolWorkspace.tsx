import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type MouseEvent, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clipboard,
  Download,
  FileAudio,
  FileImage,
  FileText,
  LoaderCircle,
  Mic,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type { RefObject } from "react";
import type { ToolDefinition } from "../data/tools";
import { calculate } from "../services/calculators";
import {
  createVideoThumbnail,
  createDocxFromText,
  formatBytes,
  createTextPdf,
  getPdfPageCount,
  inspectAudioMetadata,
  mergeAudioToWav,
  extractVideoFrames,
  processImageTool,
  processPdfTool,
  renderPdfPage,
  renderPdfThumbnails,
  trimAudioToWav,
  processAudioWav,
  type DownloadResult,
} from "../services/fileProcessing";
import { imageTypeMatchesSignature, sanitizeDownloadName, validateSelectedFiles, type ExpectedFileKind } from "../services/fileValidation";
import { createMarkdownBlocks, extractPlainTextFromHtml, transformText } from "../services/textTools";
import { formatCode, formatXml } from "../services/codeTools";
import { processDocumentFileTool } from "../services/documentFiles";

type Values = Record<string, string>;
const MAX_TEXT_INPUT = 1_000_000;
const MAX_QR_INPUT = 10_000;

export default function ToolWorkspace({ tool }: { tool: ToolDefinition }) {
  const [files, setFiles] = useState<File[]>([]);
  const [values, setValues] = useState<Values>(tool.id === "split-pdf" ? { pages: "1" } : {});
  const [output, setOutput] = useState<DownloadResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [validating, setValidating] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [qrData, setQrData] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const validationRef = useRef(0);

  const update = (key: string, value: string) => setValues((previous) => ({ ...previous, [key]: value }));
  const reset = () => {
    setFiles([]);
    setValues(tool.id === "split-pdf" ? { pages: "1" } : {});
    setOutput(null);
    setBusy(false);
    setValidating(false);
    setProgress(null);
    setStatus("");
    setError("");
    setQrData("");
    if (inputRef.current) inputRef.current.value = "";
    validationRef.current += 1;
  };

  useEffect(() => {
    reset();
    return () => abortRef.current?.abort();
  }, [tool.id]);

  const acceptFiles = async (selected: FileList | File[]) => {
    const incoming = Array.from(selected);
    if (!incoming.length) return;
    const expected = tool.id === "jpg-to-pdf" || tool.id === "image-to-pdf" || tool.kind === "image" ? "image"
      : tool.kind === "pdf" ? ".pdf"
        : tool.category === "Video" ? "video"
          : tool.category === "Audio" ? "audio"
            : "";
    const multiple = Boolean(tool.multiple || tool.id === "image-to-pdf");
    const fileLimit = tool.id === "compare-pdf" ? 2 : 10;
    const kind: ExpectedFileKind = expected === ".pdf" ? "pdf"
      : expected === "image" ? "image"
        : expected === "video" || expected === "audio" ? expected
          : "any";
    if (incoming.length > fileLimit || (multiple && files.length + incoming.length > fileLimit) || (!multiple && incoming.length > 1)) {
      setError(tool.id === "compare-pdf" ? "Choose exactly two PDFs to compare." : `Choose no more than ${fileLimit} files.`);
      return;
    }
    const requestId = ++validationRef.current;
    setValidating(true);
    setError("");
    try {
      await validateSelectedFiles(incoming, kind, multiple ? files : []);
    } catch (reason) {
      if (requestId === validationRef.current) {
        setError(reason instanceof Error ? reason.message : "The selected files could not be validated.");
      }
      return;
    } finally {
      if (requestId === validationRef.current) setValidating(false);
    }
    if (requestId !== validationRef.current) return;
    abortRef.current?.abort();
    setOutput(null);
    setStatus("");
    setProgress(null);
    if (!tool.multiple && tool.id === "resize-image") setValues((previous) => ({ ...previous, width: "", height: "" }));
    if (!tool.multiple && tool.id === "crop-image") setValues((previous) => ({ ...previous, x: "0", y: "0", cropWidth: "", cropHeight: "" }));
    setFiles((previous) => tool.multiple || tool.id === "image-to-pdf"
      ? [...previous, ...incoming].slice(0, fileLimit)
      : incoming.slice(0, 1));
  };

  const run = async () => {
    if (validating) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setError("");
    setOutput(null);
    setQrData("");
    setBusy(true);
    setStatus("Working locally in your browser…");
    setProgress(null);
    try {
      if (tool.id !== "base64-to-image" && [values.text, values.original, values.updated].some((value) => (value?.length ?? 0) > MAX_TEXT_INPUT)) {
        throw new Error("Text inputs are limited to 1 MB.");
      }
      if (tool.id === "qr-generator" && (values.text?.length ?? 0) > MAX_QR_INPUT) {
        throw new Error("QR content is limited to 10,000 characters.");
      }
      if (tool.kind === "pdf") {
        const result = await processPdfTool(tool.id, files, values, (value, message) => {
          setProgress(value);
          setStatus(message);
        }, controller.signal);
        setOutput(result);
      } else if (tool.kind === "image") {
        if (tool.id === "base64-to-image") {
          const result = await decodeImageData(values.text ?? "");
          setOutput(result);
        } else if (tool.id === "image-to-pdf") {
          const result = await processPdfTool(tool.id, files, values, (value, message) => {
            setProgress(value);
            setStatus(message);
          }, controller.signal);
          setOutput(result);
        } else if (tool.id === "color-picker") {
          if (!files[0]) throw new Error("Choose an image and click a pixel to sample its color.");
          if (!values.color) throw new Error("Click a pixel in the image preview before sampling a color.");
          const result = transformText("color-converter", values.color, {});
          setOutput({ blob: new Blob([result], { type: "text/plain;charset=utf-8" }), name: "sampled-color.txt" });
        } else {
          if (!files[0]) throw new Error("Choose an image to continue.");
          const result = await processImageTool(tool.id, files[0], {
            width: numberValue(values.width, 0),
            height: numberValue(values.height, 0),
            maintainRatio: values.maintainRatio !== "false",
            quality: numberValue(values.quality, 0.78),
            format: values.format || "image/webp",
            cropX: numberValue(values.x, 0),
            cropY: numberValue(values.y, 0),
            cropWidth: numberValue(values.cropWidth, 0),
            cropHeight: numberValue(values.cropHeight, 0),
            rotation: numberValue(values.rotation, 90),
            flip: values.flip,
            label: values.label,
            color: values.color,
            watermarkSize: numberValue(values.watermarkSize, 36),
            opacity: numberValue(values.opacity, 0.65),
            blurRadius: numberValue(values.blurRadius, 8),
            filter: values.filter,
          }, controller.signal);
          setOutput(result);
        }
      } else if (tool.kind === "document") {
        const file = files[0];
        if (!file) throw new Error("Choose a document to continue.");
        const result = await processDocumentFileTool(tool.id, file, (value, message) => {
          setProgress(value);
          setStatus(message);
        }, controller.signal);
        setOutput(result);
      } else if (tool.kind === "media") {
        const file = files[0];
        if (!file) throw new Error("Choose a media file to continue.");
        const result = tool.id === "video-thumbnail"
          ? await createVideoThumbnail(file, numberValue(values.seconds, 1), controller.signal)
          : tool.id === "video-to-frames"
            ? await extractVideoFrames(file, numberValue(values.start, 0), numberValue(values.end, 10), numberValue(values.interval, 1), (value, message) => {
              setProgress(value);
              setStatus(message);
            }, controller.signal)
            : tool.id === "audio-metadata"
              ? await inspectAudioMetadata(file, controller.signal)
              : tool.id === "audio-merger"
                ? await mergeAudioToWav(files, (value, message) => {
                  setProgress(value);
                  setStatus(message);
                }, controller.signal)
                : tool.id === "audio-converter"
                  ? await processAudioWav(file, "convert", 1, (value, message) => {
                    setProgress(value);
                    setStatus(message);
                  }, controller.signal)
                  : tool.id === "audio-compressor"
                    ? await processAudioWav(file, "compress", 1, (value, message) => {
                      setProgress(value);
                      setStatus(message);
                    }, controller.signal)
                    : tool.id === "audio-volume"
                      ? await processAudioWav(file, "volume", numberValue(values.gain, 1.5), (value, message) => {
                        setProgress(value);
                        setStatus(message);
                      }, controller.signal)
                      : tool.id === "audio-speed"
                        ? await processAudioWav(file, "speed", numberValue(values.speed, 1.25), (value, message) => {
                          setProgress(value);
                          setStatus(message);
                        }, controller.signal)
                        : await trimAudioToWav(file, numberValue(values.start, 0), numberValue(values.end, 10), (value, message) => {
                          setProgress(value);
                          setStatus(message);
                        }, controller.signal);
        setOutput(result);
      } else if (tool.id === "qr-generator") {
        const text = values.text?.trim();
        if (!text) throw new Error("Enter text or a URL to create a QR code.");
        const { default: QRCode } = await import("qrcode");
        setQrData(await QRCode.toDataURL(text, { width: 440, margin: 2, errorCorrectionLevel: "M", color: { dark: "#10152a", light: "#ffffff" } }));
      } else if (tool.id === "hash-generator") {
        const algorithm = values.algorithm || "SHA-256";
        const digest = await crypto.subtle.digest(algorithm, new TextEncoder().encode(values.text ?? ""));
        const hex = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
        setOutput({ blob: new Blob([hex], { type: "text/plain;charset=utf-8" }), name: `${algorithm.toLowerCase()}-hash.txt` });
      } else if (tool.id === "uuid-generator") {
        const count = Math.floor(numberValue(values.count, 5));
        if (count < 1 || count > 100) throw new Error("Choose a quantity between 1 and 100.");
        const uuids = Array.from({ length: count }, () => crypto.randomUUID()).join("\n");
        setOutput({ blob: new Blob([uuids], { type: "text/plain;charset=utf-8" }), name: "uuids.txt" });
      } else if (tool.id === "regex-tester") {
        const pattern = values.pattern ?? "";
        if (!pattern) throw new Error("Enter a regular expression pattern.");
        const result = await testRegexInWorker(pattern, values.flags ?? "g", values.text ?? "", controller.signal);
        setOutput({ blob: new Blob([result], { type: "text/plain;charset=utf-8" }), name: "regex-matches.txt" });
      } else if (tool.id === "text-to-docx") {
        const text = values.text ?? "";
        if (!text.trim()) throw new Error("Enter some text to create a Word document.");
        const blob = await createDocxFromText(text);
        setOutput({ blob, name: "text-document.docx" });
      } else if (tool.id === "text-to-pdf" || tool.id === "html-to-pdf") {
        const source = values.text ?? "";
        const text = tool.id === "html-to-pdf" ? extractPlainTextFromHtml(source) : source;
        const result = await createTextPdf(text, tool.id === "html-to-pdf" ? "html-text.pdf" : "text-document.pdf");
        setOutput(result);
      } else if (tool.id === "xml-formatter") {
        const result = formatXml(values.text ?? "");
        setOutput({ blob: new Blob([result], { type: "text/plain;charset=utf-8" }), name: "formatted.xml" });
      } else if (tool.id === "html-formatter" || tool.id === "css-formatter" || tool.id === "javascript-formatter") {
        const format = tool.id === "html-formatter" ? "html" : tool.id === "css-formatter" ? "css" : "javascript";
        const result = await formatCode(values.text ?? "", format);
        const extension = format === "javascript" ? "js" : format;
        setOutput({ blob: new Blob([result], { type: "text/plain;charset=utf-8" }), name: `formatted.${extension}` });
      } else if (tool.kind === "calculator") {
        const result = calculate(tool.id, values);
        setOutput({ blob: new Blob([result], { type: "text/plain;charset=utf-8" }), name: "calculation.txt" });
      } else {
        const result = transformText(tool.id, values.text ?? "", values);
        const outputType = tool.id === "markdown-to-html" ? "text/html;charset=utf-8"
          : tool.id === "json-to-csv" ? "text/csv;charset=utf-8"
            : "text/plain;charset=utf-8";
        const outputName = tool.id === "markdown-to-html" ? "converted.html"
          : tool.id === "html-to-markdown" ? "converted.md"
            : tool.id === "json-to-csv" ? "converted.csv"
              : tool.id === "xml-formatter" ? "formatted.xml"
              : `${tool.id}-result.txt`;
        setOutput({ blob: new Blob([result], { type: outputType }), name: outputName });
      }
      setStatus("Finished. Your result is ready.");
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError") {
        setStatus("Operation cancelled. No output was created.");
      } else {
        const message = reason instanceof Error ? reason.message : "The operation could not be completed.";
        setError(message);
        setStatus("No output was created.");
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const copyResult = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(await output.blob.text());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Clipboard access is unavailable. Select and copy the result manually.");
    }
  };

  const markdownBlocks = tool.id === "markdown-preview" ? createMarkdownBlocks(values.text ?? "") : [];
  const isTextTool = tool.kind === "text" || tool.kind === "developer" || tool.id === "base64-to-image";
  const textResultLive = tool.id === "word-counter" ? transformText(tool.id, values.text ?? "", values) : "";

  return <section className="workspace">
    {tool.id === "audio-recorder" ? <AudioRecorderPanel
      onResult={(result) => { setOutput(result); setStatus("Finished. Your recording is ready."); setError(""); }}
      onError={setError}
    /> : isFileTool(tool) ? <>
      <div className="workspace-columns">
        <div className="workspace-main">
          <div className="panel-heading"><div><span className="panel-step">01</span><div><h2>{tool.kind === "pdf" || tool.id === "image-to-pdf" ? "Add your files" : "Choose a file"}</h2><p>Files stay on this device. Nothing is uploaded.</p></div></div></div>
          <FileDropzone
            accept={tool.accept ?? "*/*"}
            multiple={Boolean(tool.multiple || tool.id === "image-to-pdf")}
            inputRef={inputRef}
            onFiles={acceptFiles}
          />
          {files.length > 0 && <div className="selected-files">
            <div className="selected-files-title"><span>{files.length} selected</span><button className="subtle-button" onClick={() => inputRef.current?.click()}><Plus size={14} /> {tool.multiple || tool.id === "image-to-pdf" ? "Add files" : "Replace file"}</button></div>
            {files.map((file, index) => <FileInformation
              key={`${file.name}:${file.lastModified}:${index}`}
              file={file}
              index={index}
              total={files.length}
              reorder={tool.id === "merge-pdf" || tool.id === "image-to-pdf" || tool.id === "jpg-to-pdf" || tool.id === "audio-merger"}
              onMove={(direction) => setFiles((previous) => moveItem(previous, index, direction))}
              onRemove={() => { abortRef.current?.abort(); setFiles((previous) => previous.filter((_, itemIndex) => itemIndex !== index)); setOutput(null); }}
            />)}
          </div>}
          {files.length > 0 && <FilePreview file={files[0]} toolId={tool.id} values={values} update={update} />}
        </div>
        <aside className="settings-panel">
          <div className="panel-heading"><div><span className="panel-step">02</span><div><h2>Settings</h2><p>Choose how to process your file.</p></div></div></div>
          <ToolSettings tool={tool} files={files} values={values} update={update} />
          <button className="primary-button process-button" onClick={run} disabled={busy || validating || (isFileTool(tool) && !files.length)}>
            {validating ? <><LoaderCircle size={17} className="spin" /> Checking files…</> : busy ? <><LoaderCircle size={17} className="spin" /> Processing…</> : <><Sparkles size={16} /> {actionLabel(tool)}</>}
          </button>
          <p className="settings-privacy"><ShieldCheck size={14} /> Runs on this device</p>
        </aside>
      </div>
    </> : isTextTool ? <>
      <div className="workspace-columns text-workspace">
        <div className="workspace-main">
          <div className="panel-heading"><div><span className="panel-step">01</span><div><h2>{tool.id === "qr-generator" ? "Content" : "Your input"}</h2><p>{tool.id === "hash-generator" ? "Hashing is one-way; it is not encryption." : "Enter or paste content to get started."}</p></div></div></div>
          <TextInputs tool={tool} values={values} update={update} />
          {tool.id === "word-counter" && <div className="live-count"><span>LIVE STATISTICS</span><pre>{textResultLive}</pre></div>}
          {tool.id === "markdown-preview" && <div className="markdown-output"><span>LIVE PREVIEW</span><MarkdownPreview blocks={markdownBlocks} /></div>}
          {tool.id === "qr-generator" && qrData && <div className="qr-preview"><img src={qrData} alt="Generated QR code" /><a className="secondary-button" href={qrData} download="vexakit-qr.png"><Download size={15} /> Download PNG</a></div>}
        </div>
        <aside className="settings-panel">
          <div className="panel-heading"><div><span className="panel-step">02</span><div><h2>Options</h2><p>{tool.id === "qr-generator" ? "Create a scannable code." : "Choose the operation."}</p></div></div></div>
          <ToolSettings tool={tool} files={files} values={values} update={update} />
          {tool.id !== "markdown-preview" && <button className="primary-button process-button" onClick={run} disabled={busy}>
            {busy ? <><LoaderCircle size={17} className="spin" /> Working…</> : <><Sparkles size={16} /> {actionLabel(tool)}</>}
          </button>}
          <p className="settings-privacy"><ShieldCheck size={14} /> No API key required</p>
        </aside>
      </div>
    </> : <div className="calculator-workspace">
      <div className="workspace-main">
        <div className="panel-heading"><div><span className="panel-step">01</span><div><h2>Enter your values</h2><p>Results are calculated in this browser.</p></div></div></div>
        <CalculatorInputs tool={tool} values={values} update={update} />
      </div>
      <aside className="settings-panel calculator-action">
        <div className="panel-heading"><div><span className="panel-step">02</span><div><h2>Calculate</h2><p>Check your inputs before running.</p></div></div></div>
        <button className="primary-button process-button" onClick={run} disabled={busy}>{busy ? <><LoaderCircle size={17} className="spin" /> Calculating…</> : <><Sparkles size={16} /> Calculate result</>}</button>
      </aside>
    </div>}

    {busy && <div className="processing-status" role="status">
      <LoaderCircle size={17} className="spin" />
      <div><strong>{status || "Processing locally…"}</strong>{progress !== null && <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>}</div>
      {progress !== null && <span>{progress}%</span>}
      <button className="cancel-button" onClick={() => abortRef.current?.abort()}>Cancel</button>
    </div>}
    {error && <div className="error-message" role="alert"><span>!</span><p>{error}</p></div>}
    {output && <OutputCard result={output} copied={copied} onCopy={copyResult} onReset={reset} />}
    {!busy && !error && !output && !qrData && tool.id !== "markdown-preview" && tool.id !== "audio-recorder" && <p className="workflow-hint"><ArrowDown size={15} /> Add your input, review the settings, then run the tool.</p>}
    {tool.kind === "pdf" && tool.id === "pdf-to-text" && <p className="limitation-note">This extracts selectable PDF text. Scanned pages are images and need OCR, which is not included in this local build. Complex reading order may not be preserved.</p>}
    {tool.kind === "media" && tool.id !== "audio-recorder" && <p className="limitation-note">Browser support depends on the codecs available on your device. Large media files may use substantial memory; the selected media is not uploaded.</p>}
  </section>;
}

function isFileTool(tool: ToolDefinition) {
  return tool.kind === "pdf" || tool.kind === "image" && tool.id !== "base64-to-image" || tool.kind === "media" && tool.id !== "audio-recorder" || tool.kind === "document";
}

function AudioRecorderPanel({ onResult, onError }: {
  onResult: (result: DownloadResult) => void;
  onError: (message: string) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const mountedRef = useRef(true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const startRecording = async () => {
    if (!mountedRef.current) return;
    onError("");
    setElapsed(0);
    elapsedRef.current = 0;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onError("Microphone recording is not supported by this browser. Try a current browser over HTTPS.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const mimeType = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"]
        .find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      const chunks: Blob[] = [];
      let recorderFailed = false;
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = () => {
        recorderFailed = true;
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        if (mountedRef.current) {
          onError("The browser could not continue recording audio.");
          setRecording(false);
        }
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.onstop = () => {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        stream.getTracks().forEach((track) => track.stop());
        if (mountedRef.current) setRecording(false);
        if (recorderFailed) return;
        const type = recorder.mimeType || chunks[0]?.type || "audio/webm";
        const blob = new Blob(chunks, { type });
        if (!blob.size) {
          if (mountedRef.current) onError("No audio was captured. Check microphone access and try again.");
          return;
        }
        const extension = type.includes("ogg") ? "ogg" : type.includes("mp4") ? "m4a" : "webm";
        if (mountedRef.current) onResult({ blob, name: `recording.${extension}`, description: `${formatDuration(elapsedRef.current)} · recorded in this browser` });
      };
      recorder.start(1000);
      setRecording(true);
      let seconds = 0;
      timerRef.current = window.setInterval(() => {
        seconds += 1;
        elapsedRef.current = seconds;
        setElapsed(seconds);
        if (seconds >= 300) recorderRef.current?.stop();
      }, 1000);
    } catch (reason) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (mountedRef.current) {
        onError(reason instanceof Error
          ? `Microphone access failed: ${reason.message}. Check the browser permission and HTTPS connection.`
          : "Microphone access failed. Check the browser permission and HTTPS connection.");
      }
    }
  };

  return <div className="workspace-columns">
    <div className="workspace-main">
      <div className="panel-heading"><div><span className="panel-step">01</span><div><h2>Record audio</h2><p>Recording starts only after you grant microphone permission.</p></div></div></div>
      <InfoBlock title="Privacy and duration" text="Audio is recorded locally and is never uploaded. Recording automatically stops after five minutes." />
      {recording && <p className="live-count" role="status">RECORDING · {formatDuration(elapsed)}</p>}
    </div>
    <aside className="settings-panel calculator-action">
      <div className="panel-heading"><div><span className="panel-step">02</span><div><h2>Microphone</h2><p>Use a secure browser connection for microphone access.</p></div></div></div>
      {!recording
        ? <button className="primary-button process-button" onClick={() => void startRecording()}><Mic size={16} /> Start recording</button>
        : <button className="primary-button process-button" onClick={stopRecording}><RotateCcw size={16} /> Stop and save</button>}
      <p className="settings-privacy"><ShieldCheck size={14} /> No API key or upload</p>
    </aside>
  </div>;
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  return `${minutes}:${(seconds % 60).toString().padStart(2, "0")}`;
}

function FileDropzone({ accept, multiple, inputRef, onFiles }: {
  accept: string;
  multiple: boolean;
  inputRef: RefObject<HTMLInputElement>;
  onFiles: (files: FileList | File[]) => void | Promise<void>;
}) {
  const [dragging, setDragging] = useState(false);
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) onFiles(event.target.files);
    event.target.value = "";
  };
  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    onFiles(event.dataTransfer.files);
  };
  return <label className={`dropzone ${dragging ? "drag-active" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}>
    <input ref={inputRef} type="file" accept={accept} multiple={multiple} onChange={onChange} />
    <span className="upload-icon"><Upload size={23} /></span>
    <strong>Drop {multiple ? "files" : "a file"} here or <em>browse</em></strong>
    <span className="dropzone-detail">{accept.includes("image/png") ? "PNG, JPG, WebP or BMP · max 40 megapixels" : accept === "video/*" ? "Choose a browser-supported video" : accept === "audio/*" ? "Choose a browser-supported audio file" : accept.includes("pdf") ? "PDF files" : "Select a file from your device"}</span>
    <span className="dropzone-private"><ShieldCheck size={13} /> Private · local processing</span>
  </label>;
}

function FileInformation({ file, index, total, reorder, onMove, onRemove }: {
  file: File;
  index: number;
  total: number;
  reorder: boolean;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  const typeIcon = file.type.startsWith("image/") ? FileImage : file.type.startsWith("audio/") ? FileAudio : FileText;
  const Icon = typeIcon;
  return <div className="file-info">
    <span className="file-info-icon"><Icon size={17} /></span>
    <div className="file-info-copy"><strong title={file.name}>{file.name}</strong><span>{formatBytes(file.size)} · {file.type || "File format not reported"}</span></div>
    {reorder && <div className="file-order">
      <button onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Move ${file.name} up`}><ArrowUp size={14} /></button>
      <button onClick={() => onMove(1)} disabled={index === total - 1} aria-label={`Move ${file.name} down`}><ArrowDown size={14} /></button>
    </div>}
    <button className="remove-file" onClick={onRemove} aria-label={`Remove ${file.name}`}><Trash2 size={15} /></button>
  </div>;
}

function FilePreview({ file, toolId, values, update }: { file: File; toolId: string; values: Values; update: (key: string, value: string) => void }) {
  const [imageUrl, setImageUrl] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdfInfo, setPdfInfo] = useState("");
  const [pdfPage, setPdfPage] = useState(1);
  const [pdfPageCount, setPdfPageCount] = useState(0);
  const [pdfZoom, setPdfZoom] = useState(1.15);
  const [pdfThumbnails, setPdfThumbnails] = useState<{ pageNumber: number; image: string }[]>([]);
  const [previewError, setPreviewError] = useState("");
  const [mediaInfo, setMediaInfo] = useState("");
  const sampleColor = (event: MouseEvent<HTMLImageElement>) => {
    const image = event.currentTarget;
    const bounds = image.getBoundingClientRect();
    const x = Math.max(0, Math.min(image.naturalWidth - 1, Math.floor((event.clientX - bounds.left) / bounds.width * image.naturalWidth)));
    const y = Math.max(0, Math.min(image.naturalHeight - 1, Math.floor((event.clientY - bounds.top) / bounds.height * image.naturalHeight)));
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, x, y, 1, 1, 0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
    const hex = `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
    update("color", hex);
    setMediaInfo(`Selected ${hex}`);
    canvas.width = 0;
    canvas.height = 0;
  };
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    setPdfPage(1);
    setPdfPageCount(0);
    setPdfZoom(1.15);
    setPdfInfo("");
    setPreviewError("");
    setMediaInfo("");
    setPdfThumbnails([]);
  }, [file]);
  useEffect(() => {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return;
    let active = true;
    const controller = new AbortController();
    renderPdfThumbnails(file, 20, controller.signal).then(({ thumbnails, pageCount }) => {
      if (!active) return;
      setPdfThumbnails(thumbnails);
      setPdfPageCount(pageCount);
    }).catch((reason: unknown) => {
      if (active && !(reason instanceof DOMException && reason.name === "AbortError")) {
        setPreviewError(reason instanceof Error ? reason.message : "PDF thumbnails could not be rendered.");
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [file]);
  useEffect(() => {
    let active = true;
    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      setPdfInfo(`Rendering page ${pdfPage}…`);
      setPreviewError("");
      renderPdfPage(file, pdfPage, pdfZoom).then(({ canvas, pageCount, width, height }) => {
        setPdfPageCount(pageCount);
        if (!active || !canvasRef.current) {
          canvas.width = 0;
          canvas.height = 0;
          return;
        }
        const target = canvasRef.current;
        try {
          target.width = canvas.width;
          target.height = canvas.height;
          const context = target.getContext("2d");
          if (context) context.drawImage(canvas, 0, 0);
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
        setPdfInfo(`Page ${pdfPage} of ${pageCount} · ${width} × ${height} pt`);
      }).catch((reason: unknown) => {
        if (active) {
          setPreviewError(reason instanceof Error ? reason.message : "Preview is unavailable.");
          getPdfPageCount(file).then((count) => { if (active) setPdfPageCount(count); }).catch(() => undefined);
        }
      });
    } else {
      setPdfInfo("");
      setPreviewError("");
      setPdfPageCount(0);
    }
    return () => { active = false; };
  }, [file, pdfPage, pdfZoom]);

  if (file.type.startsWith("image/")) return <div className="file-preview"><div className="preview-heading">{toolId === "crop-image" ? "IMAGE PREVIEW · DRAG TO CROP" : toolId === "color-picker" ? "IMAGE PREVIEW · CLICK TO SAMPLE" : "IMAGE PREVIEW"}</div>{toolId === "crop-image" ? <CropSelector src={imageUrl} values={values} update={update} aspectRatio={values.aspectRatio ?? "free"} onLoad={(width, height) => setMediaInfo(`${width} × ${height} px`)} /> : <img src={imageUrl} alt={`Preview of ${file.name}`} onClick={toolId === "color-picker" ? sampleColor : undefined} style={toolId === "color-picker" ? { cursor: "crosshair" } : undefined} onLoad={(event) => {
    const width = event.currentTarget.naturalWidth;
    const height = event.currentTarget.naturalHeight;
    setMediaInfo(`${width} × ${height} px`);
    if (toolId === "resize-image") {
      if (!values.width) update("width", String(width));
      if (!values.height) update("height", String(height));
    }
  }} />}<span>{file.name} · {formatBytes(file.size)}{mediaInfo ? ` · ${mediaInfo}` : ""}</span></div>;
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) return <div className="file-preview">
    <div className="preview-heading">PDF PAGE PREVIEW</div>
    <div className="pdf-preview-controls">
      <button className="subtle-button" onClick={() => setPdfPage((page) => Math.max(1, page - 1))} disabled={pdfPage <= 1} aria-label="Previous PDF page">Previous</button>
      <span>{pdfInfo || file.name}</span>
      <button className="subtle-button" onClick={() => setPdfPage((page) => Math.min(pdfPageCount || page, page + 1))} disabled={!pdfPageCount || pdfPage >= pdfPageCount} aria-label="Next PDF page">Next</button>
      <button className="subtle-button" onClick={() => setPdfZoom((zoom) => Math.max(0.5, Math.round((zoom - 0.15) * 100) / 100))} disabled={pdfZoom <= 0.5} aria-label="Zoom out PDF preview">−</button>
      <button className="subtle-button" onClick={() => setPdfZoom((zoom) => Math.min(2.5, Math.round((zoom + 0.15) * 100) / 100))} disabled={pdfZoom >= 2.5} aria-label="Zoom in PDF preview">+</button>
    </div>
    <div className="pdf-canvas-wrap"><canvas ref={canvasRef} /><span className="pdf-fallback">{previewError}</span></div>
    {pdfThumbnails.length > 0 && <div className="pdf-thumbnail-strip" aria-label="PDF page thumbnails">
      {pdfThumbnails.map(({ pageNumber, image }) => <button key={pageNumber} className={pdfPage === pageNumber ? "active" : ""} onClick={() => setPdfPage(pageNumber)} aria-label={`Go to PDF page ${pageNumber}`} aria-pressed={pdfPage === pageNumber}>
        <img src={image} alt="" loading="lazy" />
        <span>{pageNumber}</span>
      </button>)}
      {pdfPageCount > pdfThumbnails.length && <span className="pdf-thumbnail-limit">Showing first {pdfThumbnails.length} of {pdfPageCount} pages</span>}
    </div>}
    <span>{file.name} · {formatBytes(file.size)}{pdfPageCount ? ` · ${pdfPageCount} pages` : ""}</span>
  </div>;
  if (file.type.startsWith("audio/")) return <div className="file-preview media-preview"><div className="preview-heading">AUDIO PREVIEW</div><audio controls src={imageUrl} onLoadedMetadata={(event) => setMediaInfo(`${event.currentTarget.duration.toFixed(2)} sec`)} /><span>{file.name} · {formatBytes(file.size)}{mediaInfo ? ` · ${mediaInfo}` : ""}</span></div>;
  if (file.type.startsWith("video/")) return <div className="file-preview media-preview"><div className="preview-heading">VIDEO PREVIEW</div><video controls preload="metadata" src={imageUrl} onLoadedMetadata={(event) => setMediaInfo(`${event.currentTarget.duration.toFixed(2)} sec · ${event.currentTarget.videoWidth} × ${event.currentTarget.videoHeight}`)} /><span>{file.name} · {formatBytes(file.size)}{mediaInfo ? ` · ${mediaInfo}` : ""}</span></div>;
  return null;
}

function CropSelector({ src, values, update, aspectRatio, onLoad }: {
  src: string;
  values: Values;
  update: (key: string, value: string) => void;
  aspectRatio: string;
  onLoad: (width: number, height: number) => void;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const [box, setBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  const point = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(bounds.width, event.clientX - bounds.left)),
      y: Math.max(0, Math.min(bounds.height, event.clientY - bounds.top)),
      width: bounds.width,
      height: bounds.height,
    };
  };
  const begin = (event: React.PointerEvent<HTMLDivElement>) => {
    const location = point(event);
    startRef.current = { x: location.x, y: location.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    setBox({ x: location.x, y: location.y, width: 0, height: 0 });
  };
  const updateCrop = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = startRef.current;
    if (!start) return;
    const location = point(event);
    let width = Math.abs(location.x - start.x);
    let height = Math.abs(location.y - start.y);
    const ratio = aspectRatio === "free" ? 0 : Number(aspectRatio);
    if (ratio > 0) {
      width = Math.min(width, height * ratio);
      height = width / ratio;
    }
    const endX = start.x + (location.x >= start.x ? width : -width);
    const endY = start.y + (location.y >= start.y ? height : -height);
    const crop = {
      x: Math.min(start.x, endX),
      y: Math.min(start.y, endY),
      width,
      height,
    };
    setBox(crop);
    const image = imageRef.current;
    if (!image || !location.width || !location.height) return;
    update("x", String(Math.round(crop.x / location.width * image.naturalWidth)));
    update("y", String(Math.round(crop.y / location.height * image.naturalHeight)));
    update("cropWidth", String(Math.max(1, Math.round(crop.width / location.width * image.naturalWidth))));
    update("cropHeight", String(Math.max(1, Math.round(crop.height / location.height * image.naturalHeight))));
  };
  const finish = (event: React.PointerEvent<HTMLDivElement>) => {
    startRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const imageWidth = imageRef.current?.clientWidth || 1;
  const imageHeight = imageRef.current?.clientHeight || 1;

  return <div
    className="crop-selector"
    onPointerDown={begin}
    onPointerMove={updateCrop}
    onPointerUp={finish}
    onPointerCancel={finish}
    style={{ touchAction: "none" }}
  >
    <img ref={imageRef} src={src} alt="Drag on the image to select the crop area" onLoad={(event) => onLoad(event.currentTarget.naturalWidth, event.currentTarget.naturalHeight)} />
    {box && box.width > 2 && box.height > 2 && <span className="crop-selection" style={{
      left: `${box.x / imageWidth * 100}%`,
      top: `${box.y / imageHeight * 100}%`,
      width: `${box.width / imageWidth * 100}%`,
      height: `${box.height / imageHeight * 100}%`,
    }} />}
    {!values.cropWidth && <span className="crop-instruction">Drag to select crop</span>}
  </div>;
}

function ToolSettings({ tool, files, values, update }: {
  tool: ToolDefinition;
  files: File[];
  values: Values;
  update: (key: string, value: string) => void;
}) {
  if (tool.id === "split-pdf") return <Field label="Pages to extract" hint="Example: 1-3, 5"><input value={values.pages ?? "1"} onChange={(event) => update("pages", event.target.value)} placeholder="1-3, 5" /></Field>;
  if (tool.id === "delete-pdf-pages") return <Field label="Pages to delete" hint="Example: 2, 4-5. You must leave at least one page."><input value={values.pages ?? ""} onChange={(event) => update("pages", event.target.value)} placeholder="2, 4-5" /></Field>;
  if (tool.id === "organize-pdf") return <Field label="New page order" hint="Enter every page number exactly once, separated by commas, e.g. 3, 1, 2."><input value={values.order ?? ""} onChange={(event) => update("order", event.target.value)} placeholder="3, 1, 2" /></Field>;
  if (tool.id === "crop-pdf") return <Field label="Margin to crop (points)" hint="Hides the same margin from all four edges. Cropped content remains in the PDF."><input type="number" min="0" max="200" value={values.margin ?? "12"} onChange={(event) => update("margin", event.target.value)} /></Field>;
  if (tool.id === "pdf-metadata") return <><Field label="Title"><input maxLength={200} value={values.title ?? ""} onChange={(event) => update("title", event.target.value)} /></Field><Field label="Author"><input maxLength={200} value={values.author ?? ""} onChange={(event) => update("author", event.target.value)} /></Field><Field label="Subject"><input maxLength={300} value={values.subject ?? ""} onChange={(event) => update("subject", event.target.value)} /></Field><Field label="Keywords (comma-separated)"><input maxLength={500} value={values.keywords ?? ""} onChange={(event) => update("keywords", event.target.value)} /></Field></>;
  if (tool.id === "compare-pdf") return <InfoBlock title="Comparison scope" text={files.length === 2 ? "Compare extracted page text and page counts. Visual layout changes and scanned pages are not compared." : "Add exactly two PDFs. Only selectable text and page counts are compared."} />;
  if (tool.id === "compress-pdf") return <InfoBlock title="Honest size reporting" text="Re-saving can make a PDF smaller or larger. This does not recompress embedded images, and the actual output size is reported." />;
  if (tool.id === "grayscale-pdf") return <InfoBlock title="Conversion limits" text="Pages are rasterized into grayscale images. Selectable text, vector sharpness, and original embedded content are not preserved. Limited to 50 pages and 80 megapixels total." />;
  if (tool.id === "edit-pdf") return <><Field label="Page number"><input type="number" min="1" value={values.page ?? "1"} onChange={(event) => update("page", event.target.value)} /></Field><Field label="Text to place"><input maxLength={200} value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="Enter annotation" /></Field><Field label="X position (points)"><input type="number" min="0" step="1" value={values.x ?? "48"} onChange={(event) => update("x", event.target.value)} /></Field><Field label="Y position (points)" hint="PDF coordinates start at the bottom-left corner."><input type="number" min="0" step="1" value={values.y ?? "48"} onChange={(event) => update("y", event.target.value)} /></Field><Field label="Font size"><input type="number" min="8" max="36" value={values.fontSize ?? "14"} onChange={(event) => update("fontSize", event.target.value)} /></Field><InfoBlock title="What this changes" text="Adds a text overlay to the selected page. It does not edit existing PDF text." /></>;
  if (tool.id === "sign-pdf") return <><Field label="Page number"><input type="number" min="1" value={values.page ?? "1"} onChange={(event) => update("page", event.target.value)} /></Field><Field label="Signature name"><input maxLength={120} value={values.signature ?? ""} onChange={(event) => update("signature", event.target.value)} placeholder="Your name" /></Field><Field label="X position (points)"><input type="number" min="0" step="1" value={values.x ?? "48"} onChange={(event) => update("x", event.target.value)} /></Field><Field label="Y position (points)" hint="PDF coordinates start at the bottom-left corner."><input type="number" min="0" step="1" value={values.y ?? "48"} onChange={(event) => update("y", event.target.value)} /></Field><Field label="Font size"><input type="number" min="8" max="36" value={values.fontSize ?? "14"} onChange={(event) => update("fontSize", event.target.value)} /></Field><InfoBlock title="Signature type" text="This places visible typed text only. It is not a handwritten or cryptographically verifiable digital signature." /></>;
  if (tool.id === "rotate-pdf") return <Field label="Rotation"><select value={values.rotation ?? "90"} onChange={(event) => update("rotation", event.target.value)}><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">270° clockwise</option></select></Field>;
  if (tool.id === "number-pdf") return <Field label="Number label" hint="Numbers appear at the bottom of each page."><input value={values.label ?? "Page"} onChange={(event) => update("label", event.target.value)} maxLength={24} /></Field>;
  if (tool.id === "watermark-pdf") return <Field label="Watermark text"><input value={values.label ?? "DRAFT"} onChange={(event) => update("label", event.target.value)} maxLength={40} /></Field>;
  if (tool.id === "pdf-to-jpg" || tool.id === "pdf-to-png") return <InfoBlock title="Output" text={`Each page is rendered as ${tool.id === "pdf-to-jpg" ? "a JPG" : "a PNG"} and packaged into one ZIP file. Output is limited to 100 pages.`} />;
  if (tool.id === "pdf-page-counter") return <InfoBlock title="Output" text="Creates a text report with the input filename and exact PDF page count." />;
  if (tool.id === "pdf-to-word") return <InfoBlock title="Conversion limits" text="Extracts selectable text into basic DOCX paragraphs. Scanned PDFs are not OCR'd, and complex layout, tables, and fonts are not preserved. Limited to 100 pages." />;
  if (tool.id === "pdf-to-text") return <InfoBlock title="Text extraction" text="Selectable text is extracted page by page. Scanned image-only pages are not OCR'd." />;
  if (tool.id === "jpg-to-pdf" || tool.id === "image-to-pdf") return <>
    <Field label="PDF page size"><select value={values.pageSize ?? "a4"} onChange={(event) => update("pageSize", event.target.value)}><option value="a4">A4</option><option value="letter">US Letter</option></select></Field>
    <Field label="Page orientation"><select value={values.orientation ?? "portrait"} onChange={(event) => update("orientation", event.target.value)}><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></Field>
    <Field label="Page margin (mm)"><select value={values.margin ?? "10"} onChange={(event) => update("margin", event.target.value)}><option value="0">No margin</option><option value="10">10 mm</option><option value="20">20 mm</option></select></Field>
    <InfoBlock title="Consistent page layout" text="Every image is fitted proportionally inside the same page size and orientation. No image is stretched or cropped. Use the arrows beside each image to change page order." />
  </>;
  if (tool.id === "merge-pdf") return <InfoBlock title="File order" text={files.length > 1 ? "Use the arrows beside each file to change the page order." : "Add more PDFs to combine them."} />;
  if (tool.id === "compress-image") return <>
    <Field label="WebP quality" hint="Lower quality usually means a smaller file; results vary by image."><input type="range" min="0.2" max="0.95" step="0.05" value={values.quality ?? "0.78"} onChange={(event) => update("quality", event.target.value)} /><span className="range-value">{Math.round(Number(values.quality ?? 0.78) * 100)}%</span></Field>
    {files[0] && <InfoBlock title="Original size" text={formatBytes(files[0].size)} />}
  </>;
  if (tool.id === "resize-image") return <><Field label="Width (px)"><input type="number" min="1" value={values.width ?? ""} onChange={(event) => update("width", event.target.value)} placeholder="Image width" /></Field><Field label="Height (px)"><input type="number" min="1" value={values.height ?? ""} onChange={(event) => update("height", event.target.value)} placeholder="Image height" /></Field><Field label="Keep aspect ratio"><select value={values.maintainRatio ?? "true"} onChange={(event) => update("maintainRatio", event.target.value)}><option value="true">On</option><option value="false">Off</option></select></Field><InfoBlock title="Tip" text="With ratio lock on, changing one dimension preserves proportions. Turn it off to set exact independent dimensions." /></>;
  if (tool.id === "convert-image") return <Field label="Output format"><select value={values.format ?? "image/webp"} onChange={(event) => update("format", event.target.value)}><option value="image/webp">WebP</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></select></Field>;
  if (tool.id === "crop-image") return <><Field label="Aspect ratio"><select value={values.aspectRatio ?? "free"} onChange={(event) => update("aspectRatio", event.target.value)}><option value="free">Free</option><option value="1">Square (1:1)</option><option value="1.333333">Landscape (4:3)</option><option value="1.777778">Widescreen (16:9)</option></select></Field><Field label="Crop X (px)"><input type="number" min="0" value={values.x ?? "0"} onChange={(event) => update("x", event.target.value)} /></Field><Field label="Crop Y (px)"><input type="number" min="0" value={values.y ?? "0"} onChange={(event) => update("y", event.target.value)} /></Field><Field label="Crop width (px)"><input type="number" min="1" value={values.cropWidth ?? ""} onChange={(event) => update("cropWidth", event.target.value)} placeholder="Full width" /></Field><Field label="Crop height (px)"><input type="number" min="1" value={values.cropHeight ?? ""} onChange={(event) => update("cropHeight", event.target.value)} placeholder="Full height" /></Field></>;
  if (tool.id === "watermark-image") return <><Field label="Watermark text"><input maxLength={100} value={values.label ?? ""} onChange={(event) => update("label", event.target.value)} placeholder="Your text" /></Field><Field label="Text color"><input type="color" value={values.color ?? "#FFFFFF"} onChange={(event) => update("color", event.target.value)} /></Field><Field label="Text size (px)"><input type="number" min="12" max="96" value={values.watermarkSize ?? "36"} onChange={(event) => update("watermarkSize", event.target.value)} /></Field><Field label="Opacity"><input type="range" min="0.1" max="1" step="0.05" value={values.opacity ?? "0.65"} onChange={(event) => update("opacity", event.target.value)} /><span className="range-value">{Math.round(Number(values.opacity ?? "0.65") * 100)}%</span></Field></>;
  if (tool.id === "blur-image") return <Field label="Blur radius (px)"><input type="range" min="1" max="24" value={values.blurRadius ?? "8"} onChange={(event) => update("blurRadius", event.target.value)} /><span className="range-value">{values.blurRadius ?? "8"} px</span></Field>;
  if (tool.id === "image-filters") return <Field label="Filter"><select value={values.filter ?? "vivid"} onChange={(event) => update("filter", event.target.value)}><option value="vivid">Vivid</option><option value="warm">Warm</option><option value="cool">Cool</option><option value="vintage">Vintage</option><option value="grayscale">Grayscale</option></select></Field>;
  if (tool.id === "favicon-generator") return <InfoBlock title="Included sizes" text="Creates square PNG icons at 16, 32, 48, 180, 192, and 512 pixels in a ZIP file." />;
  if (tool.id === "color-picker") return <><Field label="Selected color"><input type="color" value={values.color ?? "#000000"} onChange={(event) => update("color", event.target.value)} /></Field><InfoBlock title="Pick a color" text="Click anywhere on the image preview to sample a pixel. Transparent pixels are blended over white." /></>;
  if (tool.id === "image-metadata") return <InfoBlock title="Metadata available" text="Reports decoded dimensions, MIME format, file size, and last-modified time. EXIF/IPTC camera and location tags are not read." />;
  if (tool.id === "word-to-pdf") return <InfoBlock title="DOCX conversion" text="Extracts paragraph text from DOCX and creates a basic PDF. Images, table layout, styles, and embedded fonts are not preserved." />;
  if (tool.id === "excel-viewer") return <InfoBlock title="Workbook preview" text="Reads the first worksheet of an XLSX file. Preview is capped at 1,000 rows and 50 columns; macros are not executed." />;
  if (tool.id === "excel-to-pdf") return <InfoBlock title="Workbook conversion" text="Exports the first worksheet as plain text in a paginated PDF. Spreadsheet formatting, formulas, charts, and other sheets are not preserved." />;
  if (tool.id === "video-to-frames") return <><Field label="Start time (seconds)"><input type="number" min="0" step="0.1" value={values.start ?? "0"} onChange={(event) => update("start", event.target.value)} /></Field><Field label="End time (seconds)" hint="Times beyond the video duration are clamped to its end."><input type="number" min="0.1" step="0.1" value={values.end ?? "10"} onChange={(event) => update("end", event.target.value)} /></Field><Field label="Frame interval (seconds)"><input type="number" min="0.1" step="0.1" value={values.interval ?? "1"} onChange={(event) => update("interval", event.target.value)} /></Field><InfoBlock title="Limits" text="Captures at most 120 JPG frames from a browser-decodable video." /></>;
  if (tool.id === "audio-merger") return <InfoBlock title="File order and limits" text={files.length > 1 ? "Audio is joined in the displayed order. Choose up to 10 files and 100 MB combined; output is uncompressed WAV and can be larger than the inputs." : "Add at least two audio files to merge them in order. Up to 10 files and 100 MB combined."} />;
  if (tool.id === "audio-metadata") return <InfoBlock title="Metadata available" text="Reads technical properties by decoding the audio. Embedded title, artist, album, and artwork tags are not included." />;
  if (tool.id === "audio-converter") return <InfoBlock title="Output format" text="Creates 16-bit PCM WAV using your browser's audio decoder. It may be larger than the source file." />;
  if (tool.id === "audio-compressor") return <InfoBlock title="Compression method" text="Creates mono 8-bit PCM WAV at up to 22,050 Hz. Audio quality is reduced; the output can still be larger for already-small source files." />;
  if (tool.id === "audio-volume") return <><Field label="Gain" hint="0× mutes; 1× keeps the original level."><input type="range" min="0" max="2" step="0.1" value={values.gain ?? "1.5"} onChange={(event) => update("gain", event.target.value)} /><span className="range-value">{Number(values.gain ?? "1.5").toFixed(1)}×</span></Field><InfoBlock title="Output" text="Exports a 16-bit PCM WAV. Samples above the supported range are clipped." /></>;
  if (tool.id === "audio-speed") return <><Field label="Speed" hint="Changing speed also changes pitch."><input type="range" min="0.5" max="2" step="0.05" value={values.speed ?? "1.25"} onChange={(event) => update("speed", event.target.value)} /><span className="range-value">{Number(values.speed ?? "1.25").toFixed(2)}×</span></Field><InfoBlock title="Output" text="Exports a 16-bit PCM WAV. Playback speed changes without pitch correction." /></>;
  if (tool.id === "rotate-image") return <><Field label="Rotate"><select value={values.rotation ?? "90"} onChange={(event) => update("rotation", event.target.value)}><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">270° clockwise</option></select></Field><Field label="Flip (optional)"><select value={values.flip ?? "none"} onChange={(event) => update("flip", event.target.value)}><option value="none">No flip</option><option value="horizontal">Mirror horizontally</option><option value="vertical">Flip vertically</option></select></Field></>;
  if (tool.id === "video-thumbnail") return <Field label="Frame time (seconds)" hint="The time is clamped to the available video duration."><input type="number" min="0" step="0.1" value={values.seconds ?? "1"} onChange={(event) => update("seconds", event.target.value)} /></Field>;
  if (tool.id === "audio-trim-wav") return <><Field label="Start (seconds)"><input type="number" min="0" step="0.1" value={values.start ?? "0"} onChange={(event) => update("start", event.target.value)} /></Field><Field label="End (seconds)" hint="The file must be decodable by Web Audio."><input type="number" min="0.1" step="0.1" value={values.end ?? "10"} onChange={(event) => update("end", event.target.value)} /></Field><InfoBlock title="Output format" text="16-bit PCM WAV. This is uncompressed and may be larger than the source." /></>;
  if (tool.id === "base64-text" || tool.id === "url-encoder") return <Field label="Operation"><select value={values.mode ?? "encode"} onChange={(event) => update("mode", event.target.value)}><option value="encode">Encode</option><option value="decode">Decode</option></select></Field>;
  if (tool.id === "password-generator") return <><Field label="Include lowercase letters"><select value={values.lower ?? "true"} onChange={(event) => update("lower", event.target.value)}><option value="true">Yes</option><option value="false">No</option></select></Field><Field label="Include uppercase letters"><select value={values.upper ?? "true"} onChange={(event) => update("upper", event.target.value)}><option value="true">Yes</option><option value="false">No</option></select></Field><Field label="Include numbers"><select value={values.numbers ?? "true"} onChange={(event) => update("numbers", event.target.value)}><option value="true">Yes</option><option value="false">No</option></select></Field><Field label="Include symbols"><select value={values.symbols ?? "false"} onChange={(event) => update("symbols", event.target.value)}><option value="false">No</option><option value="true">Yes</option></select></Field></>;
  if (tool.id === "json-validator") return <InfoBlock title="Validation" text="Checks JSON syntax locally and returns the first parser error when invalid." />;
  if (tool.id === "markdown-preview") return <InfoBlock title="Live preview" text="The preview updates as you type. Raw HTML is not executed." />;
  if (tool.id === "json-to-csv") return <InfoBlock title="Expected structure" text="Provide an array of JSON objects. Columns are collected from object keys in first-seen order." />;
  if (tool.id === "jwt-decoder") return <InfoBlock title="Security notice" text="This only decodes the header and payload. It does not verify the JWT signature or trust its claims." />;
  if (tool.id === "markdown-to-html") return <InfoBlock title="Supported Markdown" text="Exports headings, paragraphs, lists, bold, italics, and inline code. Input HTML is escaped, not executed." />;
  if (tool.id === "html-to-markdown") return <InfoBlock title="Supported HTML" text="Converts common headings, paragraphs, lists, links, emphasis, and code. Script and style content is ignored." />;
  if (tool.id === "timestamp-converter") return <Field label="Conversion direction"><select value={values.mode ?? "to-date"} onChange={(event) => update("mode", event.target.value)}><option value="to-date">Unix seconds or milliseconds to date</option><option value="to-unix">Date and time to Unix timestamp</option></select></Field>;
  if (tool.id === "text-sorter") return <><Field label="Sort order"><select value={values.order ?? "ascending"} onChange={(event) => update("order", event.target.value)}><option value="ascending">A to Z</option><option value="descending">Z to A</option></select></Field><Field label="Case sensitivity"><select value={values.caseSensitive ?? "false"} onChange={(event) => update("caseSensitive", event.target.value)}><option value="false">Ignore case</option><option value="true">Respect case</option></select></Field></>;
  return <InfoBlock title="Local processing" text="This file is processed on your device. Your original file is not changed." />;
}

function TextInputs({ tool, values, update }: { tool: ToolDefinition; values: Values; update: (key: string, value: string) => void }) {
  if (tool.id === "uuid-generator") return <Field label="How many UUIDs?" hint="Cryptographically random UUID v4 values."><input type="number" min="1" max="100" value={values.count ?? "5"} onChange={(event) => update("count", event.target.value)} /></Field>;
  if (tool.id === "text-to-pdf") return <Field label="Text for PDF"><textarea maxLength={200_000} className="large-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="Enter text to place into a paginated PDF…" /></Field>;
  if (tool.id === "html-to-pdf") return <Field label="HTML source" hint="Converts safe text content only; styles, images, and layout are ignored."><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="<h1>Heading</h1><p>Text</p>" spellCheck={false} /></Field>;
  if (["xml-formatter", "html-formatter", "css-formatter", "javascript-formatter"].includes(tool.id)) return <Field label={`${tool.name} input`}><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="Paste source code to format…" spellCheck={false} /></Field>;
  if (tool.id === "password-generator") return <><Field label="Password length"><input type="number" min="8" max="128" value={values.length ?? "16"} onChange={(event) => update("length", event.target.value)} /></Field><Field label="How many passwords?"><input type="number" min="1" max="20" value={values.count ?? "1"} onChange={(event) => update("count", event.target.value)} /></Field></>;
  if (tool.id === "hash-generator") return <>
    <Field label="Text to hash"><textarea maxLength={MAX_TEXT_INPUT} value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="Paste text to create a digest…" /></Field>
    <Field label="Hash algorithm"><select value={values.algorithm ?? "SHA-256"} onChange={(event) => update("algorithm", event.target.value)}><option>SHA-256</option><option>SHA-512</option></select></Field>
  </>;
  if (tool.id === "regex-tester") return <>
    <Field label="Pattern"><input maxLength={300} value={values.pattern ?? ""} onChange={(event) => update("pattern", event.target.value)} placeholder="e.g. [A-Z]+" /></Field>
    <Field label="Flags"><input maxLength={6} value={values.flags ?? "g"} onChange={(event) => update("flags", event.target.value)} placeholder="g, i, m" /></Field>
    <Field label="Test text"><textarea maxLength={MAX_TEXT_INPUT} value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="Paste sample text…" /></Field>
  </>;
  if (tool.id === "qr-generator" || tool.id === "base64-to-image") return <Field label={tool.id === "qr-generator" ? "Text or URL" : "Image data URL"}><textarea maxLength={tool.id === "qr-generator" ? MAX_QR_INPUT : 112_000_000} value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={tool.id === "qr-generator" ? "https://example.com" : "data:image/png;base64,…"} /></Field>;
  if (tool.id === "text-diff-checker") return <><Field label="Original text"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea" value={values.original ?? ""} onChange={(event) => update("original", event.target.value)} placeholder="Paste the original text…" /></Field><Field label="Updated text"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea" value={values.updated ?? ""} onChange={(event) => update("updated", event.target.value)} placeholder="Paste the updated text…" /></Field></>;
  if (tool.id === "number-to-words") return <Field label="Whole number (English)" hint="Supports values up to 999,999,999,999."><input type="text" inputMode="numeric" maxLength={13} value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="e.g. 12345" /></Field>;
  if (tool.id === "color-converter") return <Field label="Hex color" hint="Use a 3- or 6-digit hexadecimal value."><input maxLength={7} value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="#7C3AED" /></Field>;
  if (tool.id === "timestamp-converter") return <Field label={values.mode === "to-unix" ? "Date and time" : "Unix timestamp"} hint={values.mode === "to-unix" ? "Include a timezone such as Z for an unambiguous UTC time." : "The tool detects seconds versus milliseconds by magnitude."}><input maxLength={40} value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={values.mode === "to-unix" ? "2026-12-03T12:00:00Z" : "1733221440"} /></Field>;
  if (tool.id === "url-parser") return <Field label="Absolute URL" hint="Include the protocol, for example https://example.com/path?key=value#section."><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="https://example.com/path?key=value#section" spellCheck={false} /></Field>;
  if (tool.id === "html-entities") return <><Field label="Text or HTML entities"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={'<p>Tom & Jerry "rocks"</p>'} spellCheck={false} /></Field><Field label="Action"><select value={values.mode ?? "encode"} onChange={(event) => update("mode", event.target.value)}><option value="encode">Encode special characters</option><option value="decode">Decode HTML entities</option></select></Field></>;
  if (tool.id === "json-validator" || tool.id === "json-to-csv") return <Field label="JSON input" hint={tool.id === "json-to-csv" ? "Input must be an array of objects." : "Paste valid JSON."}><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={tool.id === "json-to-csv" ? '[{"name":"Asha","city":"Delhi"}]' : '{"hello":"world"}'} spellCheck={false} /></Field>;
  if (tool.id === "html-to-markdown") return <Field label="HTML source" hint="Scripts, styles, and embedded objects are ignored."><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="<h1>Heading</h1><p>Text</p>" spellCheck={false} /></Field>;
  if (tool.id === "markdown-to-html") return <Field label="Markdown source"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={"# Heading\n\nWrite **bold** text and lists."} spellCheck={false} /></Field>;
  if (tool.id === "character-counter" || tool.id === "text-sorter" || tool.id === "text-to-docx") return <Field label="Text"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={tool.id === "text-to-docx" ? "Enter the text for your Word document…" : "Paste or type text…"} /></Field>;
  if (tool.id === "reading-time" || tool.id === "word-counter") return <Field label="Text"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="Start typing or paste your text…" /></Field>;
  if (tool.id === "case-converter") return <>
    <Field label="Text"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="Text to convert…" /></Field>
    <Field label="Case style"><select value={values.case ?? "title"} onChange={(event) => update("case", event.target.value)}><option value="upper">UPPERCASE</option><option value="lower">lowercase</option><option value="title">Title Case</option><option value="sentence">Sentence case</option><option value="camel">camelCase</option><option value="snake">snake_case</option></select></Field>
  </>;
  if (tool.id === "text-cleaner") return <>
    <Field label="Text"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder="Paste lines to clean…" /></Field>
    <Field label="Remove duplicate lines"><select value={values.dedupe ?? "true"} onChange={(event) => update("dedupe", event.target.value)}><option value="true">Yes</option><option value="false">No</option></select></Field>
    <Field label="Remove empty lines"><select value={values.empty ?? "false"} onChange={(event) => update("empty", event.target.value)}><option value="false">No</option><option value="true">Yes</option></select></Field>
  </>;
  if (tool.id === "json-formatter") return <>
    <Field label="JSON input"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={'{\n  "hello": "world"\n}'} spellCheck={false} /></Field>
    <Field label="Output"><select value={values.mode ?? "format"} onChange={(event) => update("mode", event.target.value)}><option value="format">Pretty-print</option><option value="minify">Minify</option></select></Field>
  </>;
  if (tool.id === "csv-to-json") return <Field label="CSV input" hint="The first row is used for JSON property names. Quoted commas are supported."><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={"name,city\nAsha,Delhi"} spellCheck={false} /></Field>;
  if (tool.id === "markdown-preview") return <Field label="Markdown source"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea code-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={"# Heading\n\nWrite **bold** text and lists."} spellCheck={false} /></Field>;
  return <Field label="Text input"><textarea maxLength={MAX_TEXT_INPUT} className="large-textarea" value={values.text ?? ""} onChange={(event) => update("text", event.target.value)} placeholder={tool.id === "base64-text" ? "Enter UTF-8 text…" : "Paste text or a URL…"} /></Field>;
}

function CalculatorInputs({ tool, values, update }: { tool: ToolDefinition; values: Values; update: (key: string, value: string) => void }) {
  if (tool.id === "percentage-calculator") return <>
    <Field label="Calculation type"><select value={values.mode ?? "of"} onChange={(event) => update("mode", event.target.value)}><option value="of">What is X% of Y?</option><option value="change">Percentage change from X to Y</option></select></Field>
    <Field label={values.mode === "change" ? "Original value" : "Percentage"}><input type="number" value={values.first ?? ""} onChange={(event) => update("first", event.target.value)} placeholder={values.mode === "change" ? "100" : "15"} /></Field>
    <Field label={values.mode === "change" ? "New value" : "Number"}><input type="number" value={values.second ?? ""} onChange={(event) => update("second", event.target.value)} placeholder={values.mode === "change" ? "125" : "250"} /></Field>
  </>;
  if (tool.id === "bmi-calculator") return <>
    <Field label="Height (cm)"><input type="number" min="1" value={values.height ?? ""} onChange={(event) => update("height", event.target.value)} placeholder="170" /></Field>
    <Field label="Weight (kg)"><input type="number" min="1" value={values.weight ?? ""} onChange={(event) => update("weight", event.target.value)} placeholder="65" /></Field>
    <p className="limitation-note">BMI is a screening estimate for adults, not a medical diagnosis.</p>
  </>;
  if (tool.id === "simple-interest-calculator" || tool.id === "compound-interest-calculator") return <>
    <Field label="Principal amount"><input type="number" min="0" step="any" value={values.principal ?? ""} onChange={(event) => update("principal", event.target.value)} placeholder="10000" /></Field>
    <Field label="Annual interest rate (%)"><input type="number" min="0" step="any" value={values.rate ?? ""} onChange={(event) => update("rate", event.target.value)} placeholder="6.5" /></Field>
    <Field label="Time (years)"><input type="number" min="0" step="any" value={values.years ?? ""} onChange={(event) => update("years", event.target.value)} placeholder="3" /></Field>
    {tool.id === "compound-interest-calculator" && <Field label="Compounding frequency"><select value={values.frequency ?? "1"} onChange={(event) => update("frequency", event.target.value)}><option value="1">Annually</option><option value="2">Half-yearly</option><option value="4">Quarterly</option><option value="12">Monthly</option><option value="365">Daily</option></select></Field>}
  </>;
  if (tool.id === "time-calculator") return <>
    <Field label="Operation"><select value={values.operation ?? "add"} onChange={(event) => update("operation", event.target.value)}><option value="add">Add times</option><option value="subtract">Subtract second time from first</option></select></Field>
    {(["first", "second"] as const).map((prefix) => <div className="time-input-grid" key={prefix}><strong>{prefix === "first" ? "First time" : "Second time"}</strong>{(["Hours", "Minutes", "Seconds"] as const).map((label, index) => { const key = `${prefix}${label}`; return <Field key={key} label={label}><input type="number" min="0" max={index ? 59 : undefined} step="1" value={values[key] ?? "0"} onChange={(event) => update(key, event.target.value)} /></Field>; })}</div>)}
  </>;
  if (tool.id === "emi-calculator") return <>
    <Field label="Loan amount"><input type="number" min="1" value={values.principal ?? ""} onChange={(event) => update("principal", event.target.value)} placeholder="500000" /></Field>
    <Field label="Annual interest rate (%)"><input type="number" min="0" step="0.01" value={values.rate ?? ""} onChange={(event) => update("rate", event.target.value)} placeholder="9" /></Field>
    <Field label="Tenure (years)"><input type="number" min="0.1" step="0.1" value={values.years ?? ""} onChange={(event) => update("years", event.target.value)} placeholder="5" /></Field>
  </>;
  if (tool.id === "scientific-calculator") return <>
    <Field label="Operation"><select value={values.operation ?? "sqrt"} onChange={(event) => update("operation", event.target.value)}><option value="sqrt">Square root</option><option value="square">Square</option><option value="cube">Cube</option><option value="sin">Sine</option><option value="cos">Cosine</option><option value="tan">Tangent</option><option value="ln">Natural logarithm</option><option value="log">Base-10 logarithm</option></select></Field>
    <Field label="Number or angle"><input type="number" value={values.value ?? ""} onChange={(event) => update("value", event.target.value)} placeholder="Enter a value" /></Field>
    {["sin", "cos", "tan"].includes(values.operation ?? "sqrt") && <Field label="Angle unit"><select value={values.angle ?? "degrees"} onChange={(event) => update("angle", event.target.value)}><option value="degrees">Degrees</option><option value="radians">Radians</option></select></Field>}
  </>;
  if (tool.id === "gst-calculator") return <>
    <Field label="Amount"><input type="number" min="0" value={values.amount ?? ""} onChange={(event) => update("amount", event.target.value)} placeholder="1000" /></Field>
    <Field label="GST rate"><select value={values.rate ?? "18"} onChange={(event) => update("rate", event.target.value)}><option value="5">5%</option><option value="12">12%</option><option value="18">18%</option><option value="28">28%</option></select></Field>
    <Field label="Amount type"><select value={values.mode ?? "add"} onChange={(event) => update("mode", event.target.value)}><option value="add">Add GST to base amount</option><option value="remove">Extract GST from inclusive total</option></select></Field>
  </>;
  if (tool.id === "discount-calculator") return <>
    <Field label="Original price"><input type="number" min="0" value={values.amount ?? ""} onChange={(event) => update("amount", event.target.value)} placeholder="2500" /></Field>
    <Field label="Discount (%)"><input type="number" min="0" max="100" step="0.01" value={values.discount ?? ""} onChange={(event) => update("discount", event.target.value)} placeholder="20" /></Field>
  </>;
  if (tool.id === "date-calculator") return <>
    <Field label="Start date"><input type="date" value={values.startDate ?? ""} onChange={(event) => update("startDate", event.target.value)} /></Field>
    <Field label="End date"><input type="date" value={values.endDate ?? ""} onChange={(event) => update("endDate", event.target.value)} /></Field>
  </>;
  if (tool.id === "age-calculator") return <Field label="Date of birth"><input type="date" value={values.birthDate ?? ""} onChange={(event) => update("birthDate", event.target.value)} /></Field>;
  const toolType: Record<string, string> = {
    "temperature-converter": "temperature",
    "length-converter": "length",
    "weight-converter": "mass",
    "area-converter": "area",
    "storage-converter": "storage",
    "volume-converter": "volume",
    "speed-converter": "speed",
  };
  const type = toolType[tool.id] ?? values.type ?? "length";
  return <>
    {tool.id === "unit-converter" && <Field label="Conversion type"><select value={type} onChange={(event) => { update("type", event.target.value); update("from", ""); update("to", ""); }}><option value="length">Length</option><option value="mass">Weight</option><option value="temperature">Temperature</option><option value="area">Area</option><option value="storage">Data storage</option><option value="volume">Volume</option><option value="speed">Speed</option></select></Field>}
    <Field label="Value"><input type="number" value={values.value ?? ""} onChange={(event) => update("value", event.target.value)} placeholder="1" /></Field>
    <Field label="From"><select value={values.from ?? ""} onChange={(event) => update("from", event.target.value)}><UnitOptions type={type} /></select></Field>
    <Field label="To"><select value={values.to ?? ""} onChange={(event) => update("to", event.target.value)}><UnitOptions type={type} /></select></Field>
  </>;
}

function UnitOptions({ type }: { type: string }) {
  const units = type === "mass" ? ["Kilogram", "Gram", "Pound", "Ounce"]
    : type === "temperature" ? ["Celsius", "Fahrenheit", "Kelvin"]
      : type === "area" ? ["Square meter", "Square kilometer", "Square centimeter", "Hectare", "Acre", "Square foot"]
        : type === "storage" ? ["Byte", "Kilobyte", "Megabyte", "Gigabyte", "Kibibyte", "Mebibyte", "Gibibyte"]
          : type === "volume" ? ["Liter", "Milliliter", "Cubic meter", "US gallon", "Imperial gallon"]
            : type === "speed" ? ["Meter per second", "Kilometer per hour", "Mile per hour", "Knot"]
              : ["Meter", "Kilometer", "Centimeter", "Millimeter", "Mile", "Foot", "Inch"];
  return <><option value="" disabled>Select unit</option>{units.map((unit) => <option key={unit}>{unit}</option>)}</>;
}

function numberValue(value: string | undefined, fallback: number) {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error("Enter a valid number.");
  return parsed;
}

function actionLabel(tool: ToolDefinition) {
  const actions: Record<string, string> = {
    "merge-pdf": "Merge PDFs",
    "split-pdf": "Extract pages",
    "delete-pdf-pages": "Delete selected pages",
    "organize-pdf": "Apply page order",
    "crop-pdf": "Crop PDF pages",
    "pdf-metadata": "Save metadata",
    "compare-pdf": "Compare PDFs",
    "compress-pdf": "Optimize PDF",
    "grayscale-pdf": "Convert to grayscale",
    "edit-pdf": "Add text overlay",
    "sign-pdf": "Place typed signature",
    "rotate-pdf": "Rotate PDF",
    "number-pdf": "Add page numbers",
    "watermark-pdf": "Apply watermark",
    "pdf-to-jpg": "Convert to JPG",
    "pdf-to-png": "Convert to PNG",
    "pdf-to-text": "Extract text",
    "pdf-page-counter": "Count pages",
    "pdf-to-word": "Convert to Word",
    "jpg-to-pdf": "Create PDF",
    "image-to-pdf": "Create PDF",
    "compress-image": "Compress image",
    "resize-image": "Resize image",
    "convert-image": "Convert image",
    "crop-image": "Crop image",
    "rotate-image": "Apply rotation",
    "grayscale-image": "Create grayscale",
    "watermark-image": "Add watermark",
    "blur-image": "Blur image",
    "image-filters": "Apply filter",
    "favicon-generator": "Create favicon pack",
    "color-picker": "Copy color values",
    "image-metadata": "Read image metadata",
    "image-to-base64": "Create data URL",
    "base64-to-image": "Decode image",
    "case-converter": "Convert case",
    "text-cleaner": "Clean text",
    "text-diff-checker": "Compare text",
    "text-sorter": "Sort lines",
    "text-to-docx": "Create Word document",
    "markdown-to-html": "Convert to HTML",
    "html-to-markdown": "Convert to Markdown",
    "text-to-pdf": "Create PDF",
    "html-to-pdf": "Create PDF from HTML text",
    "word-to-pdf": "Convert DOCX to PDF",
    "excel-viewer": "Preview worksheet",
    "excel-to-pdf": "Export worksheet to PDF",
    "xml-formatter": "Format XML",
    "html-formatter": "Format HTML",
    "css-formatter": "Format CSS",
    "javascript-formatter": "Format JavaScript",
    "json-formatter": "Process JSON",
    "json-validator": "Validate JSON",
    "csv-to-json": "Convert to JSON",
    "json-to-csv": "Convert to CSV",
    "markdown-preview": "Preview Markdown",
    "base64-text": "Run conversion",
    "url-encoder": "Run conversion",
    "hash-generator": "Generate hash",
    "uuid-generator": "Generate UUIDs",
    "regex-tester": "Test expression",
    "jwt-decoder": "Decode JWT",
    "password-generator": "Generate passwords",
    "color-converter": "Convert color",
    "timestamp-converter": "Convert timestamp",
    "qr-generator": "Create QR code",
    "video-thumbnail": "Extract frame",
    "video-to-frames": "Extract frames",
    "audio-trim-wav": "Trim and export WAV",
    "audio-merger": "Merge audio files",
    "audio-metadata": "Read audio metadata",
    "audio-converter": "Convert to WAV",
    "audio-compressor": "Compress audio",
    "audio-volume": "Adjust audio volume",
    "audio-speed": "Change audio speed",
  };
  return actions[tool.id] ?? tool.name;
}

async function decodeImageData(input: string): Promise<DownloadResult> {
  const match = input.trim().match(/^data:(image\/(?:png|jpeg|webp|gif|bmp));base64,([\s\S]+)$/i);
  if (!match) throw new Error("Enter a complete image data URL such as data:image/png;base64,…");
  const encoded = match[2].replace(/\s/g, "");
  if (encoded.length > Math.ceil(80 * 1024 * 1024 * 4 / 3) + 4) {
    throw new Error("Decoded image data is too large to process safely.");
  }
  let binary: string;
  try { binary = atob(encoded); } catch { throw new Error("The Base64 image data is invalid."); }
  if (binary.length > 80 * 1024 * 1024) throw new Error("Decoded image data is too large to process safely.");
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  const type = match[1].toLowerCase();
  if (!imageTypeMatchesSignature(bytes, type)) {
    throw new Error("The data URL's image type does not match the encoded file.");
  }
  const bitmap = await createImageBitmap(new Blob([bytes], { type })).catch(() => {
    throw new Error("The encoded image is malformed or cannot be decoded by this browser.");
  });
  try {
    if (bitmap.width * bitmap.height > 40_000_000) {
      throw new Error("Decoded image data exceeds the 40-megapixel browser processing limit.");
    }
  } finally {
    bitmap.close();
  }
  const ext = type === "image/jpeg" ? "jpg" : type.slice(6);
  return { blob: new Blob([bytes], { type }), name: `decoded-image.${ext}` };
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

function InfoBlock({ title, text }: { title: string; text: string }) {
  return <div className="info-block"><strong>{title}</strong><span>{text}</span></div>;
}

function MarkdownPreview({ blocks }: { blocks: ReturnType<typeof createMarkdownBlocks> }) {
  return <div className="markdown-render">
    {blocks.map((block) => {
      if (block.kind === "space") return <div className="markdown-space" key={block.key} />;
      if (block.kind === "h1") return <h2 key={block.key}><InlineMarkdown text={block.text} /></h2>;
      if (block.kind === "h2") return <h3 key={block.key}><InlineMarkdown text={block.text} /></h3>;
      if (block.kind === "h3") return <h4 key={block.key}><InlineMarkdown text={block.text} /></h4>;
      if (block.kind === "li") return <div className="markdown-list-item" key={block.key}>• <InlineMarkdown text={block.text} /></div>;
      return <p key={block.key}><InlineMarkdown text={block.text} /></p>;
    })}
  </div>;
}

function InlineMarkdown({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return <>{parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    return <span key={index}>{part}</span>;
  })}</>;
}

function testRegexInWorker(pattern: string, flags: string, text: string, signal: AbortSignal) {
  if (pattern.length > 300) return Promise.reject(new Error("Regular expression patterns are limited to 300 characters."));
  if (text.length > 1_000_000) return Promise.reject(new Error("Test text is limited to 1 MB."));
  const source = `
    self.onmessage = ({ data }) => {
      try {
        const flags = Array.from(new Set((data.flags + "g").split(""))).join("");
        const expression = new RegExp(data.pattern, flags);
        const results = [];
        let match;
        while ((match = expression.exec(data.text)) !== null && results.length < 1000) {
          results.push((results.length + 1) + '. "' + match[0] + '" at index ' + match.index);
          if (match[0].length === 0) expression.lastIndex += 1;
        }
        self.postMessage({ result: results.length ? results.join("\\n") + (results.length === 1000 ? "\\nShowing first 1,000 matches." : "") : "No matches found." });
      } catch (error) {
        self.postMessage({ error: error.message || "Invalid regular expression." });
      }
    };
  `;
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  return new Promise<string>((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(url);
    } catch (reason) {
      URL.revokeObjectURL(url);
      reject(reason instanceof Error ? reason : new Error("The regular expression worker could not start."));
      return;
    }
    let timer = 0;
    const cleanup = () => {
      window.clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      worker.terminate();
      URL.revokeObjectURL(url);
    };
    const cancel = () => {
      cleanup();
      reject(new DOMException("Operation cancelled.", "AbortError"));
    };
    timer = window.setTimeout(() => {
      cleanup();
      reject(new Error("This pattern took too long to evaluate. Try a simpler expression."));
    }, 1500);
    signal.addEventListener("abort", cancel, { once: true });
    worker.onmessage = (event: MessageEvent<{ result?: string; error?: string }>) => {
      cleanup();
      if (event.data.error) reject(new Error(`Invalid regular expression: ${event.data.error}`));
      else resolve(event.data.result ?? "No matches found.");
    };
    worker.onerror = () => {
      cleanup();
      reject(new Error("The regular expression worker could not run in this browser."));
    };
    worker.postMessage({ pattern, flags, text });
  });
}

function OutputCard({ result, copied, onCopy, onReset }: {
  result: DownloadResult;
  copied: boolean;
  onCopy: () => void;
  onReset: () => void;
}) {
  const [href, setHref] = useState("");
  const [text, setText] = useState("");
  const [textLoaded, setTextLoaded] = useState(false);
  const isText = result.blob.type.startsWith("text/");
  const isHtml = result.blob.type.startsWith("text/html");
  const downloadName = sanitizeDownloadName(result.name);
  useEffect(() => {
    const url = URL.createObjectURL(result.blob);
    setHref(url);
    setText("");
    setTextLoaded(false);
    if (isText && result.blob.size < 1_000_000) {
      result.blob.text().then((value) => {
        setText(value);
        setTextLoaded(true);
      });
    }
    return () => URL.revokeObjectURL(url);
  }, [result, isText]);
  return <div className="output-card">
    <div className="output-success"><span><Check size={17} /></span><div><strong>Your result is ready</strong><small>{result.name} · {formatBytes(result.blob.size)}{result.description ? ` · ${result.description}` : ""}</small></div></div>
    {isText && textLoaded && !isHtml && <pre className="output-text">{text || "The output is empty."}</pre>}
    {isHtml && href && <iframe className="output-html-preview" src={href} sandbox="" title="Generated HTML preview" loading="lazy" />}
    {result.blob.type.startsWith("image/") && href && <img className="output-image" src={href} alt="Processed output preview" />}
    {result.blob.type === "application/pdf" && href && <iframe className="output-pdf-preview" src={href} title="Processed PDF preview" loading="lazy" />}
    {result.blob.type.startsWith("audio/") && href && <audio className="output-media-preview" controls src={href}>Audio preview is not supported by this browser.</audio>}
    {result.blob.type.startsWith("video/") && href && <video className="output-media-preview" controls src={href}>Video preview is not supported by this browser.</video>}
    <div className="output-actions">
      <a className="primary-button" href={href} download={downloadName}><Download size={16} /> Download result</a>
      {isText && <button className="secondary-button" onClick={onCopy}>{copied ? <Check size={15} /> : <Clipboard size={15} />}{copied ? "Copied" : "Copy text"}</button>}
      <button className="text-button" onClick={onReset}><RotateCcw size={14} /> Start over</button>
    </div>
  </div>;
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const next = [...items];
  const target = index + direction;
  if (target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

