import axios from "axios";
import fs from "fs";
import path from "path";
import AppError from "../utils/AppError.js";
import { HTTP_STATUS } from "./const.js";
import { getActiveImageKitCredentials } from "./storage-config.js";

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg", ".ico", ".bmp", ".tiff"]);
const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v", ".ogg", ".avi", ".mkv"]);
const PDF_EXTS = new Set([".pdf"]);
const DOC_EXTS = new Set([".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".csv", ".json", ".zip", ".rar"]);

export const getFileCategory = (filename = "", mimeType = "") => {
  const ext = path.extname(filename).toLowerCase();
  const mime = (mimeType || "").toLowerCase();
  if (mime.startsWith("image/") || IMAGE_EXTS.has(ext)) return "image";
  if (mime.startsWith("video/") || VIDEO_EXTS.has(ext)) return "video";
  if (mime === "application/pdf" || PDF_EXTS.has(ext)) return "pdf";
  if (
    DOC_EXTS.has(ext) ||
    mime.includes("word") ||
    mime.includes("excel") ||
    mime.includes("sheet") ||
    mime.includes("presentation") ||
    mime.startsWith("text/")
  ) {
    return "document";
  }
  return "other";
};

const buildBasicAuth = (privateKey) =>
  `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

const requireImageKitCredentials = async () => {
  const ikCreds = await getActiveImageKitCredentials();
  if (!ikCreds) {
    throw new AppError(
      "ImageKit is not configured. Please add your ImageKit credentials in Admin Panel → Media Library or set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT in .env.",
      HTTP_STATUS.BAD_REQUEST
    );
  }
  return ikCreds;
};

const readFileBuffer = async (file) => {
  if (file.data && file.data.length > 0) return file.data;
  if (file.tempFilePath) return fs.promises.readFile(file.tempFilePath);
  throw new Error("Could not read uploaded file contents.");
};

const sanitizeName = (originalName) => {
  const ext = path.extname(originalName).toLowerCase();
  const base = path
    .basename(originalName, ext)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .toLowerCase();
  return `${Date.now()}_${base || "file"}${ext}`;
};

const uploadBufferToImageKit = async ({
  buffer,
  originalName,
  ext,
  mimeType,
  size,
  requestedFolder,
}) => {
  const ikCreds = await requireImageKitCredentials();
  const category = getFileCategory(originalName, mimeType);
  const safeFileName = sanitizeName(originalName);
  const folder = requestedFolder || ikCreds.default_folder || "/mabrix-media";
  const normalizedFolder = folder.startsWith("/") ? folder : `/${folder}`;

  const form = new FormData();
  const blob = new Blob([buffer], { type: mimeType });
  form.append("file", blob, safeFileName);
  form.append("fileName", safeFileName);
  form.append("folder", normalizedFolder);
  form.append("useUniqueFileName", "true");

  const response = await axios.post("https://upload.imagekit.io/api/v1/files/upload", form, {
    headers: {
      Authorization: buildBasicAuth(ikCreds.private_key),
    },
    maxBodyLength: Infinity,
    maxContentLength: Infinity,
  });

  const data = response.data || {};
  return {
    storage_provider: "imagekit",
    file_key: data.fileId || data.filePath || safeFileName,
    url: data.url,
    thumbnail_url: data.thumbnailUrl || (category === "image" ? data.url : null),
    width: data.width || null,
    height: data.height || null,
    size: data.size || size || buffer.length,
    name: path.basename(originalName, ext),
    original_name: originalName,
    mime_type: mimeType,
    ext,
    category,
    folder: normalizedFolder,
  };
};

/**
 * Upload any file (image, video, pdf, doc, etc.) to ImageKit
 * using credentials configured via Admin Panel (encrypted DB settings) or .env.
 */
export async function uploadMediaFile(file, requestedFolder) {
  if (!file) {
    throw new AppError("No file uploaded.", HTTP_STATUS.BAD_REQUEST);
  }
  const originalName = file.name || "file";
  const ext = path.extname(originalName).toLowerCase();
  const mimeType = file.mimetype || "application/octet-stream";
  const buffer = await readFileBuffer(file);

  return uploadBufferToImageKit({
    buffer,
    originalName,
    ext,
    mimeType,
    size: file.size || buffer.length,
    requestedFolder,
  });
}

export async function uploadLocalMediaFile(
  { filePath, originalName, ext, mimetype, size },
  requestedFolder
) {
  const safeOriginalName = originalName || `file${ext || ""}`;
  const fileExt = (ext || path.extname(safeOriginalName)).toLowerCase();
  const mimeType = mimetype || "application/octet-stream";
  const buffer = await fs.promises.readFile(filePath);

  return uploadBufferToImageKit({
    buffer,
    originalName: safeOriginalName,
    ext: fileExt,
    mimeType,
    size: size || buffer.length,
    requestedFolder,
  });
}

export async function resolveImageKitUrl(fileUrlOrPath) {
  if (!fileUrlOrPath) return "";
  if (/^https?:\/\//i.test(fileUrlOrPath)) return fileUrlOrPath;
  const ikCreds = await requireImageKitCredentials();
  const cleanPath = String(fileUrlOrPath).replace(/^\/+/, "");
  return `${ikCreds.url_endpoint}/${cleanPath}`;
}

export async function deleteMediaFile(record) {
  if (!record?.file_key) return;
  const ikCreds = await getActiveImageKitCredentials();
  if (!ikCreds) return;

  try {
    await axios.delete(
      `https://api.imagekit.io/v1/files/${encodeURIComponent(record.file_key)}`,
      {
        headers: { Authorization: buildBasicAuth(ikCreds.private_key) },
      }
    );
  } catch (err) {
    if (err?.response?.status !== 404) {
      console.error("ImageKit delete warning:", err?.response?.data || err.message);
    }
  }
}
