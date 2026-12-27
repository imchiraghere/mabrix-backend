import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const capturingMomentSchema = new mongoose.Schema(
    {
        media_type: { type: String, required: true, default: "photo", maxlength: 10 },
        title: { type: String, default: null, maxlength: 255 },
        tag: { type: String, default: null, maxlength: 150 },
        img: { type: String, default: null },
        video: { type: String, default: null },
        alt: { type: String, default: null, maxlength: 255 },
        status: { type: String, required: true, default: "Published", maxlength: 20 },
        sort_order: { type: Number, required: true, default: 0 },
        data: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("capturing_moments"),
);

capturingMomentSchema.index(
    { media_type: 1, status: 1, sort_order: 1, _id: 1 },
    { name: "idx_capturing_moments_type_sort" },
);

applyBaseSchema(capturingMomentSchema);

export default mongoose.models.capturing_moments ||
    mongoose.model("capturing_moments", capturingMomentSchema);
