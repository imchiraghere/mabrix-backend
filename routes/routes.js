import express from "express";
import { auth } from "../middlewares/auth.js";
import { requirePermission, requirePagePermission, requireRole } from "../middlewares/permission.js";
import { ADMINS, PERMISSIONS } from "../services/const.js";

import * as authController from "../controllers/controller.auth.js";
import * as usersController from "../controllers/controller.users.js";
import * as settingsController from "../controllers/controller.settings.js";
import * as pagesController from "../controllers/controller.pages.js";
import * as blogsController from "../controllers/controller.blogs.js";
import * as productsController from "../controllers/controller.products.js";
import * as schemesController from "../controllers/controller.schemes.js";
import * as portfoliosController from "../controllers/controller.portfolios.js";
import * as testimonialsController from "../controllers/controller.testimonials.js";
import * as popupsController from "../controllers/controller.popups.js";
import * as capturingMomentsController from "../controllers/controller.capturing_moments.js";
import * as utilsController from "../controllers/controller.utils.js";
import * as mediaController from "../controllers/controller.media.js";
import * as sitemapController from "../controllers/controller.sitemap.js";

const router = express.Router();

// =========================================================================
// PUBLIC (website, read only)
// =========================================================================
router.get("/public/settings", settingsController.getSettings);
router.get("/public/sitemap", sitemapController.getPublicSitemap);
router.get("/public/pages/:page_key", pagesController.getPublicPage);
router.get("/public/custom-pages/:slug", pagesController.getPublicCustomPage);
router.get("/public/blogs", blogsController.getPublicBlogs);
router.get("/public/blogs/:slug_url", blogsController.getPublicBlog);
router.get("/public/products", productsController.getPublicProducts);
router.get("/public/products/:slug_url", productsController.getPublicProduct);
router.get("/public/schemes", schemesController.getPublicSchemes);
router.get("/public/schemes/:slug_url", schemesController.getPublicScheme);
router.get("/public/portfolios", portfoliosController.getPublicPortfolios);
router.get("/public/testimonials", testimonialsController.getPublicTestimonials);
router.get("/public/popups", popupsController.getPublicPopups);
router.get("/public/capturing-moments", capturingMomentsController.getPublicMoments);

// =========================================================================
// AUTH
// =========================================================================
router.post("/auth/login", authController.login);
router.get("/auth/profile", auth(), authController.getProfile);
router.put("/auth/profile", auth(), authController.updateProfile);
router.post("/auth/change-password", auth(), authController.changePassword);

// =========================================================================
// USERS
// =========================================================================
router.get("/users", auth(), requirePermission(PERMISSIONS.MANAGE_USERS), usersController.getUsers);
router.post("/users", auth(), requirePermission(PERMISSIONS.MANAGE_USERS), usersController.createUser);
router.get("/users/:id", auth(), requirePermission(PERMISSIONS.MANAGE_USERS), usersController.getUser);
router.put("/users/:id", auth(), requirePermission(PERMISSIONS.MANAGE_USERS), usersController.updateUser);
router.delete("/users/:id", auth(), requireRole(...ADMINS), usersController.deleteUser);

// =========================================================================
// SETTINGS & PAGES
// =========================================================================
router.get("/settings", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), settingsController.getSettings);
router.put("/settings", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), settingsController.updateSettings);
router.put("/settings/:section", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), settingsController.updateSettingsSection);

router.get("/pages/:page_key", auth(), requirePagePermission(), pagesController.getPage);
router.put("/pages/:page_key", auth(), requirePagePermission(), pagesController.updatePage);
router.put("/pages/:page_key/:section", auth(), requirePagePermission(), pagesController.updatePageSection);

router.get("/custom-pages", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), pagesController.listCustomPages);
router.get("/custom-pages-trash", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), pagesController.listTrashedCustomPages);
router.post("/custom-pages/:slug/restore", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), pagesController.restoreCustomPage);
router.get("/custom-pages/:slug", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), pagesController.getAdminCustomPage);
router.put("/custom-pages/:slug", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), pagesController.upsertCustomPage);
router.delete("/custom-pages/:slug", auth(), requirePermission(PERMISSIONS.MANAGE_SETTINGS), pagesController.deleteCustomPage);

