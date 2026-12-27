import models from "../models/index.js";
import AppError from "../utils/AppError.js";
import { HTTP_STATUS, SETTINGS_KEY, SETTINGS_SECTIONS, SETTINGS_SECTION_ALIASES } from "../services/const.js";
import { SETTINGS_MESSAGES } from "../services/messages.js";
import { normalizeSettings } from "../services/settings-validator.js";
import { syncCustomPagesFromNavItems } from "./provider.pages.js";

const { settings } = models;

const resolveSection = (name) => SETTINGS_SECTION_ALIASES[name] || name;

const toSettingsDocument = (record) => {
    if (!record) return null;
    const obj = typeof record.toJSON === "function" ? record.toJSON() : record;
    const document = { id: obj.id || String(obj._id), key: obj.key };
    SETTINGS_SECTIONS.forEach((section) => {
        document[section] = obj[section] || {};
    });
    document.created_at = obj.created_at;
    document.updated_at = obj.updated_at;
    return document;
};

export const getSettings = async () => {
    const record = await settings.findOne({ key: SETTINGS_KEY });
    return toSettingsDocument(record);
};

/** Replaces the provided sections (header, footer, topbar, navbar, brand_assets, socials, company, seo). */
export const updateSettings = async ({ payload }) => {
    const { user_id, ...body } = payload;
    const values = {};
    for (const [name, value] of Object.entries(body)) {
        const section = resolveSection(name);
        if (SETTINGS_SECTIONS.includes(section) && value !== undefined) values[section] = value;
    }

    const normalized = normalizeSettings(values);

    let record = await settings.findOne({ key: SETTINGS_KEY });
    if (!record) {
        record = await settings.create({
            key: SETTINGS_KEY,
            ...normalized,
            created_by: user_id,
            updated_by: user_id,
        });
    } else {
        for (const [key, value] of Object.entries(normalized)) {
            record[key] = value;
            record.markModified(key);
        }
        record.updated_by = user_id;
        await record.save();
    }

    if (Array.isArray(normalized.header?.pages)) {
        await syncCustomPagesFromNavItems(normalized.header.pages, user_id);
    }
    return toSettingsDocument(record);
};

export const updateSettingsSection = async ({ section, payload, user_id }) => {
    const column = resolveSection(section);
    if (!SETTINGS_SECTIONS.includes(column)) {
        throw new AppError(SETTINGS_MESSAGES.INVALID_SECTION, HTTP_STATUS.NOT_FOUND);
    }
    return await updateSettings({ payload: { [column]: payload, user_id } });
};
