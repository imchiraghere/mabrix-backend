import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const pageSchema = new mongoose.Schema(
    {
        page_key: { type: String, required: true, maxlength: 50 },
        slug_url: { type: String, required: true, maxlength: 255 },
        title: { type: String, default: null, maxlength: 255 },
        seo: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        sections: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        section_status: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        status: { type: String, required: true, default: "Published", maxlength: 20 },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("pages"),
);

pageSchema.index(
    { page_key: 1 },
    {
        name: "uq_pages_page_key",
        unique: true,
        partialFilterExpression: { deleted_at: null },
    },
);
pageSchema.index(
    { slug_url: 1 },
    {
        name: "uq_pages_slug_url",
        unique: true,
        collation: { locale: "en", strength: 2 },
        partialFilterExpression: { deleted_at: null },
    },
);

applyBaseSchema(pageSchema);

export default mongoose.models.pages || mongoose.model("pages", pageSchema);
