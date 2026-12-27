import * as pagesProvider from "../providers/provider.pages.js";
import { HTTP_STATUS, PAGE_KEYS } from "../services/const.js";

// Public (website): home carries its light-weight card lists, other pages their sections.
export const getPublicPage = async (req, res, next) => {
    try {
        const { page_key } = req.params;
        const data = page_key === PAGE_KEYS.HOME ? await pagesProvider.getHomePage() : await pagesProvider.getPage(page_key);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPage = async (req, res, next) => {
    try {
        const data = await pagesProvider.getAdminPage(req.params.page_key);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updatePage = async (req, res, next) => {
    try {
        const payload = {
            page_key: req.params.page_key,
            body: req.body,
            user_id: req.jwtData.user_id,
        };
        const data = await pagesProvider.updatePage({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updatePageSection = async (req, res, next) => {
    try {
        const payload = {
            page_key: req.params.page_key,
            section: req.params.section,
            body: req.body,
            user_id: req.jwtData.user_id,
        };
        const data = await pagesProvider.updatePageSection({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const listCustomPages = async (req, res, next) => {
    try {
        const data = await pagesProvider.listCustomPages();
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getPublicCustomPage = async (req, res, next) => {
    try {
        const data = await pagesProvider.getCustomPage(req.params.slug, { publicOnly: true });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getAdminCustomPage = async (req, res, next) => {
    try {
        const data = await pagesProvider.getCustomPage(req.params.slug);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const upsertCustomPage = async (req, res, next) => {
    try {
        const data = await pagesProvider.upsertCustomPage({
            slug: req.params.slug,
            payload: req.body,
            user_id: req.jwtData.user_id,
        });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const listTrashedCustomPages = async (req, res, next) => {
    try {
        const data = await pagesProvider.listTrashedCustomPages();
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const restoreCustomPage = async (req, res, next) => {
    try {
        const data = await pagesProvider.restoreCustomPage(req.params.slug);
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deleteCustomPage = async (req, res, next) => {
    try {
        const permanent = req.query?.permanent === "true" || req.query?.permanent === "1";
        const data = await pagesProvider.deleteCustomPage(req.params.slug, { permanent });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
