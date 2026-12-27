import * as momentsProvider from "../providers/provider.capturing_moments.js";
import { BULK_MESSAGES, MOMENT_MESSAGES } from "../services/messages.js";
import { ENUMS, HTTP_STATUS } from "../services/const.js";

// Public (website): published records only, card projection.
export const getPublicMoments = async (req, res, next) => {
    try {
        const filters = { ...req.query, published_only: true };
        const data = await momentsProvider.getMoments({ filters });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const createMoment = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            created_by: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };
        const data = await momentsProvider.createMoment(payload);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getMoments = async (req, res, next) => {
    try {
        const data = await momentsProvider.getMoments({ filters: req.query });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getMoment = async (req, res, next) => {
    try {
        const data = await momentsProvider.getMoment(req.params.id);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updateMoment = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            id: req.params.id,
            updated_by: req.jwtData.user_id,
        };
        const data = await momentsProvider.updateMoment({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deleteMoment = async (req, res, next) => {
    try {
        await momentsProvider.deleteMoment(req.params.id);
        return res.status(HTTP_STATUS.NO_CONTENT).end();
    } catch (error) {
        next(error);
    }
};

// PUT /capturing-moments/bulk/:media_type  { items: [...] } - replaces the whole ordered list in one transaction
export const bulkSaveMoments = async (req, res, next) => {
    try {
        const items = Array.isArray(req.body) ? req.body : req.body?.items;
        if (!Array.isArray(items)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: BULK_MESSAGES.ITEMS_REQUIRED });
        }
        const { media_type } = req.params;
        if (!Object.values(ENUMS.MEDIA_TYPE).includes(media_type)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: MOMENT_MESSAGES.INVALID_MEDIA_TYPE });
        }
        const data = await momentsProvider.bulkSaveMoments({ items, user_id: req.jwtData.user_id, media_type });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
