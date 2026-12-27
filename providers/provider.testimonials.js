import models from "../models/index.js";
import { caseInsensitiveContains, isValidObjectId } from "../models/schema-helpers.js";
import AppError from "../utils/AppError.js";
import { ENUMS, HTTP_STATUS } from "../services/const.js";
import { TESTIMONIAL_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload } from "../services/helper.js";

const { testimonials } = models;

// Light-weight projection used by list views: everything except the `data` field.
const CARD_PROJECTION = {
    title: 1,
    role: 1,
    rating: 1,
    review: 1,
    image: 1,
    alt: 1,
    status: 1,
    is_featured: 1,
    sort_order: 1,
};
const SEARCH_ATTRIBUTES = ["title", "role", "review"];

const getFilter = (filters = {}) => {
    const query = {};
    if (filters.published_only) query.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
    else if (filters.status) query.status = filters.status;
    if (filters.is_featured !== undefined) query.is_featured = [true, "true"].includes(filters.is_featured);
    if (filters.search) {
        const rx = caseInsensitiveContains(filters.search);
        query.$or = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: rx }));
    }
    return query;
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
    const filter = getFilter(filters);
    const [rows, count] = await Promise.all([
        testimonials
            .find(filter, filters.published_only ? CARD_PROJECTION : undefined)
            .sort({ sort_order: 1, _id: 1 })
            .skip(offset)
            .limit(limit),
        testimonials.countDocuments(filter),
    ]);
    return paginate({ rows: flattenRecords(rows), count }, { page, limit });
};

export const getTestimonial = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await testimonials.findById(id);
    if (!record) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

export const updateTestimonial = async ({ payload }) => {
    const { id, ...rest } = payload;
    if (!isValidObjectId(id)) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await testimonials.findById(id);
    if (!record) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(testimonials, rest);
    Object.assign(record, columns);
    if (rest.updated_by) record.updated_by = rest.updated_by;
    record.data = { ...(record.data || {}), ...data };
    record.markModified("data");
    await record.save();
    return flattenRecord(record);
};

export const deleteTestimonial = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await testimonials.findById(id);
    if (!record) throw new AppError(TESTIMONIAL_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.softDelete();
};

export const bulkSaveTestimonials = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: testimonials, items, user_id });
    return await getTestimonials({ filters: { limit: "all" } });
};
