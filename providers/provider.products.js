import models from "../models/index.js";
import { caseInsensitiveContains, caseInsensitiveExact, isValidObjectId } from "../models/schema-helpers.js";
import AppError from "../utils/AppError.js";
import { ENUMS, PAGE_KEYS, HTTP_STATUS } from "../services/const.js";
import { PRODUCT_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload, normalizeSlug } from "../services/helper.js";

const { products } = models;

// Light-weight projection used by list views: everything except the `data` field.
const CARD_PROJECTION = {
    slug_url: 1,
    category: 1,
    badge: 1,
    title: 1,
    title_dark: 1,
    title_light: 1,
    tag_title: 1,
    shortDesc: 1,
    desc: 1,
    cardImage: 1,
    capacityRange: 1,
    warranty: 1,
    card_cta_text: 1,
    card_cta_icon: 1,
    status: 1,
    is_featured: 1,
    sort_order: 1,
};
const SEARCH_ATTRIBUTES = ["title", "title_dark", "title_light", "shortDesc", "category"];

const handleUniqueError = (error) => {
    if (error?.code === 11000) {
        throw new AppError(PRODUCT_MESSAGES.SLUG_EXISTS, HTTP_STATUS.CONFLICT);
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

export const createProduct = async (payload) => {
    const { columns, data } = splitPayload(products, payload);
    try {
        const record = await products.create({ ...columns, data, created_by: payload.created_by, updated_by: payload.updated_by });
        return flattenRecord(record);
    } catch (error) {
        handleUniqueError(error);
    }
};

/**
 * Public lists (`published_only`) return the card projection, admin lists return complete records.
 * `limit=all` returns every record.
 */
export const getProducts = async (props = {}) => {
    const { filters = {} } = props;
    const { page, limit, offset } = getPaginationParams(filters);
    const filter = getFilter(filters);
    const [rows, count] = await Promise.all([
        products
            .find(filter, filters.published_only ? CARD_PROJECTION : undefined)
            .sort({ sort_order: 1, _id: 1 })
            .skip(offset)
            .limit(limit),
        products.countDocuments(filter),
    ]);
    return paginate({ rows: flattenRecords(rows), count }, { page, limit });
};

export const getProduct = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await products.findById(id);
    if (!record) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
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
    capacityRange: 1,
    warranty: 1,
    card_cta_text: 1,
    card_cta_icon: 1,
};

/** Public product detail: the product plus the other products (cards) and the inquiry block configured in admin. */
export const getProductBySlug = async (slug, { published_only = true } = {}) => {
    const product = await products.findOne({
        slug_url: caseInsensitiveExact(normalizeSlug(slug)),
        ...(published_only ? { status: ENUMS.PUBLISH_STATUS.PUBLISHED } : {}),
    });
    if (!product) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);

    const [others, page] = await Promise.all([
        products
            .find(
                { status: ENUMS.PUBLISH_STATUS.PUBLISHED, _id: { $ne: product._id } },
                OTHER_PROJECTION,
            )
            .sort({ sort_order: 1, _id: 1 }),
        models.pages.findOne({ page_key: PAGE_KEYS.PRODUCTS }, { sections: 1, section_status: 1 }),
    ]);

    return {
        product: flattenRecord(product),
        otherProducts: flattenRecords(others).map((item) => ({ ...item, shortDesc: item.shortDesc || item.desc })),
        inquiry: page?.sections?.inquiry,
        catalog: page?.sections?.catalog,
        sectionStatus: page?.section_status || {},
    };
};

export const updateProduct = async ({ payload }) => {
    const { id, ...rest } = payload;
    if (!isValidObjectId(id)) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await products.findById(id);
    if (!record) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(products, rest);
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

export const deleteProduct = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await products.findById(id);
    if (!record) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.softDelete();
};

export const bulkSaveProducts = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: products, items, user_id });
    return await getProducts({ filters: { limit: "all" } });
};
