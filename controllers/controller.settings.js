import * as settingsProvider from "../providers/provider.settings.js";
import { HTTP_STATUS } from "../services/const.js";

export const getSettings = async (req, res, next) => {
    try {
        const data = await settingsProvider.getSettings();
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updateSettings = async (req, res, next) => {
    try {
        const payload = { ...req.body, user_id: req.jwtData.user_id };
        const data = await settingsProvider.updateSettings({ payload });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};

export const updateSettingsSection = async (req, res, next) => {
    try {
        const data = await settingsProvider.updateSettingsSection({
            section: req.params.section,
            payload: req.body,
            user_id: req.jwtData.user_id,
        });
        return res.status(HTTP_STATUS.OK).send(data);
    } catch (error) {
        next(error);
    }
};
