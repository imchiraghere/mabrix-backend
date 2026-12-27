import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const testimonialSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, default: "", maxlength: 255 },
        role: { type: String, default: null, maxlength: 255 },
        rating: { type: Number, required: true, default: 5 },
        review: { type: String, required: true, default: "" },
        image: { type: String, default: null },
        alt: { type: String, default: null, maxlength: 255 },
        status: { type: String, required: true, default: "Published", maxlength: 20 },
        is_featured: { type: Boolean, required: true, default: false },
        sort_order: { type: Number, required: true, default: 0 },
        data: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("testimonials"),
);

testimonialSchema.index(
    { status: 1, sort_order: 1, _id: 1 },
    { name: "idx_testimonials_status_sort" },
);

applyBaseSchema(testimonialSchema);

export default mongoose.models.testimonials || mongoose.model("testimonials", testimonialSchema);
