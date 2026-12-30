import crypto from "node:crypto";
import { sendOtpEmail } from "./email.js";
import { getDatabase } from "./mongodb.js";
import { normalizeEmail } from "./user-data.js";

export const OTP_PURPOSES = new Set(["register", "login", "reset", "verify"]);
export const OTP_TTL_SECONDS = 10 * 60;
export const OTP_COOLDOWN_SECONDS = 60;
export const OTP_MAX_ATTEMPTS = 5;

const globalForOtp = globalThis;

function getOtpSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }
  return secret;
}

export function isValidOtpPurpose(purpose) {
  return typeof purpose === "string" && OTP_PURPOSES.has(purpose);
}

export function isValidOtpCode(code) {
  return typeof code === "string" && /^\d{6}$/.test(code.trim());
}

export function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(email, purpose, code, secret = getOtpSecret()) {
  return crypto
    .createHmac("sha256", secret)
    .update(`${email}:${purpose}:${code}`)
    .digest("hex");
}

export function verifyOtpHash(email, purpose, code, expectedHash, secret = getOtpSecret()) {
  if (!isValidOtpCode(code) || typeof expectedHash !== "string") {
    return false;
  }
  const actualHex = hashOtpCode(email, purpose, code.trim(), secret);
  const actual = Buffer.from(actualHex, "hex");
  const expected = Buffer.from(expectedHash, "hex");
  if (actual.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(actual, expected);
}

async function getOtpsCollection() {
  if (!globalForOtp.mongoOtpsCollectionPromise) {
    const promise = getDatabase().then(async (db) => {
      const collection = db.collection("otps");
      await collection.createIndex(
        { email: 1, purpose: 1 },
        { name: "email_purpose_1", unique: true },
      );
      await collection.createIndex(
        { expiresAt: 1 },
        { name: "expiresAt_ttl", expireAfterSeconds: 0 },
      );
      return collection;
    });
    globalForOtp.mongoOtpsCollectionPromise = promise;
    promise.catch(() => {
      if (globalForOtp.mongoOtpsCollectionPromise === promise) {
        delete globalForOtp.mongoOtpsCollectionPromise;
      }
    });
  }
  return globalForOtp.mongoOtpsCollectionPromise;
}

export async function requestOtp({ email: rawEmail, purpose = "verify" }) {
  const email = normalizeEmail(rawEmail);
  if (!email) {
    return { ok: false, status: 400, error: "Please enter a valid email address." };
  }
  if (!isValidOtpPurpose(purpose)) {
    return { ok: false, status: 400, error: "Invalid OTP purpose." };
  }

  const otps = await getOtpsCollection();
  const now = new Date();
  const existing = await otps.findOne({ email, purpose });

  if (existing?.resendAvailableAt && existing.resendAvailableAt > now) {
    const retryAfterSeconds = Math.ceil(
      (existing.resendAvailableAt.getTime() - now.getTime()) / 1000,
    );
    return {
      ok: false,
      status: 429,
      retryAfterSeconds,
      error: `Please wait ${retryAfterSeconds}s before requesting another code.`,
    };
  }

  const otp = generateOtpCode();
  const codeHash = hashOtpCode(email, purpose, otp);
  const expiresAt = new Date(now.getTime() + OTP_TTL_SECONDS * 1000);
  const resendAvailableAt = new Date(now.getTime() + OTP_COOLDOWN_SECONDS * 1000);

  await otps.updateOne(
    { email, purpose },
    {
      $set: {
        email,
        purpose,
        codeHash,
        attempts: 0,
        expiresAt,
        resendAvailableAt,
        createdAt: now,
      },
    },
    { upsert: true },
  );

  try {
    await sendOtpEmail({
      to: email,
      otp,
      purpose,
      expiresMinutes: Math.floor(OTP_TTL_SECONDS / 60),
    });
  } catch (error) {
    await otps.deleteOne({ email, purpose }).catch(() => {});
    throw error;
  }

  return {
    ok: true,
    expiresInSeconds: OTP_TTL_SECONDS,
    cooldownSeconds: OTP_COOLDOWN_SECONDS,
  };
}

export async function verifyOtp({ email: rawEmail, purpose = "verify", code }) {
  const email = normalizeEmail(rawEmail);
  if (!email) {
    return { ok: false, status: 400, error: "Please enter a valid email address." };
  }
  if (!isValidOtpPurpose(purpose)) {
    return { ok: false, status: 400, error: "Invalid OTP purpose." };
  }
  if (!isValidOtpCode(code)) {
    return { ok: false, status: 400, error: "Enter the 6-digit verification code." };
  }

  const otps = await getOtpsCollection();
  const record = await otps.findOne({ email, purpose });
  const now = new Date();

  if (!record || !record.expiresAt || record.expiresAt <= now) {
    if (record) {
      await otps.deleteOne({ _id: record._id }).catch(() => {});
    }
    return {
      ok: false,
      status: 400,
      error: "Verification code has expired. Please request a new code.",
    };
  }

  if ((record.attempts || 0) >= OTP_MAX_ATTEMPTS) {
    await otps.deleteOne({ _id: record._id }).catch(() => {});
    return {
      ok: false,
      status: 429,
      error: "Too many incorrect attempts. Please request a new code.",
    };
  }

  const isMatch = verifyOtpHash(email, purpose, code, record.codeHash);
  if (!isMatch) {
    const nextAttempts = (record.attempts || 0) + 1;
    if (nextAttempts >= OTP_MAX_ATTEMPTS) {
      await otps.deleteOne({ _id: record._id }).catch(() => {});
      return {
        ok: false,
        status: 429,
        error: "Too many incorrect attempts. Please request a new code.",
      };
    }
    await otps.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
    return {
      ok: false,
      status: 401,
      error: `Incorrect code. ${OTP_MAX_ATTEMPTS - nextAttempts} attempts remaining.`,
    };
  }

  await otps.deleteOne({ _id: record._id });
  return { ok: true, email, purpose };
}
