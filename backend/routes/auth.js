import { compare, hash } from "bcryptjs";
import { Router } from "express";
import { isEmailConfigured } from "../lib/email.js";
import { getUsersCollection } from "../lib/mongodb.js";
import {
  isValidOtpCode,
  isValidOtpPurpose,
  requestOtp,
  verifyOtp,
} from "../lib/otp.js";
import {
  clearSessionCookie,
  createSession,
  getSession,
  setSessionCookie,
} from "../lib/session.js";
import { cleanUserData, isPhone, normalizeEmail } from "../lib/user-data.js";

const router = Router();

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

router.get("/session", async (req, res) => {
  const session = await getSession(req);
  if (!session) return res.json({ user: null });

  try {
    const users = await getUsersCollection();
    const account = await users.findOne({ email: session.email });
    if (!account) return res.json({ user: null });

    return res.json({
      user: {
        email: account.email,
        name: account.name,
        data: account.data,
      },
    });
  } catch (error) {
    console.error(
      "MongoDB session lookup failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return res.status(503).json({
      error:
        "The account database is unavailable. Check the MongoDB connection and network access.",
    });
  }
});

router.post("/otp/send", async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const email = normalizeEmail(req.body.email);
  const purpose =
    typeof req.body.purpose === "string" ? req.body.purpose.trim() : "verify";

  if (!email) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (!isValidOtpPurpose(purpose)) {
    return res.status(400).json({ error: "Invalid OTP purpose." });
  }
  if (!isEmailConfigured()) {
    return res.status(503).json({
      error:
        "Email OTP service is not configured. Add Brevo credentials in environment variables.",
    });
  }

  try {
    if (purpose === "register" || purpose === "login" || purpose === "reset") {
      const users = await getUsersCollection();
      const existing = await users.findOne(
        { email },
        { projection: { _id: 1 } },
      );

      if (purpose === "register" && existing) {
        return res.status(409).json({
          error: "An account with that email already exists. Try signing in.",
        });
      }
      if ((purpose === "login" || purpose === "reset") && !existing) {
        return res.status(404).json({
          error: "No account found for that email address.",
        });
      }
    }

    const result = await requestOtp({ email, purpose });
    if (!result.ok) {
      return res.status(result.status || 400).json({
        error: result.error,
        retryAfterSeconds: result.retryAfterSeconds,
      });
    }

    return res.json({
      ok: true,
      expiresInSeconds: result.expiresInSeconds,
      cooldownSeconds: result.cooldownSeconds,
    });
  } catch (error) {
    console.error(
      "OTP send failed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return res.status(503).json({
      error:
        "Could not send the verification email. Check the Brevo configuration and try again.",
    });
  }
});

router.post("/otp/verify", async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const email = normalizeEmail(req.body.email);
  const purpose =
    typeof req.body.purpose === "string" ? req.body.purpose.trim() : "verify";
  const code = typeof req.body.code === "string" ? req.body.code.trim() : "";

  if (!email || !isValidOtpPurpose(purpose) || !isValidOtpCode(code)) {
    return res.status(400).json({
      error: "Enter a valid email address and 6-digit verification code.",
    });
  }

  try {
    const result = await verifyOtp({ email, purpose, code });
    if (!result.ok) {
      return res.status(result.status || 400).json({ error: result.error });
    }

    if (purpose === "login") {
      const users = await getUsersCollection();
      const account = await users.findOne({ email });
      if (!account) {
        return res.status(404).json({
          error: "No account found for that email address.",
        });
      }
      const token = await createSession(email);
      setSessionCookie(res, token);
      return res.json({
        ok: true,
        user: {
          email: account.email,
          name: account.name,
          data: account.data,
        },
      });
    }

    return res.json({ ok: true, email, purpose });
  } catch (error) {
    console.error(
      "OTP verification failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return res.status(503).json({
      error:
        "The account database is unavailable. Check the MongoDB connection and network access.",
    });
  }
});

