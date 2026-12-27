import path from "path";
import { MEDIA } from "./const.js";

const MB = 1024 * 1024;

export const extOf = (filename) => path.extname(filename || "").toLowerCase();

export const getMediaKind = (filename) => {
  const ext = extOf(filename);
  if (MEDIA.IMAGE_EXT.includes(ext)) return "image";
  if (MEDIA.VIDEO_EXT.includes(ext)) return "video";
  if (MEDIA.DOCUMENT_EXT.includes(ext)) return "document";
  return null;
};

export const getMaxBytes = (kind) => (kind === "video" ? MEDIA.MAX_VIDEO_SIZE_MB : MEDIA.MAX_IMAGE_SIZE_MB) * MB;
