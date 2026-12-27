import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { HTTP_STATUS, MEDIA } from "./const.js";
import { FILE_MESSAGES } from "./messages.js";
import { extOf, getMaxBytes, getMediaKind } from "./media-utils.js";
import { processImage, processVideo } from "./media-processor.js";
import AppError from "../utils/AppError.js";

const JOBS_DIR = path.join(MEDIA.TEMP_DIR, "jobs");
const SWEEP_INTERVAL_MS = 10 * 60 * 1000;
const MODES = Object.freeze({ image: ["webp", "compress"], video: ["compress"] });
const OUTPUT = Object.freeze({
  image: { file: "output.webp", ext: ".webp", mimetype: "image/webp" },
  video: { file: "output.mp4", ext: ".mp4", mimetype: "video/mp4" },
});

const jobs = new Map();
const videoQueue = [];
let runningVideos = 0;

const jobDir = (id) => path.join(JOBS_DIR, id);

const removeDir = (id) =>
  fs.rm(jobDir(id), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch((error) => {
    console.error(`Failed to remove media job ${id}:`, error);
  });

const failJob = (job, error) => {
  if (!jobs.has(job.id)) return; // cancelled while running
  console.error(`Media job ${job.id} failed:`, error.message);
  job.status = "failed";
  job.error = FILE_MESSAGES.PROCESS_FAILED;
};

const completeJob = async (job, size) => {
  job.progress = 100;
  if (size >= job.originalSize) {
    job.notSmaller = true;
    job.finalSize = job.originalSize;
    await fs.rm(job.outputPath, { force: true });
  } else {
    job.finalSize = size;
  }
  job.status = "done";
};

const runImage = async (job) => {
  job.status = "processing";
  try {
    const { width, height, size } = await processImage(job.originalPath, job.outputPath, job.mode);
    job.width = width;
    job.height = height;
    await completeJob(job, size);
  } catch (error) {
    failJob(job, error);
  }
};

const runVideo = async (job) => {
  job.status = "processing";
  try {
    const { promise, kill } = processVideo(job.originalPath, job.outputPath, (progress) => {
      job.progress = progress;
    });
    job.kill = kill;
    const { size } = await promise;
    await completeJob(job, size);
  } catch (error) {
    failJob(job, error);
  } finally {
    job.kill = null;
    runningVideos -= 1;
    pumpVideoQueue();
  }
};

const pumpVideoQueue = () => {
  while (runningVideos < MEDIA.VIDEO.MAX_CONCURRENT_JOBS && videoQueue.length) {
    runningVideos += 1;
    runVideo(videoQueue.shift());
  }
};

export const createJob = async ({ file, mode, userId }) => {
  const kind = getMediaKind(file.name);
  const ext = extOf(file.name);
  if (!MODES[kind] || MEDIA.PASSTHROUGH_EXT.includes(ext)) {
    throw new AppError(FILE_MESSAGES.PROCESS_NOT_SUPPORTED, HTTP_STATUS.BAD_REQUEST);
  }
  if (!MODES[kind].includes(mode)) {
    throw new AppError(FILE_MESSAGES.INVALID_PROCESS_MODE, HTTP_STATUS.BAD_REQUEST);
  }
  if (file.size > getMaxBytes(kind)) {
    throw new AppError(FILE_MESSAGES.FILE_TOO_LARGE, HTTP_STATUS.PAYLOAD_TOO_LARGE);
  }

  const id = crypto.randomUUID();
  await fs.mkdir(jobDir(id), { recursive: true });
  const job = {
    id,
    userId,
    kind,
    mode,
    status: "queued",
    progress: 0,
    originalName: file.name,
    originalPath: path.join(jobDir(id), `original${ext}`),
    originalSize: file.size,
    originalMimetype: file.mimetype,
    outputPath: path.join(jobDir(id), OUTPUT[kind].file),
    finalSize: null,
    width: null,
    height: null,
    notSmaller: false,
    error: null,
    createdAt: Date.now(),
    kill: null,
  };
  await file.mv(job.originalPath);
  jobs.set(id, job);

  if (kind === "image") {
    await runImage(job);
  } else {
    videoQueue.push(job);
    pumpVideoQueue();
  }
  return job;
};

export const getJob = (id, userId) => {
  const job = jobs.get(id);
  return job && job.userId === userId ? job : null;
};

export const removeJob = async (id) => {
  const job = jobs.get(id);
  if (!job) return;
  jobs.delete(id);
  job.kill?.();
  const queued = videoQueue.indexOf(job);
  if (queued !== -1) videoQueue.splice(queued, 1);
  await removeDir(id);
};

export const getOutput = (job) => {
  if (job.notSmaller) {
    return {
      filePath: job.originalPath,
      originalName: job.originalName,
      ext: extOf(job.originalName),
      mimetype: job.originalMimetype,
      size: job.originalSize,
    };
  }
  return {
    filePath: job.outputPath,
    originalName: job.originalName,
    ext: OUTPUT[job.kind].ext,
    mimetype: OUTPUT[job.kind].mimetype,
    size: job.finalSize,
  };
};

export const toPublic = (job) => ({
  process_id: job.id,
  kind: job.kind,
  mode: job.mode,
  status: job.status,
  progress: job.progress,
  original_size: job.originalSize,
  final_size: job.finalSize,
  saved_percent: job.finalSize == null ? 0 : Math.round((1 - job.finalSize / job.originalSize) * 100),
  width: job.width,
  height: job.height,
  not_smaller: job.notSmaller,
  error: job.error,
});

const sweepExpiredJobs = () => {
  const cutoff = Date.now() - MEDIA.TEMP_TTL_MINUTES * 60 * 1000;
  for (const job of jobs.values()) {
    if (job.createdAt < cutoff) removeJob(job.id);
  }
};

export const initMediaJobs = async () => {
  await fs.rm(MEDIA.TEMP_DIR, { recursive: true, force: true });
  setInterval(sweepExpiredJobs, SWEEP_INTERVAL_MS).unref();
};
