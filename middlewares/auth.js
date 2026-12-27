import { accessToken } from "../services/jwt.js";
import * as userProvider from "../providers/provider.users.js";
import { ENUMS, HTTP_STATUS, ROLE_PERMISSIONS } from "../services/const.js";
import { AUTH_MESSAGES } from "../services/messages.js";

export const auth = () => {
    return async (req, res, next) => {
        try {
            const header = req.headers.authorization;
            if (!header || !header.startsWith("Bearer ")) {
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: AUTH_MESSAGES.TOKEN_REQUIRED });
            }

            const decoded = accessToken.verify(header.split(" ")[1]);
            const user_id = decoded.user_id;
            if (!user_id) {
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: AUTH_MESSAGES.INVALID_TOKEN });
            }

            const user = await userProvider.getUser({ id: user_id });
            if (!user) {
                return res.status(HTTP_STATUS.UNAUTHORIZED).json({ error: AUTH_MESSAGES.USER_NOT_FOUND });
            }
            if (user.status === ENUMS.STATUS.INACTIVE) {
                return res.status(HTTP_STATUS.FORBIDDEN).json({ error: AUTH_MESSAGES.ACCOUNT_REVOKED });
            }

            req.jwtData = {
                user_id: user.id,
                email: user.email,
                role: user.role,
                permissions: user.permissions?.length ? user.permissions : ROLE_PERMISSIONS[user.role] || [],
            };
            return next();
        } catch (error) {
            next(error);
        }
    };
};

export default auth;
