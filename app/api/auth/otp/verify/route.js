import { NextResponse } from "next/server";
import { getUsersCollection } from "../../../../../lib/mongodb";
import { isValidOtpCode, isValidOtpPurpose, verifyOtp } from "../../../../../lib/otp";
import {
  createSession,
  isSameOrigin,
  setSessionCookie,
} from "../../../../../lib/session";
import { normalizeEmail } from "../../../../../lib/user-data";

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
  const purpose = typeof body.purpose === "string" ? body.purpose.trim() : "verify";
  const code = typeof body.code === "string" ? body.code.trim() : "";

  if (!email || !isValidOtpPurpose(purpose) || !isValidOtpCode(code)) {
    return NextResponse.json(
      { error: "Enter a valid email address and 6-digit verification code." },
      { status: 400 },
    );
  }

  try {
    const result = await verifyOtp({ email, purpose, code });
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status || 400 },
      );
    }

    if (purpose === "login") {
      const users = await getUsersCollection();
      const account = await users.findOne({ email });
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
    }

    return NextResponse.json({ ok: true, email, purpose });
  } catch (error) {
    console.error(
      "OTP verification failed.",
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
