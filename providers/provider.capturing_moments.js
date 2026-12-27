import { Op, Sequelize } from "sequelize";
import models from "../models/index.js";
import AppError from "../utils/AppError.js";
import { ENUMS, HTTP_STATUS, KEY_FIELDS } from "../services/const.js";
import { MOMENT_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload } from "../services/helper.js";

const { capturing_moments } = models;

// Light-weight projection used by list views: everything except the JSONB `data` column.
const CARD_ATTRIBUTES_BASE = ["media_type", "title", "tag", "img", "video", "alt", "status", "sort_order"];
const CARD_ATTRIBUTES = CARD_ATTRIBUTES_BASE;
const SEARCH_ATTRIBUTES = ["title", "tag", "alt"];

const getWhere = (filters = {}) => {
    const where = {};
    if (filters.published_only) where.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
    else if (filters.status) where.status = filters.status;
    if (filters.media_type) where.media_type = filters.media_type;
    if (filters.search) {
        where[Op.or] = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: { [Op.iLike]: `%${String(filters.search).trim()}%` } }));
    }
    return where;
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
    const result = await capturing_moments.findAndCountAll({
        where: getWhere(filters),
        attributes: filters.published_only ? CARD_ATTRIBUTES : undefined,
        order: [["sort_order", KEY_FIELDS.SORT.ASC], [KEY_FIELDS.ID, KEY_FIELDS.SORT.ASC]],
        limit,
        offset,
    });
    return paginate({ rows: flattenRecords(result.rows), count: result.count }, { page, limit });
};

export const getMoment = async (id) => {
    const record = await capturing_moments.findByPk(id);
    if (!record) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

export const updateMoment = async ({ payload }) => {
    const { id, ...rest } = payload;
    const record = await capturing_moments.findByPk(id);
    if (!record) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(capturing_moments, rest);
    await record.update({ ...columns, ...(rest.updated_by && { updated_by: rest.updated_by }), data: { ...(record.data || {}), ...data } });
        return flattenRecord(record);
};

export const deleteMoment = async (id) => {
    const record = await capturing_moments.findByPk(id);
    if (!record) throw new AppError(MOMENT_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.destroy();
};

export const bulkSaveMoments = async ({ items, user_id, media_type }) => {
    await bulkSaveRecords({ model: capturing_moments, items: items.map((item) => ({ ...item, media_type })), scope: { media_type }, user_id });
    return await getMoments({ filters: { limit: "all", media_type } });
};
