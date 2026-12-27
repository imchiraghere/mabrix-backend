import { ADMINS, HTTP_STATUS, PAGE_PERMISSIONS } from "../services/const.js";
import { AUTH_MESSAGES } from "../services/messages.js";

const forbidden = (res) => res.status(HTTP_STATUS.FORBIDDEN).send({ error: AUTH_MESSAGES.ACCESS_DENIED });

/** Allows admins, or users whose permissions include `permission`. */
export const requirePermission = (permission) => {
    return (req, res, next) => {
        const { role, permissions = [] } = req.jwtData || {};
        if (ADMINS.includes(role) || permissions.includes(permission)) return next();
        return forbidden(res);
    };
};

/** Same as `requirePermission`, the permission is resolved from the `:page_key` route param. */
export const requirePagePermission = () => {
    return (req, res, next) => {
        const permission = PAGE_PERMISSIONS[req.params.page_key];
        if (!permission) return next(); // unknown keys are rejected with 404 by the provider
        return requirePermission(permission)(req, res, next);
    };
};

export const requireRole = (...roles) => {
    return (req, res, next) => {
        if (roles.includes(req.jwtData?.role)) return next();
        return forbidden(res);
    };
};
