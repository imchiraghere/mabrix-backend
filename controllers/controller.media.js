import fs from "fs/promises";
import db from "../models/index.js";
import { caseInsensitiveContains, isValidObjectId } from "../models/schema-helpers.js";
import { HTTP_STATUS } from "../services/const.js";
import { uploadMediaFile, deleteMediaFile } from "../services/imagekit-storage.js";
import {
  getMaskedStorageConfig,
  saveImageKitCredentials,
  clearImageKitCredentials,
  testImageKitCredentials,
} from "../services/storage-config.js";

const removeTempFile = (file) =>
  file?.tempFilePath && fs.rm(file.tempFilePath, { force: true }).catch(() => {});

export const getMediaLibraryConfig = async (req, res, next) => {
  try {
    const cfg = await getMaskedStorageConfig();
    return res.status(HTTP_STATUS.OK).send(cfg);
  } catch (error) {
    next(error);
  }
};

export const saveStorageConfig = async (req, res, next) => {
  try {
    const cfg = await saveImageKitCredentials({
      ...req.body,
      user_id: req.jwtData?.user_id || null,
    });
    return res.status(HTTP_STATUS.OK).send({
      message: "ImageKit credentials encrypted & saved successfully.",
      data: cfg,
    });
  } catch (error) {
    return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: error.message });
  }
};

export const testStorageConfig = async (req, res) => {
  try {
    const result = await testImageKitCredentials(req.body || {});
    return res.status(result.ok ? HTTP_STATUS.OK : HTTP_STATUS.BAD_REQUEST).send(result);
  } catch (error) {
    return res.status(HTTP_STATUS.BAD_REQUEST).send({
      ok: false,
      error: error?.response?.data?.message || error.message || "Connection test failed.",
    });
  }
};

export const deleteStorageConfig = async (req, res, next) => {
  try {
    const cfg = await clearImageKitCredentials();
    return res.status(HTTP_STATUS.OK).send({
      message: "Saved ImageKit credentials removed.",
      data: cfg,
    });
  } catch (error) {
    next(error);
  }
};

export const listMediaFiles = async (req, res, next) => {
  try {
    const { category, search, folder, sort = "newest" } = req.query || {};
    const filter = {};

    if (category && category !== "all") {
      const cats = String(category)
        .split(",")
        .map((c) => c.trim().toLowerCase())
        .filter(Boolean);
      if (cats.length === 1) filter.category = cats[0];
      else if (cats.length > 1) filter.category = { $in: cats };
    }

    if (folder && folder !== "all") {
      filter.folder = folder;
    }

    if (search && String(search).trim()) {
      const rx = caseInsensitiveContains(search);
      filter.$or = [
        { name: rx },
        { original_name: rx },
        { alt_text: rx },
        { description: rx },
      ];
    }

    const sortMap = {
      newest: { created_at: -1 },
      oldest: { created_at: 1 },
      name: { name: 1 },
      size: { size: -1 },
    };

    const [items, allRows, cfg] = await Promise.all([
      db.media_files.find(filter).sort(sortMap[sort] || sortMap.newest),
      db.media_files.find({}, { category: 1, size: 1 }).lean(),
      getMaskedStorageConfig(),
    ]);

    const summary = {
      total: allRows.length,
      image: 0,
      video: 0,
      pdf: 0,
      document: 0,
      other: 0,
      total_size: 0,
    };

    for (const row of allRows) {
      summary.total_size += Number(row.size || 0);
      if (summary[row.category] !== undefined) summary[row.category] += 1;
      else summary.other += 1;
    }

    return res.status(HTTP_STATUS.OK).send({
      data: items.map((item) => item.toJSON()),
      summary,
      storage_provider: cfg.storage_provider,
      imagekit_configured: cfg.imagekit_configured,
      storage_config: cfg,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadMedia = async (req, res, next) => {
  const uploadedTempFiles = [];
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return res
        .status(HTTP_STATUS.BAD_REQUEST)
        .send({ error: "Please select at least one file to upload." });
    }

    const raw = req.files.files || req.files.file || Object.values(req.files)[0];
    const files = Array.isArray(raw) ? raw : [raw];
    const folder = req.body?.folder || undefined;
    const alt_text = req.body?.alt_text || "";
    const description = req.body?.description || "";
    const userId = req.jwtData?.user_id || null;

    const created = [];
    for (const file of files) {
      uploadedTempFiles.push(file);
      const result = await uploadMediaFile(file, folder);
      const row = await db.media_files.create({
        ...result,
        alt_text: alt_text || result.name,
        description,
        created_by: userId,
        updated_by: userId,
      });
      created.push(row.toJSON());
    }

    const cfg = await getMaskedStorageConfig();

    return res.status(HTTP_STATUS.CREATED).send({
      message: `${created.length} file${created.length > 1 ? "s" : ""} uploaded successfully.`,
      data: created.length === 1 ? created[0] : created,
      items: created,
      storage_provider: cfg.storage_provider,
    });
  } catch (error) {
    console.error("Media upload error:", error?.response?.data || error.message);
    next(error);
  } finally {
    await Promise.all(uploadedTempFiles.map(removeTempFile));
  }
};

export const updateMedia = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(HTTP_STATUS.NOT_FOUND).send({ error: "Media file not found." });
    }
    const record = await db.media_files.findById(req.params.id);
    if (!record) {
      return res.status(HTTP_STATUS.NOT_FOUND).send({ error: "Media file not found." });
    }

    const { name, alt_text, description, folder, tags } = req.body || {};
    if (name !== undefined) record.name = String(name).trim() || record.name;
    if (alt_text !== undefined) record.alt_text = alt_text;
    if (description !== undefined) record.description = description;
    if (folder !== undefined) record.folder = folder;
    if (Array.isArray(tags)) {
      record.tags = tags;
      record.markModified("tags");
    }
    record.updated_by = req.jwtData?.user_id || null;
    await record.save();

    return res.status(HTTP_STATUS.OK).send({
      message: "Media details updated successfully.",
      data: record.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMedia = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(HTTP_STATUS.NOT_FOUND).send({ error: "Media file not found." });
    }
    const record = await db.media_files.findById(req.params.id);
    if (!record) {
      return res.status(HTTP_STATUS.NOT_FOUND).send({ error: "Media file not found." });
    }

    await deleteMediaFile(record);
    await record.softDelete();

    return res.status(HTTP_STATUS.OK).send({
      message: "Media file deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
