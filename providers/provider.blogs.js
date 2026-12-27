import models from "../models/index.js";
import { caseInsensitiveContains, caseInsensitiveExact, isValidObjectId } from "../models/schema-helpers.js";
import AppError from "../utils/AppError.js";
import { ENUMS, PAGE_KEYS, HTTP_STATUS } from "../services/const.js";
import { BLOG_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";
import { bulkSaveRecords } from "../services/collection.js";
import { flattenRecord, flattenRecords, splitPayload, normalizeSlug, joinTitle } from "../services/helper.js";

const { blogs } = models;

// Light-weight projection used by list views: everything except the full `data` object (keeps `data.tags`).
const CARD_PROJECTION = {
    slug_url: 1,
    title: 1,
    title_dark: 1,
    title_light: 1,
    tag_title: 1,
    category: 1,
    date: 1,
    author: 1,
    author_role: 1,
    read_time: 1,
    reads_count: 1,
    bg_img: 1,
    desc: 1,
    status: 1,
    is_featured: 1,
    sort_order: 1,
    "data.tags": 1,
};
const SEARCH_ATTRIBUTES = ["title", "title_dark", "title_light", "desc", "category"];

const handleUniqueError = (error) => {
    if (error?.code === 11000) {
        throw new AppError(BLOG_MESSAGES.SLUG_EXISTS, HTTP_STATUS.CONFLICT);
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
    const filter = getFilter(filters);
    const [rows, count] = await Promise.all([
        blogs
            .find(filter, filters.published_only ? CARD_PROJECTION : undefined)
            .sort({ sort_order: 1, _id: 1 })
            .skip(offset)
            .limit(limit),
        blogs.countDocuments(filter),
    ]);
    return paginate({ rows: flattenRecords(rows), count }, { page, limit });
};

export const getBlog = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await blogs.findById(id);
    if (!record) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return flattenRecord(record);
};

const RECENT_PROJECTION = {
    slug_url: 1,
    title: 1,
    title_dark: 1,
    title_light: 1,
    tag_title: 1,
    desc: 1,
    bg_img: 1,
    date: 1,
    category: 1,
    read_time: 1,
    status: 1,
};

/** Public blog detail: the article plus the 3 most recent other articles and the sidebar CTA configured in admin. */
export const getBlogBySlug = async (slug, { published_only = true } = {}) => {
    const blog = await blogs.findOne({
        slug_url: caseInsensitiveExact(normalizeSlug(slug)),
        ...(published_only ? { status: ENUMS.PUBLISH_STATUS.PUBLISHED } : {}),
    });
    if (!blog) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);

    const [recent, page] = await Promise.all([
        blogs
            .find(
                { status: ENUMS.PUBLISH_STATUS.PUBLISHED, _id: { $ne: blog._id } },
                RECENT_PROJECTION,
            )
            .sort({ sort_order: 1, _id: 1 })
            .limit(3),
        models.pages.findOne({ page_key: PAGE_KEYS.BLOGS }, { sections: 1 }),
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
    if (!isValidObjectId(id)) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await blogs.findById(id);
    if (!record) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const { columns, data } = splitPayload(blogs, rest);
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

export const deleteBlog = async (id) => {
    if (!isValidObjectId(id)) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const record = await blogs.findById(id);
    if (!record) throw new AppError(BLOG_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    return await record.softDelete();
};

export const bulkSaveBlogs = async ({ items, user_id }) => {
    await bulkSaveRecords({ model: blogs, items, user_id });
    return await getBlogs({ filters: { limit: "all" } });
};
