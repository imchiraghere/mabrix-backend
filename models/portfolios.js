import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const portfolioSchema = new mongoose.Schema(
    {
        name: { type: String, default: null },
        portfolio: { type: String, default: null },
        capacity: { type: String, default: null, maxlength: 100 },
        location: { type: String, default: null, maxlength: 255 },
        img: { type: String, default: null },
        type: { type: String, default: null, maxlength: 100 },
        client: { type: String, default: null, maxlength: 255 },
        year: { type: String, default: null, maxlength: 10 },
        desc: { type: String, default: null },
        status: { type: String, required: true, default: "Published", maxlength: 20 },
        is_featured: { type: Boolean, required: true, default: false },
        sort_order: { type: Number, required: true, default: 0 },
        data: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("portfolios"),
);

portfolioSchema.index({ status: 1, sort_order: 1, _id: 1 }, { name: "idx_portfolios_status_sort" });
portfolioSchema.index({ type: 1 }, { name: "idx_portfolios_type" });

applyBaseSchema(portfolioSchema);

export default mongoose.models.portfolios || mongoose.model("portfolios", portfolioSchema);
