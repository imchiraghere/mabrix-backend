import "dotenv/config";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

export const PORT = process.env.PORT || 5001;
export const API_PREFIX = process.env.API_PREFIX || "/api/v1";
export const JWT_AUTH_SECRET = process.env.JWT_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "30d";

export const KEY_FIELDS = Object.freeze({
  ID: "id",
  PASSWORD: "password",
  EMAIL: "email",
  CREATED_AT: "created_at",
  UPDATED_AT: "updated_at",
  DELETED_AT: "deleted_at",
  SORT: {
    ASC: "ASC",
    DESC: "DESC",
  },
});

export const ENUMS = Object.freeze({
  STATUS: {
    ACTIVE: "active",
    INACTIVE: "inactive",
  },
  PUBLISH_STATUS: {
    PUBLISHED: "Published",
    DRAFT: "Draft",
    ARCHIVED: "Archived",
  },
  MEDIA_TYPE: {
    PHOTO: "photo",
    VIDEO: "video",
  },
});

export const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  PAYLOAD_TOO_LARGE: 413,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
});

export const ERROR_STATUS_TYPES = Object.freeze({
  FAIL: "fail",
  ERROR: "error",
});

export const ERROR_NAMES = Object.freeze({
  SEQUELIZE_UNIQUE_CONSTRAINT_ERROR: "SequelizeUniqueConstraintError",
  SEQUELIZE_VALIDATION_ERROR: "SequelizeValidationError",
  SEQUELIZE_FOREIGN_KEY_CONSTRAINT_ERROR: "SequelizeForeignKeyConstraintError",
});

export const SEQUELIZE_ERROR_STATUS = Object.freeze({
  [ERROR_NAMES.SEQUELIZE_UNIQUE_CONSTRAINT_ERROR]: HTTP_STATUS.CONFLICT,
  [ERROR_NAMES.SEQUELIZE_VALIDATION_ERROR]: HTTP_STATUS.BAD_REQUEST,
  [ERROR_NAMES.SEQUELIZE_FOREIGN_KEY_CONSTRAINT_ERROR]: HTTP_STATUS.BAD_REQUEST,
});

export const SQLSTATE_CLASS_STATUS = Object.freeze({
  "22": HTTP_STATUS.BAD_REQUEST,
  "23": HTTP_STATUS.BAD_REQUEST,
});

export const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 1000,
});

export const PAGE_KEYS = Object.freeze({
  HOME: "home",
  ABOUT: "about",
  CONTACT: "contact",
  BLOGS: "blogs",
  PRODUCTS: "products",
  SCHEMES: "schemes",
  PORTFOLIOS: "portfolios",
  TESTIMONIALS: "testimonials",
  CAPTURING_MOMENTS: "capturing_moments",
  PRIVACY_POLICY: "privacy-policy",
  TERMS_SERVICES: "terms-services",
  FAQS: "faqs",
  CAREER: "career",
});

export const PAGE_SLUGS = Object.freeze({
  [PAGE_KEYS.HOME]: "/",
  [PAGE_KEYS.ABOUT]: "/about-us",
  [PAGE_KEYS.CONTACT]: "/contact-us",
  [PAGE_KEYS.BLOGS]: "/blogs",
  [PAGE_KEYS.PRODUCTS]: "/products",
  [PAGE_KEYS.SCHEMES]: "/schemes",
  [PAGE_KEYS.PORTFOLIOS]: "/portfolio",
  [PAGE_KEYS.TESTIMONIALS]: "/testimonials",
  [PAGE_KEYS.CAPTURING_MOMENTS]: "/capturing-moments",
  [PAGE_KEYS.PRIVACY_POLICY]: "/privacy-policy",
  [PAGE_KEYS.TERMS_SERVICES]: "/terms-of-services",
  [PAGE_KEYS.FAQS]: "/faqs",
  [PAGE_KEYS.CAREER]: "/career",
});

export const SETTINGS_KEY = "global";
export const SETTINGS_SECTIONS = Object.freeze(["header", "footer", "topbar", "navbar", "brand_assets", "socials", "company", "seo"]);
export const SETTINGS_SECTION_ALIASES = Object.freeze({ logos: "brand_assets", socialLinks: "socials" });

export const USER_ROLES = Object.freeze({
  ROOT_ADMIN: "root_admin",
  ADMIN: "admin",
  CONTENT_EDITOR: "content_editor",
  SEO_SPECIALIST: "seo_specialist",
  LEAD_MANAGER: "lead_manager",
  VIEWER: "viewer",
});
export const ADMINS = [USER_ROLES.ROOT_ADMIN, USER_ROLES.ADMIN];

export const PERMISSIONS = Object.freeze({
  VIEW_DASHBOARD: "view_dashboard",
  MANAGE_SETTINGS: "manage_settings",
  MANAGE_HOME: "manage_home",
  MANAGE_ABOUT: "manage_about",
  MANAGE_CONTACT: "manage_contact",
  MANAGE_PORTFOLIOS: "manage_portfolios",
  MANAGE_MOMENTS: "manage_moments",
  MANAGE_TESTIMONIALS: "manage_testimonials",
  MANAGE_BLOGS: "manage_blogs",
  MANAGE_PRODUCTS: "manage_products",
  MANAGE_SCHEMES: "manage_schemes",
  MANAGE_FAQS: "manage_faqs",
  MANAGE_CAREER: "manage_career",
  MANAGE_LEADS: "manage_leads",
  MANAGE_USERS: "manage_users",
  MANAGE_SEO: "manage_seo",
});

