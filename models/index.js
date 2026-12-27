import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath, pathToFileURL } from "url";
import Sequelize from "sequelize";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const basename = path.basename(__filename);

const env = process.env.NODE_ENV || "development";
const rawConfig = require("../config/config.cjs")[env];
const config = { ...rawConfig, logging: false };

const db = {};

const sequelize = config.use_env_variable && process.env[config.use_env_variable]
    ? new Sequelize(process.env[config.use_env_variable], config)
    : new Sequelize(config.database, config.username, config.password, config);

const files = fs.readdirSync(__dirname).filter((file) => {
    return file.indexOf(".") !== 0 && file !== basename && file.slice(-3) === ".js";
});

for (const file of files) {
    const modelModule = await import(pathToFileURL(path.join(__dirname, file)).href);
    const model = modelModule.default(sequelize, Sequelize.DataTypes);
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
