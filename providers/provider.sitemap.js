import models from "../models/index.js";
import { ENUMS, KEY_FIELDS } from "../services/const.js";
import { flattenRecords, joinTitle } from "../services/helper.js";

const { pages, blogs, products, schemes } = models;

const BASE_ATTRIBUTES = ["slug_url", "title", "title_dark", "title_light", "desc", "updated_at"];

const COLLECTIONS = [
    { key: "products", model: products, attributes: [...BASE_ATTRIBUTES, "shortDesc"] },
    { key: "schemes", model: schemes, attributes: [...BASE_ATTRIBUTES, "shortDesc"] },
    { key: "blogs", model: blogs, attributes: BASE_ATTRIBUTES },
];

const getPublishedLinks = async ({ model, attributes }) => {
    const rows = await model.findAll({
        where: { status: ENUMS.PUBLISH_STATUS.PUBLISHED },
        attributes,
        order: [["sort_order", KEY_FIELDS.SORT.ASC], [KEY_FIELDS.ID, KEY_FIELDS.SORT.ASC]],
    });
    return flattenRecords(rows).map((item) => ({
        slug_url: item.slug_url,
        title: joinTitle(item.title_dark, item.title_light, item.title),
        desc: item.shortDesc || item.desc || "",
        updated_at: item.updated_at,
    }));
};

const getPageEntries = async () => {
    const rows = await pages.findAll({ attributes: ["page_key", "seo", "section_status", "updated_at"] });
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
