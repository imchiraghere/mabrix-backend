import _ from "lodash";
import { HTTP_STATUS, SEQUELIZE_ERROR_STATUS, SQLSTATE_CLASS_STATUS } from "../services/const.js";

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    const status =
        err.statusCode ||
        err.status ||
        SEQUELIZE_ERROR_STATUS[err.name] ||
        SQLSTATE_CLASS_STATUS[_.toString(_.get(err, "parent.code")).slice(0, 2)] ||
        HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const dbErrors = _.map(err.errors, "message");

    return res.status(Number(status) || HTTP_STATUS.INTERNAL_SERVER_ERROR).send({
        error: !_.isEmpty(dbErrors) ? dbErrors.join() : err.message || "Internal Server Error",
        code: err.code,
        details: err.details,
    });
};
