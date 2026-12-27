/**
 * Helpers shared by the collection providers (blogs, products, schemes, portfolios, testimonials, capturing_moments).
 *
 * These collections keep their searchable / listed fields as top-level schema fields and everything else
 * (long-form content, nested sections, SEO ...) in a single `data` Mixed object.
 * `splitPayload` separates an incoming object into those two parts, `flattenRecord` merges them back
 * into the flat object the website and admin panel consume.
 */

const META_KEYS = new Set([
    "id",
    "_id",
    "__v",
    "createdAt",
    "updatedAt",
    "created_at",
    "updated_at",
    "deleted_at",
    "created_by",
    "updated_by",
]);

const coerce = (schemaPath, value) => {
    const instance = schemaPath?.instance;
    if (value === undefined || value === null || value === "") {
        return instance === "Boolean" || instance === "Number" ? undefined : value;
    }
    if (instance === "Boolean") return value === true || value === "true" || value === 1 || value === "1";
    if (instance === "Number") {
        const n = Number(value);
        return Number.isFinite(n) ? Math.trunc(n) : undefined;
    }
    if (instance === "String") return typeof value === "object" ? JSON.stringify(value) : String(value);
    return value;
};

export const splitPayload = (model, payload = {}) => {
    const schemaPaths = model?.schema?.paths || {};
    const columns = {};
    const data = {};
    for (const [key, value] of Object.entries(payload)) {
        if (META_KEYS.has(key) || key === "data") continue;
        if (schemaPaths[key] && !key.startsWith("_")) {
            const coerced = coerce(schemaPaths[key], value);
            if (coerced !== undefined) columns[key] = coerced;
        } else if (value !== undefined) {
            data[key] = value;
        }
    }
    return { columns, data };
};

export const flattenRecord = (record) => {
    if (!record) return null;
    const obj = typeof record.toJSON === "function" ? record.toJSON() : { ...record };
    if (obj._id !== undefined) {
        if (obj.id === undefined) obj.id = String(obj._id);
        delete obj._id;
    }
    delete obj.__v;
    const { data, deleted_at, ...rest } = obj;
    return { ...(data && typeof data === "object" ? data : {}), ...rest };
};

export const flattenRecords = (records = []) => records.map(flattenRecord);

export const normalizeSlug = (slug) =>
    String(slug ?? "")
        .toLowerCase()
        .trim()
        .replace(/\/+$/, "");

export const joinTitle = (dark, light, fallback = "") => (dark ? `${dark} ${light || ""}`.trim() : fallback || "");
