import crypto from "crypto";
import axios from "axios";
import db from "../models/index.js";

const SETTINGS_KEY = "imagekit_storage";
const ALGORITHM = "aes-256-gcm";

const getEncryptionKey = () => {
  const secret = process.env.JWT_SECRET || "mabrix_default_fallback_secret";
  return crypto.scryptSync(secret, "mabrix-imagekit-encryption-v1", 32);
};

export const encryptSecret = (plainText) => {
  if (!plainText) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, getEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(plainText), "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
};

export const decryptSecret = (payload) => {
  if (!payload || typeof payload !== "string") return "";
  try {
    const [ivHex, tagHex, dataHex] = payload.split(":");
    if (!ivHex || !tagHex || !dataHex) return "";
    const decipher = crypto.createDecipheriv(ALGORITHM, getEncryptionKey(), Buffer.from(ivHex, "hex"));
    decipher.setAuthTag(Buffer.from(tagHex, "hex"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(dataHex, "hex")),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return "";
  }
};

const maskKey = (value) => {
  if (!value) return "";
  const str = String(value);
  if (str.length <= 6) return "••••••";
  return `••••••••${str.slice(-4)}`;
};

/**
 * Returns active ImageKit credentials (internal use ONLY — includes decrypted privateKey).
 * Priority: 1. Encrypted DB row (saved via Admin Panel) → 2. backend/.env
 */
export async function getActiveImageKitCredentials() {
  try {
    const row = await db.settings.findOne({ key: SETTINGS_KEY });
    const cfg = row?.company || {};
    if (cfg.public_key && cfg.url_endpoint && cfg.encrypted_private_key) {
      const privateKey = decryptSecret(cfg.encrypted_private_key);
      if (privateKey) {
        return {
          source: "database",
          public_key: cfg.public_key,
          private_key: privateKey,
          url_endpoint: cfg.url_endpoint.replace(/\/+$/, ""),
          default_folder: cfg.default_folder || "/mabrix-media",
        };
      }
    }
  } catch {
    // Fallback to env if DB not ready
  }

  if (
    process.env.IMAGEKIT_PUBLIC_KEY &&
    process.env.IMAGEKIT_PRIVATE_KEY &&
    process.env.IMAGEKIT_URL_ENDPOINT
  ) {
    return {
      source: "env",
      public_key: process.env.IMAGEKIT_PUBLIC_KEY,
      private_key: process.env.IMAGEKIT_PRIVATE_KEY,
      url_endpoint: process.env.IMAGEKIT_URL_ENDPOINT.replace(/\/+$/, ""),
      default_folder: "/mabrix-media",
    };
  }

  return null;
}

/** Safe public-to-admin config (NEVER exposes decrypted private key). */
export async function getMaskedStorageConfig() {
  const active = await getActiveImageKitCredentials();
  if (!active) {
    return {
      storage_provider: "imagekit",
      imagekit_configured: false,
      source: "none",
      public_key: "",
      url_endpoint: "",
      default_folder: "/mabrix-media",
      has_private_key: false,
      private_key_preview: "",
    };
  }

  return {
    storage_provider: "imagekit",
    imagekit_configured: true,
    source: active.source,
    public_key: active.public_key,
    url_endpoint: active.url_endpoint,
    default_folder: active.default_folder || "/mabrix-media",
    has_private_key: Boolean(active.private_key),
    private_key_preview: maskKey(active.private_key),
  };
}

export async function saveImageKitCredentials({
  public_key,
  private_key,
  url_endpoint,
  default_folder = "/mabrix-media",
  user_id = null,
}) {
  const cleanPublic = String(public_key || "").trim();
  const cleanEndpoint = String(url_endpoint || "").trim().replace(/\/+$/, "");
  const cleanFolder = String(default_folder || "/mabrix-media").trim();

  if (!cleanPublic || !cleanEndpoint) {
    throw new Error("Public Key and URL Endpoint are required.");
  }

  let row = await db.settings.findOne({ key: SETTINGS_KEY });
  const existing = row?.company || {};

  let encryptedPrivate = existing.encrypted_private_key || null;
  if (private_key && String(private_key).trim()) {
    encryptedPrivate = encryptSecret(String(private_key).trim());
  }

  if (!encryptedPrivate) {
    throw new Error("Private Key is required when configuring ImageKit for the first time.");
  }

  const normalizedFolder = cleanFolder.startsWith("/") ? cleanFolder : `/${cleanFolder}`;
  const payload = {
    public_key: cleanPublic,
    url_endpoint: cleanEndpoint,
    default_folder: normalizedFolder,
    encrypted_private_key: encryptedPrivate,
    updated_at: new Date().toISOString(),
  };

  if (row) {
    row.company = payload;
    row.updated_by = user_id;
    row.markModified("company");
    await row.save();
  } else {
    await db.settings.create({
      key: SETTINGS_KEY,
      company: payload,
      created_by: user_id,
      updated_by: user_id,
    });
  }

  return getMaskedStorageConfig();
}

export async function clearImageKitCredentials() {
  const row = await db.settings.findOne({ key: SETTINGS_KEY });
  if (row) {
    await db.settings.deleteOne({ _id: row._id });
  }
  return getMaskedStorageConfig();
}

export async function testImageKitCredentials(candidate = {}) {
  let creds = null;
  const saved = await getActiveImageKitCredentials();

  const publicKey = String(candidate.public_key || saved?.public_key || "").trim();
  const privateKey = String(candidate.private_key || saved?.private_key || "").trim();
  const urlEndpoint = String(candidate.url_endpoint || saved?.url_endpoint || "").trim();

  if (!publicKey || !privateKey || !urlEndpoint) {
    return {
      ok: false,
      error: "Please provide Public Key, Private Key, and URL Endpoint to test connection.",
    };
  }

  creds = { publicKey, privateKey, urlEndpoint };

  const token = Buffer.from(`${creds.privateKey}:`).toString("base64");
  const res = await axios.get("https://api.imagekit.io/v1/files?limit=1", {
    headers: { Authorization: `Basic ${token}` },
    timeout: 10000,
    validateStatus: () => true,
  });

  if (res.status >= 200 && res.status < 300) {
    return {
      ok: true,
      message: "Successfully connected to ImageKit API!",
      url_endpoint: creds.urlEndpoint,
    };
  }

  return {
    ok: false,
    error: res.data?.message || `ImageKit returned HTTP ${res.status}. Please double-check your keys.`,
  };
}
