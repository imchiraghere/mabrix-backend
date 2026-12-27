import jwt from "jsonwebtoken";
import { JWT_AUTH_SECRET, JWT_EXPIRES_IN, HTTP_STATUS } from "./const.js";
import AppError from "../utils/AppError.js";
import { AUTH_MESSAGES } from "./messages.js";

export const accessToken = {
    generate: (data = {}) => {
        return jwt.sign(data, JWT_AUTH_SECRET, { expiresIn: JWT_EXPIRES_IN });
    },
    verify: (token) => {
        try {
            return jwt.verify(token, JWT_AUTH_SECRET);
        } catch {
            throw new AppError(AUTH_MESSAGES.INVALID_TOKEN, HTTP_STATUS.UNAUTHORIZED);
        }
    },
};