// =========================================================================
// BLOGS
// =========================================================================
router.get("/blogs", auth(), requirePermission(PERMISSIONS.MANAGE_BLOGS), blogsController.getBlogs);
router.post("/blogs", auth(), requirePermission(PERMISSIONS.MANAGE_BLOGS), blogsController.createBlog);
router.put("/blogs/bulk", auth(), requirePermission(PERMISSIONS.MANAGE_BLOGS), blogsController.bulkSaveBlogs);
router.get("/blogs/:id", auth(), requirePermission(PERMISSIONS.MANAGE_BLOGS), blogsController.getBlog);
router.put("/blogs/:id", auth(), requirePermission(PERMISSIONS.MANAGE_BLOGS), blogsController.updateBlog);
router.delete("/blogs/:id", auth(), requirePermission(PERMISSIONS.MANAGE_BLOGS), blogsController.deleteBlog);

// =========================================================================
// PRODUCTS
// =========================================================================
router.get("/products", auth(), requirePermission(PERMISSIONS.MANAGE_PRODUCTS), productsController.getProducts);
router.post("/products", auth(), requirePermission(PERMISSIONS.MANAGE_PRODUCTS), productsController.createProduct);
router.put("/products/bulk", auth(), requirePermission(PERMISSIONS.MANAGE_PRODUCTS), productsController.bulkSaveProducts);
router.get("/products/:id", auth(), requirePermission(PERMISSIONS.MANAGE_PRODUCTS), productsController.getProduct);
router.put("/products/:id", auth(), requirePermission(PERMISSIONS.MANAGE_PRODUCTS), productsController.updateProduct);
router.delete("/products/:id", auth(), requirePermission(PERMISSIONS.MANAGE_PRODUCTS), productsController.deleteProduct);

// =========================================================================
// SCHEMES
// =========================================================================
router.get("/schemes", auth(), requirePermission(PERMISSIONS.MANAGE_SCHEMES), schemesController.getSchemes);
router.post("/schemes", auth(), requirePermission(PERMISSIONS.MANAGE_SCHEMES), schemesController.createScheme);
router.put("/schemes/bulk", auth(), requirePermission(PERMISSIONS.MANAGE_SCHEMES), schemesController.bulkSaveSchemes);
router.get("/schemes/:id", auth(), requirePermission(PERMISSIONS.MANAGE_SCHEMES), schemesController.getScheme);
router.put("/schemes/:id", auth(), requirePermission(PERMISSIONS.MANAGE_SCHEMES), schemesController.updateScheme);
router.delete("/schemes/:id", auth(), requirePermission(PERMISSIONS.MANAGE_SCHEMES), schemesController.deleteScheme);

// =========================================================================
// PORTFOLIOS
// =========================================================================
router.get("/portfolios", auth(), requirePermission(PERMISSIONS.MANAGE_PORTFOLIOS), portfoliosController.getPortfolios);
router.post("/portfolios", auth(), requirePermission(PERMISSIONS.MANAGE_PORTFOLIOS), portfoliosController.createPortfolio);
router.put("/portfolios/bulk", auth(), requirePermission(PERMISSIONS.MANAGE_PORTFOLIOS), portfoliosController.bulkSavePortfolios);
router.get("/portfolios/:id", auth(), requirePermission(PERMISSIONS.MANAGE_PORTFOLIOS), portfoliosController.getPortfolio);
router.put("/portfolios/:id", auth(), requirePermission(PERMISSIONS.MANAGE_PORTFOLIOS), portfoliosController.updatePortfolio);
router.delete("/portfolios/:id", auth(), requirePermission(PERMISSIONS.MANAGE_PORTFOLIOS), portfoliosController.deletePortfolio);

