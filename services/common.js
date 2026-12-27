import { PAGINATION } from "./const.js";

/**
 * Normalises `page` / `limit` query params. `limit=all` (or 0) returns up to PAGINATION.MAX_LIMIT rows.
 */
export const getPaginationParams = (query = {}) => {
    const page = Math.max(parseInt(query.page, 10) || PAGINATION.DEFAULT_PAGE, 1);
    const wantsAll = query.limit === "all" || Number(query.limit) === 0;
    const limit = wantsAll
        ? PAGINATION.MAX_LIMIT
        : Math.min(Math.max(parseInt(query.limit, 10) || PAGINATION.DEFAULT_LIMIT, 1), PAGINATION.MAX_LIMIT);
    return { page, limit, offset: (page - 1) * limit };
};

export const paginate = (resultset, params = {}) => {
    const { rows = [], count = 0 } = resultset;
    const { page = 1, limit = PAGINATION.DEFAULT_LIMIT } = params;

    return {
        paging: {
            total: count,
            page_no: Number(page) < 1 ? 1 : Number(page),
            page_length: rows.length,
            page_limit: Number(limit),
            total_pages: Math.ceil(count / Number(limit)) || 0,
        },
        data: rows,
    };
};

export default { getPaginationParams, paginate };
