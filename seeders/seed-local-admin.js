import "dotenv/config";
import bcrypt from "bcryptjs";
import db from "../models/index.js";
import { getSeedUsers } from "./data/mabrix-users.js";

const resetPasswords = process.argv.includes("--reset-passwords");

async function seedAdmins() {
  await db.sequelize.authenticate();
  const users = getSeedUsers();
  const summary = { created: 0, updated: 0, skipped: 0 };

  for (const userData of users) {
    const existing = await db.users.findOne({
      where: { email: userData.email },
      paranoid: false,
    });

    if (existing) {
      if (existing.deleted_at) await existing.restore();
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
      await existing.update(updates);
      console.log(`[seed-admin] Updated ${userData.role}: ${userData.email}`);
      summary.updated++;
      continue;
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    await db.users.create({
      ...userData,
      password: hashedPassword,
    });
    console.log(`[seed-admin] Created ${userData.role}: ${userData.email}`);
    summary.created++;
  }

  console.log("[seed-admin] Completed:", JSON.stringify(summary));
  await db.sequelize.close();
}

seedAdmins().catch(async (err) => {
  console.error("[seed-admin] Failed to seed admin users:", err);
  try {
    await db.sequelize.close();
  } catch {}
  process.exit(1);
});
