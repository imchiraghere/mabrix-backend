import { Op, Sequelize } from "sequelize";
import models from "../models/index.js";
import AppError from "../utils/AppError.js";
import { ENUMS, ERROR_NAMES, PAGE_KEYS, HTTP_STATUS, KEY_FIELDS } from "../services/const.js";
import { PRODUCT_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload, normalizeSlug } from "../services/helper.js";

const { products } = models;

// Light-weight projection used by list views: everything except the JSONB `data` column.
const CARD_ATTRIBUTES_BASE = ["slug_url", "category", "badge", "title", "title_dark", "title_light", "tag_title", "shortDesc", "desc", "cardImage", "capacityRange", "warranty", "card_cta_text", "card_cta_icon", "status", "is_featured", "sort_order"];
const CARD_ATTRIBUTES = CARD_ATTRIBUTES_BASE;
const SEARCH_ATTRIBUTES = ["title", "title_dark", "title_light", "shortDesc", "category"];

const handleUniqueError = (error) => {
    if (error?.name === ERROR_NAMES.SEQUELIZE_UNIQUE_CONSTRAINT_ERROR) {
        throw new AppError(PRODUCT_MESSAGES.SLUG_EXISTS, HTTP_STATUS.CONFLICT);
    }
    throw error;
};

const getWhere = (filters = {}) => {
    const where = {};
    if (filters.published_only) where.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
    else if (filters.status) where.status = filters.status;
    if (filters.category) where.category = filters.category;
    if (filters.is_featured !== undefined) where.is_featured = [true, "true"].includes(filters.is_featured);
    if (filters.search) {
        where[Op.or] = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: { [Op.iLike]: `%${String(filters.search).trim()}%` } }));
    }
    return where;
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
    const result = await products.findAndCountAll({
        where: getWhere(filters),
        attributes: filters.published_only ? CARD_ATTRIBUTES : undefined,
        order: [["sort_order", KEY_FIELDS.SORT.ASC], [KEY_FIELDS.ID, KEY_FIELDS.SORT.ASC]],
        limit,
        offset,
    });
    return paginate({ rows: flattenRecords(result.rows), count: result.count }, { page, limit });
};

export const getProduct = async (id) => {
    const record = await products.findByPk(id);
    if (!record) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

const OTHER_ATTRIBUTES = ["id", "slug_url", "title", "badge", "category", "cardImage", "shortDesc", "desc", "capacityRange", "warranty", "card_cta_text", "card_cta_icon"];

/** Public product detail: the product plus the other products (cards) and the inquiry block configured in admin. */
export const getProductBySlug = async (slug, { published_only = true } = {}) => {
    const product = await products.findOne({
        where: {
            [Op.and]: [
                Sequelize.where(Sequelize.fn("lower", Sequelize.col("slug_url")), normalizeSlug(slug)),
                ...(published_only ? [{ status: ENUMS.PUBLISH_STATUS.PUBLISHED }] : []),
            ],
        },
    });
    if (!product) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);

    const [others, page] = await Promise.all([
        products.findAll({
            where: { status: ENUMS.PUBLISH_STATUS.PUBLISHED, id: { [Op.ne]: product.id } },
            attributes: OTHER_ATTRIBUTES,
            order: [["sort_order", KEY_FIELDS.SORT.ASC], [KEY_FIELDS.ID, KEY_FIELDS.SORT.ASC]],
        }),
        models.pages.findOne({ where: { page_key: PAGE_KEYS.PRODUCTS }, attributes: ["sections", "section_status"] }),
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
    const record = await products.findByPk(id);
    if (!record) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(products, rest);
    try {
        await record.update({ ...columns, ...(rest.updated_by && { updated_by: rest.updated_by }), data: { ...(record.data || {}), ...data } });
        return flattenRecord(record);
    } catch (error) {
        handleUniqueError(error);
    }
};

export const deleteProduct = async (id) => {
    const record = await products.findByPk(id);
    if (!record) throw new AppError(PRODUCT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.destroy();
};

export const bulkSaveProducts = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: products, items, user_id });
    return await getProducts({ filters: { limit: "all" } });
};
