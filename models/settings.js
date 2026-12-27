import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const settingSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, default: "global", maxlength: 50 },
        header: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        footer: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        topbar: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        navbar: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        brand_assets: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        socials: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        company: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        seo: { type: mongoose.Schema.Types.Mixed, required: true, default: () => ({}) },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("settings"),
);

settingSchema.index(
    { key: 1 },
    {
        name: "uq_settings_key",
        unique: true,
        partialFilterExpression: { deleted_at: null },
    },
);

applyBaseSchema(settingSchema);

export default mongoose.models.settings || mongoose.model("settings", settingSchema);
