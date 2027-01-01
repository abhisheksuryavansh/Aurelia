import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "aurelia_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(email) {
  return new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getKey());
}

export async function getSession(req) {
  const auth = req.get("authorization");
  const bearer = auth && auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const token = req.cookies?.[COOKIE_NAME] || bearer;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getKey());
    return typeof payload.email === "string" ? { email: payload.email } : null;
  } catch {
    return null;
  }
}

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  const sameSite = process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax");
  return {
    httpOnly: true,
    secure: isProd || sameSite === "none",
    sameSite,
    path: "/",
    maxAge: SESSION_TTL_SECONDS * 1000,
  };
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, getCookieOptions());
  res.setHeader("X-Aurelia-Token", token);
}

export function clearSessionCookie(res) {
  const { maxAge: _ignored, ...rest } = getCookieOptions();
  res.clearCookie(COOKIE_NAME, rest);
}

export function getAllowedOrigins() {
  const configured = (process.env.FRONTEND_ORIGIN || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  return new Set(configured);
}

export function isOriginWhitelisted(origin) {
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    if (getAllowedOrigins().has(originUrl.origin)) {
      return true;
    }
    if (
      process.env.NODE_ENV !== "production" &&
      (originUrl.hostname === "localhost" || originUrl.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function isAllowedOrigin(req) {
  const origin = req.get("origin");
  if (!origin) return true;
  if (isOriginWhitelisted(origin)) return true;

  try {
    const originUrl = new URL(origin);
    const host =
      req.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      req.get("host")?.split(",")[0]?.trim();
    const proto =
      req.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      req.protocol ||
      "https";
    return Boolean(host && originUrl.origin === `${proto}://${host}`);
  } catch {
    return false;
  }
}
