import models from "../models/index.js";
import { ENUMS } from "../services/const.js";
import { flattenRecords, joinTitle } from "../services/helper.js";

const { pages, blogs, products, schemes } = models;

const BASE_PROJECTION = { slug_url: 1, title: 1, title_dark: 1, title_light: 1, desc: 1, updated_at: 1 };

const COLLECTIONS = [
    { key: "products", model: products, projection: { ...BASE_PROJECTION, shortDesc: 1 } },
    { key: "schemes", model: schemes, projection: { ...BASE_PROJECTION, shortDesc: 1 } },
    { key: "blogs", model: blogs, projection: BASE_PROJECTION },
];

const getPublishedLinks = async ({ model, projection }) => {
    const rows = await model
        .find({ status: ENUMS.PUBLISH_STATUS.PUBLISHED }, projection)
        .sort({ sort_order: 1, _id: 1 });
    return flattenRecords(rows).map((item) => ({
        slug_url: item.slug_url,
        title: joinTitle(item.title_dark, item.title_light, item.title),
        desc: item.shortDesc || item.desc || "",
        updated_at: item.updated_at,
    }));
};

const getPageEntries = async () => {
    const rows = await pages.find({}, { page_key: 1, seo: 1, section_status: 1, updated_at: 1 });
    return rows.map((row) => ({
        page_key: row.page_key,
        title: row.seo?.meta_title || "",
        desc: row.seo?.meta_description || "",
        is_visible: row.section_status?.page !== false,
        updated_at: row.updated_at,
    }));
};

/** Everything the website needs to build sitemap.xml and the HTML sitemap, in one light-weight response. */
export const getSitemap = async () => {
    const [pageEntries, ...lists] = await Promise.all([getPageEntries(), ...COLLECTIONS.map(getPublishedLinks)]);
    return {
        pages: pageEntries,
        ...Object.fromEntries(COLLECTIONS.map(({ key }, index) => [key, lists[index]])),
    };
};
