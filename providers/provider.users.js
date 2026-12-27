import bcrypt from "bcryptjs";
import _ from "lodash";
import { Op } from "sequelize";
import models from "../models/index.js";
import AppError from "../utils/AppError.js";
import { HTTP_STATUS, KEY_FIELDS } from "../services/const.js";
import { USER_MESSAGES } from "../services/messages.js";
import { getPaginationParams, paginate } from "../services/common.js";

const { users } = models;

const WRITABLE_FIELDS = ["name", "email", "password", "role", "permissions", "avatar", "phone", "designation", "status", "last_login_at", "created_by", "updated_by"];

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
    const where = {};
    if (id) where.id = id;
    if (email) where.email = { [Op.iLike]: email };
    if (_.isEmpty(where)) return null;
    return await users.findOne({ where });
};

export const getUsers = async (props = {}) => {
    const { filters = {} } = props;
    const { role, status, search, sort_by = KEY_FIELDS.CREATED_AT, is_sort = KEY_FIELDS.SORT.DESC } = filters;
    const { page, limit, offset } = getPaginationParams(filters);
    const where = {};

    if (role) where.role = role;
    if (status) where.status = status;
    if (search) {
        where[Op.or] = ["name", "email", "phone"].map((attribute) => ({ [attribute]: { [Op.iLike]: `%${search}%` } }));
    }

    const result = await users.findAndCountAll({
        where,
        attributes: { exclude: [KEY_FIELDS.PASSWORD] },
        order: [[users.rawAttributes[sort_by] ? sort_by : KEY_FIELDS.CREATED_AT, String(is_sort).toUpperCase() === "ASC" ? "ASC" : "DESC"]],
        limit,
        offset,
    });
    return paginate(result, { page, limit });
};

export const updateUser = async ({ payload }) => {
    const { id, ...rest } = payload;
    const user = await users.findByPk(id);
    if (!user) throw new AppError(USER_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    await user.update(await preparePayload(rest));
    return _.omit(user.toJSON(), [KEY_FIELDS.PASSWORD]);
};

export const deleteUser = async (id) => {
    return await users.destroy({ where: { id } });
};
