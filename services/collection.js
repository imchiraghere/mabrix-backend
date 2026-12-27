import { isValidObjectId } from "../models/schema-helpers.js";
import { splitPayload } from "./helper.js";

/**
 * Replaces an ordered collection (used by the admin screens that edit a whole list):
 * documents are matched by id, then by slug; unmatched items are created, documents missing from `items`
 * are soft-deleted and `sort_order` follows the array order. Matched documents are updated field by field,
 * so fields that are absent from an item are kept. `scope` (e.g. { media_type: "photo" }) limits the
 * documents that are replaced.
 */
export const bulkSaveRecords = async ({ model, items = [], scope = {}, user_id = null }) => {
    const hasSlug = Boolean(model?.schema?.paths?.slug_url);

    const existing = await model
        .find(scope, hasSlug ? { slug_url: 1 } : { _id: 1 })
        .lean();

    const byId = new Set(existing.map((row) => String(row._id)));
    const bySlug = new Map(
        hasSlug ? existing.map((row) => [String(row.slug_url || "").toLowerCase(), String(row._id)]) : [],
    );
    const kept = [];
    const keptSet = new Set();

    for (let index = 0; index < items.length; index += 1) {
        const item = items[index] || {};
        const { columns, data } = splitPayload(model, item);
        Object.assign(columns, scope, { sort_order: index, updated_by: user_id });

        let targetId = null;
        if (isValidObjectId(item.id) && byId.has(String(item.id)) && !keptSet.has(String(item.id))) {
            targetId = String(item.id);
        } else if (hasSlug && columns.slug_url) {
            const matched = bySlug.get(String(columns.slug_url).toLowerCase());
            if (matched && !keptSet.has(matched)) targetId = matched;
        }

        if (targetId) {
            const doc = await model.findById(targetId);
            if (doc) {
                Object.assign(doc, columns);
                doc.data = { ...(doc.data || {}), ...data };
                doc.markModified("data");
                await doc.save();
                kept.push(doc._id);
                keptSet.add(String(doc._id));
                continue;
            }
        }

        const created = await model.create({ ...columns, data, created_by: user_id });
        kept.push(created._id);
        keptSet.add(String(created._id));
    }

    await model.updateMany(
        { ...scope, _id: { $nin: kept } },
        { $set: { deleted_at: new Date(), updated_by: user_id } },
    );
};

export default { bulkSaveRecords };