router.post("/register", async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const email = normalizeEmail(req.body.email);
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const otpCode =
    typeof req.body.otpCode === "string" ? req.body.otpCode.trim() : "";

  if (
    !email ||
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    !name ||
    name.length > 30
  ) {
    return res.status(400).json({
      error: "Enter a valid email address, name, and password of 8–72 bytes.",
    });
  }

  if (isEmailConfigured() || otpCode) {
    if (!isValidOtpCode(otpCode)) {
      return res.status(400).json({
        error: "Please enter the 6-digit verification code sent to your email.",
      });
    }
    const otpResult = await verifyOtp({ email, purpose: "register", code: otpCode });
    if (!otpResult.ok) {
      return res.status(otpResult.status || 400).json({ error: otpResult.error });
    }
  }

  const data = req.body.data
    ? cleanUserData(req.body.data)
    : { name, photo: "", tasks: [], marks: {}, notes: {} };
  if (!data) {
    return res.status(400).json({
      error: "The existing app data could not be migrated.",
    });
  }
  data.name = name;

  try {
    const token = await createSession(email);
    const users = await getUsersCollection();
    const passwordHash = await hash(password, 12);
    await users.insertOne({
      email,
      name,
      passwordHash,
      data,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    setSessionCookie(res, token);
    return res.status(201).json({ user: { email, name, data } });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        error: "That account could not be created. Try signing in instead.",
      });
    }
    console.error(
      "MongoDB account registration failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return res.status(503).json({
      error:
        "The account database is unavailable. Check the MongoDB connection and network access.",
    });
  }
});

router.post("/login", async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const email = normalizeEmail(req.body.email);
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (!email || !password || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(401).json({ error: "The email or password is incorrect." });
  }

  try {
    const users = await getUsersCollection();
    const account = await users.findOne({ email });
    let validPassword = false;
    if (account?.passwordHash) {
      validPassword = await compare(password, account.passwordHash);
    } else {
      await hash(password, 12);
    }
    if (!account || !validPassword) {
      return res.status(401).json({ error: "The email or password is incorrect." });
    }

    const token = await createSession(email);
    setSessionCookie(res, token);
    return res.json({
      user: {
        email: account.email,
        name: account.name,
        data: account.data,
      },
    });
  } catch (error) {
    console.error(
      "MongoDB sign-in failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return res.status(503).json({
      error:
        "The account database is unavailable. Check the MongoDB connection and network access.",
    });
  }
});

router.post("/reset-password", async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const email = normalizeEmail(req.body.email);
  const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (
    !email ||
    !isValidOtpCode(code) ||
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({
      error:
        "Enter a valid email, 6-digit code, and new password of 8–72 bytes.",
    });
  }

  try {
    const otpResult = await verifyOtp({ email, purpose: "reset", code });
    if (!otpResult.ok) {
      return res.status(otpResult.status || 400).json({ error: otpResult.error });
    }

    const users = await getUsersCollection();
    const passwordHash = await hash(password, 12);
    const account = await users.findOneAndUpdate(
      { email },
      { $set: { passwordHash, updatedAt: new Date() } },
      { returnDocument: "after" },
    );

    if (!account) {
      return res.status(404).json({
        error: "No account found for that email address.",
      });
    }

    const token = await createSession(email);
    setSessionCookie(res, token);
    return res.json({
      ok: true,
      user: {
        email: account.email,
        name: account.name,
        data: account.data,
      },
    });
  } catch (error) {
    console.error(
      "Password reset failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return res.status(503).json({
      error:
        "The account database is unavailable. Check the MongoDB connection and network access.",
    });
  }
});

router.post("/migrate", async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const phone = typeof req.body.phone === "string" ? req.body.phone : "";
  const email = normalizeEmail(req.body.email);
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (
    !isPhone(phone) ||
    !email ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({
      error: "The old phone/password or new email is invalid.",
    });
  }

  try {
    const users = await getUsersCollection();
    const account = await users.findOne({ phone, email: { $exists: false } });
    let validPassword = false;
    if (account?.passwordHash) {
      validPassword = await compare(password, account.passwordHash);
    } else {
      await hash(password, 12);
    }
    if (!account || !validPassword) {
      return res.status(401).json({
        error: "The old phone number or password is incorrect.",
      });
    }

    const token = await createSession(email);
    const result = await users.updateOne(
      { _id: account._id, email: { $exists: false } },
      { $set: { email, updatedAt: new Date() }, $unset: { phone: "" } },
    );
    if (!result.matchedCount) {
      return res.status(409).json({
        error: "This account was already migrated. Please sign in with email.",
      });
    }

    setSessionCookie(res, token);
    return res.json({
      user: { email, name: account.name, data: account.data },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        error: "That email is already in use. Try signing in instead.",
      });
    }
    console.error(
      "MongoDB account migration failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return res.status(503).json({
      error:
        "The account database is unavailable. Check the MongoDB connection and network access.",
    });
  }
});

router.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  return res.json({ ok: true });
});

export default router;
