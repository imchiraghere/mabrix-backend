import * as portfoliosProvider from "../providers/provider.portfolios.js";
import { BULK_MESSAGES } from "../services/messages.js";
import { HTTP_STATUS } from "../services/const.js";

// Public (website): published records only, card projection.
export const getPublicPortfolios = async (req, res, next) => {
    try {
        const filters = { ...req.query, published_only: true };
        const data = await portfoliosProvider.getPortfolios({ filters });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const createPortfolio = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            created_by: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };
        const data = await portfoliosProvider.createPortfolio(payload);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPortfolios = async (req, res, next) => {
    try {
        const data = await portfoliosProvider.getPortfolios({ filters: req.query });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPortfolio = async (req, res, next) => {
    try {
        const data = await portfoliosProvider.getPortfolio(req.params.id);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updatePortfolio = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            id: req.params.id,
            updated_by: req.jwtData.user_id,
        };
        const data = await portfoliosProvider.updatePortfolio({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deletePortfolio = async (req, res, next) => {
    try {
        await portfoliosProvider.deletePortfolio(req.params.id);
        return res.status(HTTP_STATUS.NO_CONTENT).end();
    } catch (error) {
        next(error);
    }
};

// PUT /portfolios/bulk  { items: [...] } - replaces the whole ordered list in one transaction
export const bulkSavePortfolios = async (req, res, next) => {
    try {
        const items = Array.isArray(req.body) ? req.body : req.body?.items;
        if (!Array.isArray(items)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: BULK_MESSAGES.ITEMS_REQUIRED });
        }
        const data = await portfoliosProvider.bulkSavePortfolios({ items, user_id: req.jwtData.user_id });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
