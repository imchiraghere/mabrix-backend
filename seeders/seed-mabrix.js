import "dotenv/config";
import bcrypt from "bcryptjs";
import db from "../models/index.js";
import { MABRIX_SETTINGS } from "./data/mabrix-settings.js";
import { MABRIX_PAGES } from "./data/mabrix-pages.js";
import { getSeedUsers } from "./data/mabrix-users.js";
import {
  MABRIX_PRODUCTS,
  MABRIX_SCHEMES,
  MABRIX_PORTFOLIOS,
  MABRIX_BLOGS,
  MABRIX_TESTIMONIALS,
  MABRIX_MOMENTS,
} from "./data/mabrix-collections.js";

const ALLOWED_LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "postgres", "::1"]);
const allowRemote =
  process.argv.includes("--allow-remote") ||
  String(process.env.ALLOW_REMOTE_SEED || "").toLowerCase() === "true";
const skipUsers = process.argv.includes("--skip-users");
const resetPasswords = process.argv.includes("--reset-passwords");

function getTargetHost() {
  if (process.env.DATABASE_URL) {
    try {
      return new URL(process.env.DATABASE_URL).hostname.toLowerCase();
    } catch {
      return "unknown";
    }
  }
  return String(process.env.PG_HOST || "localhost").toLowerCase();
}

function assertSeedEnvironment() {
  const nodeEnv = String(process.env.NODE_ENV || "development").toLowerCase();
  const host = getTargetHost();

  if (allowRemote) {
    console.log(`[seed-mabrix] Remote seed explicitly allowed for host="${host}" (NODE_ENV=${nodeEnv}).`);
    return;
  }

  if (nodeEnv === "production") {
    throw new Error(
      "SAFETY ABORT: seed-mabrix.js refuses to run when NODE_ENV=production. Pass --allow-remote or set ALLOW_REMOTE_SEED=true for testing DBs."
    );
  }
  if (!ALLOWED_LOCAL_HOSTS.has(host)) {
    throw new Error(
      `SAFETY ABORT: Target DB host="${host}" is not local (${[...ALLOWED_LOCAL_HOSTS].join(", ")}). Pass --allow-remote or set ALLOW_REMOTE_SEED=true for Vercel/Neon/Supabase testing DBs.`
    );
  }
}

async function upsertByKey(model, uniqueWhere, payload, transaction) {
  const existing = await model.findOne({ where: uniqueWhere, paranoid: false, transaction });
  if (existing) {
    if (existing.deleted_at) await existing.restore({ transaction });
    await existing.update(payload, { transaction });
    return "updated";
  }
  await model.create(payload, { transaction });
  return "created";
}

async function runSeed() {
  assertSeedEnvironment();

  await db.sequelize.authenticate();
  console.log("[seed-mabrix] Connected to database.");

  const summary = {
    users: { created: 0, updated: 0 },
    settings: { created: 0, updated: 0 },
    pages: { created: 0, updated: 0 },
    products: { created: 0, updated: 0 },
    schemes: { created: 0, updated: 0 },
    portfolios: { created: 0, updated: 0 },
    blogs: { created: 0, updated: 0 },
    testimonials: { created: 0, updated: 0 },
    capturing_moments: { created: 0, updated: 0 },
  };

  await db.sequelize.transaction(async (transaction) => {
    if (!skipUsers) {
      const users = getSeedUsers();
      for (const userData of users) {
        const existing = await db.users.findOne({
          where: { email: userData.email },
          paranoid: false,
          transaction,
        });
        if (existing) {
          if (existing.deleted_at) await existing.restore({ transaction });
          const updates = {
            name: userData.name,
            role: userData.role,
            permissions: userData.permissions,
            designation: userData.designation,
            phone: userData.phone,
            status: userData.status,
          };
          if (resetPasswords) {
            updates.password = await bcrypt.hash(userData.password, 10);
          }
          await existing.update(updates, { transaction });
          summary.users.updated++;
        } else {
          const hashedPassword = await bcrypt.hash(userData.password, 10);
          await db.users.create({ ...userData, password: hashedPassword }, { transaction });
          summary.users.created++;
        }
      }
    }

    const settingsRes = await upsertByKey(
      db.settings,
      { key: MABRIX_SETTINGS.key },
      MABRIX_SETTINGS,
      transaction
    );
    summary.settings[settingsRes]++;

    for (const page of MABRIX_PAGES) {
      const res = await upsertByKey(db.pages, { page_key: page.page_key }, page, transaction);
      summary.pages[res]++;
    }

    for (const product of MABRIX_PRODUCTS) {
      const res = await upsertByKey(db.products, { slug_url: product.slug_url }, product, transaction);
      summary.products[res]++;
    }

    for (const scheme of MABRIX_SCHEMES) {
      const res = await upsertByKey(db.schemes, { slug_url: scheme.slug_url }, scheme, transaction);
      summary.schemes[res]++;
    }

    for (const portfolio of MABRIX_PORTFOLIOS) {
      const res = await upsertByKey(db.portfolios, { name: portfolio.name }, portfolio, transaction);
      summary.portfolios[res]++;
    }

    for (const blog of MABRIX_BLOGS) {
      const res = await upsertByKey(db.blogs, { slug_url: blog.slug_url }, blog, transaction);
      summary.blogs[res]++;
    }

    for (const testimonial of MABRIX_TESTIMONIALS) {
      const res = await upsertByKey(
        db.testimonials,
        { title: testimonial.title },
        testimonial,
        transaction
      );
      summary.testimonials[res]++;
    }

    for (const moment of MABRIX_MOMENTS) {
      const res = await upsertByKey(
        db.capturing_moments,
        { title: moment.title },
        moment,
        transaction
      );
      summary.capturing_moments[res]++;
    }
  });

  console.log("[seed-mabrix] Seed completed successfully:", JSON.stringify(summary, null, 2));
  await db.sequelize.close();
}

runSeed().catch(async (err) => {
  console.error("[seed-mabrix] Seed failed:", err.message || err);
  try {
    await db.sequelize.close();
  } catch {}
  process.exit(1);
});
