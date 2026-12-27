// Sequelize / sequelize-cli database configuration (PostgreSQL, node-postgres driver).
// Supports either DATABASE_URL (Neon / Supabase / Vercel Postgres) or individual PG_* vars.
require("dotenv").config();

const useSsl =
    process.env.PG_SSL === "true" ||
    Boolean(process.env.DATABASE_URL && process.env.PG_SSL !== "false");

const sslOptions = useSsl
    ? { dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } }
    : {};

const pool = {
    max: Number(process.env.PG_POOL_MAX) || 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
};

const base = process.env.DATABASE_URL
    ? {
          url: process.env.DATABASE_URL,
          use_env_variable: "DATABASE_URL",
          dialect: "postgres",
          ...sslOptions,
          pool,
      }
    : {
          host: process.env.PG_HOST || "127.0.0.1",
          port: Number(process.env.PG_PORT) || 5432,
          username: process.env.PG_USER || "postgres",
          password: process.env.PG_PASSWORD || "",
          database: process.env.PG_DATABASE || "raysteeds_energy",
          dialect: "postgres",
          ...sslOptions,
          pool,
      };

module.exports = {
    development: { ...base },
    test: process.env.DATABASE_URL
        ? { ...base }
        : { ...base, database: process.env.PG_TEST_DATABASE || `${base.database}_test` },
    production: { ...base },
};
