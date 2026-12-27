/**
 * Helpers shared by the collection providers (blogs, products, schemes, portfolios, testimonials, capturing_moments).
 *
 * These tables keep their searchable / listed fields as real columns and everything else
 * (long-form content, nested sections, SEO ...) in a single `data` JSONB column.
 * `splitPayload` separates an incoming object into those two parts, `flattenRecord` merges them back
 * into the flat object the website and admin panel consume.
 */

const META_KEYS = new Set(["id", "_id", "__v", "createdAt", "updatedAt", "created_at", "updated_at", "deleted_at", "created_by", "updated_by"]);

const coerce = (attribute, value) => {
    const type = attribute.type?.key;
    if (value === undefined || value === null || value === "") {
        return type === "BOOLEAN" || type === "INTEGER" || type === "SMALLINT" ? undefined : value;
    }
    if (type === "BOOLEAN") return value === true || value === "true" || value === 1 || value === "1";
    if (type === "INTEGER" || type === "SMALLINT") {
        const n = Number(value);
        return Number.isFinite(n) ? Math.trunc(n) : undefined;
    }
    if (type === "STRING" || type === "TEXT") return typeof value === "object" ? JSON.stringify(value) : String(value);
    return value;
};

export const splitPayload = (model, payload = {}) => {
    const attributes = model.rawAttributes;
    const columns = {};
    const data = {};
    for (const [key, value] of Object.entries(payload)) {
        if (META_KEYS.has(key) || key === "data") continue;
        if (attributes[key]) {
            const coerced = coerce(attributes[key], value);
            if (coerced !== undefined) columns[key] = coerced;
        } else if (value !== undefined) {
            data[key] = value;
        }
    }
    return { columns, data };
};

export const flattenRecord = (record) => {
    if (!record) return null;
    const { data, deleted_at, ...rest } = typeof record.toJSON === "function" ? record.toJSON() : record;
    return { ...(data || {}), ...rest };
};

export const flattenRecords = (records = []) => records.map(flattenRecord);

export const normalizeSlug = (slug) =>
    String(slug ?? "")
        .toLowerCase()
        .trim()
        .replace(/\/+$/, "");

export const joinTitle = (dark, light, fallback = "") => (dark ? `${dark} ${light || ""}`.trim() : fallback || "");
