import axios from "axios";
import fs from "fs";
import path from "path";
import * as s3Storage from "./file-uploader.js";
import { S3_BUCKET } from "./const.js";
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

/**
 * Upload any file (image, video, pdf, doc, etc.) to ImageKit if configured
 * (via Admin Panel encrypted DB settings or backend/.env), otherwise fall back
 * seamlessly to existing S3 / MinIO storage.
 */
export async function uploadMediaFile(file, requestedFolder) {
  const originalName = file.name || "file";
  const ext = path.extname(originalName).toLowerCase();
  const mimeType = file.mimetype || "application/octet-stream";
  const category = getFileCategory(originalName, mimeType);
  const safeFileName = sanitizeName(originalName);

  const ikCreds = await getActiveImageKitCredentials();
  const folder = requestedFolder || ikCreds?.default_folder || "/mabrix-media";
  const normalizedFolder = folder.startsWith("/") ? folder : `/${folder}`;

  if (ikCreds) {
    const buffer = await readFileBuffer(file);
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
      size: data.size || file.size || buffer.length,
      name: path.basename(originalName, ext),
      original_name: originalName,
      mime_type: mimeType,
      ext,
      category,
      folder: normalizedFolder,
    };
  }

  // Fallback to existing S3 / MinIO storage
  const s3Result = await s3Storage.uploadFileToS3(file);
  const directUrl =
    s3Result.direct_url || `${S3_BUCKET.BASE_URL}${S3_BUCKET.BUCKET_NAME}/${s3Result.file_key}`;
  return {
    storage_provider: "s3",
    file_key: s3Result.file_key,
    url: directUrl,
    thumbnail_url: category === "image" ? directUrl : null,
    width: null,
    height: null,
    size: file.size || 0,
    name: path.basename(originalName, ext),
    original_name: originalName,
    mime_type: mimeType,
    ext,
    category,
    folder: normalizedFolder,
  };
}

export async function uploadLocalMediaFile(
  { filePath, originalName, ext, mimetype, size },
  requestedFolder
) {
  const safeOriginalName = originalName || `file${ext || ""}`;
  const fileExt = (ext || path.extname(safeOriginalName)).toLowerCase();
  const mimeType = mimetype || "application/octet-stream";
  const category = getFileCategory(safeOriginalName, mimeType);
  const safeFileName = sanitizeName(safeOriginalName);

  const ikCreds = await getActiveImageKitCredentials();
  const folder = requestedFolder || ikCreds?.default_folder || "/mabrix-media";
  const normalizedFolder = folder.startsWith("/") ? folder : `/${folder}`;

  if (ikCreds) {
    const buffer = await fs.promises.readFile(filePath);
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
      name: path.basename(safeOriginalName, fileExt),
      original_name: safeOriginalName,
      mime_type: mimeType,
      ext: fileExt,
      category,
      folder: normalizedFolder,
    };
  }

  const s3Result = await s3Storage.uploadLocalFileToS3({
    filePath,
    originalName: safeOriginalName,
    ext: fileExt,
    mimetype: mimeType,
    size,
  });
  const directUrl =
    s3Result.direct_url || `${S3_BUCKET.BASE_URL}${S3_BUCKET.BUCKET_NAME}/${s3Result.file_key}`;
  return {
    storage_provider: "s3",
    file_key: s3Result.file_key,
    url: directUrl,
    thumbnail_url: category === "image" ? directUrl : null,
    width: null,
    height: null,
    size: size || 0,
    name: path.basename(safeOriginalName, fileExt),
    original_name: safeOriginalName,
    mime_type: mimeType,
    ext: fileExt,
    category,
    folder: normalizedFolder,
  };
}

export async function deleteMediaFile(record) {
  if (!record?.file_key) return;
  if (record.storage_provider === "imagekit") {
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
    return;
  }

  if (record.storage_provider === "s3") {
    try {
      await s3Storage.deleteFileFromS3(record.file_key);
    } catch (err) {
      console.error("S3 delete warning:", err.message);
    }
  }
}
