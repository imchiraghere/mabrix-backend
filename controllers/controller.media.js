import fs from "fs/promises";
import { Op } from "sequelize";
import db from "../models/index.js";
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
    const where = {};

    if (category && category !== "all") {
      const cats = String(category)
        .split(",")
        .map((c) => c.trim().toLowerCase())
        .filter(Boolean);
      if (cats.length === 1) where.category = cats[0];
      else if (cats.length > 1) where.category = { [Op.in]: cats };
    }

    if (folder && folder !== "all") {
      where.folder = folder;
    }

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      where[Op.or] = [
        { name: { [Op.iLike]: q } },
        { original_name: { [Op.iLike]: q } },
        { alt_text: { [Op.iLike]: q } },
        { description: { [Op.iLike]: q } },
      ];
    }

    const orderMap = {
      newest: [["created_at", "DESC"]],
      oldest: [["created_at", "ASC"]],
      name: [["name", "ASC"]],
      size: [["size", "DESC"]],
    };

    const [items, allRows, cfg] = await Promise.all([
      db.media_files.findAll({
        where,
        order: orderMap[sort] || orderMap.newest,
      }),
      db.media_files.findAll({
        attributes: ["category", "size"],
        raw: true,
      }),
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
      data: items,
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
      created.push(row);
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
    const record = await db.media_files.findByPk(req.params.id);
    if (!record) {
      return res.status(HTTP_STATUS.NOT_FOUND).send({ error: "Media file not found." });
    }

    const { name, alt_text, description, folder, tags } = req.body || {};
    await record.update({
      ...(name !== undefined ? { name: String(name).trim() || record.name } : {}),
      ...(alt_text !== undefined ? { alt_text } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(folder !== undefined ? { folder } : {}),
      ...(Array.isArray(tags) ? { tags } : {}),
      updated_by: req.jwtData?.user_id || null,
    });

    return res.status(HTTP_STATUS.OK).send({
      message: "Media details updated successfully.",
      data: record,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMedia = async (req, res, next) => {
  try {
    const record = await db.media_files.findByPk(req.params.id);
    if (!record) {
      return res.status(HTTP_STATUS.NOT_FOUND).send({ error: "Media file not found." });
    }

    await deleteMediaFile(record);
    await record.destroy();

    return res.status(HTTP_STATUS.OK).send({
      message: "Media file deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
