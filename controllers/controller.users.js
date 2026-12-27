import _ from "lodash";
import * as userProvider from "../providers/provider.users.js";
import { HTTP_STATUS, KEY_FIELDS, ROLE_PERMISSIONS } from "../services/const.js";
import { AUTH_MESSAGES, USER_MESSAGES } from "../services/messages.js";

export const createUser = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            created_by: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };

        if (!payload.name || !payload.email || !payload.password) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: USER_MESSAGES.REQUIRED_FIELDS });
        }
        if (_.isEmpty(payload.permissions)) payload.permissions = ROLE_PERMISSIONS[payload.role] || [];

        const existing = await userProvider.getUser({ email: payload.email.trim() });
        if (!_.isEmpty(existing)) {
            return res.status(HTTP_STATUS.CONFLICT).send({ error: AUTH_MESSAGES.EMAIL_EXISTS });
        }

        const data = await userProvider.createUser(payload);
        return res.status(HTTP_STATUS.OK).send(_.omit(data.toJSON(), [KEY_FIELDS.PASSWORD]));
    } catch (error) {
        next(error);
    }
};

export const getUsers = async (req, res, next) => {
    try {
        const data = await userProvider.getUsers({ filters: req.query });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const getUser = async (req, res, next) => {
    try {
        const user = await userProvider.getUser({ id: req.params.id });
        if (_.isEmpty(user)) {
            return res.status(HTTP_STATUS.NOT_FOUND).send({ error: USER_MESSAGES.NOT_FOUND });
        }
        return res.status(HTTP_STATUS.OK).send(_.omit(user.toJSON(), [KEY_FIELDS.PASSWORD]));
    } catch (error) {
        next(error);
    }
};

export const updateUser = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            id: req.params.id,
            updated_by: req.jwtData.user_id,
        };
        const data = await userProvider.updateUser({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (String(req.jwtData.user_id) === String(id)) {
            return res.status(HTTP_STATUS.BAD_REQUEST).send({ error: AUTH_MESSAGES.CANNOT_DELETE_SELF });
        }
        await userProvider.deleteUser(id);
        return res.status(HTTP_STATUS.NO_CONTENT).end();
    } catch (error) {
        next(error);
    }
};
