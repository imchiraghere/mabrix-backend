import models from "../models/index.js";
import { caseInsensitiveContains, isValidObjectId } from "../models/schema-helpers.js";
import AppError from "../utils/AppError.js";
import { ENUMS, HTTP_STATUS } from "../services/const.js";
import { PORTFOLIO_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload } from "../services/helper.js";

const { portfolios } = models;

// Light-weight projection used by list views: everything except the `data` field.
const CARD_PROJECTION = {
    name: 1,
    portfolio: 1,
    capacity: 1,
    location: 1,
    img: 1,
    type: 1,
    client: 1,
    year: 1,
    desc: 1,
    status: 1,
    is_featured: 1,
    sort_order: 1,
};
const SEARCH_ATTRIBUTES = ["name", "portfolio", "location", "client"];

const getFilter = (filters = {}) => {
    const query = {};
    if (filters.published_only) query.status = ENUMS.PUBLISH_STATUS.PUBLISHED;
    else if (filters.status) query.status = filters.status;
    if (filters.type) query.type = filters.type;
    if (filters.is_featured !== undefined) query.is_featured = [true, "true"].includes(filters.is_featured);
    if (filters.search) {
        const rx = caseInsensitiveContains(filters.search);
        query.$or = SEARCH_ATTRIBUTES.map((attribute) => ({ [attribute]: rx }));
    }
    return query;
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
    const filter = getFilter(filters);
    const [rows, count] = await Promise.all([
        portfolios
            .find(filter, filters.published_only ? CARD_PROJECTION : undefined)
            .sort({ sort_order: 1, _id: 1 })
            .skip(offset)
            .limit(limit),
        portfolios.countDocuments(filter),
    ]);
    return paginate({ rows: flattenRecords(rows), count }, { page, limit });
};

export const getPortfolio = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await portfolios.findById(id);
    if (!record) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

export const updatePortfolio = async ({ payload }) => {
    const { id, ...rest } = payload;
    if (!isValidObjectId(id)) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await portfolios.findById(id);
    if (!record) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(portfolios, rest);
    Object.assign(record, columns);
    if (rest.updated_by) record.updated_by = rest.updated_by;
    record.data = { ...(record.data || {}), ...data };
    record.markModified("data");
    await record.save();
    return flattenRecord(record);
};

export const deletePortfolio = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await portfolios.findById(id);
    if (!record) throw new AppError(PORTFOLIO_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.softDelete();
};

export const bulkSavePortfolios = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: portfolios, items, user_id });
    return await getPortfolios({ filters: { limit: "all" } });
};
