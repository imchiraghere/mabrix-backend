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
    const document = { id: record.id, key: record.key };
    SETTINGS_SECTIONS.forEach((section) => {
        document[section] = record[section] || {};
    });
    document.created_at = record.created_at;
    document.updated_at = record.updated_at;
    return document;
};

export const getSettings = async () => {
    const record = await settings.findOne({ where: { key: SETTINGS_KEY } });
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

    const [record] = await settings.findOrCreate({
        where: { key: SETTINGS_KEY },
        defaults: { key: SETTINGS_KEY, created_by: user_id },
    });
    await record.update({ ...normalized, updated_by: user_id });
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