// =========================================================================
// TESTIMONIALS
// =========================================================================
router.get("/testimonials", auth(), requirePermission(PERMISSIONS.MANAGE_TESTIMONIALS), testimonialsController.getTestimonials);
router.post("/testimonials", auth(), requirePermission(PERMISSIONS.MANAGE_TESTIMONIALS), testimonialsController.createTestimonial);
router.put("/testimonials/bulk", auth(), requirePermission(PERMISSIONS.MANAGE_TESTIMONIALS), testimonialsController.bulkSaveTestimonials);
router.get("/testimonials/:id", auth(), requirePermission(PERMISSIONS.MANAGE_TESTIMONIALS), testimonialsController.getTestimonial);
router.put("/testimonials/:id", auth(), requirePermission(PERMISSIONS.MANAGE_TESTIMONIALS), testimonialsController.updateTestimonial);
router.delete("/testimonials/:id", auth(), requirePermission(PERMISSIONS.MANAGE_TESTIMONIALS), testimonialsController.deleteTestimonial);

// =========================================================================
// POP-UPS (Website Welcome / Offer Pop-ups)
// =========================================================================
router.get("/popups", auth(), requirePermission(PERMISSIONS.MANAGE_POPUPS), popupsController.getPopups);
router.post("/popups", auth(), requirePermission(PERMISSIONS.MANAGE_POPUPS), popupsController.createPopup);
router.put("/popups/bulk", auth(), requirePermission(PERMISSIONS.MANAGE_POPUPS), popupsController.bulkSavePopups);
router.get("/popups/:id", auth(), requirePermission(PERMISSIONS.MANAGE_POPUPS), popupsController.getPopup);
router.put("/popups/:id", auth(), requirePermission(PERMISSIONS.MANAGE_POPUPS), popupsController.updatePopup);
router.delete("/popups/:id", auth(), requirePermission(PERMISSIONS.MANAGE_POPUPS), popupsController.deletePopup);

// =========================================================================
// CAPTURING MOMENTS (photos and videos)
// =========================================================================
router.get("/capturing-moments", auth(), requirePermission(PERMISSIONS.MANAGE_MOMENTS), capturingMomentsController.getMoments);
router.post("/capturing-moments", auth(), requirePermission(PERMISSIONS.MANAGE_MOMENTS), capturingMomentsController.createMoment);
router.put("/capturing-moments/bulk/:media_type", auth(), requirePermission(PERMISSIONS.MANAGE_MOMENTS), capturingMomentsController.bulkSaveMoments);
router.get("/capturing-moments/:id", auth(), requirePermission(PERMISSIONS.MANAGE_MOMENTS), capturingMomentsController.getMoment);
router.put("/capturing-moments/:id", auth(), requirePermission(PERMISSIONS.MANAGE_MOMENTS), capturingMomentsController.updateMoment);
router.delete("/capturing-moments/:id", auth(), requirePermission(PERMISSIONS.MANAGE_MOMENTS), capturingMomentsController.deleteMoment);

// =========================================================================
// MEDIA LIBRARY (ImageKit Storage + S3 Fallback, Full CRUD)
// =========================================================================
router.get("/media/config", auth(), mediaController.getMediaLibraryConfig);
router.put("/media/storage", auth(), requireRole(...ADMINS), mediaController.saveStorageConfig);
router.post("/media/storage/test", auth(), requireRole(...ADMINS), mediaController.testStorageConfig);
router.delete("/media/storage", auth(), requireRole(...ADMINS), mediaController.deleteStorageConfig);
router.get("/media", auth(), mediaController.listMediaFiles);
router.post("/media/upload", auth(), mediaController.uploadMedia);
router.put("/media/:id", auth(), mediaController.updateMedia);
router.delete("/media/:id", auth(), mediaController.deleteMedia);

// =========================================================================
// FILE UTILITIES (ImageKit uploads & URL resolution)
// =========================================================================
router.post("/file/upload", auth(), utilsController.uploadImage);
router.get("/file/config", auth(), utilsController.getMediaConfig);
router.post("/file/process", auth(), utilsController.createProcess);
router.get("/file/process/:id", auth(), utilsController.getProcess);
router.get("/file/process/:id/preview", auth(), utilsController.getProcessPreview);
router.post("/file/process/:id/upload", auth(), utilsController.uploadProcess);
router.delete("/file/process/:id", auth(), utilsController.cancelProcess);
router.get("/file/file-url", utilsController.getFileSignedUrl);
router.get("/file/file-content", utilsController.getFileContent);

export default router;
