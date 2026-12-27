let cachedAppPromise = null;

export default async function handler(req, res) {
    try {
        if (!cachedAppPromise) {
            cachedAppPromise = import("../app.js").then((mod) => mod.default());
        }
        const app = await cachedAppPromise;
        return app(req, res);
    } catch (error) {
        cachedAppPromise = null;
        console.error("[vercel-api] Initialization error:", error);
        return res.status(500).json({
            status: "error",
            error: "API initialization failed",
            message: error?.message || String(error),
        });
    }
}
