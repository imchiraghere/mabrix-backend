import * as testimonialsProvider from "../providers/provider.testimonials.js";
import { BULK_MESSAGES } from "../services/messages.js";
import { HTTP_STATUS } from "../services/const.js";

// Public (website): published records only, card projection.
export const getPublicTestimonials = async (req, res, next) => {
    try {
        const filters = { ...req.query, published_only: true };
        const data = await testimonialsProvider.getTestimonials({ filters });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const createTestimonial = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            created_by: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };
        const data = await testimonialsProvider.createTestimonial(payload);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getTestimonials = async (req, res, next) => {
    try {
        const data = await testimonialsProvider.getTestimonials({ filters: req.query });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getTestimonial = async (req, res, next) => {
    try {
        const data = await testimonialsProvider.getTestimonial(req.params.id);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updateTestimonial = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            id: req.params.id,
            updated_by: req.jwtData.user_id,
        };
        const data = await testimonialsProvider.updateTestimonial({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deleteTestimonial = async (req, res, next) => {
    try {
        await testimonialsProvider.deleteTestimonial(req.params.id);
        return res.status(HTTP_STATUS.NO_CONTENT).end();
    } catch (error) {
        next(error);
    }
};

// PUT /testimonials/bulk  { items: [...] } - replaces the whole ordered list in one transaction
export const bulkSaveTestimonials = async (req, res, next) => {
    try {
        const items = Array.isArray(req.body) ? req.body : req.body?.items;
        if (!Array.isArray(items)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: BULK_MESSAGES.ITEMS_REQUIRED });
        }
        const data = await testimonialsProvider.bulkSaveTestimonials({ items, user_id: req.jwtData.user_id });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
