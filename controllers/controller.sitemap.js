import * as sitemapProvider from "../providers/provider.sitemap.js";
import { HTTP_STATUS } from "../services/const.js";

export const getPublicSitemap = async (req, res, next) => {
    try {
        const data = await sitemapProvider.getSitemap();
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
