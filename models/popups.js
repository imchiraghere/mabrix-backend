import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const popupSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, default: "", maxlength: 255 },
        status: { type: String, required: true, default: "Published", maxlength: 20 },
        is_active: { type: Boolean, required: true, default: true },
        template: { type: String, required: true, default: "split_image", maxlength: 60 },
        target_mode: { type: String, required: true, default: "all", maxlength: 20 },
        target_pages: { type: [String], default: () => [] },
        exclude_pages: { type: [String], default: () => [] },
        sort_order: { type: Number, required: true, default: 0 },
        start_date: { type: Date, default: null },
        end_date: { type: Date, default: null },
        data: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("popups"),
);

popupSchema.index(
    { status: 1, is_active: 1, sort_order: 1, _id: 1 },
    { name: "idx_popups_status_active_sort" },
);

applyBaseSchema(popupSchema);

export default mongoose.models.popups || mongoose.model("popups", popupSchema);
