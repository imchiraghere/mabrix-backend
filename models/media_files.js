import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const mediaFileSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, maxlength: 255 },
        original_name: { type: String, required: true, maxlength: 255 },
        alt_text: { type: String, default: null, maxlength: 255 },
        description: { type: String, default: null },
        folder: { type: String, required: true, default: "/mabrix-media", maxlength: 150 },
        category: { type: String, required: true, default: "image", maxlength: 30 },
        mime_type: { type: String, default: null, maxlength: 150 },
        ext: { type: String, default: null, maxlength: 20 },
        size: { type: Number, required: true, default: 0 },
        width: { type: Number, default: null },
        height: { type: Number, default: null },
        file_key: { type: String, required: true },
        url: { type: String, required: true },
        thumbnail_url: { type: String, default: null },
        storage_provider: { type: String, required: true, default: "imagekit", maxlength: 30 },
        tags: { type: [mongoose.Schema.Types.Mixed], required: true, default: () => [] },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("media_files"),
);

mediaFileSchema.index({ category: 1 });
mediaFileSchema.index({ folder: 1 });
mediaFileSchema.index({ created_at: -1 });

applyBaseSchema(mediaFileSchema);

export default mongoose.models.media_files || mongoose.model("media_files", mediaFileSchema);
