import * as productsProvider from "../providers/provider.products.js";
import { BULK_MESSAGES } from "../services/messages.js";
import { HTTP_STATUS } from "../services/const.js";

// Public (website): published records only, card projection.
export const getPublicProducts = async (req, res, next) => {
    try {
        const filters = { ...req.query, published_only: true };
        const data = await productsProvider.getProducts({ filters });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPublicProduct = async (req, res, next) => {
    try {
        const data = await productsProvider.getProductBySlug(req.params.slug_url, { published_only: true });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const createProduct = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            created_by: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };
        const data = await productsProvider.createProduct(payload);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getProducts = async (req, res, next) => {
    try {
        const data = await productsProvider.getProducts({ filters: req.query });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getProduct = async (req, res, next) => {
    try {
        const data = await productsProvider.getProduct(req.params.id);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updateProduct = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            id: req.params.id,
            updated_by: req.jwtData.user_id,
        };
        const data = await productsProvider.updateProduct({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deleteProduct = async (req, res, next) => {
    try {
        await productsProvider.deleteProduct(req.params.id);
        return res.status(HTTP_STATUS.NO_CONTENT).end();
    } catch (error) {
        next(error);
    }
};

// PUT /products/bulk  { items: [...] } - replaces the whole ordered list in one transaction
export const bulkSaveProducts = async (req, res, next) => {
    try {
        const items = Array.isArray(req.body) ? req.body : req.body?.items;
        if (!Array.isArray(items)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: BULK_MESSAGES.ITEMS_REQUIRED });
        }
        const data = await productsProvider.bulkSaveProducts({ items, user_id: req.jwtData.user_id });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
