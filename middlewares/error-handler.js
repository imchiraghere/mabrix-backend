import _ from "lodash";
import { HTTP_STATUS, MONGO_ERROR_STATUS, MONGO_ERROR_CODE_STATUS } from "../services/const.js";

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    const status =
        err.statusCode ||
        err.status ||
        MONGO_ERROR_CODE_STATUS[err.code] ||
        MONGO_ERROR_STATUS[err.name] ||
        HTTP_STATUS.INTERNAL_SERVER_ERROR;

    const dbErrors = err.errors && typeof err.errors === "object"
        ? _.map(Object.values(err.errors), "message").filter(Boolean)
        : [];

    let message = !_.isEmpty(dbErrors) ? dbErrors.join(", ") : err.message || "Internal Server Error";
    if (err.code === 11000 && err.keyPattern) {
        const keys = Object.keys(err.keyPattern).join(", ");
        message = `Duplicate value for unique field(s): ${keys}`;
    }

    return res.status(Number(status) || HTTP_STATUS.INTERNAL_SERVER_ERROR).send({
        error: message,
        code: err.code,
        details: err.details,
    });
};
