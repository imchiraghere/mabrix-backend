import express from "express";
import cors from "cors";
import upload from "express-fileupload";
import http from "http";
import path from "path";
import dotEnv from "dotenv";
import db from "./models/index.js";
import { PORT, API_PREFIX, HTTP_STATUS, MEDIA } from "./services/const.js";
import { FILE_MESSAGES } from "./services/messages.js";
import routes from "./routes/routes.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { renderDefaultPage } from "./utils/default-page.js";

dotEnv.config();

const IS_VERCEL = Boolean(process.env.VERCEL);

function getMissingEnv() {
    const required = ["JWT_SECRET"];
    if (!process.env.DATABASE_URL) {
        required.push("PG_HOST", "PG_DATABASE", "PG_USER");
    }
    return required.filter((key) => !process.env[key]);
}

let cachedApp = null;
let dbReadyPromise = null;

export async function ensureDbConnection() {
    if (!dbReadyPromise) {
        dbReadyPromise = db.sequelize
            .authenticate()
            .then(() => {
                console.log("1. Database connection established successfully");
            })
            .catch((err) => {
                dbReadyPromise = null;
                throw err;
            });
    }
    return dbReadyPromise;
}

export async function createApp() {
    if (cachedApp) return cachedApp;

    if (!IS_VERCEL) {
        const missing = getMissingEnv();
        if (missing.length > 0) {
            throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
        }
        await ensureDbConnection();
        const { initMediaJobs } = await import("./services/media-jobs.js");
        await initMediaJobs();
    }

    const appInstance = express();
    appInstance.use(cors({ origin: true, credentials: true, exposedHeaders: ["Content-Disposition"] }));
    appInstance.use(express.json({ limit: "200mb" }));
    appInstance.use(express.urlencoded({ limit: "200mb", extended: true }));
    appInstance.use(
        upload({
            useTempFiles: true,
            tempFileDir: path.join(MEDIA.TEMP_DIR, "uploads"),
            createParentPath: true,
            limits: { fileSize: Math.max(MEDIA.MAX_IMAGE_SIZE_MB, MEDIA.MAX_VIDEO_SIZE_MB) * 1024 * 1024 },
            abortOnLimit: true,
            limitHandler: (req, res) =>
                res.status(HTTP_STATUS.PAYLOAD_TOO_LARGE).json({ error: FILE_MESSAGES.FILE_TOO_LARGE }),
        })
    );

    const apiPrefix = process.env.API_PREFIX || API_PREFIX || "/api/v1";

    // Root default page (works even before DB env vars are configured on Vercel)
    appInstance.get("/", (req, res) => {
        const meta = {
            status: "success",
            message: "Welcome to the MABRIX Digital Connect API",
            version: "1.0.0",
            environment: process.env.NODE_ENV || "development",
            runtime: IS_VERCEL ? "vercel-serverless" : "node",
            uptime: `${process.uptime().toFixed(1)}s`,
            hint: `All data endpoints are located under the ${apiPrefix} prefix.`,
        };

        if (req.accepts("html")) {
            return res.status(HTTP_STATUS.OK).type("html").send(
                renderDefaultPage({
                    apiPrefix,
                    environment: meta.environment,
                    uptimeSeconds: process.uptime().toFixed(1),
                    runtime: meta.runtime,
                })
            );
        }

        return res.status(HTTP_STATUS.OK).send(meta);
    });

    appInstance.get(["/health", `${apiPrefix}/health`], async (req, res) => {
        const missing = getMissingEnv();
        let dbStatus = "ok";
        let dbError = null;
        if (missing.length > 0) {
            dbStatus = "missing_env";
            dbError = `Missing environment variables: ${missing.join(", ")}`;
        } else {
            try {
                await ensureDbConnection();
            } catch (err) {
                dbStatus = "error";
                dbError = err.message;
            }
        }
        return res.status(HTTP_STATUS.OK).send({
            status: "OK",
            database: dbStatus,
            ...(dbError ? { database_error: dbError } : {}),
            timestamp: new Date(),
            service: "MABRIX Digital Connect API",
            runtime: IS_VERCEL ? "vercel-serverless" : "node",
        });
    });

    // Ensure env + DB connection for API endpoints
    appInstance.use(apiPrefix, async (req, res, next) => {
        const missing = getMissingEnv();
        if (missing.length > 0) {
            return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
                status: "error",
                error: `Missing required environment variables: ${missing.join(", ")}`,
            });
        }
        try {
            await ensureDbConnection();
            return next();
        } catch (err) {
            return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
                status: "error",
                error: "Database connection failed",
                details: err.message,
            });
        }
    });

    appInstance.use(apiPrefix, routes);

    appInstance.use((req, res) => {
        return res.status(HTTP_STATUS.NOT_FOUND).send({
            error: `Not found: ${req.method} ${req.url}`,
        });
    });
    appInstance.use(errorHandler);

    cachedApp = appInstance;
    return appInstance;
}

if (!IS_VERCEL) {
    createApp()
        .then((appInstance) => {
            const port = process.env.PORT || PORT || 5001;
            const apiPrefix = process.env.API_PREFIX || API_PREFIX || "/api/v1";
            appInstance.set("port", port);
            const server = http.createServer(appInstance);
            server.on("listening", () => {
                console.log(`API listening on port ${server.address().port} with prefix ${apiPrefix}`);
            });
            server.listen(port);
        })
        .catch((err) => {
            console.error("API failed to initialize!", err);
        });
}

export default createApp;
