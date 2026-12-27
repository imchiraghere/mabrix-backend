import models from "../models/index.js";
import AppError from "../utils/AppError.js";
import { ENUMS, HTTP_STATUS, PAGE_KEYS, PAGE_SLUGS } from "../services/const.js";
import { PAGE_MESSAGES } from "../services/messages.js";
import { flattenRecords, joinTitle } from "../services/helper.js";

const { pages, blogs, products, schemes, portfolios, testimonials } = models;

const RESERVED_KEYS = new Set([
    "slug_url",
    "id",
    "_id",
    "__v",
    "key",
    "page_key",
    "createdAt",
    "updatedAt",
    "created_at",
    "updated_at",
    "seo",
    "sectionStatus",
]);

// Home sections that are filled from the dedicated collections and must never be stored on the home doc.
const DERIVED_SECTION_KEYS = {
    latestBlogs: ["blogs"],
    govSchemes: ["schemes"],
    home_schemes: ["schemes"],
    productsSection: ["products", "cards"],
    testimonialsSlider: ["items"],
    portfolioSlider: ["cards", "items"],
};

// Light-weight fields for the home page cards. The number of cards comes from the `count` of each home section.
const HOME_PROJECTIONS = {
    blogs: { slug_url: 1, title: 1, title_dark: 1, title_light: 1, bg_img: 1, date: 1, category: 1, desc: 1, status: 1 },
    products: {
        slug_url: 1,
        title: 1,
        title_dark: 1,
        title_light: 1,
        category: 1,
        badge: 1,
        capacityRange: 1,
        warranty: 1,
        card_cta_text: 1,
        card_cta_icon: 1,
        cardImage: 1,
        shortDesc: 1,
        desc: 1,
        status: 1,
    },
    schemes: {
        slug_url: 1,
        title: 1,
        title_dark: 1,
        title_light: 1,
        category: 1,
        badge: 1,
        tag_title: 1,
        subsidyHighlight: 1,
        targetAudience: 1,
        card_cta_text: 1,
        card_cta_icon: 1,
        cardImage: 1,
        shortDesc: 1,
        desc: 1,
    },
    portfolios: { name: 1, capacity: 1, location: 1, img: 1, type: 1, client: 1, year: 1, desc: 1 },
    testimonials: { title: 1, role: 1, rating: 1, review: 1, image: 1, alt: 1 },
};

const toPageDocument = (record) => {
    if (!record) return null;
    const obj = typeof record.toJSON === "function" ? record.toJSON() : record;
    return {
        id: obj.id || String(obj._id),
        page_key: obj.page_key,
        slug_url: obj.slug_url,
        ...(obj.sections || {}),
        seo: obj.seo || {},
        sectionStatus: obj.section_status || {},
        created_at: obj.created_at,
        updated_at: obj.updated_at,
    };
};

const splitPage = (payload = {}) => {
    const sections = {};
    for (const [key, value] of Object.entries(payload)) {
        if (!RESERVED_KEYS.has(key)) sections[key] = value;
    }
    return { sections, seo: payload.seo, section_status: payload.sectionStatus };
};

const stripDerived = (section, value) => {
    const derived = DERIVED_SECTION_KEYS[section];
    if (!derived || !value || typeof value !== "object" || Array.isArray(value)) return value;
    const clean = { ...value };
    derived.forEach((key) => delete clean[key]);
    return clean;
};

const assertPageKey = (page_key) => {
    if (!Object.values(PAGE_KEYS).includes(page_key)) {
        throw new AppError(PAGE_MESSAGES.INVALID_PAGE_KEY, HTTP_STATUS.NOT_FOUND);
    }
};

export const getPage = async (page_key) => {
    assertPageKey(page_key);
    const record = await pages.findOne({ page_key });
    return toPageDocument(record);
};

/**
 * Creates or updates a page. Top-level sections are replaced one by one (shallow merge of the sections object),
 * `seo` is replaced when provided and `sectionStatus` flags are merged key by key.
 */
