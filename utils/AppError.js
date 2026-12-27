import { ERROR_STATUS_TYPES } from "../services/const.js";

class AppError extends Error {
    constructor(message, statusCode, code = null, details = null) {
        super(message);

        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith("4") ? ERROR_STATUS_TYPES.FAIL : ERROR_STATUS_TYPES.ERROR;
        this.code = code;
        this.details = details;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

export default AppError;
