// PDF processing utilities using pdf-lib
import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import { saveAs } from "file-saver";

function makePdfBlob(pdfBytes: Uint8Array): Blob {
  return new Blob([pdfBytes as unknown as ArrayBuffer], { type: "application/pdf" });
}

export async function mergePdfs(files: File[]): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(bytes);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach((page) => mergedPdf.addPage(page));
  }
  return makePdfBlob(await mergedPdf.save());
}

export async function splitPdf(file: File, mode: string): Promise<Blob[]> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  const totalPages = pdf.getPageCount();
  const results: Blob[] = [];
  const indices = mode === "Every other page"
    ? Array.from({ length: Math.ceil(totalPages / 2) }, (_, i) => i * 2)
    : Array.from({ length: totalPages }, (_, i) => i);

  for (const i of indices) {
    const newPdf = await PDFDocument.create();
    const [page] = await newPdf.copyPages(pdf, [i]);
    newPdf.addPage(page);
    results.push(makePdfBlob(await newPdf.save()));
  }
  return results;
}

export async function rotatePdf(file: File, angle: string): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  const deg = angle.includes("Counter") ? -90 : angle.includes("180") ? 180 : 90;
  pdf.getPages().forEach((page) => {
    page.setRotation(degrees(page.getRotation().angle + deg));
  });
  return makePdfBlob(await pdf.save());
}

export async function watermarkPdf(file: File, text: string): Promise<Blob> {
  const bytes = await file.arrayBuffer();
  const pdf = await PDFDocument.load(bytes);
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  pdf.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    page.drawText(text, {
      x: width / 4,
      y: height / 2,
      size: 50,
      font,
      color: rgb(0.7, 0.7, 0.7),
      opacity: 0.3,
      rotate: degrees(-45),
    });
  });
  return makePdfBlob(await pdf.save());
}

export async function imagesToPdf(files: File[]): Promise<Blob> {
  const pdf = await PDFDocument.create();
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    let img;
    if (file.type === "image/png") {
      img = await pdf.embedPng(bytes);
    } else {
      img = await pdf.embedJpg(bytes);
    }
    const page = pdf.addPage([img.width, img.height]);
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }
  return makePdfBlob(await pdf.save());
}

export async function textToPdf(text: string): Promise<Blob> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const fontSize = 12;
  const margin = 50;
  const lineHeight = fontSize * 1.5;
  const lines = text.split("\n");

  let page = pdf.addPage();
  let { height } = page.getSize();
  let y = height - margin;

  for (const line of lines) {
    if (y < margin) {
      page = pdf.addPage();
      height = page.getSize().height;
      y = height - margin;
    }
    page.drawText(line, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
    y -= lineHeight;
  }

  return makePdfBlob(await pdf.save());
}

export function downloadBlob(blob: Blob, filename: string) {
  saveAs(blob, filename);
}
