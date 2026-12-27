import { Op, Sequelize } from "sequelize";
import models from "../models/index.js";
import AppError from "../utils/AppError.js";
import { ENUMS, ERROR_NAMES, PAGE_KEYS, HTTP_STATUS, KEY_FIELDS } from "../services/const.js";
import { BLOG_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload, normalizeSlug, joinTitle } from "../services/helper.js";

const { blogs } = models;

// Light-weight projection used by list views: everything except the JSONB `data` column.
const CARD_ATTRIBUTES_BASE = ["slug_url", "title", "title_dark", "title_light", "tag_title", "category", "date", "author", "author_role", "read_time", "reads_count", "bg_img", "desc", "status", "is_featured", "sort_order"];
const CARD_ATTRIBUTES = [...CARD_ATTRIBUTES_BASE, [Sequelize.literal("\"blogs\".\"data\"->'tags'"), "tags"]];
const SEARCH_ATTRIBUTES = ["title", "title_dark", "title_light", "desc", "category"];

const handleUniqueError = (error) => {
    if (error?.name === ERROR_NAMES.SEQUELIZE_UNIQUE_CONSTRAINT_ERROR) {
        throw new AppError(BLOG_MESSAGES.SLUG_EXISTS, HTTP_STATUS.CONFLICT);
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

export const createBlog = async (payload) => {
    const { columns, data } = splitPayload(blogs, payload);
    try {
        const record = await blogs.create({ ...columns, data, created_by: payload.created_by, updated_by: payload.updated_by });
        return flattenRecord(record);
    } catch (error) {
        handleUniqueError(error);
    }
};

/**
 * Public lists (`published_only`) return the card projection, admin lists return complete records.
 * `limit=all` returns every record.
 */
export const getBlogs = async (props = {}) => {
    const { filters = {} } = props;
    const { page, limit, offset } = getPaginationParams(filters);
    const result = await blogs.findAndCountAll({
        where: getWhere(filters),
        attributes: filters.published_only ? CARD_ATTRIBUTES : undefined,
        order: [["sort_order", KEY_FIELDS.SORT.ASC], [KEY_FIELDS.ID, KEY_FIELDS.SORT.ASC]],
        limit,
        offset,
    });
    return paginate({ rows: flattenRecords(result.rows), count: result.count }, { page, limit });
};

export const getBlog = async (id) => {
    const record = await blogs.findByPk(id);
    if (!record) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

const RECENT_ATTRIBUTES = ["id", "slug_url", "title", "title_dark", "title_light", "tag_title", "desc", "bg_img", "date", "category", "read_time", "status"];

/** Public blog detail: the article plus the 3 most recent other articles and the sidebar CTA configured in admin. */
export const getBlogBySlug = async (slug, { published_only = true } = {}) => {
    const blog = await blogs.findOne({
        where: {
            [Op.and]: [
                Sequelize.where(Sequelize.fn("lower", Sequelize.col("slug_url")), normalizeSlug(slug)),
                ...(published_only ? [{ status: ENUMS.PUBLISH_STATUS.PUBLISHED }] : []),
            ],
        },
    });
    if (!blog) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);

    const [recent, page] = await Promise.all([
        blogs.findAll({
            where: { status: ENUMS.PUBLISH_STATUS.PUBLISHED, id: { [Op.ne]: blog.id } },
            attributes: RECENT_ATTRIBUTES,
            order: [["sort_order", KEY_FIELDS.SORT.ASC], [KEY_FIELDS.ID, KEY_FIELDS.SORT.ASC]],
            limit: 3,
        }),
        models.pages.findOne({ where: { page_key: PAGE_KEYS.BLOGS }, attributes: ["sections"] }),
    ]);

    return {
        blog: flattenRecord(blog),
        recentBlogs: flattenRecords(recent).map((item) => ({
            ...item,
            title: joinTitle(item.title_dark, item.title_light, item.title),
        })),
        sidebar_cta: page?.sections?.sidebar_cta || null,
    };
};

export const updateBlog = async ({ payload }) => {
    const { id, ...rest } = payload;
    const record = await blogs.findByPk(id);
    if (!record) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(blogs, rest);
    try {
        await record.update({ ...columns, ...(rest.updated_by && { updated_by: rest.updated_by }), data: { ...(record.data || {}), ...data } });
        return flattenRecord(record);
    } catch (error) {
        handleUniqueError(error);
    }
};

export const deleteBlog = async (id) => {
    const record = await blogs.findByPk(id);
    if (!record) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.destroy();
};

export const bulkSaveBlogs = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: blogs, items, user_id });
    return await getBlogs({ filters: { limit: "all" } });
};
