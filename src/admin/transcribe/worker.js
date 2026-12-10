// Transcriber worker — runs Whisper via transformers.js, off the main thread.
// Audio never leaves the browser; model weights download from huggingface.co
// on first use and are cached by the browser after that.
import { pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js";

let transcriber = null;
let loadedKey = "";

self.onmessage = async (e) => {
  const msg = e.data;
  try {
    if (msg.type === "load") await load(msg.model, msg.device);
    else if (msg.type === "transcribe") await transcribe(msg.audio);
  } catch (err) {
    self.postMessage({ type: "error", error: String((err && err.message) || err) });
  }
};

async function load(model, device) {
  const key = model + "|" + device;
  if (transcriber && loadedKey === key) {
    self.postMessage({ type: "ready" });
    return;
  }
  if (transcriber) {
    try { await transcriber.dispose(); } catch (e) {}
    transcriber = null;
    loadedKey = "";
  }
  const files = {};
  transcriber = await pipeline("automatic-speech-recognition", model, {
    device,
    // WebGPU: full-precision encoder + 4-bit decoder (the proven-stable combo).
    // CPU/WASM fallback: 8-bit everything.
    dtype: device === "webgpu"
      ? { encoder_model: "fp32", decoder_model_merged: "q4" }
      : "q8",
    progress_callback: (p) => {
      if (p.status === "progress" && p.file) {
        files[p.file] = { loaded: p.loaded || 0, total: p.total || 0 };
        let loaded = 0, total = 0;
        for (const f of Object.values(files)) { loaded += f.loaded; total += f.total; }
        if (total) self.postMessage({ type: "download", loaded, total });
      }
    },
  });
  loadedKey = key;
  self.postMessage({ type: "ready" });
}

async function transcribe(audio) {
  const duration = audio.length / 16000;
  let processedSec = 0;
  const out = await transcriber(audio, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: true,
    chunk_callback: () => {
      processedSec += 25; // 30s chunks minus 5s stride overlap
      self.postMessage({ type: "progress", pct: Math.min(99, Math.round((100 * processedSec) / duration)) });
    },
  });
  const chunks = (out.chunks && out.chunks.length)
    ? out.chunks.map((c) => ({
        text: c.text || "",
        t0: c.timestamp && c.timestamp[0] != null ? c.timestamp[0] : 0,
        t1: c.timestamp && c.timestamp[1] != null ? c.timestamp[1] : duration,
      }))
    : [{ text: out.text || "", t0: 0, t1: duration }];
  self.postMessage({ type: "result", chunks });
}