export const upsertPage = async ({ page_key, payload, user_id = null }) => {
    assertPageKey(page_key);
    const { sections, seo, section_status } = splitPage(payload);
    if (page_key === PAGE_KEYS.HOME) {
        Object.keys(sections).forEach((key) => {
            sections[key] = stripDerived(key, sections[key]);
        });
    }

    let record = await pages.findOne({ page_key });
    if (!record) {
        record = await pages.create({
            page_key,
            slug_url: PAGE_SLUGS[page_key],
            sections,
            ...(seo !== undefined && { seo }),
            ...(section_status !== undefined && { section_status }),
            created_by: user_id,
            updated_by: user_id,
        });
    } else {
        record.sections = { ...(record.sections || {}), ...sections };
        record.markModified("sections");
        if (seo !== undefined) {
            record.seo = seo;
            record.markModified("seo");
        }
        if (section_status !== undefined) {
            record.section_status = { ...(record.section_status || {}), ...section_status };
            record.markModified("section_status");
        }
        record.updated_by = user_id;
        await record.save();
    }
    return toPageDocument(record);
};

export const patchPageSection = async ({ page_key, section, payload, user_id }) => {
    const body = section === "seo" ? { seo: payload } : section === "sectionStatus" ? { sectionStatus: payload } : { [section]: payload };
    return await upsertPage({ page_key, payload: body, user_id });
};

const listLight = async ({ model, projection, count }) => {
    const rows = await model
        .find({ status: ENUMS.PUBLISH_STATUS.PUBLISHED }, projection)
        .sort({ sort_order: 1, _id: 1 })
        .limit(count);
    return flattenRecords(rows);
};

const toCount = (value, fallback) => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? Math.min(Math.trunc(n), 24) : fallback;
};

/**
 * Home page = the sections of the `home` doc + light-weight card lists from the dedicated collections.
 * Counts are controlled from the admin panel (`count` on each section): default 3 blogs, 3 schemes, 6 products.
 */
export const getHomePage = async () => {
    const home = await getPage(PAGE_KEYS.HOME);
    if (!home) return null;

    const schemeKey = home.govSchemes || !home.home_schemes ? "govSchemes" : "home_schemes";
    const [blogRows, schemeRows, productRows, testimonialRows, portfolioRows] = await Promise.all([
        listLight({ model: blogs, projection: HOME_PROJECTIONS.blogs, count: toCount(home.latestBlogs?.count, 3) }),
        listLight({ model: schemes, projection: HOME_PROJECTIONS.schemes, count: toCount(home[schemeKey]?.count, 3) }),
        listLight({ model: products, projection: HOME_PROJECTIONS.products, count: toCount(home.productsSection?.count, 6) }),
        listLight({ model: testimonials, projection: HOME_PROJECTIONS.testimonials, count: toCount(home.testimonialsSlider?.count, 8) }),
        listLight({ model: portfolios, projection: HOME_PROJECTIONS.portfolios, count: toCount(home.portfolioSlider?.count, 8) }),
    ]);

    const latestBlogs = blogRows.map((b) => ({ ...b, title: joinTitle(b.title_dark, b.title_light, b.title) }));
    const homeSchemes = schemeRows.map((s) => ({
        ...s,
        title: joinTitle(s.title_dark, s.title_light, s.title),
        badge: s.badge || s.category || s.tag_title || "",
        category: s.category || s.badge || "",
        shortDesc: s.shortDesc || s.desc || "",
        desc: s.desc || s.shortDesc || "",
    }));
    const homeProducts = productRows.map((p) => ({
        ...p,
        title: joinTitle(p.title_dark, p.title_light, p.title),
        image: p.cardImage || "",
        img: p.cardImage || "",
        shortDesc: p.shortDesc || p.desc || "",
        desc: p.desc || p.shortDesc || "",
    }));
    const homeTestimonials = testimonialRows.map((t) => ({
        ...t,
        name: t.title,
        role: t.role || "Verified Client",
        feedback: t.review,
        desc: t.review,
        img: t.image || "",
        alt: t.alt || t.title,
    }));
    const homePortfolios = portfolioRows.map((p) => ({ ...p, title: p.name, image: p.img || "" }));

    home.latestBlogs = { ...(home.latestBlogs || {}), blogs: latestBlogs };
    home[schemeKey] = { ...(home[schemeKey] || {}), schemes: homeSchemes };
    if (home.home_schemes && schemeKey !== "home_schemes") home.home_schemes = { ...home.home_schemes, schemes: homeSchemes };
    home.productsSection = { ...(home.productsSection || {}), products: homeProducts, cards: homeProducts };
    home.testimonialsSlider = { ...(home.testimonialsSlider || {}), items: homeTestimonials };
    home.portfolioSlider = { ...(home.portfolioSlider || {}), cards: homePortfolios, items: homePortfolios };
    return home;
};

