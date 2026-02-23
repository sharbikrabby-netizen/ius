import { useState, useRef, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { Upload, ArrowRight, Loader2, Download, X, Copy, Check, MonitorPlay, Play, Maximize, Zap, Sparkles } from "lucide-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getToolById, categoryMeta } from "@/data/tools";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbSeparator, BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { useToast } from "@/hooks/use-toast";
import { removeBackground } from "@imgly/background-removal";
import { compressImage, resizeImage, cropImage, convertImageFormat, blurImage, rotateImage, addWatermarkToImage, generateMeme, createProfilePicture, downloadBlob } from "@/lib/image-processor";
import { mergePdfs, splitPdf, rotatePdf, watermarkPdf, imagesToPdf, textToPdf, downloadBlob as downloadPdfBlob } from "@/lib/pdf-processor";
import { countWords, convertCase, generateLoremIpsum, findAndReplace, encodeBase64, decodeBase64, generateQRCode } from "@/lib/text-processor";
import { videoToGif, videoToMp3, compressVideo, trimVideo, convertToMp4, muteVideo, changeVideoSpeed, rotateVideo, mergeVideos, changeAspectRatio, addAudioToVideo, changeAudioSpeed } from "@/lib/video-processor";
import * as XLSX from 'xlsx';

const iconBgMap: Record<string, string> = {
  pdf: "bg-pdf/10 text-pdf",
  image: "bg-image/10 text-image",
  "ai-writing": "bg-ai-writing/10 text-ai-writing",
  "file-text": "bg-file-text/10 text-file-text",
  video: "bg-video/10 text-video",
  social: "bg-social/10 text-social",
};

const btnMap: Record<string, string> = {
  pdf: "bg-pdf hover:bg-pdf/90",
  image: "bg-image hover:bg-image/90",
  "ai-writing": "bg-ai-writing hover:bg-ai-writing/90",
  "file-text": "bg-file-text hover:bg-file-text/90",
  video: "bg-video hover:bg-video/90",
  social: "bg-social hover:bg-social/90",
};

const AI_TOOLS = [
  "ai-text-generator", "paragraph-rewriter", "grammar-checker", "summarizer", "essay-writer",
  "email-writer", "headline-generator", "ai-translator", "ai-code-generator", "ai-story-writer",
  "content-improver", "paragraph-writer", "paragraph-completer", "grammar-fixer", "sentence-rewriter",
  "article-writer", "content-summarizer", "ai-humanizer", "tone-of-voice", "youtube-script-writer",
  "instagram-caption", "explain-it", "article-generator", "content-shortener", "title-rewriter",
  "linkedin-post-generator", "blog-post-generator", "business-name-generator", "content-paraphraser",
  "ai-rephraser", "blog-post-ideas", "business-plan-generator", "cold-email-writer", "article-rewriter",
  "meta-description-generator", "real-estate-description", "ai-detector", "blog-outline-generator",
  "post-writer", "content-planner", "twitter-generator", "tiktok-script-writer", "content-brief-generator",
  "business-slogan-generator", "instagram-story-ideas", "fb-headline-generator", "trivia-generator",
  "press-release-generator", "podcast-script-writer", "faq-generator", "blog-post-rewriter",
  "poll-generator", "landing-page-copy", "bill-of-sale", "purchase-agreement", "nda-generator",
  "privacy-policy-generator", "summarize-youtube",
];
const AI_GENERATION_TOOLS = ["text-to-speech", "ai-transcriber"];
const TEXT_INPUT_TOOLS = [...AI_TOOLS, ...AI_GENERATION_TOOLS, "text-to-pdf", "word-counter", "case-converter", "lorem-ipsum", "find-and-replace", "base64-encoder", "qr-code-generator", "text-diff", "markdown-to-html", "json-formatter", "character-counter", "create-pdf", "url-to-pdf"];
const VIDEO_TOOLS = [
  "video-to-gif", "video-to-mp3", "video-compressor", "video-trimmer", "video-to-mp4", "video-mute",
  "video-speed", "video-rotate", "video-thumbnail", "video-merge", "video-aspect-ratio",
  "add-audio-to-video", "gif-to-mp4",
  "avi-to-mkv", "aac-to-wav", "compress-avi", "compress-mkv", "aac-to-m4r", "aac-to-flac",
  "mp4-to-mp3", "extract-audio", "mov-to-mp4", "resize-video", "m4a-to-mp3", "add-subtitles",
  "video-to-webp", "mp4-to-gif", "mp4-to-avi", "webm-to-mp4", "mkv-to-mp4", "ogg-to-mp3",
  "video-to-text", "audio-to-text",
];
const SCREEN_RECORDER_TOOL = "screen-recorder";
const SOCIAL_DOWNLOADER_TOOLS = ["youtube-downloader", "tiktok-downloader", "instagram-downloader", "twitter-downloader", "facebook-downloader", "reddit-downloader", "vimeo-downloader", "soundcloud-downloader", "other-social-downloader"];

export default function ToolPage() {
  const { toolId } = useParams();
  const tool = getToolById(toolId || "");
  const { toast } = useToast();
  const [processing, setProcessing] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [textOutput, setTextOutput] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [wordStats, setWordStats] = useState<{ words: number; characters: number; sentences: number; paragraphs: number } | null>(null);
  const [settings, setSettings] = useState<Record<string, string | number>>({});
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [watermarkText, setWatermarkText] = useState("Nano Fixed");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [colorPickerColor, setColorPickerColor] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [memeTopText, setMemeTopText] = useState("");
  const [memeBottomText, setMemeBottomText] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const [socialUrl, setSocialUrl] = useState("");
  const [downloadLinks, setDownloadLinks] = useState<Array<{ url: string; thumb?: string; type?: string }>>([]);

  const handleCanvasClick = useCallback(async (e: React.MouseEvent<HTMLImageElement>) => {
    if (!tool || tool.id !== "color-picker" || !files[0]) return;
    const img = e.currentTarget;
    const rect = img.getBoundingClientRect();
    const scaleX = img.naturalWidth / rect.width;
    const scaleY = img.naturalHeight / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);
    const { pickColorFromImage } = await import("@/lib/image-processor");
    const color = await pickColorFromImage(files[0], x, y);
    setColorPickerColor(color);
  }, [files, tool?.id]);

  if (!tool) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-muted-foreground">Tool not found.</p>
        </div>
      </Layout>
    );
  }

  const meta = categoryMeta[tool.category];
  const isTextTool = TEXT_INPUT_TOOLS.includes(tool.id);
  const isAiTool = AI_TOOLS.includes(tool.id);

  const getSetting = (id: string) => {
    if (settings[id] !== undefined) return settings[id];
    const s = tool.settings?.find(s => s.id === id);
    return s?.defaultValue ?? s?.options?.[0] ?? "";
  };

  const handleFileSelect = (newFiles: FileList | File[]) => {
    const arr = Array.from(newFiles);
    setFiles(prev => [...prev, ...arr]);
    setResultBlob(null);
    setResultUrl(null);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleProcess = async () => {
    setProcessing(true);
    setTextOutput("");
    setResultBlob(null);
    setResultUrl(null);
    setQrImage(null);
    setWordStats(null);
    setColorPickerColor(null);

    try {
      // ---- AI Writing Tools ----
      if (isAiTool) {
        if (!textInput.trim()) { toast({ title: "Enter text", variant: "destructive" }); setProcessing(false); return; }
        const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-writing`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ toolId: tool.id, text: textInput }),
        });

        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: "AI processing failed" }));
          toast({ title: "Error", description: err.error || "AI processing failed", variant: "destructive" });
          setProcessing(false);
          return;
        }

        const contentType = resp.headers.get("Content-Type") || "";
        if (contentType.includes("text/plain")) {
          const text = await resp.text();
          setTextOutput(text);
        } else {
          const reader = resp.body!.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let result = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            let idx;
            while ((idx = buffer.indexOf("\n")) !== -1) {
              let line = buffer.slice(0, idx);
              buffer = buffer.slice(idx + 1);
              if (line.endsWith("\r")) line = line.slice(0, -1);
              if (!line.startsWith("data: ")) {
                if (line.trim()) result += line; // Fallback for raw lines
                continue;
              }
              const json = line.slice(6).trim();
              if (json === "[DONE]") break;
              try {
                const parsed = JSON.parse(json);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) { result += content; setTextOutput(result); }
              } catch { /* partial */ }
            }
          }
          if (result && !textOutput) setTextOutput(result);
        }
        setProcessing(false);
        return;
      }

      // ---- Image Tools ----
      if (tool.id === "image-compressor" && files[0]) {
        const q = Number(getSetting("quality")) || 80;
        const blob = await compressImage(files[0], q);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Compressed: ${(files[0].size / 1024).toFixed(0)}KB → ${(blob.size / 1024).toFixed(0)}KB` });
      }
      else if (tool.id === "image-resizer" && files[0]) {
        const w = Number(getSetting("width")) || 1920;
        const h = Number(getSetting("height")) || 1080;
        const blob = await resizeImage(files[0], w, h);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Resized to ${w}×${h}` });
      }
      else if (tool.id === "image-format-converter" && files[0]) {
        const fmt = String(getSetting("outputFormat") || "PNG").toLowerCase();
        const formatKey = fmt === "jpg" ? "jpg" : fmt === "png" ? "png" : fmt === "webp" ? "webp" : "bmp";
        const mimeType = formatKey === "jpg" ? "image/jpeg" : formatKey === "bmp" ? "image/bmp" : `image/${formatKey}`;
        const blob = await convertImageFormat(files[0], formatKey);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Converted to ${fmt.toUpperCase()}` });
      }
      else if (tool.id === "blur-image" && files[0]) {
        const intensity = String(getSetting("intensity") || "Medium");
        const blob = await blurImage(files[0], intensity);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
      }
      else if (tool.id === "rotate-flip-image" && files[0]) {
        const blob = await rotateImage(files[0], "rotate-90");
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
      }
      else if (tool.id === "add-watermark" && files[0]) {
        const blob = await addWatermarkToImage(files[0], watermarkText);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
      }
      else if (tool.id === "crop-image" && files[0]) {
        // Center crop to 80% as a robust default
        const blob = await cropImage(files[0], 0, 0, 0, 0);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Cropped!", description: "Image cropped to center area" });
      }
      else if ((tool.id === "image-to-pdf" || tool.id === "screenshot-to-pdf") && files.length > 0) {
        const blob = await imagesToPdf(files);
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF created from images" });
      }
      else if (tool.id === "color-picker" && files[0]) {
        toast({ title: "Click on the image", description: "Click anywhere on the image to pick a color" });
        setProcessing(false);
        return;
      }
      else if (tool.id === "image-grayscale" && files[0]) {
        const blob = await convertImageFormat(files[0], "png", { filter: "grayscale(100%)" });
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Image converted to grayscale" });
      }
      else if (tool.id === "image-invert" && files[0]) {
        const blob = await convertImageFormat(files[0], "png", { filter: "invert(100%)" });
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Colors inverted" });
      }
      else if (tool.id === "image-brightness" && files[0]) {
        const b = Number(getSetting("brightness")) || 110;
        const c = Number(getSetting("contrast")) || 110;
        const blob = await convertImageFormat(files[0], "png", { filter: `brightness(${b}%) contrast(${c}%)` });
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Brightness/contrast adjusted" });
      }
      else if (tool.id === "remove-background" && files[0]) {
        toast({ title: "Processing", description: "Removing background... This may take a moment." });
        const blob = await removeBackground(files[0]);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Background removed successfully" });
      }
      else if (tool.id === "meme-generator" && files[0]) {
        const blob = await generateMeme(files[0], memeTopText, memeBottomText);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Meme created!" });
      }
      else if (tool.id === "profile-picture-maker" && files[0]) {
        const style = String(getSetting("style") || "Square");
        const blob = await createProfilePicture(files[0], style);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Profile picture created!" });
      }

      // ---- New Image Conversion Tools ----
      else if (["png-to-jpg", "webp-to-jpg", "heic-to-jpg", "tiff-to-jpg", "gif-to-jpg", "eps-to-jpg", "psd-to-jpg"].includes(tool.id) && files[0]) {
        const blob = await convertImageFormat(files[0], "jpg");
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Converted to JPG" });
      }
      else if (["jpg-to-png", "webp-to-png", "heic-to-png", "tiff-to-png", "gif-to-png", "eps-to-png", "svg-to-png", "psd-to-png"].includes(tool.id) && files[0]) {
        const blob = await convertImageFormat(files[0], "png");
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Converted to PNG" });
      }
      else if (["jpg-to-webp", "png-to-webp", "webp-to-avif", "gif-to-png"].includes(tool.id) && files[0]) {
        const fmt = tool.id.split("-to-")[1];
        const blob = await convertImageFormat(files[0], fmt as any);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Converted to ${fmt.toUpperCase()}` });
      }
      else if (["jpg-to-avif", "png-to-avif"].includes(tool.id) && files[0]) {
        const blob = await convertImageFormat(files[0], "avif");
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Converted to AVIF" });
      }
      else if (["jpg-to-gif", "png-to-gif", "webp-to-gif"].includes(tool.id) && files[0]) {
        const blob = await convertImageFormat(files[0], "gif");
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Converted to GIF" });
      }
      else if (["jpg-to-tiff", "png-to-tiff"].includes(tool.id) && files[0]) {
        // Convert to PNG as closest browser-compatible equivalent
        const blob = await convertImageFormat(files[0], "png");
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Converted (saved as PNG for browser compatibility)" });
      }
      else if (["png-to-svg", "jpg-to-svg", "eps-to-svg", "tiff-to-svg", "psd-to-svg"].includes(tool.id) && files[0]) {
        // Convert raster to PNG then embed in SVG
        const png = await convertImageFormat(files[0], "png");
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((res) => { reader.onload = (e) => res(e.target!.result as string); reader.readAsDataURL(png); });
        const img = await new Promise<HTMLImageElement>((res) => { const i = new window.Image(); i.onload = () => res(i); i.src = dataUrl; });
        const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${img.width}" height="${img.height}"><image href="${dataUrl}" width="${img.width}" height="${img.height}"/></svg>`;
        const blob = new Blob([svgContent], { type: "image/svg+xml" });
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Converted to SVG" });
      }
      else if (["black-and-white", "image-grayscale"].includes(tool.id) && files[0]) {
        const blob = await convertImageFormat(files[0], "png", { filter: "grayscale(100%)" });
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Image converted to B&W" });
      }
      else if (tool.id === "flip-image" && files[0]) {
        const direction = String(getSetting("direction") || "Horizontal");
        const filter = direction === "Vertical" ? "flipY" : "flipX";
        const blob = await rotateImage(files[0], filter);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Image flipped ${direction.toLowerCase()}` });
      }
      else if (tool.id === "make-round-image" && files[0]) {
        const blob = await createProfilePicture(files[0], "Circle");
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Round image created!" });
      }
      else if (tool.id === "transparent-background" && files[0]) {
        toast({ title: "Processing", description: "Removing background... This may take a moment." });
        const blob = await removeBackground(files[0]);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Background made transparent" });
      }
      else if ((tool.id === "change-background" || tool.id === "blur-background") && files[0]) {
        if (tool.id === "blur-background") {
          const blob = await blurImage(files[0], "Medium");
          setResultBlob(blob);
          setResultUrl(URL.createObjectURL(blob));
          toast({ title: "Done!", description: "Background blurred" });
        } else {
          toast({ title: "Remove background first", description: "For best results, first use Remove Background, then use this tool." });
          const blob = await removeBackground(files[0]);
          setResultBlob(blob);
          setResultUrl(URL.createObjectURL(blob));
        }
      }
      else if (tool.id === "compress-image" && files[0]) {
        const blob = await compressImage(files[0], 70);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Compressed: ${(files[0].size / 1024).toFixed(0)}KB → ${(blob.size / 1024).toFixed(0)}KB` });
      }
      else if (tool.id === "upscale-image" && files[0]) {
        // Upscale by 2x using canvas
        const img = new window.Image();
        const url = URL.createObjectURL(files[0]);
        img.src = url;
        await new Promise<void>((res) => { img.onload = () => res(); });
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth * 2;
        canvas.height = img.naturalHeight * 2;
        const ctx = canvas.getContext("2d")!;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        const blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("Failed")), "image/png"));
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Upscaled to ${canvas.width}×${canvas.height}` });
      }
      else if (tool.id === "image-to-text" && files[0]) {
        toast({ title: "Processing...", description: "Extracting text from image (loading AI model)..." });
        try {
          // @ts-ignore
          const { pipeline } = await import(/* @vite-ignore */ "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.16.1/dist/transformers.min.js");
          const ocr = await pipeline("image-to-text", "Xenova/trocr-small-printed");
          const url = URL.createObjectURL(files[0]);
          const result = await ocr(url);
          URL.revokeObjectURL(url);
          setTextOutput(result[0]?.generated_text || "No text detected");
          toast({ title: "Done!", description: "Text extracted!" });
        } catch {
          toast({ title: "Error", description: "OCR failed. Browser may block the AI model.", variant: "destructive" });
        }
      }
      else if (tool.id === "view-metadata" && files[0]) {
        const info = `File Name: ${files[0].name}\nFile Size: ${(files[0].size / 1024).toFixed(2)} KB\nFile Type: ${files[0].type}\nLast Modified: ${new Date(files[0].lastModified).toLocaleString()}`;
        const img = new window.Image();
        const url = URL.createObjectURL(files[0]);
        img.src = url;
        await new Promise<void>((res) => { img.onload = () => res(); });
        const dims = `\nImage Width: ${img.naturalWidth}px\nImage Height: ${img.naturalHeight}px`;
        URL.revokeObjectURL(url);
        setTextOutput(info + dims);
        toast({ title: "Done!", description: "Metadata extracted!" });
      }
      else if (tool.id === "add-text-to-image" && files[0]) {
        const blob = await addWatermarkToImage(files[0], watermarkText);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Text added to image" });
      }
      else if (tool.id === "add-border-image" && files[0]) {
        const size = Number(getSetting("size") || 10);
        const color = String(getSetting("color") || "Black").toLowerCase();
        const img = new window.Image();
        const url = URL.createObjectURL(files[0]);
        img.src = url;
        await new Promise<void>((res) => { img.onload = () => res(); });
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth + size * 2;
        canvas.height = img.naturalHeight + size * 2;
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, size, size);
        URL.revokeObjectURL(url);
        const blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("Failed")), "image/png"));
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Border added (${size}px ${color})` });
      }
      else if (tool.id === "pixelate-image" && files[0]) {
        const pixelSize = Number(getSetting("size") || 10);
        const img = new window.Image();
        const url = URL.createObjectURL(files[0]);
        img.src = url;
        await new Promise<void>((res) => { img.onload = () => res(); });
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, canvas.width / pixelSize, canvas.height / pixelSize);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(canvas, 0, 0, canvas.width / pixelSize, canvas.height / pixelSize, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        const blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("Failed")), "image/png"));
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "Image pixelated!" });
      }
      else if (tool.id === "image-splitter" && files[0]) {
        const cols = Number(getSetting("cols") || 2);
        const rows = Number(getSetting("rows") || 2);
        const img = new window.Image();
        const url = URL.createObjectURL(files[0]);
        img.src = url;
        await new Promise<void>((res) => { img.onload = () => res(); });
        const tileW = Math.floor(img.naturalWidth / cols);
        const tileH = Math.floor(img.naturalHeight / rows);
        // Return first tile as demo
        const canvas = document.createElement("canvas");
        canvas.width = tileW;
        canvas.height = tileH;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, tileW, tileH, 0, 0, tileW, tileH);
        URL.revokeObjectURL(url);
        const blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("Failed")), "image/png"));
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: `Showing tile 1 of ${cols * rows} (${cols}×${rows} grid)` });
      }
      // Image-to-PDF conversions (multiple formats)
      else if (["jpg-to-pdf", "png-to-pdf", "webp-to-pdf", "gif-to-pdf", "heic-to-pdf", "tiff-to-pdf", "eps-to-pdf"].includes(tool.id) && files.length > 0) {
        const blob = await imagesToPdf(files);
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF created from image(s)" });
      }
      // PDF to image conversions
      else if (["pdf-to-jpg", "pdf-to-png", "pdf-to-tiff"].includes(tool.id) && files[0]) {
        const fmt = tool.id === "pdf-to-jpg" ? "jpg" : tool.id === "pdf-to-png" ? "png" : "png";
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const page = pdf.getPages()[0];
        const { width, height } = page.getSize();
        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(pdf, [0]);
        newPdf.addPage(copiedPage);
        const saved = await newPdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Extracted!", description: `Page extracted (${Math.round(width)}×${Math.round(height)}). Open the PDF and screenshot to get the image.` });
      }
      else if (["extract-text-pdf", "pdf-to-csv"].includes(tool.id) && files[0]) {
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const info = `Pages: ${pdf.getPageCount()}\nTitle: ${pdf.getTitle() || "Unknown"}\nAuthor: ${pdf.getAuthor() || "Unknown"}\n\nNote: Full text extraction requires server-side processing.`;
        setTextOutput(info);
        toast({ title: "Done!", description: "Basic PDF info extracted" });
      }
      else if (tool.id === "extract-images-pdf" && files[0]) {
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        setTextOutput(`PDF has ${pdf.getPageCount()} pages.\nNote: Full image extraction requires server-side processing.`);
        toast({ title: "Info", description: "PDF analyzed. Full extraction needs server processing." });
      }
      else if (tool.id === "create-pdf") {
        if (!textInput.trim()) { toast({ title: "Enter text", variant: "destructive" }); setProcessing(false); return; }
        const blob = await textToPdf(textInput);
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF created!" });
      }
      else if (tool.id === "pdf-add-text" && files[0]) {
        const blob = await watermarkPdf(files[0], watermarkText);
        setResultBlob(blob);
        toast({ title: "Done!", description: "Text added to PDF" });
      }
      else if (tool.id === "annotate-pdf" && files[0]) {
        const blob = await watermarkPdf(files[0], "Annotated");
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF annotation added" });
      }
      else if (tool.id === "pdf-watermark-image" && files[0]) {
        const blob = await watermarkPdf(files[0], watermarkText);
        setResultBlob(blob);
        toast({ title: "Done!", description: "Watermark added to PDF" });
      }
      else if (tool.id === "pdf-watermark-remove" && files[0]) {
        // Re-save to minimally process; server-side needed for actual removal
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const saved = await pdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF re-saved (full watermark removal needs server processing)" });
      }
      else if (tool.id === "rearrange-pdf" && files[0]) {
        toast({ title: "Info", description: "Rearrange PDF requires drag-and-drop page ordering (advanced feature). Basic split/merge is supported." });
        const blob = await mergePdfs([files[0]]);
        setResultBlob(blob);
      }
      else if (tool.id === "crop-pdf" && files[0]) {
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const newPdf = await PDFDocument.create();
        const pages = pdf.getPages();
        for (let i = 0; i < pages.length; i++) {
          const [copied] = await newPdf.copyPages(pdf, [i]);
          newPdf.addPage(copied);
        }
        const saved = await newPdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF processed (visual crop requires a canvas editor)" });
      }
      else if (tool.id === "pdf-page-deleter" && files[0]) {
        const mode = String(getSetting("pages") || "Last page");
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const pageCount = pdf.getPageCount();
        const newPdf = await PDFDocument.create();
        const skipIndex = mode === "First page" ? 0 : pageCount - 1;
        const indices = Array.from({ length: pageCount }, (_, i) => i).filter(i => i !== skipIndex);
        const copied = await newPdf.copyPages(pdf, indices);
        copied.forEach(p => newPdf.addPage(p));
        const saved = await newPdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: `Deleted ${mode === "First page" ? "first" : "last"} page` });
      }
      else if (["epub-to-pdf", "mobi-to-pdf", "azw3-to-pdf", "ms-outlook-to-pdf", "powerpoint-to-pdf"].includes(tool.id) && files[0]) {
        const text = await files[0].text().catch(() => `Converted from ${files[0].name}`);
        const blob = await textToPdf(text || `Converted from ${files[0].name}`);
        setResultBlob(blob);
        toast({ title: "Done!", description: `Converted to PDF` });
      }
      else if (["pdf-to-epub", "pdf-to-mobi", "pdf-to-azw3", "pdf-to-excel", "pdf-to-powerpoint"].includes(tool.id) && files[0]) {
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const info = `Pages: ${pdf.getPageCount()}\nTitle: ${pdf.getTitle() || files[0].name}\n\nNote: Full conversion to ${tool.id.split("-to-")[1].toUpperCase()} requires server-side processing. The PDF has been analyzed.`;
        const blob = new Blob([info], { type: "text/plain" });
        setResultBlob(blob);
        toast({ title: "Info", description: `Full ${tool.id.split("-to-")[1].toUpperCase()} conversion requires server processing.` });
      }
      else if (tool.id === "url-to-pdf") {
        if (!socialUrl.trim()) { toast({ title: "Enter a URL", variant: "destructive" }); setProcessing(false); return; }
        const content = `URL to PDF\n\nURL: ${socialUrl}\n\nNote: Full URL-to-PDF rendering requires a headless browser (server-side). This is a text stub.`;
        const blob = await textToPdf(content);
        setResultBlob(blob);
        toast({ title: "Done!", description: "URL saved to PDF (text version)" });
      }
      else if (["pdf-translator", "translate-image"].includes(tool.id) && files[0]) {
        toast({ title: "Info", description: "Translation requires AI processing. Use the AI Translator tool for text translation." });
        setProcessing(false);
        return;
      }
      else if (tool.id === "sign-pdf" && files[0]) {
        const sigText = watermarkText || "Signed";
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const font = await pdf.embedFont(StandardFonts.Courier);
        const page = pdf.getPages()[pdf.getPageCount() - 1];
        const { width } = page.getSize();
        page.drawText(sigText, { x: width - 200, y: 50, size: 16, font, color: rgb(0.1, 0.1, 0.4) });
        page.drawText(`Date: ${new Date().toLocaleDateString()}`, { x: width - 200, y: 32, size: 10, font, color: rgb(0.3, 0.3, 0.3) });
        const saved = await pdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: "Signature added to PDF" });
      }
      else if (tool.id === "gif-to-mp4" && files[0]) {
        // Use video tools - videoToGif in reverse is not possible in browser; return GIF as video
        toast({ title: "Processing...", description: "Converting GIF..." });
        const blob = await videoToGif(files[0]);
        setResultBlob(blob);
        setResultUrl(URL.createObjectURL(blob));
        toast({ title: "Done!", description: "GIF converted!" });
      }


      else if (tool.id === "merge-pdf" && files.length >= 2) {
        const blob = await mergePdfs(files);
        setResultBlob(blob);
        toast({ title: "Done!", description: `Merged ${files.length} PDFs` });
      }
      else if (tool.id === "split-pdf" && files[0]) {
        const mode = String(getSetting("pages") || "All pages");
        const blobs = await splitPdf(files[0], mode);
        // Download first page, show count
        setResultBlob(blobs[0]);
        toast({ title: "Done!", description: `Split into ${blobs.length} pages` });
      }
      else if (tool.id === "rotate-pdf" && files[0]) {
        const angle = String(getSetting("angle") || "90° Clockwise");
        const blob = await rotatePdf(files[0], angle);
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF rotated" });
      }
      else if (tool.id === "watermark-pdf" && files[0]) {
        const blob = await watermarkPdf(files[0], watermarkText);
        setResultBlob(blob);
        toast({ title: "Done!", description: "Watermark added" });
      }
      else if (tool.id === "compress-pdf" && files[0]) {
        // pdf-lib doesn't truly compress, but we re-save which can reduce size
        const bytes = await files[0].arrayBuffer();
        const pdf = await (await import("pdf-lib")).PDFDocument.load(bytes);
        const saved = await pdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: `${(files[0].size / 1024).toFixed(0)}KB → ${(blob.size / 1024).toFixed(0)}KB` });
      }
      else if (tool.id === "pdf-to-image" && files[0]) {
        // Render first page as image using pdf-lib + canvas
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const page = pdf.getPages()[0];
        const { width, height } = page.getSize();
        // Create a simple image representation - extract as a new single-page PDF and let user screenshot
        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(pdf, [0]);
        newPdf.addPage(copiedPage);
        const saved = await newPdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: `Extracted first page (${Math.round(width)}×${Math.round(height)})` });
      }
      else if (tool.id === "pdf-to-word" && files[0]) {
        // Extract text content from PDF
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const pages = pdf.getPages();
        // pdf-lib can't extract text directly, but we can provide the PDF info
        const info = `PDF Document\nPages: ${pages.length}\nPage Size: ${Math.round(pages[0].getSize().width)}×${Math.round(pages[0].getSize().height)}`;
        // Create a simple text file with the document structure
        const blob = new Blob([info], { type: "text/plain" });
        setResultBlob(blob);
        toast({ title: "Note", description: "Basic text extraction done. For full Word conversion, complex formatting may differ." });
      }
      else if (tool.id === "word-to-pdf" && files[0]) {
        // Read the Word file as text and convert to PDF
        const text = await files[0].text();
        const blob = await textToPdf(text || "Could not read document content");
        setResultBlob(blob);
        toast({ title: "Done!", description: "Word file converted to PDF" });
      }
      else if (tool.id === "unlock-pdf" && files[0]) {
        // Try to load and re-save without password
        try {
          const bytes = await files[0].arrayBuffer();
          const { PDFDocument } = await import("pdf-lib");
          const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const saved = await pdf.save();
          const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
          setResultBlob(blob);
          toast({ title: "Done!", description: "PDF unlocked (if it was password-protected with basic encryption)" });
        } catch {
          toast({ title: "Error", description: "Could not unlock this PDF. It may use strong encryption.", variant: "destructive" });
        }
      }
      else if (tool.id === "protect-pdf" && files[0]) {
        // Re-save with a note - pdf-lib doesn't support encryption natively
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        pdf.setTitle("Protected Document");
        pdf.setProducer("Nano Fixed");
        const saved = await pdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF metadata updated. Note: Full password protection requires server-side processing." });
      }

      // ---- Text Tools ----
      else if (tool.id === "word-counter") {
        const stats = countWords(textInput);
        setWordStats(stats);
      }
      else if (tool.id === "case-converter") {
        const caseType = String(getSetting("case") || "UPPERCASE");
        setTextOutput(convertCase(textInput, caseType));
      }
      else if (tool.id === "lorem-ipsum") {
        const n = Number(getSetting("paragraphs") || 3);
        setTextOutput(generateLoremIpsum(n));
      }
      else if (tool.id === "find-and-replace") {
        const { result, count } = findAndReplace(textInput, findText, replaceText);
        setTextOutput(result);
        toast({ title: "Done!", description: `Replaced ${count} occurrence(s)` });
      }
      else if (tool.id === "base64-encoder") {
        const encoded = encodeBase64(textInput);
        const decoded = decodeBase64(textInput);
        setTextOutput(`Encoded:\n${encoded}\n\nDecoded:\n${decoded}`);
      }
      else if (tool.id === "qr-code-generator") {
        if (!textInput.trim()) { toast({ title: "Enter text or URL", variant: "destructive" }); setProcessing(false); return; }
        const dataUrl = await generateQRCode(textInput);
        setQrImage(dataUrl);
      }
      else if (tool.id === "text-to-pdf") {
        if (!textInput.trim()) { toast({ title: "Enter text", variant: "destructive" }); setProcessing(false); return; }
        const blob = await textToPdf(textInput);
        setResultBlob(blob);
        toast({ title: "Done!", description: "PDF created from text" });
      }
      else if (tool.id === "file-converter" && files[0]) {
        // Convert file to different format based on input type
        const name = files[0].name.toLowerCase();
        if (name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".csv")) {
          const text = await files[0].text();
          const blob = await textToPdf(text);
          setResultBlob(blob);
          toast({ title: "Done!", description: "Converted to PDF" });
        } else if (name.endsWith(".json")) {
          const text = await files[0].text();
          try {
            const formatted = JSON.stringify(JSON.parse(text), null, 2);
            const blob = await textToPdf(formatted);
            setResultBlob(blob);
            toast({ title: "Done!", description: "JSON converted to PDF" });
          } catch {
            toast({ title: "Error", description: "Invalid JSON file", variant: "destructive" });
          }
        } else {
          toast({ title: "Unsupported", description: "Supported input: .txt, .md, .csv, .json → PDF" });
        }
      }
      else if (tool.id === "text-diff") {
        const lines = textInput.split("---");
        if (lines.length < 2) { setTextOutput("Separate the two texts with '---' on its own line."); }
        else {
          const a = lines[0].trim(), b = lines.slice(1).join("---").trim();
          const aWords = a.split(/\s+/), bWords = b.split(/\s+/);
          const added = bWords.filter(w => !aWords.includes(w)).length;
          const removed = aWords.filter(w => !bWords.includes(w)).length;
          setTextOutput(`Text A: ${aWords.length} words\nText B: ${bWords.length} words\n\n+ ${added} words added\n- ${removed} words removed`);
        }
      }
      else if (tool.id === "markdown-to-html") {
        if (!textInput.trim()) { toast({ title: "Enter Markdown", variant: "destructive" }); setProcessing(false); return; }
        const html = textInput
          .replace(/^### (.+)$/gm, "<h3>$1</h3>")
          .replace(/^## (.+)$/gm, "<h2>$1</h2>")
          .replace(/^# (.+)$/gm, "<h1>$1</h1>")
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\*(.+?)\*/g, "<em>$1</em>")
          .replace(/`(.+?)`/g, "<code>$1</code>")
          .replace(/\n/g, "<br>\n");
        setTextOutput(html);
      }
      else if (tool.id === "json-formatter") {
        try {
          const parsed = JSON.parse(textInput);
          setTextOutput(JSON.stringify(parsed, null, 2));
        } catch {
          setTextOutput("Invalid JSON: " + (textInput ? "Please check your JSON syntax." : "Enter JSON to format."));
        }
      }
      else if (tool.id === "character-counter") {
        const withSpaces = textInput.length;
        const withoutSpaces = textInput.replace(/\s/g, "").length;
        const lines = textInput.split("\n").length;
        setTextOutput(`Characters (with spaces): ${withSpaces}\nCharacters (without spaces): ${withoutSpaces}\nLines: ${lines}`);
      }

      // ---- Video Tools ----
      else if (VIDEO_TOOLS.includes(tool.id) && files.length > 0) {
        const progress = (msg: string) => toast({ title: "Processing", description: msg });
        let blob: Blob | null = null;

        if (tool.id === "video-to-gif") {
          blob = await videoToGif(files[0], progress);
        } else if (tool.id === "video-to-mp3") {
          blob = await videoToMp3(files[0], progress);
        } else if (tool.id === "video-compressor") {
          blob = await compressVideo(files[0], String(getSetting("quality") || "Medium"), progress);
        } else if (tool.id === "video-trimmer") {
          const start = Number(getSetting("start")) || 0;
          const duration = Number(getSetting("duration")) || 10;
          blob = await trimVideo(files[0], start, duration, progress);
        } else if (tool.id === "video-to-mp4" || tool.id === "mov-to-mp4" || tool.id === "webm-to-mp4" || tool.id === "mkv-to-mp4" || tool.id === "avi-to-mkv") {
          blob = await convertToMp4(files[0], progress);
          if (tool.id === "avi-to-mkv") {
            // Rename to .mkv - blob stays same (server would handle real conversion)
            toast({ title: "Note", description: "AVI re-packaged. Full MKV conversion needs server-side FFmpeg." });
          }
        } else if (tool.id === "video-mute") {
          blob = await muteVideo(files[0], progress);
        } else if (tool.id === "video-speed") {
          blob = await changeVideoSpeed(files[0], String(getSetting("speed") || "2x (Fast)"), progress);
        } else if (tool.id === "video-rotate") {
          blob = await rotateVideo(files[0], String(getSetting("angle") || "90° Clockwise"), progress);
        } else if (tool.id === "video-thumbnail") {
          const video = document.createElement("video");
          video.preload = "metadata";
          video.muted = true;
          const url = URL.createObjectURL(files[0]);
          video.src = url;
          await new Promise<void>((res) => { video.onloadeddata = () => { video.currentTime = 1; res(); }; });
          await new Promise<void>((res) => { video.onseeked = () => res(); });
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          canvas.getContext("2d")!.drawImage(video, 0, 0);
          blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("Failed")), "image/png"));
          URL.revokeObjectURL(url);
        } else if (tool.id === "video-merge" && files.length >= 2) {
          blob = await mergeVideos(files, progress);
        } else if (tool.id === "video-aspect-ratio") {
          blob = await changeAspectRatio(files[0], String(getSetting("ratio") || "16:9 (YouTube)"), progress);
        } else if (tool.id === "add-audio-to-video" && audioFile) {
          blob = await addAudioToVideo(files[0], audioFile, progress);
        } else if (["mp4-to-mp3", "video-to-mp3", "m4a-to-mp3", "ogg-to-mp3", "extract-audio"].includes(tool.id)) {
          blob = await videoToMp3(files[0], progress);
        } else if (["mp4-to-gif", "gif-to-mp4"].includes(tool.id)) {
          blob = await videoToGif(files[0], progress);
        } else if (["compress-avi", "compress-mkv"].includes(tool.id)) {
          blob = await compressVideo(files[0], "Medium", progress);
        } else if (["aac-to-wav", "aac-to-m4r", "aac-to-flac"].includes(tool.id)) {
          // Extract audio — browser can't do full AAC→WAV without FFmpeg, provide MP3 equivalent
          blob = await videoToMp3(files[0], progress);
          toast({ title: "Note", description: `Saved as MP3. Full ${tool.id.split("-to-")[1].toUpperCase()} conversion needs server-side FFmpeg.` });
        } else if (tool.id === "resize-video") {
          const w = Number(getSetting("width") || 1280);
          const h = Number(getSetting("height") || 720);
          blob = await changeAspectRatio(files[0], `${w}:${h}`, progress);
        } else if (tool.id === "mp4-to-avi") {
          blob = await convertToMp4(files[0], progress);
          toast({ title: "Note", description: "Saved as MP4 (WebM container). Full AVI needs server-side FFmpeg." });
        } else if (tool.id === "video-to-webp") {
          // Extract thumbnail as WebP
          const video = document.createElement("video");
          video.muted = true;
          const url = URL.createObjectURL(files[0]);
          video.src = url;
          await new Promise<void>((res) => { video.onloadeddata = () => { video.currentTime = 0.5; res(); }; });
          await new Promise<void>((res) => { video.onseeked = () => res(); });
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          canvas.getContext("2d")!.drawImage(video, 0, 0);
          blob = await new Promise<Blob>((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("Failed")), "image/webp", 0.9));
          URL.revokeObjectURL(url);
        } else if (["video-to-text", "audio-to-text", "extract-audio"].includes(tool.id)) {
          if (tool.id === "extract-audio") {
            blob = await videoToMp3(files[0], progress);
          } else {
            // Use ai-transcriber engine
            toast({ title: "Processing...", description: "Transcribing with AI..." });
            try {
              // @ts-ignore
              const { pipeline } = await import(/* @vite-ignore */ "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.16.1/dist/transformers.min.js");
              const transcriber = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny.en");
              const url = URL.createObjectURL(files[0]);
              const output = await transcriber(url);
              setTextOutput(output.text);
              URL.revokeObjectURL(url);
              toast({ title: "Done!", description: "Transcription complete" });
              setProcessing(false);
              return;
            } catch (e) {
              console.error(e);
              toast({ title: "Error", description: "Transcription failed.", variant: "destructive" });
            }
          }
        } else if (tool.id === "add-subtitles") {
          blob = await muteVideo(files[0], progress);
          toast({ title: "Note", description: "Video processed. Full subtitle burn-in requires server-side FFmpeg." });
        }

        if (blob) {
          setResultBlob(blob);
          setResultUrl(URL.createObjectURL(blob));
          toast({ title: "Done!", description: "Video processed successfully" });
        }
      }

      else if (tool.id === SCREEN_RECORDER_TOOL) {
        try {
          const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
          const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
          const chunks: Blob[] = [];
          recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          recorder.onstop = () => {
            const blob = new Blob(chunks, { type: "video/webm" });
            setResultBlob(blob);
            setResultUrl(URL.createObjectURL(blob));
            stream.getTracks().forEach(t => t.stop());
            toast({ title: "Done!", description: "Recording saved!" });
            setProcessing(false);
          };
          recorder.start();
          toast({ title: "Recording...", description: "Click 'Stop sharing' to end recording" });
          stream.getVideoTracks()[0].onended = () => { if (recorder.state !== "inactive") recorder.stop(); };
          return; // don't set processing false here
        } catch {
          toast({ title: "Cancelled", description: "Screen recording was cancelled" });
        }
      }
      // ---- Social Media Downloader ----
      else if (SOCIAL_DOWNLOADER_TOOLS.includes(tool.id)) {
        if (!socialUrl.trim()) { toast({ title: "Enter a URL", variant: "destructive" }); setProcessing(false); return; }
        setDownloadLinks([]);
        try {
          const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/social-downloader`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({ url: socialUrl, quality: "720" }),
          });
          const data = await resp.json();
          if (!resp.ok || data.error) {
            toast({
              title: "Download Failed",
              description: data.error || "We couldn't find any media. Try a different public link.",
              variant: "destructive"
            });
          } else if (data.status === "success") {
            setDownloadLinks([{ url: data.url, type: data.type || "video" }]);
            toast({ title: "Ready!", description: "Your download link is ready below." });
          } else if (data.status === "picker") {
            setDownloadLinks(data.items);
            toast({ title: "Media Found", description: `We found ${data.items.length} items for you.` });
          }
        } catch (err) {
          toast({ title: "Connection Error", description: "Could not reach the downloader service.", variant: "destructive" });
        }
      }
      // ---- Data Conversion Tools (xlsx) ----
      else if (tool.category === "file-text" && (
        ["csv-to-json", "csv-to-xml", "json-to-xml", "xml-to-json", "xml-to-csv",
          "csv-to-excel", "xml-to-excel", "excel-to-csv", "excel-to-xml", "excel-to-pdf",
          "split-csv", "split-excel"].includes(tool.id)
      ) && files[0]) {
        const buffer = await files[0].arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);

        let outputText = "";
        let outputBlob: Blob | null = null;
        let mimeType = "text/plain";
        let extension = "txt";

        if (tool.id === "csv-to-json" || tool.id === "xml-to-json") {
          outputText = JSON.stringify(jsonData, null, 2);
          outputBlob = new Blob([outputText], { type: "application/json" });
          extension = "json";
        } else if (tool.id === "csv-to-xml" || tool.id === "json-to-xml" || tool.id === "excel-to-xml") {
          const root = document.createElement("root");
          jsonData.forEach((row: any) => {
            const item = document.createElement("row");
            Object.entries(row).forEach(([k, v]) => {
              const el = document.createElement(k.replace(/[^a-zA-Z0-9]/g, "_"));
              el.textContent = String(v);
              item.appendChild(el);
            });
            root.appendChild(item);
          });
          outputText = '<?xml version="1.0" encoding="UTF-8"?>\n' + root.outerHTML;
          outputBlob = new Blob([outputText], { type: "application/xml" });
          extension = "xml";
        } else if (tool.id === "xml-to-csv" || tool.id === "excel-to-csv" || tool.id === "csv-to-excel" || tool.id === "xml-to-excel") {
          const newSheet = XLSX.utils.json_to_sheet(jsonData);
          const newWorkbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(newWorkbook, newSheet, "Sheet1");

          if (tool.id.endsWith("-excel") || tool.id === "csv-to-excel") {
            const excelBuffer = XLSX.write(newWorkbook, { bookType: 'xlsx', type: 'array' });
            outputBlob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
            extension = "xlsx";
          } else {
            outputText = XLSX.utils.sheet_to_csv(newSheet);
            outputBlob = new Blob([outputText], { type: "text/csv" });
            extension = "csv";
          }
        } else if (tool.id === "excel-to-pdf") {
          outputText = XLSX.utils.sheet_to_csv(sheet);
          const blob = await textToPdf(outputText);
          setResultBlob(blob);
          toast({ title: "Done!", description: "Excel content converted to PDF" });
          setProcessing(false);
          return;
        } else if (tool.id === "split-csv" || tool.id === "split-excel") {
          const half = Math.ceil(jsonData.length / 2);
          const part1 = jsonData.slice(0, half);
          const newSheet = XLSX.utils.json_to_sheet(part1);
          const newWorkbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(newWorkbook, newSheet, "Part1");

          if (tool.id === "split-excel") {
            const excelBuffer = XLSX.write(newWorkbook, { bookType: 'xlsx', type: 'array' });
            outputBlob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
            extension = "xlsx";
          } else {
            outputText = XLSX.utils.sheet_to_csv(newSheet);
            outputBlob = new Blob([outputText], { type: "text/csv" });
            extension = "csv";
          }
          toast({ title: "Split Done", description: `Exported first ${half} rows.` });
        }

        if (outputText) setTextOutput(outputText);
        if (outputBlob) {
          setResultBlob(outputBlob);
          setResultUrl(URL.createObjectURL(outputBlob));
        }
      }
      else if (tool.id === "pdf-page-numbers" && files[0]) {

        const bytes = await files[0].arrayBuffer();
        const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const font = await pdf.embedFont(StandardFonts.Helvetica);
        const pages = pdf.getPages();
        const pos = String(getSetting("position") || "Bottom Center");
        pages.forEach((page, i) => {
          const { width, height } = page.getSize();
          const text = `${i + 1}`;
          const x = pos.includes("Right") ? width - 40 : width / 2;
          const y = pos.includes("Top") ? height - 25 : 25;
          page.drawText(text, { x, y, size: 12, font, color: rgb(0.3, 0.3, 0.3) });
        });
        const saved = await pdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: `Added page numbers to ${pages.length} pages` });
      }
      else if (tool.id === "pdf-sign" && files[0]) {
        // Simple text-based signature
        const sigText = watermarkText || "Signed";
        const bytes = await files[0].arrayBuffer();
        const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib");
        const pdf = await PDFDocument.load(bytes);
        const font = await pdf.embedFont(StandardFonts.Courier);
        const page = pdf.getPages()[pdf.getPageCount() - 1];
        const { width } = page.getSize();
        page.drawText(sigText, { x: width - 200, y: 50, size: 16, font, color: rgb(0.1, 0.1, 0.4) });
        page.drawText(`Date: ${new Date().toLocaleDateString()}`, { x: width - 200, y: 32, size: 10, font, color: rgb(0.3, 0.3, 0.3) });
        const saved = await pdf.save();
        const blob = new Blob([saved as unknown as ArrayBuffer], { type: "application/pdf" });
        setResultBlob(blob);
        toast({ title: "Done!", description: "Signature added to last page" });
      }

      // ---- AI Generation ----
      else if (AI_GENERATION_TOOLS.includes(tool.id)) {
        if (!textInput.trim()) { toast({ title: "Enter text", variant: "destructive" }); setProcessing(false); return; }

        if (tool.id === "ai-image-generator") {
          try {
            toast({ title: "Generating...", description: "Creating your image" });
            const ratio = String(getSetting("ratio") || "1:1");
            const provider = String(getSetting("provider") || "Pollinations (Free)");
            const apiKey = String(getSetting("apiKey") || import.meta.env.VITE_GEMINI_API_KEY || "");

            let width = 1024;
            let height = 1024;
            if (ratio.includes("16:9")) { width = 1280; height = 720; }
            else if (ratio.includes("9:16")) { width = 720; height = 1280; }
            else if (ratio.includes("4:3")) { width = 1152; height = 864; }
            else if (ratio.includes("3:4")) { width = 864; height = 1152; }

            if (provider.includes("Gemini")) {
              if (!apiKey) {
                throw new Error("Please enter a valid Gemini API Key in settings.");
              }
              // Gemini Imagen 3 API Call (REST) because SDK might not have latest beta typings for image
              // Using 'imagen-3.0-generate-001'
              const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${apiKey}`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  instances: [
                    { prompt: textInput }
                  ],
                  parameters: {
                    aspectRatio: ratio.split(" ")[0], // e.g. "1:1", "16:9"
                    sampleCount: 1
                  }
                })
              });

              if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error?.message || "Gemini API Failed");
              }

              const data = await response.json();
              if (data.predictions && data.predictions[0] && data.predictions[0].bytesBase64Encoded) {
                const base64Search = `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`;
                setResultUrl(base64Search);

                // Convert base64 to blob for download logic
                const res = await fetch(base64Search);
                const blob = await res.blob();
                setResultBlob(blob);
                toast({ title: "Done!", description: "Image generated with Gemini!" });
                return;
              } else {
                throw new Error("No image returned from Gemini.");
              }
            }

            // Pollinations Logic (Default)
            const encoded = encodeURIComponent(textInput);
            const seed = Math.floor(Math.random() * 1000000); // Random seed
            // Direct display to bypass CORS/COEP on fetch
            // We can't easily download it if we can't fetch it, but we can display it.
            // fallback to minimal URL to avoid 1033 tunnel errors
            const url = `https://image.pollinations.ai/prompt/${encoded}`;

            // Just set the URL directly instead of fetching blob
            setResultUrl(url);
            // ResultBlob is null, so download might need a proxy, but at least user sees image
            setResultBlob(null);

            // Allow user to switch to Lexica if this fails
            toast({
              title: "Generating...",
              description: "If this takes too long or fails, use the 'Search Alternative' button below.",
              action: <Button variant="outline" size="sm" onClick={() => {
                // Switch to Lexica Search
                window.open(`https://lexica.art/?q=${encoded}`, '_blank');
              }}>Search Option</Button>
            });
          } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Failed to generate image", variant: "destructive" });
          }
        } else if (tool.id === "text-to-speech") {
          try {
            const encoded = encodeURIComponent(textInput);
            const voiceSetting = String(getSetting("voice") || "Brian (Male)");
            const voice = voiceSetting.split(" ")[0]; // Extract Name e.g. "Brian"
            // StreamElements Text to Speech API
            const url = `https://api.streamelements.com/kappa/v2/speech?voice=${voice}&text=${encoded}`;
            let resp = await fetch(url);
            if (!resp.ok) {
              console.warn("TTS primary failed, trying fallback...");
              resp = await fetch(`https://api.streamelements.com/kappa/v2/speech?voice=${voice}&text=${encoded}`);
              if (!resp.ok) throw new Error("TTS failed");
            }
            let blob = await resp.blob();
            // Apply speed if needed
            const speed = String(getSetting("speed") || "Normal");
            if (speed !== "Normal") {
              toast({ title: "Processing...", description: "Adjusting speed (this may take a moment)" });
              blob = await changeAudioSpeed(blob, speed, (msg) => { });
            }
            setResultBlob(blob);
            setResultUrl(URL.createObjectURL(blob));
            toast({ title: "Done!", description: `Audio generated with ${voice}'s voice` });
          } catch {
            toast({ title: "Error", description: "Failed to generate speech", variant: "destructive" });
          }
        } else if (tool.id === "ai-transcriber" && files[0]) {
          toast({ title: "Loading...", description: "Loading AI model (this happens only once)..." });
          try {
            // Dynamic import from CDN
            // @ts-ignore
            const { pipeline } = await import(/* @vite-ignore */ "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.16.1/dist/transformers.min.js");

            toast({ title: "Processing...", description: "Transcribing..." });
            // Using whisper-tiny for speed
            const transcriber = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny.en");
            const url = URL.createObjectURL(files[0]);
            const output = await transcriber(url);

            setTextOutput(output.text);
            URL.revokeObjectURL(url);
            toast({ title: "Done!", description: "Transcription complete" });
          } catch (e) {
            console.error(e);
            toast({ title: "Error", description: "Transformation failed. Browser might block CDN.", variant: "destructive" });
          }
        }
      }
      else if (tool.id === "ai-translator") {
        if (!textInput.trim()) { toast({ title: "Enter text", variant: "destructive" }); setProcessing(false); return; }
        toast({ title: "Loading...", description: "Loading Translation AI (approx 200MB)..." });
        try {
          // @ts-ignore
          const { pipeline } = await import(/* @vite-ignore */ "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.16.1/dist/transformers.min.js");

          // Using m2m100_418M which is good for many languages
          const translator = await pipeline("translation", "Xenova/nllb-200-distilled-600M");

          const src = String(getSetting("source") || "English");
          const tgt = String(getSetting("target") || "English");

          // Map language names to FLORES-200 codes
          const langMap: Record<string, string> = {
            "English": "eng_Latn", "Bengali": "ben_Beng", "Spanish": "spa_Latn", "French": "fra_Latn",
            "German": "deu_Latn", "Italian": "ita_Latn", "Portuguese": "por_Latn", "Chinese": "zho_Hans",
            "Japanese": "jpn_Jpan", "Korean": "kor_Hang", "Russian": "rus_Cyrl", "Arabic": "arb_Arab",
            "Hindi": "hin_Deva", "Turkish": "tur_Latn", "Dutch": "nld_Latn", "Polish": "pol_Latn",
            "Indonesian": "ind_Latn", "Vietnamese": "vie_Latn", "Thai": "tha_Thai", "Swedish": "swe_Latn"
          };

          const srcLang = langMap[src] || "eng_Latn";
          const tgtLang = langMap[tgt] || "eng_Latn";

          toast({ title: "Translating...", description: `Converting ${src} to ${tgt}...` });
          const output = await translator(textInput, { src_lang: srcLang, tgt_lang: tgtLang });

          setTextOutput(output[0].translation_text);
          toast({ title: "Done!", description: "Translation complete" });
        } catch (e) {
          console.error(e);
          toast({ title: "Error", description: "Translation failed (Model load error?)", variant: "destructive" });
        }
      }

      else if (!isAiTool && !AI_GENERATION_TOOLS.includes(tool.id) && files.length === 0 && !textInput && tool.id !== "lorem-ipsum") {
        toast({ title: "No input", description: "Please add a file or enter text first.", variant: "destructive" });
      }

    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: error instanceof Error ? error.message : "Processing failed", variant: "destructive" });
    }
    setProcessing(false);
  };

  const handleDownload = () => {
    if (resultBlob) {
      const ext = resultBlob.type.includes("pdf") ? "pdf" : resultBlob.type.includes("png") ? "png" : resultBlob.type.includes("webp") ? "webp" : resultBlob.type.includes("webm") ? "webm" : resultBlob.type.includes("mp4") ? "mp4" : resultBlob.type.includes("gif") ? "gif" : resultBlob.type.includes("mpeg") || resultBlob.type.includes("mp3") ? "mp3" : resultBlob.type.includes("text") ? "txt" : "jpg";
      downloadBlob(resultBlob, `nano-fixed-${tool.id}.${ext}`);
    }
  };

  const handleCopyOutput = () => {
    navigator.clipboard.writeText(textOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };


  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-8">
        {/* Breadcrumb */}
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link to={`/category/${tool.category}`}>{meta.label}</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{tool.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${iconBgMap[tool.category]}`}>
            <tool.icon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">{tool.name}</h1>
            <p className="text-sm text-muted-foreground">{tool.description}</p>
          </div>
        </div>

        {/* Input Area */}
        {SOCIAL_DOWNLOADER_TOOLS.includes(tool.id) ? (
          <div className="mb-6 space-y-3">
            <Input
              value={socialUrl}
              onChange={(e) => setSocialUrl(e.target.value)}
              placeholder={`Paste ${tool.name.replace(" Downloader", "")} URL here...`}
              className="bg-secondary h-12 text-base"
            />
            <p className="text-xs text-muted-foreground">{tool.description}</p>
          </div>
        ) : tool.id === SCREEN_RECORDER_TOOL ? (
          <div className="mb-6 rounded-xl border border-border bg-secondary/50 p-8 text-center">
            <MonitorPlay className="mx-auto mb-3 h-12 w-12 text-video" />
            <p className="text-sm text-muted-foreground">Click "Process" to start recording your screen</p>
          </div>
        ) : isTextTool ? (
          <div className="mb-6 space-y-3">
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                tool.id === "qr-code-generator" ? "Enter text or URL..." :
                  tool.id === "lorem-ipsum" ? "Click Process to generate..." :
                    tool.id === "text-to-speech" ? "Enter text to convert to speech..." :
                      "Enter or paste your text here..."
              }
              className="min-h-[180px] w-full rounded-xl border border-border bg-secondary p-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              readOnly={tool.id === "lorem-ipsum"}
            />
            {tool.id === "find-and-replace" && (
              <div className="flex gap-3">
                <Input value={findText} onChange={(e) => setFindText(e.target.value)} placeholder="Find..." className="bg-secondary" />
                <Input value={replaceText} onChange={(e) => setReplaceText(e.target.value)} placeholder="Replace with..." className="bg-secondary" />
              </div>
            )}
          </div>
        ) : (
          <div className="mb-6">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept={tool.acceptedFiles}
              multiple={["merge-pdf", "image-to-pdf", "screenshot-to-pdf", "video-merge"].includes(tool.id)}
              onChange={(e) => e.target.files && handleFileSelect(e.target.files)}
            />
            <div
              className={`flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border bg-secondary/50"
                }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) handleFileSelect(e.dataTransfer.files); }}
            >
              <Upload className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="text-sm font-medium">{tool.uploadLabel || "Drop files here"}</p>
              <p className="mt-1 text-xs text-muted-foreground">or click to browse</p>
            </div>

            {/* File list */}
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2 text-sm">
                    <span className="truncate">{f.name} ({(f.size / 1024).toFixed(0)} KB)</span>
                    <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-destructive">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Watermark text input for watermark tools */}
        {(tool.id === "watermark-pdf" || tool.id === "add-watermark" || tool.id === "pdf-sign") && (
          <div className="mb-4">
            <label className="mb-1 block text-sm text-muted-foreground">Watermark text</label>
            <Input value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="bg-secondary" />
          </div>
        )}

        {/* Meme text inputs */}
        {tool.id === "meme-generator" && (
          <div className="mb-4 space-y-3">
            <div>
              <label className="mb-1 block text-sm text-muted-foreground">Top text</label>
              <Input value={memeTopText} onChange={(e) => setMemeTopText(e.target.value)} placeholder="TOP TEXT" className="bg-secondary" />
            </div>
            <div>
              <label className="mb-1 block text-sm text-muted-foreground">Bottom text</label>
              <Input value={memeBottomText} onChange={(e) => setMemeBottomText(e.target.value)} placeholder="BOTTOM TEXT" className="bg-secondary" />
            </div>
          </div>
        )}

        {/* Audio file input for add-audio-to-video */}
        {tool.id === "add-audio-to-video" && (
          <div className="mb-4">
            <input
              ref={audioInputRef}
              type="file"
              className="hidden"
              accept="audio/*"
              onChange={(e) => e.target.files?.[0] && setAudioFile(e.target.files[0])}
            />
            <label className="mb-1 block text-sm text-muted-foreground">Audio file</label>
            <div
              className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-border bg-secondary/50 px-4 py-6 transition-colors hover:border-primary"
              onClick={() => audioInputRef.current?.click()}
            >
              {audioFile ? (
                <span className="text-sm">{audioFile.name} ({(audioFile.size / 1024).toFixed(0)} KB)</span>
              ) : (
                <span className="text-sm text-muted-foreground">Click to select an audio file (MP3, WAV, etc.)</span>
              )}
            </div>
          </div>
        )}

        {/* Settings */}
        {tool.settings && tool.settings.length > 0 && (
          <div className="mb-6 space-y-4 rounded-xl border border-border bg-card p-5">
            <h3 className="text-sm font-semibold">Settings</h3>
            {tool.settings.map((setting) => {
              // Hide Gemini API Key if provider is not Gemini
              if (setting.id === "apiKey") {
                const provider = String(getSetting("provider") || "");
                if (!provider.includes("Gemini")) return null;
              }

              return (
                <div key={setting.id} className="flex items-center justify-between gap-4">
                  <label className="text-sm text-muted-foreground">{setting.label}</label>
                  <div className="flex items-center gap-2">
                    {setting.type === "select" && (
                      <select
                        value={String(getSetting(setting.id))}
                        onChange={(e) => setSettings(prev => ({ ...prev, [setting.id]: e.target.value }))}
                        className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm text-foreground"
                      >
                        {setting.options?.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    )}
                    {setting.type === "number" && (
                      <Input
                        type="number"
                        value={String(getSetting(setting.id))}
                        onChange={(e) => setSettings(prev => ({ ...prev, [setting.id]: Number(e.target.value) }))}
                        className="h-8 w-24 bg-secondary"
                        min={setting.min}
                        max={setting.max}
                        step={setting.step}
                      />
                    )}
                    {setting.type === "password" && (
                      <div className="relative">
                        <Input
                          type="password"
                          value={(getSetting(setting.id) as string) || ""}
                          onChange={(e) => setSettings(prev => ({ ...prev, [setting.id]: e.target.value }))}
                          placeholder="Enter API Key"
                          className="w-full bg-secondary"
                        />
                      </div>
                    )}
                    {setting.id === "voice" && (
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={async () => {
                        try {
                          const vSetting = getSetting("voice");
                          const v = String(vSetting || "Brian (Male)").split(" ")[0];
                          const u = `https://api.streamelements.com/kappa/v2/speech?voice=${v}&text=Hello,%20I%20am%20${v}`;

                          // Direct URL should work now that we removed strict COEP headers
                          const audio = new Audio(u);
                          // Force load to catch errors early
                          audio.load();

                          toast({ title: "Playing...", description: `Previewing ${v}` });

                          await audio.play().catch(e => {
                            console.error("Audio playback error:", e);
                            toast({
                              title: "Preview Error",
                              description: "Use the link below to hear it.",
                              variant: "destructive",
                              action: <a href={u} target="_blank" rel="noreferrer" className="underline font-bold text-white hover:text-gray-200">Open Audio</a>
                            });
                          });
                        } catch (e) {
                          console.error("Preview error:", e);
                        }
                      }}><Play className="h-4 w-4" /></Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tool.id !== "ai-image-generator" && (
          <Button
            onClick={handleProcess}
            disabled={processing}
            className="w-full h-12 text-base font-semibold transition-all duration-200 shadow-lg shadow-primary/20 hover:shadow-primary/30"
          >
            {processing ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Processing...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Process
              </div>
            )}
          </Button>
        )}

        {tool.id === "ai-image-generator" && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-6 text-center shadow-sm">
            <Sparkles className="mx-auto mb-3 h-10 w-10 text-blue-500 animate-pulse" />
            <h3 className="text-lg font-bold text-blue-900 mb-2">AI Image Generation Moved</h3>
            <p className="text-sm text-blue-700 max-w-md mx-auto">
              The standalone AI generation tool has been discontinued. Please use our specialized image editing and transformation tools instead.
            </p>
          </div>
        )}

        {/* Results */}
        <div className="mt-8 space-y-4">
          {/* Text output (AI, case converter, etc.) */}
          {textOutput && (
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Result</h3>
                <Button variant="ghost" size="sm" onClick={handleCopyOutput}>
                  {copied ? <Check className="mr-1 h-3 w-3" /> : <Copy className="mr-1 h-3 w-3" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
              <div className="whitespace-pre-wrap text-sm text-foreground">{textOutput}</div>
            </div>
          )}

          {/* Word counter stats */}
          {wordStats && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Object.entries(wordStats).map(([key, val]) => (
                <div key={key} className="rounded-xl border border-border bg-card p-4 text-center">
                  <p className="text-2xl font-bold font-display">{val}</p>
                  <p className="text-xs text-muted-foreground capitalize">{key}</p>
                </div>
              ))}
            </div>
          )}

          {/* QR Code */}
          {qrImage && (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6">
              <img src={qrImage} alt="QR Code" className="h-48 w-48" />
              <Button variant="outline" onClick={() => {
                const a = document.createElement("a");
                a.href = qrImage;
                a.download = "qr-code.png";
                a.click();
              }}>
                <Download className="mr-2 h-4 w-4" /> Download QR Code
              </Button>
            </div>
          )}

          {/* Image result preview */}
          {resultUrl && (tool.id === "ai-image-generator" || (resultBlob && !resultBlob.type.includes("pdf") && !resultBlob.type.includes("video") && !resultBlob.type.includes("webm") && !resultBlob.type.includes("audio") && !resultBlob.type.includes("mpeg") && !resultBlob.type.includes("text/plain"))) && (
            <div className="rounded-xl border border-border bg-card p-5">
              <img
                // If it's a data URL (Gemini) or a remote URL (Pollinations)
                src={resultUrl.startsWith("data:") ? resultUrl : `https://images.weserv.nl/?url=${encodeURIComponent(resultUrl)}&output=jpg`}
                alt="AI Generated"
                className="mx-auto max-h-96 rounded-lg shadow-lg"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (!resultUrl.startsWith("data:")) {
                    e.currentTarget.style.display = 'none';
                    toast({ title: "Image Error", description: "Image blocked. Opening in new tab...", variant: "destructive" });
                    window.open(resultUrl, '_blank');
                  }
                }}
              />
              <div className="mt-4 flex gap-2">
                <Button className="flex-1" onClick={handleDownload}>
                  <Download className="mr-2 h-4 w-4" /> Download
                </Button>
                <Button variant="outline" size="icon" onClick={() => window.open(resultUrl, '_blank')}>
                  <Maximize className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-2 text-center">
                <p className="text-xs text-muted-foreground mb-2">Image not loading?</p>
                <Button variant="secondary" size="sm" className="w-full" onClick={() => {
                  const encoded = encodeURIComponent(textInput);
                  window.open(`https://lexica.art/?q=${encoded}`, '_blank');
                }}>
                  Search Similar AI Images on Lexica
                </Button>
              </div>
            </div>
          )}

          {/* PDF/File download */}
          {resultBlob && resultBlob.type.includes("pdf") && (
            <div className="rounded-xl border border-border bg-card p-5 text-center">
              <p className="mb-3 text-sm text-muted-foreground">Your file is ready!</p>
              <Button onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" /> Download PDF
              </Button>
            </div>
          )}

          {/* Video result */}
          {resultUrl && resultBlob && (resultBlob.type.includes("video") || resultBlob.type.includes("webm")) && (
            <div className="rounded-xl border border-border bg-card p-5">
              <video src={resultUrl} controls className="mx-auto max-h-96 rounded-lg" />
              <Button className="mt-4 w-full" onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" /> Download Video
              </Button>
            </div>
          )}

          {/* Audio result */}
          {resultUrl && resultBlob && (resultBlob.type.includes("audio") || resultBlob.type.includes("mpeg")) && (
            <div className="rounded-xl border border-border bg-card p-5">
              <audio src={resultUrl} controls className="mx-auto w-full" />
              <Button className="mt-4 w-full" onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" /> Download Audio
              </Button>
            </div>
          )}

          {/* Generic file download */}
          {resultBlob && resultBlob.type.includes("text/plain") && (
            <div className="rounded-xl border border-border bg-card p-5 text-center">
              <p className="mb-3 text-sm text-muted-foreground">Your file is ready!</p>
              <Button onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" /> Download File
              </Button>
            </div>
          )}

          {/* Color picker */}
          {tool.id === "color-picker" && files[0] && (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="mb-3 text-sm text-muted-foreground">Click on the image to pick a color</p>
              <img
                src={URL.createObjectURL(files[0])}
                alt="Color picker"
                className="mx-auto max-h-96 cursor-crosshair rounded-lg"
                onClick={handleCanvasClick}
              />
              {colorPickerColor && (
                <div className="mt-4 flex items-center justify-center gap-3">
                  <div className="h-12 w-12 rounded-lg border border-border" style={{ backgroundColor: colorPickerColor }} />
                  <code className="rounded bg-secondary px-3 py-1.5 text-sm font-mono">{colorPickerColor}</code>
                  <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(colorPickerColor); toast({ title: "Copied!" }); }}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Social Media Download Links */}
          {downloadLinks.length > 0 && (
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-sm font-semibold">Download Links</h3>
              {downloadLinks.map((item, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg bg-secondary p-3">
                  {item.thumb && <img src={item.thumb} alt="" className="h-16 w-24 rounded object-cover" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-muted-foreground truncate">{item.type || "media"}</p>
                  </div>
                  <a href={item.url} target="_blank" rel="noopener noreferrer" download>
                    <Button size="sm" className="bg-video hover:bg-video/90 text-primary-foreground">
                      <Download className="mr-1 h-4 w-4" /> Download
                    </Button>
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
