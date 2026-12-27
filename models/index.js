import { createRequire } from "module";
import pg from "pg";
import Sequelize from "sequelize";
import blogsModel from "./blogs.js";
import capturingMomentsModel from "./capturing_moments.js";
import mediaFilesModel from "./media_files.js";
import pagesModel from "./pages.js";
import portfoliosModel from "./portfolios.js";
import productsModel from "./products.js";
import schemesModel from "./schemes.js";
import settingsModel from "./settings.js";
import testimonialsModel from "./testimonials.js";
import usersModel from "./users.js";

const require = createRequire(import.meta.url);

const env = process.env.NODE_ENV || "development";
const configFile = require("../config/config.cjs");
const rawConfig = configFile[env] || configFile.production || configFile.development;
const config = { ...rawConfig, logging: false, dialectModule: pg };

const db = {};

const sequelize =
    config.use_env_variable && process.env[config.use_env_variable]
        ? new Sequelize(process.env[config.use_env_variable], config)
        : new Sequelize(config.database, config.username, config.password, config);

const modelFactories = [
    blogsModel,
    capturingMomentsModel,
    mediaFilesModel,
    pagesModel,
    portfoliosModel,
    productsModel,
    schemesModel,
    settingsModel,
    testimonialsModel,
    usersModel,
];

for (const factory of modelFactories) {
    const model = factory(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
}

Object.keys(db).forEach((modelName) => {
    if (db[modelName].associate) {
        db[modelName].associate(db);
    }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
