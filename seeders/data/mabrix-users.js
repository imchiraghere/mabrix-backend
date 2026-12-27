import { ENUMS, ROLE_PERMISSIONS, USER_ROLES } from "../../services/const.js";

/**
 * Default Admin Panel login accounts for local / Vercel testing environments.
 * Override the primary Super Admin credentials with ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME.
 * Set SEED_TEST_USERS=false to seed only the primary root_admin account.
 */
export function getSeedUsers() {
  const primaryAdmin = {
    name: process.env.ADMIN_NAME || process.env.LOCAL_ADMIN_NAME || "MABRIX Super Admin",
    email: process.env.ADMIN_EMAIL || process.env.LOCAL_ADMIN_EMAIL || "admin@mabrixdigital.com",
    password: process.env.ADMIN_PASSWORD || process.env.LOCAL_ADMIN_PASSWORD || "Mabrix@2026!",
    role: USER_ROLES.ROOT_ADMIN,
    permissions: ROLE_PERMISSIONS[USER_ROLES.ROOT_ADMIN],
    designation: "Super Administrator",
    phone: "+1 (800) 555-0199",
    status: ENUMS.STATUS.ACTIVE,
  };

  if (String(process.env.SEED_TEST_USERS || "true").toLowerCase() === "false") {
    return [primaryAdmin];
  }

  return [
    primaryAdmin,
    {
      name: "MABRIX Content Editor",
      email: "editor@mabrixdigital.com",
      password: process.env.EDITOR_PASSWORD || "Editor@2026!",
      role: USER_ROLES.CONTENT_EDITOR,
      permissions: ROLE_PERMISSIONS[USER_ROLES.CONTENT_EDITOR],
      designation: "Content & Media Manager",
      phone: "+1 (800) 555-0198",
      status: ENUMS.STATUS.ACTIVE,
    },
    {
      name: "MABRIX SEO Specialist",
      email: "seo@mabrixdigital.com",
      password: process.env.SEO_PASSWORD || "Seo@2026!",
      role: USER_ROLES.SEO_SPECIALIST,
      permissions: ROLE_PERMISSIONS[USER_ROLES.SEO_SPECIALIST],
      designation: "SEO & Growth Lead",
      phone: "+1 (800) 555-0197",
      status: ENUMS.STATUS.ACTIVE,
    },
    {
      name: "Local Dev Admin",
      email: "admin@local.dev",
      password: process.env.LOCAL_ADMIN_PASSWORD || "Admin@123456",
      role: USER_ROLES.ROOT_ADMIN,
      permissions: ROLE_PERMISSIONS[USER_ROLES.ROOT_ADMIN],
      designation: "Administrator",
      phone: "",
      status: ENUMS.STATUS.ACTIVE,
    },
  ];
}
