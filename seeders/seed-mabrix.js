import "dotenv/config";
import bcrypt from "bcryptjs";
import db from "../models/index.js";
import { getMongoUri } from "../config/db.js";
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

const ALLOWED_LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "mongo", "mongodb", "::1"]);
const allowRemote =
  process.argv.includes("--allow-remote") ||
  String(process.env.ALLOW_REMOTE_SEED || "").toLowerCase() === "true";
const skipUsers = process.argv.includes("--skip-users");
const resetPasswords = process.argv.includes("--reset-passwords");

function getTargetHost() {
  const uri = getMongoUri();
  if (!uri) return "unknown";
  try {
    const normalized = uri.replace(/^mongodb\+srv:\/\//i, "https://").replace(/^mongodb:\/\//i, "http://");
    return new URL(normalized).hostname.toLowerCase();
  } catch {
    return "unknown";
  }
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
      `SAFETY ABORT: Target DB host="${host}" is not local (${[...ALLOWED_LOCAL_HOSTS].join(", ")}). Pass --allow-remote or set ALLOW_REMOTE_SEED=true for MongoDB Atlas / remote testing DBs.`
    );
  }
}

async function upsertByKey(model, uniqueFilter, payload) {
  const existing = await model.findOne(uniqueFilter).setOptions({ includeDeleted: true });
  if (existing) {
    if (existing.deleted_at) existing.deleted_at = null;
    for (const [key, value] of Object.entries(payload)) {
      existing[key] = value;
      if (value && typeof value === "object") existing.markModified(key);
    }
    await existing.save();
    return "updated";
  }
  await model.create(payload);
  return "created";
}

async function runSeed() {
  assertSeedEnvironment();

  await db.connect();
  console.log("[seed-mabrix] Connected to MongoDB.");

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

  if (!skipUsers) {
    const users = getSeedUsers();
    for (const userData of users) {
      const email = userData.email.toLowerCase().trim();
      const existing = await db.users.findOne({ email }).setOptions({ includeDeleted: true });
      if (existing) {
        if (existing.deleted_at) existing.deleted_at = null;
        existing.name = userData.name;
        existing.role = userData.role;
        existing.permissions = userData.permissions;
        existing.designation = userData.designation;
        existing.phone = userData.phone;
        existing.status = userData.status;
        if (resetPasswords) {
          existing.password = await bcrypt.hash(userData.password, 10);
        }
        existing.markModified("permissions");
        await existing.save();
        summary.users.updated++;
      } else {
        const hashedPassword = await bcrypt.hash(userData.password, 10);
        await db.users.create({ ...userData, email, password: hashedPassword });
        summary.users.created++;
      }
    }
  }

  const settingsRes = await upsertByKey(db.settings, { key: MABRIX_SETTINGS.key }, MABRIX_SETTINGS);
  summary.settings[settingsRes]++;

  for (const page of MABRIX_PAGES) {
    const res = await upsertByKey(db.pages, { page_key: page.page_key }, page);
    summary.pages[res]++;
  }

  for (const product of MABRIX_PRODUCTS) {
    const res = await upsertByKey(db.products, { slug_url: product.slug_url }, product);
    summary.products[res]++;
  }

  for (const scheme of MABRIX_SCHEMES) {
    const res = await upsertByKey(db.schemes, { slug_url: scheme.slug_url }, scheme);
    summary.schemes[res]++;
  }

  for (const portfolio of MABRIX_PORTFOLIOS) {
    const res = await upsertByKey(db.portfolios, { name: portfolio.name }, portfolio);
    summary.portfolios[res]++;
  }

  for (const blog of MABRIX_BLOGS) {
    const res = await upsertByKey(db.blogs, { slug_url: blog.slug_url }, blog);
    summary.blogs[res]++;
  }

  for (const testimonial of MABRIX_TESTIMONIALS) {
    const res = await upsertByKey(db.testimonials, { title: testimonial.title }, testimonial);
    summary.testimonials[res]++;
  }

  for (const moment of MABRIX_MOMENTS) {
    const res = await upsertByKey(db.capturing_moments, { title: moment.title }, moment);
    summary.capturing_moments[res]++;
  }

  console.log("[seed-mabrix] Seed completed successfully:", JSON.stringify(summary, null, 2));
  await db.disconnect();
}

runSeed().catch(async (err) => {
  console.error("[seed-mabrix] Seed failed:", err.message || err);
  try {
    await db.disconnect();
  } catch {}
  process.exit(1);
});
