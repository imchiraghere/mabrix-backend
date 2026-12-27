import "dotenv/config";
import bcrypt from "bcryptjs";
import db from "../models/index.js";
import { getSeedUsers } from "./data/mabrix-users.js";

const resetPasswords = process.argv.includes("--reset-passwords");

async function seedAdmins() {
  await db.connect();
  const users = getSeedUsers();
  const summary = { created: 0, updated: 0, skipped: 0 };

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
      console.log(`[seed-admin] Updated ${userData.role}: ${email}`);
      summary.updated++;
      continue;
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    await db.users.create({
      ...userData,
      email,
      password: hashedPassword,
    });
    console.log(`[seed-admin] Created ${userData.role}: ${email}`);
    summary.created++;
  }

  console.log("[seed-admin] Completed:", JSON.stringify(summary));
  await db.disconnect();
}

seedAdmins().catch(async (err) => {
  console.error("[seed-admin] Failed to seed admin users:", err);
  try {
    await db.disconnect();
  } catch {}
  process.exit(1);
});
