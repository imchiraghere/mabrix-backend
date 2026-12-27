import * as blogsProvider from "../providers/provider.blogs.js";
import { BULK_MESSAGES } from "../services/messages.js";
import { HTTP_STATUS } from "../services/const.js";

// Public (website): published records only, card projection.
export const getPublicBlogs = async (req, res, next) => {
    try {
        const filters = { ...req.query, published_only: true };
        const data = await blogsProvider.getBlogs({ filters });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPublicBlog = async (req, res, next) => {
    try {
        const data = await blogsProvider.getBlogBySlug(req.params.slug_url, { published_only: true });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const createBlog = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            created_by: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };
        const data = await blogsProvider.createBlog(payload);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getBlogs = async (req, res, next) => {
    try {
        const data = await blogsProvider.getBlogs({ filters: req.query });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getBlog = async (req, res, next) => {
    try {
        const data = await blogsProvider.getBlog(req.params.id);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updateBlog = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            id: req.params.id,
            updated_by: req.jwtData.user_id,
        };
        const data = await blogsProvider.updateBlog({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deleteBlog = async (req, res, next) => {
    try {
        await blogsProvider.deleteBlog(req.params.id);
        return res.status(HTTP_STATUS.NO_CONTENT).end();
    } catch (error) {
        next(error);
    }
};

// PUT /blogs/bulk  { items: [...] } - replaces the whole ordered list in one transaction
export const bulkSaveBlogs = async (req, res, next) => {
    try {
        const items = Array.isArray(req.body) ? req.body : req.body?.items;
        if (!Array.isArray(items)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: BULK_MESSAGES.ITEMS_REQUIRED });
        }
        const data = await blogsProvider.bulkSaveBlogs({ items, user_id: req.jwtData.user_id });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
