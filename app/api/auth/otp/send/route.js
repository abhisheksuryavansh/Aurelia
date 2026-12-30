import { NextResponse } from "next/server";
import { isEmailConfigured } from "../../../../../lib/email";
import { getUsersCollection } from "../../../../../lib/mongodb";
import { isValidOtpPurpose, requestOtp } from "../../../../../lib/otp";
import { isSameOrigin } from "../../../../../lib/session";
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
  if (!email) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (!isValidOtpPurpose(purpose)) {
    return NextResponse.json({ error: "Invalid OTP purpose." }, { status: 400 });
  }

  if (!isEmailConfigured()) {
    return NextResponse.json(
      {
        error:
          "Email OTP service is not configured. Add Brevo credentials in environment variables.",
      },
      { status: 503 },
    );
  }

  try {
    if (purpose === "register" || purpose === "login" || purpose === "reset") {
      const users = await getUsersCollection();
      const existing = await users.findOne(
        { email },
        { projection: { _id: 1 } },
      );

      if (purpose === "register" && existing) {
        return NextResponse.json(
          { error: "An account with that email already exists. Try signing in." },
          { status: 409 },
        );
      }
      if ((purpose === "login" || purpose === "reset") && !existing) {
        return NextResponse.json(
          { error: "No account found for that email address." },
          { status: 404 },
        );
      }
    }

    const result = await requestOtp({ email, purpose });
    if (!result.ok) {
      return NextResponse.json(
        {
          error: result.error,
          retryAfterSeconds: result.retryAfterSeconds,
        },
        { status: result.status || 400 },
      );
    }

    return NextResponse.json({
      ok: true,
      expiresInSeconds: result.expiresInSeconds,
      cooldownSeconds: result.cooldownSeconds,
    });
  } catch (error) {
    console.error(
      "OTP send failed.",
      error instanceof Error ? error.message : "Unknown error",
    );
    return NextResponse.json(
      {
        error:
          "Could not send the verification email. Check the Brevo configuration and try again.",
      },
      { status: 503 },
    );
  }
}
