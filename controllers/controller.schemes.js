import * as schemesProvider from "../providers/provider.schemes.js";
import { BULK_MESSAGES } from "../services/messages.js";
import { HTTP_STATUS } from "../services/const.js";

// Public (website): published records only, card projection.
export const getPublicSchemes = async (req, res, next) => {
    try {
        const filters = { ...req.query, published_only: true };
        const data = await schemesProvider.getSchemes({ filters });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPublicScheme = async (req, res, next) => {
    try {
        const data = await schemesProvider.getSchemeBySlug(req.params.slug_url, { published_only: true });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const createScheme = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            created_by: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };
        const data = await schemesProvider.createScheme(payload);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getSchemes = async (req, res, next) => {
    try {
        const data = await schemesProvider.getSchemes({ filters: req.query });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getScheme = async (req, res, next) => {
    try {
        const data = await schemesProvider.getScheme(req.params.id);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updateScheme = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            id: req.params.id,
            updated_by: req.jwtData.user_id,
        };
        const data = await schemesProvider.updateScheme({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deleteScheme = async (req, res, next) => {
    try {
        await schemesProvider.deleteScheme(req.params.id);
        return res.status(HTTP_STATUS.NO_CONTENT).end();
    } catch (error) {
        next(error);
    }
};

// PUT /schemes/bulk  { items: [...] } - replaces the whole ordered list in one transaction
export const bulkSaveSchemes = async (req, res, next) => {
    try {
        const items = Array.isArray(req.body) ? req.body : req.body?.items;
        if (!Array.isArray(items)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: BULK_MESSAGES.ITEMS_REQUIRED });
        }
        const data = await schemesProvider.bulkSaveSchemes({ items, user_id: req.jwtData.user_id });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