export const getAdminPage = async (page_key) => {
    return page_key === PAGE_KEYS.HOME ? await getHomePage() : await getPage(page_key);
};

export const updatePage = async ({ payload }) => {
    const { page_key, ...rest } = payload;
    const updated = await upsertPage({ page_key, payload: rest.body, user_id: rest.user_id });
    return page_key === PAGE_KEYS.HOME ? await getHomePage() : updated;
};

export const updatePageSection = async ({ payload }) => {
    const { page_key, section, body, user_id } = payload;
    const updated = await patchPageSection({ page_key, section, payload: body, user_id });
    return page_key === PAGE_KEYS.HOME ? await getHomePage() : updated;
};

// =========================================================================
// CUSTOM DYNAMIC PAGES (page_key = "custom:<slug>", slug_url = "/<slug>")
// =========================================================================
const RESERVED_CUSTOM_SLUGS = new Set([
    "",
    "home",
    "about-us",
    "contact-us",
    "contact",
    "blogs",
    "blog",
    "products",
    "services",
    "schemes",
    "industries",
    "portfolio",
    "case-studies",
    "testimonials",
    "capturing-moments",
    "privacy-policy",
    "terms-of-services",
    "faqs",
    "career",
    "sitemap",
    "sitemap.xml",
    "robots.txt",
    "api",
    "_next",
    "404",
]);

export const normalizeCustomSlug = (raw = "") => {
    const cleaned = String(raw || "")
        .split("?")[0]
        .split("#")[0]
        .trim()
        .replace(/^\/+|\/+$/g, "")
        .toLowerCase();
    if (!cleaned || cleaned.includes("/")) return "";
    const slug = cleaned.replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "");
    if (!slug || RESERVED_CUSTOM_SLUGS.has(slug)) return "";
    return slug;
};

