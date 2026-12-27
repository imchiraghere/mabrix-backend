import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const blogSchema = new mongoose.Schema(
    {
        slug_url: { type: String, required: true, trim: true, maxlength: 255 },
        title: { type: String, default: null },
        title_dark: { type: String, default: null },
        title_light: { type: String, default: null },
        tag_title: { type: String, default: null, maxlength: 255 },
        category: { type: String, default: null, maxlength: 150 },
        date: { type: String, default: null, maxlength: 50 },
        author: { type: String, default: null, maxlength: 150 },
        author_role: { type: String, default: null, maxlength: 255 },
        read_time: { type: String, default: null, maxlength: 50 },
        reads_count: { type: String, default: null, maxlength: 50 },
        bg_img: { type: String, default: null },
        desc: { type: String, default: null },
        status: { type: String, required: true, default: "Published", maxlength: 20 },
        is_featured: { type: Boolean, required: true, default: false },
        sort_order: { type: Number, required: true, default: 0 },
        data: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("blogs"),
);

blogSchema.index(
    { slug_url: 1 },
    {
        name: "uq_blogs_slug_url",
        unique: true,
        collation: { locale: "en", strength: 2 },
        partialFilterExpression: { deleted_at: null },
    },
);
blogSchema.index({ status: 1, sort_order: 1, _id: 1 }, { name: "idx_blogs_status_sort" });
blogSchema.index({ category: 1 }, { name: "idx_blogs_category" });

applyBaseSchema(blogSchema);

export default mongoose.models.blogs || mongoose.model("blogs", blogSchema);
