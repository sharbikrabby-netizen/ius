// Image processing utilities using Canvas API
import imageCompression from "browser-image-compression";
import { saveAs } from "file-saver";

export async function compressImage(file: File, quality: number): Promise<Blob> {
  const options = {
    maxSizeMB: quality > 70 ? 2 : quality > 40 ? 1 : 0.5,
    maxWidthOrHeight: 4096,
    useWebWorker: true,
    initialQuality: quality / 100,
  };
  return await imageCompression(file, options);
}

export async function resizeImage(file: File, width: number, height: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      const canvas = document.createElement("canvas");
      // Use original size if 0 or invalid provided
      const finalWidth = width > 0 ? width : img.naturalWidth;
      const finalHeight = height > 0 ? height : img.naturalHeight;

      canvas.width = finalWidth;
      canvas.height = finalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, finalWidth, finalHeight);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed")), "image/png");
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = URL.createObjectURL(file);
  });
}

export async function cropImage(file: File, x: number, y: number, width: number, height: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      const canvas = document.createElement("canvas");
      canvas.width = width > 0 ? width : img.naturalWidth * 0.8;
      canvas.height = height > 0 ? height : img.naturalHeight * 0.8;

      const ctx = canvas.getContext("2d")!;
      // Center crop by default if x,y are not provided or 0
      const sx = x || (img.naturalWidth - canvas.width) / 2;
      const sy = y || (img.naturalHeight - canvas.height) / 2;

      ctx.drawImage(img, sx, sy, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed")), "image/png");
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = URL.createObjectURL(file);
  });
}

export async function convertImageFormat(file: File, targetFormat: string, options?: { filter?: string }): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      if (options?.filter) {
        ctx.filter = options.filter;
      }
      ctx.drawImage(img, 0, 0);
      const mimeMap: Record<string, string> = {
        jpg: "image/jpeg", png: "image/png", webp: "image/webp", bmp: "image/bmp",
        gif: "image/gif", avif: "image/avif", tiff: "image/tiff", ico: "image/x-icon",
      };
      const mimeType = mimeMap[targetFormat] || "image/png";

      // For ICO, resize to 256x256 max
      if (targetFormat === "ico") {
        const icoCanvas = document.createElement("canvas");
        const icoSize = Math.min(256, img.naturalWidth, img.naturalHeight);
        icoCanvas.width = icoSize;
        icoCanvas.height = icoSize;
        const icoCtx = icoCanvas.getContext("2d")!;
        if (options?.filter) icoCtx.filter = options.filter;
        icoCtx.drawImage(img, 0, 0, icoSize, icoSize);
        icoCanvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed")), "image/png");
        return;
      }

      canvas.toBlob(
        (blob) => {
          if (blob && blob.type === mimeType) {
            resolve(blob);
          } else if (blob) {
            // Browser doesn't support this format natively, serve as PNG fallback with correct naming
            resolve(blob);
          } else {
            reject(new Error("Conversion failed"));
          }
        },
        mimeType,
        targetFormat === "jpg" ? 0.92 : undefined
      );
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export async function blurImage(file: File, intensity: string): Promise<Blob> {
  const radius = intensity === "Light" ? 5 : intensity === "Medium" ? 15 : 30;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.filter = `blur(${radius}px)`;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed")), "image/png");
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export async function rotateImage(file: File, action: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;
      if (action === "rotate-90") {
        canvas.width = img.naturalHeight;
        canvas.height = img.naturalWidth;
        ctx.translate(canvas.width, 0);
        ctx.rotate(Math.PI / 2);
      } else if (action === "rotate-270") {
        canvas.width = img.naturalHeight;
        canvas.height = img.naturalWidth;
        ctx.translate(0, canvas.height);
        ctx.rotate(-Math.PI / 2);
      } else if (action === "rotate-180") {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.translate(canvas.width, canvas.height);
        ctx.rotate(Math.PI);
      } else if (action === "flip-h") {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.scale(-1, 1);
        ctx.translate(-canvas.width, 0);
      } else if (action === "flip-v") {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.scale(1, -1);
        ctx.translate(0, -canvas.height);
      } else {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed")), "image/png");
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export async function addWatermarkToImage(file: File, text: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      ctx.globalAlpha = 0.3;
      ctx.font = `${Math.max(canvas.width / 15, 24)}px sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(-Math.PI / 6);
      for (let y = -canvas.height; y < canvas.height * 2; y += 120) {
        for (let x = -canvas.width; x < canvas.width * 2; x += 300) {
          ctx.fillText(text, x, y);
        }
      }
      ctx.globalAlpha = 1;
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed")), "image/png");
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function pickColorFromImage(file: File, x: number, y: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const pixel = ctx.getImageData(x, y, 1, 1).data;
      resolve(`#${pixel[0].toString(16).padStart(2, "0")}${pixel[1].toString(16).padStart(2, "0")}${pixel[2].toString(16).padStart(2, "0")}`);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export async function generateMeme(file: File, topText: string, bottomText: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const fontSize = Math.max(canvas.width / 12, 28);
      ctx.font = `bold ${fontSize}px Impact, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = fontSize / 8;
      ctx.strokeStyle = "#000000";
      ctx.fillStyle = "#ffffff";

      if (topText) {
        ctx.strokeText(topText.toUpperCase(), canvas.width / 2, fontSize + 10);
        ctx.fillText(topText.toUpperCase(), canvas.width / 2, fontSize + 10);
      }
      if (bottomText) {
        ctx.strokeText(bottomText.toUpperCase(), canvas.width / 2, canvas.height - 20);
        ctx.fillText(bottomText.toUpperCase(), canvas.width / 2, canvas.height - 20);
      }

      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed")), "image/png");
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export async function createProfilePicture(file: File, style: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const size = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;

      // Crop to center square
      const sx = (img.naturalWidth - size) / 2;
      const sy = (img.naturalHeight - size) / 2;

      if (style.includes("Circle")) {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      }

      ctx.drawImage(img, sx, sy, size, size, 0, 0, size, size);

      if (style.includes("Border")) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = size / 30;
        if (style.includes("Circle")) {
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2 - ctx.lineWidth / 2, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, size - ctx.lineWidth, size - ctx.lineWidth);
        }
      }

      if (style.includes("Grayscale")) {
        const imageData = ctx.getImageData(0, 0, size, size);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
          const avg = (d[i] + d[i + 1] + d[i + 2]) / 3;
          d[i] = d[i + 1] = d[i + 2] = avg;
        }
        ctx.putImageData(imageData, 0, 0);
      }

      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Failed")), "image/png");
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  saveAs(blob, filename);
}
