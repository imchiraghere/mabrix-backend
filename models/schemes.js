import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const schemeSchema = new mongoose.Schema(
    {
        slug_url: { type: String, required: true, trim: true, maxlength: 255 },
        category: { type: String, default: null, maxlength: 150 },
        badge: { type: String, default: null, maxlength: 150 },
        tag_title: { type: String, default: null, maxlength: 255 },
        title: { type: String, default: null },
        title_dark: { type: String, default: null },
        title_light: { type: String, default: null },
        shortDesc: { type: String, default: null },
        desc: { type: String, default: null },
        cardImage: { type: String, default: null },
        subsidyHighlight: { type: String, default: null },
        targetAudience: { type: String, default: null },
        card_cta_text: { type: String, default: null, maxlength: 150 },
        card_cta_icon: { type: String, default: null, maxlength: 150 },
        status: { type: String, required: true, default: "Published", maxlength: 20 },
        is_featured: { type: Boolean, required: true, default: false },
        sort_order: { type: Number, required: true, default: 0 },
        data: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("schemes"),
);

schemeSchema.index(
    { slug_url: 1 },
    {
        name: "uq_schemes_slug_url",
        unique: true,
        collation: { locale: "en", strength: 2 },
        partialFilterExpression: { deleted_at: null },
    },
);
schemeSchema.index({ status: 1, sort_order: 1, _id: 1 }, { name: "idx_schemes_status_sort" });
schemeSchema.index({ category: 1 }, { name: "idx_schemes_category" });

applyBaseSchema(schemeSchema);

export default mongoose.models.schemes || mongoose.model("schemes", schemeSchema);
