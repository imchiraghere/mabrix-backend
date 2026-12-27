import bcrypt from "bcryptjs";
import _ from "lodash";
import models from "../models/index.js";
import { caseInsensitiveContains, caseInsensitiveExact, isValidObjectId } from "../models/schema-helpers.js";
import AppError from "../utils/AppError.js";
import { HTTP_STATUS, KEY_FIELDS } from "../services/const.js";
import { USER_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";

const { users } = models;

const WRITABLE_FIELDS = [
    "name",
    "email",
    "password",
    "role",
    "permissions",
    "avatar",
    "phone",
    "designation",
    "status",
    "last_login_at",
    "created_by",
    "updated_by",
];

const preparePayload = async (payload) => {
    const values = _.pick(payload, WRITABLE_FIELDS);
    if (values.email) values.email = values.email.toLowerCase().trim();
    if (values.password) values.password = await bcrypt.hash(values.password, 10);
    else delete values.password;
    return values;
};

export const createUser = async (payload) => {
    return await users.create(await preparePayload(payload));
};

/** Returns the full record (including the password hash) - used for authentication. */
export const getUser = async (params = {}) => {
    const { id, email } = typeof params === "object" ? params : { id: params };
    const query = {};
    if (id !== undefined) {
        if (!isValidObjectId(id)) return null;
        query._id = id;
    }
    if (email) {
        query.email = caseInsensitiveExact(email);
    }
    if (_.isEmpty(query)) return null;
    return await users.findOne(query);
};

export const getUsers = async (props = {}) => {
    const { filters = {} } = props;
    const { role, status, search, sort_by = KEY_FIELDS.CREATED_AT, is_sort = KEY_FIELDS.SORT.DESC } = filters;
    const { page, limit, offset } = getPaginationParams(filters);
    const query = {};

    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
        const rx = caseInsensitiveContains(search);
        query.$or = ["name", "email", "phone"].map((attribute) => ({ [attribute]: rx }));
    }

    const allowedSort = users.schema.paths[sort_by] ? sort_by : KEY_FIELDS.CREATED_AT;
    const sortDir = String(is_sort).toUpperCase() === "ASC" ? 1 : -1;

    const [rows, count] = await Promise.all([
        users
            .find(query, { [KEY_FIELDS.PASSWORD]: 0 })
            .sort({ [allowedSort]: sortDir })
            .skip(offset)
            .limit(limit),
        users.countDocuments(query),
    ]);
    return paginate({ rows: rows.map((row) => row.toJSON()), count }, { page, limit });
};

export const updateUser = async ({ payload }) => {
    const { id, ...rest } = payload;
    if (!isValidObjectId(id)) throw new AppError(USER_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const user = await users.findById(id);
    if (!user) throw new AppError(USER_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    const prepared = await preparePayload(rest);
    Object.assign(user, prepared);
    if (prepared.permissions !== undefined) user.markModified("permissions");
    await user.save();
    return _.omit(user.toJSON(), [KEY_FIELDS.PASSWORD]);
};

export const deleteUser = async (id) => {
    if (!isValidObjectId(id)) return 0;
    const user = await users.findById(id);
    if (!user) return 0;
    await user.softDelete();
    return 1;
};
