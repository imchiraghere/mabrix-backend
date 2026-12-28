import * as popupsProvider from "../providers/provider.popups.js";
import { BULK_MESSAGES } from "../services/messages.js";
import { HTTP_STATUS } from "../services/const.js";

// Public (website): published + active records within schedule, optionally filtered by ?path=/...
export const getPublicPopups = async (req, res, next) => {
    try {
        const filters = { ...req.query, published_only: true };
        const data = await popupsProvider.getPopups({ filters });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const createPopup = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            created_by: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };
        const data = await popupsProvider.createPopup(payload);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPopups = async (req, res, next) => {
    try {
        const data = await popupsProvider.getPopups({ filters: req.query });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPopup = async (req, res, next) => {
    try {
        const data = await popupsProvider.getPopup(req.params.id);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updatePopup = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            id: req.params.id,
            updated_by: req.jwtData.user_id,
        };
        const data = await popupsProvider.updatePopup({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deletePopup = async (req, res, next) => {
    try {
        await popupsProvider.deletePopup(req.params.id);
        return res.status(HTTP_STATUS.NO_CONTENT).end();
    } catch (error) {
        next(error);
    }
};

export const bulkSavePopups = async (req, res, next) => {
    try {
        const items = Array.isArray(req.body) ? req.body : req.body?.items;
        if (!Array.isArray(items)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: BULK_MESSAGES.ITEMS_REQUIRED });
        }
        const data = await popupsProvider.bulkSavePopups({ items, user_id: req.jwtData.user_id });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
