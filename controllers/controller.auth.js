import bcrypt from "bcryptjs";
import _ from "lodash";
import * as userProvider from "../providers/provider.users.js";
import { accessToken } from "../services/jwt.js";
import { ENUMS, HTTP_STATUS, KEY_FIELDS, ROLE_PERMISSIONS } from "../services/const.js";
import { AUTH_MESSAGES, USER_MESSAGES } from "../services/messages.js";

const toUserObject = (user) => {
    const userObj = _.omit(user.toJSON(), [KEY_FIELDS.PASSWORD]);
    if (_.isEmpty(userObj.permissions)) userObj.permissions = ROLE_PERMISSIONS[userObj.role] || [];
    return userObj;
};

export const login = async (req, res, next) => {
    try {
        let { email, password } = req.body;
        if (!email || !password) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: AUTH_MESSAGES.EMAIL_PASSWORD_REQUIRED });
        }
        email = email.toLowerCase().trim();
        const user = await userProvider.getUser({ email });

        if (_.isEmpty(user)) {
            return res.status(HTTP_STATUS.NOT_FOUND).json({ error: AUTH_MESSAGES.USER_NOT_FOUND });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: AUTH_MESSAGES.INVALID_CREDENTIALS });
        }

        if (user.status === ENUMS.STATUS.INACTIVE) {
            return res.status(HTTP_STATUS.FORBIDDEN).json({ error: AUTH_MESSAGES.ACCOUNT_REVOKED });
        }

        const userObj = toUserObject(user);
        const token = accessToken.generate({
            user_id: user.id,
            email: user.email,
            role: user.role,
        });

        await userProvider.updateUser({ payload: { id: user.id, last_login_at: new Date() } });

        return res.status(HTTP_STATUS.OK).send({ token, user: userObj });
    } catch (error) {
        next(error);
    }
};

export const getProfile = async (req, res, next) => {
    try {
        const user = await userProvider.getUser({ id: req.jwtData.user_id });
        if (_.isEmpty(user)) {
            return res.status(HTTP_STATUS.NOT_FOUND).json({ error: USER_MESSAGES.NOT_FOUND });
        }
        return res.status(HTTP_STATUS.OK).send(toUserObject(user));
    } catch (error) {
        next(error);
    }
};

export const updateProfile = async (req, res, next) => {
    try {
        // Role, status and permissions can only be changed by an admin through /users
        const payload = {
            ..._.pick(req.body, ["name", "phone", "avatar", "designation", "password"]),
            id: req.jwtData.user_id,
            updated_by: req.jwtData.user_id,
        };
        const data = await userProvider.updateUser({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: AUTH_MESSAGES.CURRENT_NEW_PASSWORD_REQUIRED });
        }

        const user = await userProvider.getUser({ id: req.jwtData.user_id });
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: AUTH_MESSAGES.CURRENT_PASSWORD_MISMATCH });
        }

        // The provider hashes the password before storing it
        await userProvider.updateUser({ payload: { id: user.id, password: newPassword, updated_by: user.id } });
        return res.status(HTTP_STATUS.OK).send({ message: AUTH_MESSAGES.PASSWORD_CHANGED_SUCCESS });
    } catch (error) {
        next(error);
    }
};