export const PAGE_PERMISSIONS = Object.freeze({
  [PAGE_KEYS.HOME]: PERMISSIONS.MANAGE_HOME,
  [PAGE_KEYS.ABOUT]: PERMISSIONS.MANAGE_ABOUT,
  [PAGE_KEYS.CONTACT]: PERMISSIONS.MANAGE_CONTACT,
  [PAGE_KEYS.BLOGS]: PERMISSIONS.MANAGE_BLOGS,
  [PAGE_KEYS.PRODUCTS]: PERMISSIONS.MANAGE_PRODUCTS,
  [PAGE_KEYS.SCHEMES]: PERMISSIONS.MANAGE_SCHEMES,
  [PAGE_KEYS.PORTFOLIOS]: PERMISSIONS.MANAGE_PORTFOLIOS,
  [PAGE_KEYS.TESTIMONIALS]: PERMISSIONS.MANAGE_TESTIMONIALS,
  [PAGE_KEYS.CAPTURING_MOMENTS]: PERMISSIONS.MANAGE_MOMENTS,
  [PAGE_KEYS.PRIVACY_POLICY]: PERMISSIONS.MANAGE_SETTINGS,
  [PAGE_KEYS.TERMS_SERVICES]: PERMISSIONS.MANAGE_SETTINGS,
  [PAGE_KEYS.FAQS]: PERMISSIONS.MANAGE_FAQS,
  [PAGE_KEYS.CAREER]: PERMISSIONS.MANAGE_CAREER,
});

export const ROLE_PERMISSIONS = Object.freeze({
  [USER_ROLES.ROOT_ADMIN]: Object.values(PERMISSIONS),
  [USER_ROLES.ADMIN]: Object.values(PERMISSIONS),
  [USER_ROLES.CONTENT_EDITOR]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.MANAGE_HOME,
    PERMISSIONS.MANAGE_ABOUT,
    PERMISSIONS.MANAGE_PORTFOLIOS,
    PERMISSIONS.MANAGE_MOMENTS,
    PERMISSIONS.MANAGE_TESTIMONIALS,
    PERMISSIONS.MANAGE_BLOGS,
    PERMISSIONS.MANAGE_PRODUCTS,
    PERMISSIONS.MANAGE_SCHEMES,
    PERMISSIONS.MANAGE_FAQS,
    PERMISSIONS.MANAGE_CAREER,
  ],
  [USER_ROLES.SEO_SPECIALIST]: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.MANAGE_SEO,
    PERMISSIONS.MANAGE_BLOGS,
    PERMISSIONS.MANAGE_PRODUCTS,
    PERMISSIONS.MANAGE_SCHEMES,
    PERMISSIONS.MANAGE_SETTINGS,
  ],
  [USER_ROLES.LEAD_MANAGER]: [PERMISSIONS.VIEW_DASHBOARD, PERMISSIONS.MANAGE_LEADS],
  [USER_ROLES.VIEWER]: [PERMISSIONS.VIEW_DASHBOARD],
});

export const S3_BUCKET = Object.freeze({
  ACCESS_KEY: process.env.S3_ACCESS_KEY,
  SECRET_KEY: process.env.S3_SECRET_KEY,
  BUCKET_NAME: process.env.S3_BUCKET_NAME,
  REGION: process.env.S3_REGION,
  ENDPOINT: process.env.S3_ENDPOINT,
  BASE_URL: `${(process.env.S3_ENDPOINT || "").replace(/\/+$/, "")}/`,
  FORCE_PATH_STYLE: String(process.env.S3_FORCE_PATH_STYLE ?? "true") !== "false",
  SIGNATURE_VERSION: "v4",
});

export const MEDIA = Object.freeze({
  MAX_IMAGE_SIZE_MB: 50,
  MAX_VIDEO_SIZE_MB: 200,
  IMAGE: Object.freeze({ WEBP_QUALITY: 90, COMPRESS_QUALITY: 80, COMPRESS_MAX_SIDE: 1920 }),
  VIDEO: Object.freeze({ CRF: 28, MAX_SIDE: 1920, PRESET: "veryfast", AUDIO_BITRATE: "128k", THREADS: 2, MAX_CONCURRENT_JOBS: 1 }),
  // On serverless (Vercel), only os.tmpdir() (/tmp) is writable.
  TEMP_DIR: process.env.VERCEL
    ? path.join(os.tmpdir(), "mabrix-media")
    : fileURLToPath(new URL("../tmp", import.meta.url)),
  TEMP_TTL_MINUTES: 30,
  IMAGE_EXT: Object.freeze([".jpg", ".jpeg", ".png", ".webp", ".avif", ".heic", ".heif", ".tif", ".tiff", ".bmp", ".gif", ".svg", ".ico"]),
  VIDEO_EXT: Object.freeze([".mp4", ".webm", ".mov", ".m4v", ".ogg"]),
  DOCUMENT_EXT: Object.freeze([".pdf"]),
  PASSTHROUGH_EXT: Object.freeze([".svg", ".gif", ".ico", ".pdf"]),
});
