import { Op } from "sequelize";
import models from "../models/index.js";
import { splitPayload } from "./helper.js";

const isId = (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0 && String(value).trim() !== "";

/**
 * Replaces an ordered collection in one transaction (used by the admin screens that edit a whole list):
 * rows are matched by id, then by slug; unmatched items are created, rows missing from `items` are deleted
 * and `sort_order` follows the array order. Matched rows are updated field by field, so fields that are
 * absent from an item are kept. `scope` (e.g. { media_type: "photo" }) limits the rows that are replaced.
 */
export const bulkSaveRecords = async ({ model, items = [], scope = {}, user_id = null }) => {
    const hasSlug = Boolean(model.rawAttributes.slug_url);

    await models.sequelize.transaction(async (transaction) => {
        const existing = await model.findAll({
            where: scope,
            attributes: hasSlug ? ["id", "slug_url"] : ["id"],
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        const byId = new Set(existing.map((row) => Number(row.id)));
        const bySlug = new Map(hasSlug ? existing.map((row) => [String(row.slug_url).toLowerCase(), Number(row.id)]) : []);
        const kept = new Set();

        for (let index = 0; index < items.length; index += 1) {
            const item = items[index] || {};
            const { columns, data } = splitPayload(model, item);
            Object.assign(columns, scope, { sort_order: index, updated_by: user_id });

            let targetId = null;
            if (isId(item.id) && byId.has(Number(item.id)) && !kept.has(Number(item.id))) targetId = Number(item.id);
            else if (hasSlug && columns.slug_url) {
                const matched = bySlug.get(String(columns.slug_url).toLowerCase());
                if (matched && !kept.has(matched)) targetId = matched;
            }

            if (targetId) {
                const row = await model.findByPk(targetId, { transaction });
                await row.update({ ...columns, data: { ...(row.data || {}), ...data } }, { transaction });
                kept.add(targetId);
            } else {
                const created = await model.create({ ...columns, data, created_by: user_id }, { transaction });
                kept.add(Number(created.id));
            }
        }

        await model.destroy({
            where: { ...scope, id: { [Op.notIn]: [...kept] } },
            transaction,
        });
    });
};

export default { bulkSaveRecords };
