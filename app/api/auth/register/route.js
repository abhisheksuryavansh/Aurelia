import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { isEmailConfigured } from "../../../../lib/email";
import { getUsersCollection } from "../../../../lib/mongodb";
import { isValidOtpCode, verifyOtp } from "../../../../lib/otp";
import {
  createSession,
  isSameOrigin,
  setSessionCookie,
} from "../../../../lib/session";
import { cleanUserData, normalizeEmail } from "../../../../lib/user-data";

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
  const password = typeof body.password === "string" ? body.password : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const otpCode = typeof body.otpCode === "string" ? body.otpCode.trim() : "";
  if (
    !email ||
    Buffer.byteLength(password, "utf8") < 8 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    !name ||
    name.length > 30
  ) {
    return NextResponse.json(
      { error: "Enter a valid email address, name, and password of 8–72 bytes." },
      { status: 400 },
    );
  }

  if (isEmailConfigured() || otpCode) {
    if (!isValidOtpCode(otpCode)) {
      return NextResponse.json(
        { error: "Please enter the 6-digit verification code sent to your email." },
        { status: 400 },
      );
    }
    const otpResult = await verifyOtp({ email, purpose: "register", code: otpCode });
    if (!otpResult.ok) {
      return NextResponse.json(
        { error: otpResult.error },
        { status: otpResult.status || 400 },
      );
    }
  }

  const data = body.data
    ? cleanUserData(body.data)
    : { name, photo: "", tasks: [], marks: {}, notes: {} };
  if (!data) {
    return NextResponse.json(
      { error: "The existing app data could not be migrated." },
      { status: 400 },
    );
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

    const response = NextResponse.json({ user: { email, name, data } }, { status: 201 });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json(
        { error: "That account could not be created. Try signing in instead." },
        { status: 409 },
      );
    }
    console.error(
      "MongoDB account registration failed.",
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