const toTitleFromSlug = (slug = "") =>
    slug
        .split(/[-_]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

const buildDefaultCustomPage = (slug, label = "") => {
    const displayTitle = String(label || "").trim() || toTitleFromSlug(slug);
    return {
        title: displayTitle,
        seo: {
            meta_title: `${displayTitle} | MABRIX Digital Connect`,
            meta_description: `Explore ${displayTitle} by MABRIX Digital Connect — international digital marketing, SEO, and growth solutions.`,
            meta_keywords: `${displayTitle.toLowerCase()}, MABRIX Digital Connect, digital marketing`,
            og_image: "/assets/images/mabrix/banner-default.webp",
        },
        section_status: { page: true, banner: true, data: true, doc: true, seo: true },
        sections: {
            banner: {
                bg_img: "/assets/images/mabrix/banner-default.webp",
                tag_title: "MABRIX Digital Connect",
                tag_icon: "SparklesIcon",
                title_dark: displayTitle,
                title_light: "",
                desc: `Discover ${displayTitle} with MABRIX Digital Connect.`,
                breadcrumb_label: displayTitle,
            },
            data: {
                tag_title: displayTitle,
                title_dark: displayTitle,
                title_light: "Overview",
                desc: "Edit this custom page content anytime from Admin Panel → Settings → Custom Navigation Pages.",
            },
            doc: `<h2>${displayTitle}</h2><p>Welcome to <strong>${displayTitle}</strong> on MABRIX Digital Connect. You can customize this page's banner, heading, rich content, and SEO metadata directly in the Admin Panel.</p>`,
        },
    };
};

export const listCustomPages = async () => {
    const rows = await pages.find({ page_key: { $regex: "^custom:" } }).sort({ _id: 1 });
    return rows.map((row) => ({
        ...toPageDocument(row),
        slug: row.page_key.replace(/^custom:/, ""),
        title: row.title || toTitleFromSlug(row.page_key.replace(/^custom:/, "")),
    }));
};

export const getCustomPage = async (rawSlug, { publicOnly = false } = {}) => {
    const slug = normalizeCustomSlug(rawSlug);
    if (!slug) return null;
    const record = await pages.findOne({ page_key: `custom:${slug}` });
    if (!record) return null;
    const doc = toPageDocument(record);
    if (publicOnly && doc?.sectionStatus?.page === false) return null;
    return { ...doc, slug, title: record.title || toTitleFromSlug(slug) };
};

export const upsertCustomPage = async ({ slug: rawSlug, payload = {}, user_id = null }) => {
    const slug = normalizeCustomSlug(rawSlug);
    if (!slug) throw new AppError("Invalid or reserved custom page slug.", HTTP_STATUS.BAD_REQUEST);

    const page_key = `custom:${slug}`;
    const { sections, seo, section_status } = splitPage(payload);
    const defaults = buildDefaultCustomPage(slug, payload.title);

    let record = await pages.findOne({ page_key });
    if (!record) {
        record = await pages.create({
            page_key,
            slug_url: `/${slug}`,
            title: payload.title || defaults.title,
            seo: seo || defaults.seo,
            sections: Object.keys(sections).length ? sections : defaults.sections,
            section_status: section_status || defaults.section_status,
            created_by: user_id,
            updated_by: user_id,
        });
    } else {
        if (payload.title !== undefined) record.title = payload.title;
        record.sections = { ...(record.sections || {}), ...sections };
        record.markModified("sections");
        if (seo !== undefined) {
            record.seo = seo;
            record.markModified("seo");
        }
        if (section_status !== undefined) {
            record.section_status = { ...(record.section_status || {}), ...section_status };
            record.markModified("section_status");
        }
        record.updated_by = user_id;
        await record.save();
    }

    return { ...toPageDocument(record), slug, title: record.title || toTitleFromSlug(slug) };
};

export const listTrashedCustomPages = async () => {
    const rows = await pages
        .find({
            page_key: { $regex: "^custom:" },
            deleted_at: { $ne: null },
        })
        .setOptions({ includeDeleted: true })
        .sort({ deleted_at: -1 });
    return rows.map((record) => {
        const slug = String(record.page_key || "").replace(/^custom:/, "");
        return {
            ...toPageDocument(record),
            slug,
            title: record.title || toTitleFromSlug(slug),
            deleted_at: record.deleted_at,
        };
    });
};

export const restoreCustomPage = async (rawSlug) => {
    const slug = normalizeCustomSlug(rawSlug);
    if (!slug) throw new AppError("Invalid custom page slug.", HTTP_STATUS.BAD_REQUEST);
    const record = await pages.findOne({ page_key: `custom:${slug}` }).setOptions({ includeDeleted: true });
    if (!record) throw new AppError("Trashed page not found.", HTTP_STATUS.NOT_FOUND);
    await record.restore();
    return {
        ...toPageDocument(record),
        slug,
        title: record.title || toTitleFromSlug(slug),
        restored: true,
    };
};

export const deleteCustomPage = async (rawSlug, { permanent = false } = {}) => {
    const slug = normalizeCustomSlug(rawSlug);
    if (!slug) throw new AppError("Invalid custom page slug.", HTTP_STATUS.BAD_REQUEST);

    if (permanent) {
        const res = await pages.deleteOne({ page_key: `custom:${slug}` }).setOptions({ includeDeleted: true });
        return { deleted: Boolean(res.deletedCount), slug, permanent: true };
    }

    const record = await pages.findOne({ page_key: `custom:${slug}` });
    if (!record) {
        return { deleted: false, slug, permanent: false };
    }
    await record.softDelete();
    return { deleted: true, slug, permanent: false };
};

export const syncCustomPagesFromNavItems = async (navPages = [], user_id = null) => {
    if (!Array.isArray(navPages) || navPages.length === 0) return [];
    const isInternalPath = (u) => {
        const val = String(u || "").trim();
        return Boolean(val) && !/^(https?:|mailto:|tel:|#)/i.test(val);
    };
    const candidates = [];
    for (const item of navPages) {
        if (isInternalPath(item?.url)) {
            candidates.push({ url: item.url, title: item.title });
        }
        if (Array.isArray(item?.subcategories)) {
            for (const sub of item.subcategories) {
                if (isInternalPath(sub?.url)) {
                    candidates.push({ url: sub.url, title: sub.title });
                }
            }
        }
    }

    const createdSlugs = [];
    for (const c of candidates) {
        const slug = normalizeCustomSlug(c.url);
        if (!slug) continue;
        const page_key = `custom:${slug}`;
        const existing = await pages.findOne({ page_key });
        if (!existing) {
            await upsertCustomPage({ slug, payload: { title: c.title }, user_id });
            createdSlugs.push(slug);
        }
    }
    return createdSlugs;
};
