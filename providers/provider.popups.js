import models from "../models/index.js";
import { caseInsensitiveContains, isValidObjectId } from "../models/schema-helpers.js";
import AppError from "../utils/AppError.js";
import { ENUMS, HTTP_STATUS } from "../services/const.js";
import { POPUP_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload } from "../services/helper.js";

const { popups } = models;

const SEARCH_ATTRIBUTES = ["title", "template"];

const normalizePath = (value = "") => {
    const clean = String(value || "").trim().split("?")[0].split("#")[0];
    if (!clean) return "/";
    if (clean === "/") return "/";
    return clean.startsWith("/") ? clean.replace(/\/+$/, "") : `/${clean.replace(/\/+$/, "")}`;
};

const matchesPattern = (path, pattern) => {
    const normalizedPath = normalizePath(path).toLowerCase();
    const normalizedPattern = String(pattern || "").trim().toLowerCase();
    if (!normalizedPattern) return false;
    if (normalizedPattern === "*" || normalizedPattern === "all") return true;
    if (normalizedPattern.endsWith("/*")) {
        const prefix = normalizedPattern.slice(0, -2);
        return normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`);
    }
    return normalizedPath === normalizePath(normalizedPattern).toLowerCase();
};

const isWithinSchedule = (popup, now = new Date()) => {
    if (popup.start_date) {
        const start = new Date(popup.start_date);
        if (!Number.isNaN(start.getTime()) && now < start) return false;
    }
    if (popup.end_date) {
        const end = new Date(popup.end_date);
        if (!Number.isNaN(end.getTime()) && now > end) return false;
    }
    return true;
};

const matchesTargetPath = (popup, path) => {
    if (!path) return true;
    const normalized = normalizePath(path);
    if (normalized.startsWith("/admin")) return false;

    const excludes = Array.isArray(popup.exclude_pages) ? popup.exclude_pages : [];
    if (excludes.some((pat) => matchesPattern(normalized, pat))) return false;

    if (popup.target_mode === "specific") {
        const targets = Array.isArray(popup.target_pages) ? popup.target_pages : [];
        return targets.some((pat) => matchesPattern(normalized, pat));
    }
    return true;
};

const getFilter = (filters = {}) => {
    const query = {};
    if (filters.published_only) {
        query.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
        query.is_active = true;
    } else {
        if (filters.status) query.status = filters.status;
        if (filters.is_active !== undefined && filters.is_active !== "") {
            query.is_active = [true, "true", 1, "1"].includes(filters.is_active);
        }
    }
    if (filters.template) query.template = filters.template;
    if (filters.search) {
        const rx = caseInsensitiveContains(filters.search);
        query.$or = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: rx }));
    }
    return query;
};

const normalizeArrayField = (value) => {
    if (Array.isArray(value)) {
        return value
            .map((v) => String(v || "").trim())
            .filter(Boolean);
    }
    if (typeof value === "string") {
        return value
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);
    }
    return [];
};

const normalizeDateField = (value) => {
    if (value === undefined) return undefined;
    if (value === null || value === "") return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
};

const sanitizeColumns = (columns, raw) => {
    const next = { ...columns };
    if (raw.target_pages !== undefined) next.target_pages = normalizeArrayField(raw.target_pages);
    if (raw.exclude_pages !== undefined) next.exclude_pages = normalizeArrayField(raw.exclude_pages);
    if (raw.start_date !== undefined) next.start_date = normalizeDateField(raw.start_date);
    if (raw.end_date !== undefined) next.end_date = normalizeDateField(raw.end_date);
    if (raw.is_active !== undefined) {
        next.is_active = raw.is_active === true || raw.is_active === "true" || raw.is_active === 1 || raw.is_active === "1";
    }
    return next;
};

export const createPopup = async (payload) => {
    const { columns, data } = splitPayload(popups, payload);
    const sanitized = sanitizeColumns(columns, payload);
    const record = await popups.create({
        ...sanitized,
        data,
        created_by: payload.created_by,
        updated_by: payload.updated_by,
    });
    return flattenRecord(record);
};

export const getPopups = async (props = {}) => {
    const { filters = {} } = props;
    const { page, limit, offset } = getPaginationParams(filters);
    const filter = getFilter(filters);

    if (filters.published_only) {
        const rows = await popups
            .find(filter)
            .sort({ sort_order: 1, _id: 1 });
        const now = new Date();
        const filtered = flattenRecords(rows).filter(
            (item) => isWithinSchedule(item, now) && matchesTargetPath(item, filters.path),
        );
        return paginate({ rows: filtered, count: filtered.length }, { page: 1, limit: filtered.length || 10 });
    }

    const [rows, count] = await Promise.all([
        popups
            .find(filter)
            .sort({ sort_order: 1, _id: 1 })
            .skip(offset)
            .limit(limit),
        popups.countDocuments(filter),
    ]);
    return paginate({ rows: flattenRecords(rows), count }, { page, limit });
};

export const getPopup = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(POPUP_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await popups.findById(id);
    if (!record) throw new AppError(POPUP_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

export const updatePopup = async ({ payload }) => {
    const { id, ...rest } = payload;
    if (!isValidObjectId(id)) throw new AppError(POPUP_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await popups.findById(id);
    if (!record) throw new AppError(POPUP_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(popups, rest);
    const sanitized = sanitizeColumns(columns, rest);
    Object.assign(record, sanitized);
    if (rest.updated_by) record.updated_by = rest.updated_by;
    if (Object.keys(data).length > 0) {
        record.data = { ...(record.data || {}), ...data };
        record.markModified("data");
    }
    await record.save();
    return flattenRecord(record);
};

export const deletePopup = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(POPUP_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await popups.findById(id);
    if (!record) throw new AppError(POPUP_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.softDelete();
};

export const bulkSavePopups = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: popups, items, user_id });
    return await getPopups({ filters: { limit: "all" } });
};
