import { spawn } from "child_process";
import fs from "fs/promises";
import { MEDIA } from "./const.js";

const DURATION_RE = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/;
const TIME_RE = /time=(\d+):(\d+):(\d+(?:\.\d+)?)/g;
const STDERR_TAIL_CHARS = 4000;

const toSeconds = (hours, minutes, seconds) => Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);

export const processImage = async (inputPath, outputPath, mode) => {
  const { default: sharp } = await import("sharp");
  const { WEBP_QUALITY, COMPRESS_QUALITY, COMPRESS_MAX_SIDE } = MEDIA.IMAGE;
  const pipeline = sharp(inputPath).rotate();
  const output =
    mode === "compress"
      ? pipeline
          .resize({ width: COMPRESS_MAX_SIDE, height: COMPRESS_MAX_SIDE, fit: "inside", withoutEnlargement: true })
          .webp({ quality: COMPRESS_QUALITY })
      : pipeline.webp({ quality: WEBP_QUALITY });

  const { width, height, size } = await output.toFile(outputPath);
  return { width, height, size };
};

export const processVideo = (inputPath, outputPath, onProgress = () => {}) => {
  const { CRF, MAX_SIDE, PRESET, AUDIO_BITRATE, THREADS } = MEDIA.VIDEO;
  const scale = `scale='if(gte(iw,ih),min(${MAX_SIDE},iw),-2)':'if(gte(iw,ih),-2,min(${MAX_SIDE},ih))'`;
  const args = [
    "-y",
    "-i", inputPath,
    "-c:v", "libx264",
    "-preset", PRESET,
    "-crf", String(CRF),
    "-vf", scale,
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", AUDIO_BITRATE,
    "-movflags", "+faststart",
    "-threads", String(THREADS),
    outputPath,
  ];

  let killed = false;
  let child = null;

  const promise = (async () => {
    const { default: ffmpegPath } = await import("ffmpeg-static");
    if (killed) throw new Error("Media job cancelled");

    child = spawn(ffmpegPath, args, { windowsHide: true });
    let stderr = "";
    let duration = 0;
    let lastProgress = -1;

    child.stderr.on("data", (chunk) => {
      const text = chunk.toString();
      stderr = (stderr + text).slice(-STDERR_TAIL_CHARS);
      if (!duration) {
        const match = DURATION_RE.exec(stderr);
        if (match) duration = toSeconds(match[1], match[2], match[3]);
      }
      const times = [...text.matchAll(TIME_RE)];
      if (duration && times.length) {
        const [, hours, minutes, seconds] = times.at(-1);
        const progress = Math.min(100, Math.floor((toSeconds(hours, minutes, seconds) / duration) * 100));
        if (progress !== lastProgress) {
          lastProgress = progress;
          onProgress(progress);
        }
      }
    });

    return await new Promise((resolve, reject) => {
      child.on("error", reject);
      child.on("close", async (code) => {
        if (code !== 0) return reject(new Error(stderr.trim() || `ffmpeg exited with code ${code}`));
        try {
          const { size } = await fs.stat(outputPath);
          resolve({ size });
        } catch (error) {
          reject(error);
        }
      });
    });
  })();

  return {
    promise,
    kill: () => {
      killed = true;
      if (child) child.kill("SIGKILL");
    },
  };
};
