import models from "../models/index.js";
import { caseInsensitiveContains, caseInsensitiveExact, isValidObjectId } from "../models/schema-helpers.js";
import AppError from "../utils/AppError.js";
import { ENUMS, PAGE_KEYS, HTTP_STATUS } from "../services/const.js";
import { SCHEME_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload, normalizeSlug } from "../services/helper.js";

const { schemes } = models;

// Light-weight projection used by list views: everything except the `data` field.
const CARD_PROJECTION = {
    slug_url: 1,
    category: 1,
    badge: 1,
    tag_title: 1,
    title: 1,
    title_dark: 1,
    title_light: 1,
    shortDesc: 1,
    desc: 1,
    cardImage: 1,
    subsidyHighlight: 1,
    targetAudience: 1,
    card_cta_text: 1,
    card_cta_icon: 1,
    status: 1,
    is_featured: 1,
    sort_order: 1,
};
const SEARCH_ATTRIBUTES = ["title", "title_dark", "title_light", "shortDesc", "category"];

const handleUniqueError = (error) => {
    if (error?.code === 11000) {
        throw new AppError(SCHEME_MESSAGES.SLUG_EXISTS, HTTP_STATUS.CONFLICT);
    }
    throw error;
};

const getFilter = (filters = {}) => {
    const query = {};
    if (filters.published_only) query.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
    else if (filters.status) query.status = filters.status;
    if (filters.category) query.category = filters.category;
    if (filters.is_featured !== undefined) query.is_featured = [true, "true"].includes(filters.is_featured);
    if (filters.search) {
        const rx = caseInsensitiveContains(filters.search);
        query.$or = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: rx }));
    }
    return query;
};

export const createScheme = async (payload) => {
    const { columns, data } = splitPayload(schemes, payload);
    try {
        const record = await schemes.create({ ...columns, data, created_by: payload.created_by, updated_by: payload.updated_by });
        return flattenRecord(record);
    } catch (error) {
        handleUniqueError(error);
    }
};

/**
 * Public lists (`published_only`) return the card projection, admin lists return complete records.
 * `limit=all` returns every record.
 */
export const getSchemes = async (props = {}) => {
    const { filters = {} } = props;
    const { page, limit, offset } = getPaginationParams(filters);
    const filter = getFilter(filters);
    const [rows, count] = await Promise.all([
        schemes
            .find(filter, filters.published_only ? CARD_PROJECTION : undefined)
            .sort({ sort_order: 1, _id: 1 })
            .skip(offset)
            .limit(limit),
        schemes.countDocuments(filter),
    ]);
    return paginate({ rows: flattenRecords(rows), count }, { page, limit });
};

export const getScheme = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(SCHEME_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await schemes.findById(id);
    if (!record) throw new AppError(SCHEME_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

const OTHER_PROJECTION = {
    slug_url: 1,
    title: 1,
    badge: 1,
    category: 1,
    cardImage: 1,
    shortDesc: 1,
    desc: 1,
    card_cta_text: 1,
    card_cta_icon: 1,
};

/** Public scheme detail: the scheme plus the other schemes (cards) and the inquiry block configured in admin. */
export const getSchemeBySlug = async (slug, { published_only = true } = {}) => {
    const scheme = await schemes.findOne({
        slug_url: caseInsensitiveExact(normalizeSlug(slug)),
        ...(published_only ? { status: ENUMS.PUBLISH_STATUS.PUBLISHED } : {}),
    });
    if (!scheme) throw new AppError(SCHEME_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);

    const [others, page] = await Promise.all([
        schemes
            .find(
                { status: ENUMS.PUBLISH_STATUS.PUBLISHED, _id: { $ne: scheme._id } },
                OTHER_PROJECTION,
            )
            .sort({ sort_order: 1, _id: 1 }),
        models.pages.findOne({ page_key: PAGE_KEYS.SCHEMES }, { sections: 1 }),
    ]);

    return {
        scheme: flattenRecord(scheme),
        otherSchemes: flattenRecords(others).map((item) => ({ ...item, shortDesc: item.shortDesc || item.desc })),
        inquiry: page?.sections?.inquiry,
    };
};

export const updateScheme = async ({ payload }) => {
    const { id, ...rest } = payload;
    if (!isValidObjectId(id)) throw new AppError(SCHEME_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await schemes.findById(id);
    if (!record) throw new AppError(SCHEME_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(schemes, rest);
    try {
        Object.assign(record, columns);
        if (rest.updated_by) record.updated_by = rest.updated_by;
        record.data = { ...(record.data || {}), ...data };
        record.markModified("data");
        await record.save();
        return flattenRecord(record);
    } catch (error) {
        handleUniqueError(error);
    }
};

export const deleteScheme = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(SCHEME_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await schemes.findById(id);
    if (!record) throw new AppError(SCHEME_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.softDelete();
};

export const bulkSaveSchemes = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: schemes, items, user_id });
    return await getSchemes({ filters: { limit: "all" } });
};
