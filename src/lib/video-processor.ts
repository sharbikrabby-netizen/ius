// Video processing utilities using FFmpeg.wasm v0.11.x
import { createFFmpeg, fetchFile } from "@ffmpeg/ffmpeg";

type FFmpegInstance = ReturnType<typeof createFFmpeg>;

let ffmpeg: FFmpegInstance | null = null;
let ffmpegLoading: Promise<FFmpegInstance> | null = null;

function dataToBlob(data: Uint8Array, type: string): Blob {
  const copy = new Uint8Array(data);
  return new Blob([copy], { type });
}

async function getFFmpeg(): Promise<FFmpegInstance> {
  if (ffmpeg && ffmpeg.isLoaded()) return ffmpeg;
  if (ffmpegLoading) return ffmpegLoading;

  ffmpegLoading = (async () => {
    const coreConfigs = [
      // Local copy — served from our own domain, no CDN dependency
      {
        corePath: "/ffmpeg/ffmpeg-core.js",
        workerPath: "/ffmpeg/ffmpeg-core.worker.js",
        wasmPath: "/ffmpeg/ffmpeg-core.wasm",
      },
      // CDN fallbacks
      {
        corePath: "https://unpkg.com/@ffmpeg/core-st@0.11.1/dist/ffmpeg-core.js",
        wasmPath: "https://unpkg.com/@ffmpeg/core-st@0.11.1/dist/ffmpeg-core.wasm",
      },
      {
        corePath: "https://cdn.jsdelivr.net/npm/@ffmpeg/core-st@0.11.1/dist/ffmpeg-core.js",
        wasmPath: "https://cdn.jsdelivr.net/npm/@ffmpeg/core-st@0.11.1/dist/ffmpeg-core.wasm",
      },
    ];

    for (const config of coreConfigs) {
      try {
        const instance = createFFmpeg({
          log: true,
          logger: ({ message }) => console.log(`[FFmpeg] ${message}`),
          ...config
        });
        await instance.load();
        ffmpeg = instance;
        ffmpegLoading = null;
        return instance;
      } catch (e) {
        console.error(`FFmpeg load failed from ${config.corePath}`, e);
        console.log("Full error details:", JSON.stringify(e, Object.getOwnPropertyNames(e)));
      }
    }

    ffmpegLoading = null;
    throw new Error("Video processing failed to load. Please refresh the page and try again.");
  })();

  return ffmpegLoading;
}


function getExt(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  return ext ? `.${ext}` : ".mp4";
}

export async function videoToGif(file: File, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  onProgress?.("Converting to GIF...");
  await ff.run("-i", inputName, "-vf", "fps=10,scale=480:-1:flags=lanczos", "-t", "10", "output.gif");
  const data = ff.FS("readFile", "output.gif");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.gif"); } catch { }
  return dataToBlob(data, "image/gif");
}

export async function videoToMp3(file: File, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  onProgress?.("Extracting audio...");
  await ff.run("-i", inputName, "-vn", "-acodec", "libmp3lame", "-q:a", "2", "output.mp3");
  const data = ff.FS("readFile", "output.mp3");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp3"); } catch { }
  return dataToBlob(data, "audio/mpeg");
}

export async function compressVideo(file: File, quality: string, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  const crf = quality.includes("Low") ? "35" : quality.includes("High") ? "23" : "28";
  onProgress?.("Compressing video...");
  await ff.run("-i", inputName, "-c:v", "libx264", "-crf", crf, "-preset", "fast", "-c:a", "aac", "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp4"); } catch { }
  return dataToBlob(data, "video/mp4");
}

export async function trimVideo(file: File, startSec: number = 0, durationSec: number = 10, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  onProgress?.("Trimming video...");
  onProgress?.("Trimming video (re-encoding for accuracy)...");
  // Using re-encoding (-c:v libx264) and resetting timestamps (-avoid_negative_ts make_zero)
  // to ensure the output video starts playing immediately from 00:00.
  await ff.run("-ss", String(startSec), "-i", inputName, "-t", String(durationSec), "-c:v", "libx264", "-c:a", "aac", "-avoid_negative_ts", "make_zero", "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp4"); } catch { }
  return dataToBlob(data, "video/mp4");
}

export async function convertToMp4(file: File, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  onProgress?.("Converting to MP4...");
  await ff.run("-i", inputName, "-c:v", "libx264", "-c:a", "aac", "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp4"); } catch { }
  return dataToBlob(data, "video/mp4");
}

