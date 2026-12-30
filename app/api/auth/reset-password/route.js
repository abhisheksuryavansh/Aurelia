import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { getUsersCollection } from "../../../../lib/mongodb";
import { isValidOtpCode, verifyOtp } from "../../../../lib/otp";
import {
  createSession,
  isSameOrigin,
  setSessionCookie,
} from "../../../../lib/session";
import { normalizeEmail } from "../../../../lib/user-data";

export const runtime = "nodejs";

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Request could not be verified." },
      { status: 403 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  const code = typeof body.code === "string" ? body.code.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (
    !email ||
    !isValidOtpCode(code) ||
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return NextResponse.json(
      {
        error:
          "Enter a valid email, 6-digit code, and new password of 8–72 bytes.",
      },
      { status: 400 },
    );
  }

  try {
    const otpResult = await verifyOtp({ email, purpose: "reset", code });
    if (!otpResult.ok) {
      return NextResponse.json(
        { error: otpResult.error },
        { status: otpResult.status || 400 },
      );
    }

    const users = await getUsersCollection();
    const passwordHash = await hash(password, 12);
    const account = await users.findOneAndUpdate(
      { email },
      { $set: { passwordHash, updatedAt: new Date() } },
      { returnDocument: "after" },
    );

    if (!account) {
      return NextResponse.json(
        { error: "No account found for that email address." },
        { status: 404 },
      );
    }

    const token = await createSession(email);
    const response = NextResponse.json({
      ok: true,
      user: {
        email: account.email,
        name: account.name,
        data: account.data,
      },
    });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    console.error(
      "Password reset failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return NextResponse.json(
      {
        error:
          "The account database is unavailable. Check the MongoDB connection and network access.",
      },
      { status: 503 },
    );
  }
}
