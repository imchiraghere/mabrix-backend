import mongoose from "mongoose";

export const applyBaseSchema = (schema) => {
    const transform = (_doc, ret) => {
        if (ret._id !== undefined) {
            ret.id = String(ret._id);
            delete ret._id;
        }
        delete ret.__v;
        return ret;
    };

    schema.set("toJSON", { virtuals: true, versionKey: false, transform });
    schema.set("toObject", { virtuals: true, versionKey: false, transform });

    // Automatically exclude soft-deleted documents unless explicitly requested.
    const excludeDeleted = function excludeDeletedHook() {
        const opts = this.getOptions ? this.getOptions() : {};
        const filter = this.getFilter ? this.getFilter() : {};
        if (!opts.includeDeleted && filter.deleted_at === undefined) {
            this.where({ deleted_at: null });
        }
    };

    schema.pre("find", excludeDeleted);
    schema.pre("findOne", excludeDeleted);
    schema.pre("findOneAndUpdate", excludeDeleted);
    schema.pre("countDocuments", excludeDeleted);
    schema.pre("updateMany", excludeDeleted);
    schema.pre("updateOne", excludeDeleted);

    schema.methods.softDelete = function softDelete() {
        this.deleted_at = new Date();
        return this.save();
    };

    schema.methods.restore = function restore() {
        this.deleted_at = null;
        return this.save();
    };

    return schema;
};

export const baseSchemaOptions = (collection) => ({
    collection,
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    minimize: false,
    versionKey: false,
});

export const isValidObjectId = (value) => {
    if (value === null || value === undefined) return false;
    const str = String(value).trim();
    return Boolean(str) && mongoose.Types.ObjectId.isValid(str) && String(new mongoose.Types.ObjectId(str)) === str;
};

export const escapeRegex = (value) => String(value ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const caseInsensitiveExact = (value) => ({
    $regex: `^${escapeRegex(String(value ?? "").trim())}$`,
    $options: "i",
});

export const caseInsensitiveContains = (value) => ({
    $regex: escapeRegex(String(value ?? "").trim()),
    $options: "i",
});

export const getCaseInsensitiveCollation = () => ({ locale: "en", strength: 2 });
