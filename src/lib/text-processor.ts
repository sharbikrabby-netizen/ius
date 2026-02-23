// Text processing utilities
import QRCode from "qrcode";

export function countWords(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return { words: 0, characters: 0, sentences: 0, paragraphs: 0 };
  const words = trimmed.split(/\s+/).length;
  const characters = trimmed.length;
  const sentences = (trimmed.match(/[.!?]+/g) || []).length || (trimmed.length > 0 ? 1 : 0);
  const paragraphs = trimmed.split(/\n\s*\n/).filter(Boolean).length || 1;
  return { words, characters, sentences, paragraphs };
}

export function convertCase(text: string, caseType: string): string {
  switch (caseType) {
    case "UPPERCASE": return text.toUpperCase();
    case "lowercase": return text.toLowerCase();
    case "Title Case": return text.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.substr(1).toLowerCase());
    case "Sentence case": return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    default: return text;
  }
}

export function generateLoremIpsum(paragraphs: number): string {
  const p = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
    "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt.",
    "Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit, sed quia non numquam eius modi tempora incidunt ut labore et dolore magnam aliquam quaerat voluptatem.",
  ];
  return Array.from({ length: paragraphs }, (_, i) => p[i % p.length]).join("\n\n");
}

export function findAndReplace(text: string, find: string, replace: string): { result: string; count: number } {
  if (!find) return { result: text, count: 0 };
  const regex = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  let count = 0;
  const result = text.replace(regex, () => { count++; return replace; });
  return { result, count };
}

export function encodeBase64(text: string): string {
  return btoa(unescape(encodeURIComponent(text)));
}

export function decodeBase64(text: string): string {
  try {
    return decodeURIComponent(escape(atob(text)));
  } catch {
    return "Invalid Base64 string";
  }
}

export async function generateQRCode(text: string): Promise<string> {
  return await QRCode.toDataURL(text, { width: 400, margin: 2, color: { dark: "#000000", light: "#ffffff" } });
}
