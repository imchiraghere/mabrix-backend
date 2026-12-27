import models from "../models/index.js";
import { caseInsensitiveContains, isValidObjectId } from "../models/schema-helpers.js";
import AppError from "../utils/AppError.js";
import { ENUMS, HTTP_STATUS } from "../services/const.js";
import { MOMENT_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload } from "../services/helper.js";

const { capturing_moments } = models;

// Light-weight projection used by list views: everything except the `data` field.
const CARD_PROJECTION = {
    media_type: 1,
    title: 1,
    tag: 1,
    img: 1,
    video: 1,
    alt: 1,
    status: 1,
    sort_order: 1,
};
const SEARCH_ATTRIBUTES = ["title", "tag", "alt"];

const getFilter = (filters = {}) => {
    const query = {};
    if (filters.published_only) query.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
    else if (filters.status) query.status = filters.status;
    if (filters.media_type) query.media_type = filters.media_type;
    if (filters.search) {
        const rx = caseInsensitiveContains(filters.search);
        query.$or = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: rx }));
    }
    return query;
};

export const createMoment = async (payload) => {
    const { columns, data } = splitPayload(capturing_moments, payload);
    const record = await capturing_moments.create({ ...columns, data, created_by: payload.created_by, updated_by: payload.updated_by });
    return flattenRecord(record);
};

/**
 * Public lists (`published_only`) return the card projection, admin lists return complete records.
 * `limit=all` returns every record.
 */
export const getMoments = async (props = {}) => {
    const { filters = {} } = props;
    const { page, limit, offset } = getPaginationParams(filters);
    const filter = getFilter(filters);
    const [rows, count] = await Promise.all([
        capturing_moments
            .find(filter, filters.published_only ? CARD_PROJECTION : undefined)
            .sort({ sort_order: 1, _id: 1 })
            .skip(offset)
            .limit(limit),
        capturing_moments.countDocuments(filter),
    ]);
    return paginate({ rows: flattenRecords(rows), count }, { page, limit });
};

export const getMoment = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await capturing_moments.findById(id);
    if (!record) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

export const updateMoment = async ({ payload }) => {
    const { id, ...rest } = payload;
    if (!isValidObjectId(id)) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await capturing_moments.findById(id);
    if (!record) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(capturing_moments, rest);
    Object.assign(record, columns);
    if (rest.updated_by) record.updated_by = rest.updated_by;
    record.data = { ...(record.data || {}), ...data };
    record.markModified("data");
    await record.save();
    return flattenRecord(record);
};

export const deleteMoment = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await capturing_moments.findById(id);
    if (!record) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.softDelete();
};

export const bulkSaveMoments = async ({ items, user_id, media_type }) => {
    await bulkSaveRecords({
        model: capturing_moments,
        items: items.map((item) => ({ ...item, media_type })),
        scope: { media_type },
        user_id,
    });
    return await getMoments({ filters: { limit: "all", media_type } });
};
