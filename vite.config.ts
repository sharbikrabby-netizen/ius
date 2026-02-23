import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { copyFileSync, mkdirSync } from "fs";

// Copy FFmpeg core-st files to public so they're served locally
function copyFfmpegCorePlugin() {
  return {
    name: "copy-ffmpeg-core",
    buildStart() {
      try {
        mkdirSync("public/ffmpeg", { recursive: true });
        const base = "node_modules/@ffmpeg/core-st/dist";
        copyFileSync(`${base}/ffmpeg-core.js`, "public/ffmpeg/ffmpeg-core.js");
        copyFileSync(`${base}/ffmpeg-core.wasm`, "public/ffmpeg/ffmpeg-core.wasm");
        copyFileSync(`${base}/ffmpeg-core.worker.js`, "public/ffmpeg/ffmpeg-core.worker.js");
      } catch (e) {
        console.warn("Could not copy FFmpeg core files:", e);
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    headers: {
      "Cross-Origin-Embedder-Policy": "require-corp",
      "Cross-Origin-Opener-Policy": "same-origin",
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    copyFfmpegCorePlugin(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      external: (id: string) =>
        id === "onnxruntime-web" ||
        id.startsWith("onnxruntime-web/") ||
        id === "onnxruntime-node" ||
        id.startsWith("onnxruntime-node/"),
    },
  },
}));

