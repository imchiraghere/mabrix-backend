import axios from "axios";
import fs from "fs/promises";
import path from "path";
import * as r2 from "../services/file-uploader.js";
import { uploadMediaFile, uploadLocalMediaFile } from "../services/imagekit-storage.js";
import { HTTP_STATUS, MEDIA } from "../services/const.js";
import { FILE_MESSAGES } from "../services/messages.js";
import { getMaxBytes, getMediaKind } from "../services/media-utils.js";
import { createJob, getJob, getOutput, removeJob, toPublic } from "../services/media-jobs.js";

const removeTempFile = (file) => file?.tempFilePath && fs.rm(file.tempFilePath, { force: true });

const uploadResponse = (data, extra = {}) => ({
    message: FILE_MESSAGES.UPLOAD_SUCCESS,
    file_url: data.file_key,
    url: data.file_url,
    direct_url: data.direct_url,
    data: {
        file_url: data.file_key,
        url: data.file_url,
        direct_url: data.direct_url,
        ...extra,
    },
});

export const uploadImage = async (req, res, next) => {
    let file;
    try {
        if (!req.files || Object.keys(req.files).length === 0) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: FILE_MESSAGES.NO_FILE_UPLOADED });
        }

        file = req.files?.file || req.files?.image || Object.values(req.files)[0];
        if (!file) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: FILE_MESSAGES.INVALID_FILE_FIELD });
        }
        if (file.size > getMaxBytes(getMediaKind(file.name))) {
            return res.status(HTTP_STATUS.PAYLOAD_TOO_LARGE).send({ error: FILE_MESSAGES.FILE_TOO_LARGE });
        }

        const data = await uploadMediaFile(file);
        const normalized = {
            file_key: data.storage_provider === "imagekit" ? data.url : data.file_key,
            file_url: data.url,
            direct_url: data.url,
        };
        return res.status(HTTP_STATUS.OK).send(uploadResponse(normalized));
    } catch (error) {
        next(error);
    } finally {
        await removeTempFile(file);
    }
};

export const getMediaConfig = (req, res) => {
    return res.status(HTTP_STATUS.OK).send({
        data: {
            max_image_size_mb: MEDIA.MAX_IMAGE_SIZE_MB,
            max_video_size_mb: MEDIA.MAX_VIDEO_SIZE_MB,
            image_ext: MEDIA.IMAGE_EXT,
            video_ext: MEDIA.VIDEO_EXT,
            passthrough_ext: MEDIA.PASSTHROUGH_EXT,
        },
    });
};

export const createProcess = async (req, res, next) => {
    let file;
    try {
        file = req.files?.file;
        if (!file) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: FILE_MESSAGES.NO_FILE_UPLOADED });
        }

        const job = await createJob({ file, mode: req.body?.mode, userId: req.jwtData.user_id });
        return res.status(HTTP_STATUS.OK).send({ data: toPublic(job) });
    } catch (error) {
        next(error);
    } finally {
        await removeTempFile(file);
    }
};

export const getProcess = (req, res, next) => {
    try {
        const job = getJob(req.params.id, req.jwtData.user_id);
        if (!job) {
            return res.status(HTTP_STATUS.NOT_FOUND).send({ error: FILE_MESSAGES.PROCESS_NOT_FOUND });
        }
        return res.status(HTTP_STATUS.OK).send({ data: toPublic(job) });
    } catch (error) {
        next(error);
    }
};

export const getProcessPreview = (req, res, next) => {
    try {
        const job = getJob(req.params.id, req.jwtData.user_id);
        if (!job) {
            return res.status(HTTP_STATUS.NOT_FOUND).send({ error: FILE_MESSAGES.PROCESS_NOT_FOUND });
        }
        if (job.status !== "done") {
            return res.status(HTTP_STATUS.CONFLICT).send({ error: FILE_MESSAGES.PROCESS_NOT_READY });
        }
        const { filePath, mimetype } = getOutput(job);
        res.type(mimetype);
        return res.sendFile(path.resolve(filePath), (error) => error && !res.headersSent && next(error));
    } catch (error) {
        next(error);
    }
};

export const uploadProcess = async (req, res, next) => {
    try {
        const job = getJob(req.params.id, req.jwtData.user_id);
        if (!job) {
            return res.status(HTTP_STATUS.NOT_FOUND).send({ error: FILE_MESSAGES.PROCESS_NOT_FOUND });
        }
        if (job.status !== "done") {
            return res.status(HTTP_STATUS.CONFLICT).send({ error: FILE_MESSAGES.PROCESS_NOT_READY });
        }

        const { original_size, final_size, saved_percent } = toPublic(job);
        const data = await uploadLocalMediaFile(getOutput(job));
        await removeJob(job.id);
        const normalized = {
            file_key: data.storage_provider === "imagekit" ? data.url : data.file_key,
            file_url: data.url,
            direct_url: data.url,
        };
        return res.status(HTTP_STATUS.OK).send(uploadResponse(normalized, { original_size, final_size, saved_percent }));
    } catch (error) {
        next(error);
    }
};

export const cancelProcess = async (req, res, next) => {
    try {
        const job = getJob(req.params.id, req.jwtData.user_id);
        if (!job) {
            return res.status(HTTP_STATUS.NOT_FOUND).send({ error: FILE_MESSAGES.PROCESS_NOT_FOUND });
        }
        await removeJob(job.id);
        return res.status(HTTP_STATUS.OK).send({ message: FILE_MESSAGES.PROCESS_CANCELLED });
    } catch (error) {
        next(error);
    }
};

export const getFileSignedUrl = async (req, res, next) => {
    try {
        const { file_url, download, filename } = req.query;
        if (!file_url) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: FILE_MESSAGES.FILE_URL_REQUIRED });
        }
        const isDownload = download === "true" || download === "1";
        const isAbsoluteUrl = /^https?:\/\//i.test(file_url);
        const url = isAbsoluteUrl ? file_url : await r2.getSignedUrl(file_url, isDownload, filename);
        return res.status(HTTP_STATUS.OK).send({ file_url: url, url });
    } catch (error) {
        next(error);
    }
};

export const getFileContent = async (req, res, next) => {
    try {
        const { file_url, download, filename } = req.query;
        if (!file_url) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: FILE_MESSAGES.FILE_URL_REQUIRED });
        }
        const isDownload = download === "true" || download === "1";
        const isAbsoluteUrl = /^https?:\/\//i.test(file_url);
        const url = isAbsoluteUrl ? file_url : await r2.getSignedUrl(file_url, isDownload, filename);

        const response = await axios.get(url, { responseType: "arraybuffer", validateStatus: null });
        if (response.status >= HTTP_STATUS.BAD_REQUEST) {
            return res.status(HTTP_STATUS.NOT_FOUND).send({ error: FILE_MESSAGES.NOT_FOUND });
        }
        res.setHeader("Cache-Control", "public, max-age=3600");
        res.set("Content-Type", response.headers["content-type"] || "application/octet-stream");
        if (isDownload) {
            const downloadName = filename || file_url.split("/").pop() || "download.pdf";
            res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
        }
        return res.status(HTTP_STATUS.OK).send(response.data);
    } catch (error) {
        next(error);
    }
};
