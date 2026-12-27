import { Op, Sequelize } from "sequelize";
import models from "../models/index.js";
import AppError from "../utils/AppError.js";
import { ENUMS, HTTP_STATUS, KEY_FIELDS } from "../services/const.js";
import { TESTIMONIAL_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload } from "../services/helper.js";

const { testimonials } = models;

// Light-weight projection used by list views: everything except the JSONB `data` column.
const CARD_ATTRIBUTES_BASE = ["title", "role", "rating", "review", "image", "alt", "status", "is_featured", "sort_order"];
const CARD_ATTRIBUTES = CARD_ATTRIBUTES_BASE;
const SEARCH_ATTRIBUTES = ["title", "role", "review"];

const getWhere = (filters = {}) => {
    const where = {};
    if (filters.published_only) where.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
    else if (filters.status) where.status = filters.status;

    if (filters.is_featured !== undefined) where.is_featured = [true, "true"].includes(filters.is_featured);
    if (filters.search) {
        where[Op.or] = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: { [Op.iLike]: `%${String(filters.search).trim()}%` } }));
    }
    return where;
};

export const createTestimonial = async (payload) => {
    const { columns, data } = splitPayload(testimonials, payload);
    const record = await testimonials.create({ ...columns, data, created_by: payload.created_by, updated_by: payload.updated_by });
        return flattenRecord(record);
};

/**
 * Public lists (`published_only`) return the card projection, admin lists return complete records.
 * `limit=all` returns every record.
 */
export const getTestimonials = async (props = {}) => {
    const { filters = {} } = props;
    const { page, limit, offset } = getPaginationParams(filters);
    const result = await testimonials.findAndCountAll({
        where: getWhere(filters),
        attributes: filters.published_only ? CARD_ATTRIBUTES : undefined,
        order: [["sort_order", KEY_FIELDS.SORT.ASC], [KEY_FIELDS.ID, KEY_FIELDS.SORT.ASC]],
        limit,
        offset,
    });
    return paginate({ rows: flattenRecords(result.rows), count: result.count }, { page, limit });
};

export const getTestimonial = async (id) => {
    const record = await testimonials.findByPk(id);
    if (!record) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

export const updateTestimonial = async ({ payload }) => {
    const { id, ...rest } = payload;
    const record = await testimonials.findByPk(id);
    if (!record) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(testimonials, rest);
    await record.update({ ...columns, ...(rest.updated_by && { updated_by: rest.updated_by }), data: { ...(record.data || {}), ...data } });
        return flattenRecord(record);
};

export const deleteTestimonial = async (id) => {
    const record = await testimonials.findByPk(id);
    if (!record) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.destroy();
};

export const bulkSaveTestimonials = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: testimonials, items, user_id });
    return await getTestimonials({ filters: { limit: "all" } });
};
