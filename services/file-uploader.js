import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl as s3GetSignedUrl } from "@aws-sdk/s3-request-presigner";
import fs from "fs";
import path from "path";
import { HTTP_STATUS, S3_BUCKET } from "./const.js";
import { FILE_MESSAGES } from "./messages.js";
import { extOf, getMediaKind } from "./media-utils.js";
import AppError from "../utils/AppError.js";

// Lazy-initialized Cloudflare R2 / S3 client so the server can start with ImageKit-only configs.
let s3Client = null;
const getS3Client = () => {
  if (!S3_BUCKET.ENDPOINT || !S3_BUCKET.ACCESS_KEY || !S3_BUCKET.SECRET_KEY || !S3_BUCKET.BUCKET_NAME) {
    throw new AppError("S3 storage is not configured. Please configure ImageKit or set S3_* env vars.", HTTP_STATUS.BAD_REQUEST);
  }
  if (!s3Client) {
    s3Client = new S3Client({
      credentials: {
        accessKeyId: S3_BUCKET.ACCESS_KEY,
        secretAccessKey: S3_BUCKET.SECRET_KEY,
      },
      region: S3_BUCKET.REGION || "auto",
      endpoint: S3_BUCKET.ENDPOINT,
      forcePathStyle: S3_BUCKET.FORCE_PATH_STYLE,
    });
  }
  return s3Client;
};

const unsupportedType = () => new AppError(FILE_MESSAGES.UNSUPPORTED_TYPE, HTTP_STATUS.BAD_REQUEST);

const buildFileKey = (originalName, ext) => {
  // Strip the original extension, so "about.png" stored as WebP becomes "about.webp", not "about_png.webp".
  const safeBase = path
    .basename(originalName, path.extname(originalName))
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .toLowerCase();
  return `raysteeds_${Date.now()}_${safeBase}${ext}`;
};

const putObject = ({ key, filePath, buffer, contentType, size }) =>
  getS3Client().send(
    new PutObjectCommand({
      Bucket: S3_BUCKET.BUCKET_NAME,
      Key: key,
      Body: filePath ? fs.createReadStream(filePath) : buffer,
      ContentLength: size,
      ContentType: contentType || "application/octet-stream",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

const storeFile = async ({ originalName, ext, mimetype, size, filePath, buffer }) => {
  const fileKey = buildFileKey(originalName, ext);
  await putObject({ key: fileKey, filePath, buffer, contentType: mimetype, size });

  const signedUrl = await getSignedUrl(fileKey);
  const directUrl = `${S3_BUCKET.BASE_URL}${S3_BUCKET.BUCKET_NAME}/${fileKey}`;

  return {
    file_key: fileKey,
    file_url: signedUrl,
    direct_url: directUrl,
    name: originalName,
    mimetype,
    size,
  };
};

export const uploadFileToS3 = async (file, file_type) => {
  if (!file) {
    throw new Error(FILE_MESSAGES.NO_FILE_UPLOADED);
  }

  const ext = extOf(file.name);
  if (Array.isArray(file_type) && !file_type.some((t) => t.includes(ext) || ext.includes(t.replace("*", "")))) {
    throw unsupportedType();
  }
  if (!getMediaKind(file.name)) {
    throw unsupportedType();
  }

  const fromDisk = Boolean(file.tempFilePath) && !file.data?.length;
  return storeFile({
    originalName: file.name,
    ext,
    mimetype: file.mimetype,
    size: file.size,
    ...(fromDisk ? { filePath: file.tempFilePath } : { buffer: file.data }),
  });
};

export const uploadLocalFileToS3 = ({ filePath, originalName, ext, mimetype, size }) =>
  storeFile({ originalName, ext, mimetype, size, filePath });

export const getSignedUrl = async (file_url, isDownload = false, fileName = null) => {
  const params = {
    Bucket: S3_BUCKET.BUCKET_NAME,
    Key: file_url,
  };
  if (isDownload) {
    const downloadName = fileName || path.basename(file_url);
    params.ResponseContentDisposition = `attachment; filename="${downloadName}"`;
  }
  const command = new GetObjectCommand(params);
  return await s3GetSignedUrl(getS3Client(), command, { expiresIn: 3600 * 24 });
};

export const deleteFileFromS3 = async (fileName) => {
  const params = {
    Bucket: S3_BUCKET.BUCKET_NAME,
    Key: fileName,
  };
  const command = new DeleteObjectCommand(params);
  return await getS3Client().send(command);
};

export default {
  uploadFileToS3,
  uploadLocalFileToS3,
  getSignedUrl,
  deleteFileFromS3,
};