export async function muteVideo(file: File, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  onProgress?.("Removing audio...");
  await ff.run("-i", inputName, "-an", "-c:v", "copy", "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp4"); } catch { }
  return dataToBlob(data, "video/mp4");
}

export async function changeVideoSpeed(file: File, speed: string, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  const speedVal = speed.includes("0.5") ? "2.0" : speed.includes("0.75") ? "1.333" : speed.includes("1.5") ? "0.667" : "0.5";
  const aSpeed = speed.includes("0.5") ? "0.5" : speed.includes("0.75") ? "0.75" : speed.includes("1.5") ? "1.5" : "2.0";
  onProgress?.("Changing speed...");
  await ff.run("-i", inputName, "-filter:v", `setpts=${speedVal}*PTS`, "-filter:a", `atempo=${aSpeed}`, "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp4"); } catch { }
  return dataToBlob(data, "video/mp4");
}

export async function rotateVideo(file: File, angle: string, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  let vf = "transpose=1";
  if (angle.includes("Counter")) vf = "transpose=2";
  else if (angle.includes("180")) vf = "transpose=1,transpose=1";
  else if (angle.includes("Flip")) vf = "hflip";
  onProgress?.("Rotating video...");
  await ff.run("-i", inputName, "-vf", vf, "-c:a", "copy", "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp4"); } catch { }
  return dataToBlob(data, "video/mp4");
}

export async function mergeVideos(files: File[], onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  let concatList = "";
  for (let i = 0; i < files.length; i++) {
    const name = `input${i}.mp4`;
    ff.FS("writeFile", name, await fetchFile(files[i]));
    const reName = `re${i}.ts`;
    await ff.run("-i", name, "-c:v", "libx264", "-c:a", "aac", "-f", "mpegts", reName);
    concatList += (i > 0 ? "|" : "") + reName;
  }
  onProgress?.("Merging videos...");
  await ff.run("-i", `concat:${concatList}`, "-c", "copy", "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  return dataToBlob(data, "video/mp4");
}

export async function changeAspectRatio(file: File, ratio: string, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const inputName = "input" + getExt(file.name);
  ff.FS("writeFile", inputName, await fetchFile(file));
  let scale = "1280:720";
  if (ratio.includes("9:16")) scale = "720:1280";
  else if (ratio.includes("1:1")) scale = "720:720";
  else if (ratio.includes("4:3")) scale = "960:720";
  onProgress?.("Changing aspect ratio...");
  await ff.run("-i", inputName, "-vf", `scale=${scale}:force_original_aspect_ratio=decrease,pad=${scale}:(ow-iw)/2:(oh-ih)/2`, "-c:a", "copy", "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp4"); } catch { }
  return dataToBlob(data, "video/mp4");
}

export async function addAudioToVideo(videoFile: File, audioFile: File, onProgress?: (msg: string) => void): Promise<Blob> {
  onProgress?.("Loading FFmpeg...");
  const ff = await getFFmpeg();
  const videoName = "input_video" + getExt(videoFile.name);
  const audioName = "input_audio" + getExt(audioFile.name);
  ff.FS("writeFile", videoName, await fetchFile(videoFile));
  ff.FS("writeFile", audioName, await fetchFile(audioFile));
  onProgress?.("Adding audio to video...");
  await ff.run("-i", videoName, "-i", audioName, "-c:v", "copy", "-c:a", "aac", "-map", "0:v:0", "-map", "1:a:0", "-shortest", "output.mp4");
  const data = ff.FS("readFile", "output.mp4");
  try { ff.FS("unlink", videoName); ff.FS("unlink", audioName); ff.FS("unlink", "output.mp4"); } catch { }
  return dataToBlob(data, "video/mp4");
}

export async function changeAudioSpeed(blob: Blob, speed: string, onProgress?: (msg: string) => void): Promise<Blob> {
  if (speed === "Normal") return blob;
  onProgress?.("Loading FFmpeg for audio...");
  const ff = await getFFmpeg();
  const inputName = "input.mp3";
  ff.FS("writeFile", inputName, new Uint8Array(await blob.arrayBuffer()));

  let atempo = "1.0";
  if (speed === "Fast") atempo = "1.5";
  if (speed === "Slow") atempo = "0.75";

  onProgress?.("Adjusting audio speed...");
  await ff.run("-i", inputName, "-filter:a", `atempo=${atempo}`, "output.mp3");
  const data = ff.FS("readFile", "output.mp3");
  try { ff.FS("unlink", inputName); ff.FS("unlink", "output.mp3"); } catch { }
  return dataToBlob(data, "audio/mp3");
}
