import mongoose from "mongoose";
import { applyBaseSchema, baseSchemaOptions } from "./schema-helpers.js";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 150 },
        email: { type: String, required: true, trim: true, lowercase: true, maxlength: 255 },
        password: { type: String, required: true, maxlength: 255 },
        role: { type: String, required: true, default: "viewer", maxlength: 50 },
        permissions: { type: [mongoose.Schema.Types.Mixed], required: true, default: () => [] },
        avatar: { type: String, default: null },
        phone: { type: String, default: null, maxlength: 30 },
        designation: { type: String, default: null, maxlength: 150 },
        status: { type: String, required: true, default: "active", maxlength: 20 },
        last_login_at: { type: Date, default: null },
        created_by: { type: mongoose.Schema.Types.Mixed, default: null },
        updated_by: { type: mongoose.Schema.Types.Mixed, default: null },
        deleted_at: { type: Date, default: null },
    },
    baseSchemaOptions("users"),
);

userSchema.index(
    { email: 1 },
    {
        name: "uq_users_email",
        unique: true,
        collation: { locale: "en", strength: 2 },
        partialFilterExpression: { deleted_at: null },
    },
);
userSchema.index({ role: 1 }, { name: "idx_users_role" });
userSchema.index({ status: 1 }, { name: "idx_users_status" });

applyBaseSchema(userSchema);

export default mongoose.models.users || mongoose.model("users", userSchema);
