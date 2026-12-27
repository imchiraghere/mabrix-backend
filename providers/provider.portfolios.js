import { Op, Sequelize } from "sequelize";
import models from "../models/index.js";
import AppError from "../utils/AppError.js";
import { ENUMS, HTTP_STATUS, KEY_FIELDS } from "../services/const.js";
import { PORTFOLIO_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload } from "../services/helper.js";

const { portfolios } = models;

// Light-weight projection used by list views: everything except the JSONB `data` column.
const CARD_ATTRIBUTES_BASE = ["name", "portfolio", "capacity", "location", "img", "type", "client", "year", "desc", "status", "is_featured", "sort_order"];
const CARD_ATTRIBUTES = CARD_ATTRIBUTES_BASE;
const SEARCH_ATTRIBUTES = ["name", "portfolio", "location", "client"];

const getWhere = (filters = {}) => {
    const where = {};
    if (filters.published_only) where.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
    else if (filters.status) where.status = filters.status;
    if (filters.type) where.type = filters.type;
    if (filters.is_featured !== undefined) where.is_featured = [true, "true"].includes(filters.is_featured);
    if (filters.search) {
        where[Op.or] = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: { [Op.iLike]: `%${String(filters.search).trim()}%` } }));
    }
    return where;
};

export const createPortfolio = async (payload) => {
    const { columns, data } = splitPayload(portfolios, payload);
    const record = await portfolios.create({ ...columns, data, created_by: payload.created_by, updated_by: payload.updated_by });
    return flattenRecord(record);
};

/**
 * Public lists (`published_only`) return the card projection, admin lists return complete records.
 * `limit=all` returns every record.
 */
export const getPortfolios = async (props = {}) => {
    const { filters = {} } = props;
    const { page, limit, offset } = getPaginationParams(filters);
    const result = await portfolios.findAndCountAll({
        where: getWhere(filters),
        attributes: filters.published_only ? CARD_ATTRIBUTES : undefined,
        order: [["sort_order", KEY_FIELDS.SORT.ASC], [KEY_FIELDS.ID, KEY_FIELDS.SORT.ASC]],
        limit,
        offset,
    });
    return paginate({ rows: flattenRecords(result.rows), count: result.count }, { page, limit });
};

export const getPortfolio = async (id) => {
    const record = await portfolios.findByPk(id);
    if (!record) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

export const updatePortfolio = async ({ payload }) => {
    const { id, ...rest } = payload;
    const record = await portfolios.findByPk(id);
    if (!record) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(portfolios, rest);
    await record.update({ ...columns, ...(rest.updated_by && { updated_by: rest.updated_by }), data: { ...(record.data || {}), ...data } });
    return flattenRecord(record);
};

export const deletePortfolio = async (id) => {
    const record = await portfolios.findByPk(id);
    if (!record) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.destroy();
};

export const bulkSavePortfolios = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: portfolios, items, user_id });
    return await getPortfolios({ filters: { limit: "all" } });
};
