import AppError from "../utils/AppError.js";
import { HTTP_STATUS } from "./const.js";
import { SETTINGS_MESSAGES } from "./messages.js";

const toText = (value) => String(value ?? "").trim();

    const normalizeSeo = (seo) => {
        const result = { ...seo };

        // Blocking /_next/ stops search engines from loading the website scripts and styles.
        if (result.crawling?.robotsDisallowPaths !== undefined) {
            result.crawling = {
                ...result.crawling,
                robotsDisallowPaths: String(result.crawling.robotsDisallowPaths)
                    .split(/\r?\n|,/)
                    .map((path) => path.trim())
                    .filter((path) => path && !/^\/?_next(\/|$)/i.test(path))
                    .join("\n"),
            };
        }
        return result;
    };

    const normalizeSocials = (socials, errors) => {
        const widget = socials.floating_whatsapp;
        if (!widget) return socials;

        const phone_number = toText(widget.phone_number).replace(/\D/g, "");
        const isActive = widget.is_active !== false;
        if ((isActive || phone_number) && !/^\d{10,15}$/.test(phone_number)) errors.push("WhatsApp number (with country code)");
        if (isActive && !toText(widget.account_name)) errors.push("WhatsApp account name");

        return { ...socials, floating_whatsapp: { ...widget, phone_number } };
    };

    const SECTION_NORMALIZERS = { seo: normalizeSeo, socials: normalizeSocials };

    export const normalizeSettings = (values = {}) => {
        const errors = [];
        const result = { ...values };
        Object.entries(SECTION_NORMALIZERS).forEach(([section, normalize]) => {
            if (result[section]) result[section] = normalize(result[section], errors);
        });
        if (errors.length > 0) {
            throw new AppError(`${SETTINGS_MESSAGES.INVALID_VALUES}: ${errors.join(", ")}.`, HTTP_STATUS.BAD_REQUEST);
        }
        return result;
    };
