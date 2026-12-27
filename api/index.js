import createApp from "../app.js";

export default async function handler(req, res) {
    try {
        const app = await createApp();
        return app(req, res);
    } catch (error) {
        console.error("[vercel-api] Initialization error:", error);
        return res.status(500).json({
            status: "error",
            error: "API initialization failed",
            details: process.env.NODE_ENV === "production" ? undefined : error.message,
        });
    }
}
