import { compare, hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { getUsersCollection } from "../../../../lib/mongodb";
import {
  createSession,
  isSameOrigin,
  setSessionCookie,
} from "../../../../lib/session";
import { isPhone, normalizeEmail } from "../../../../lib/user-data";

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

  const phone = typeof body.phone === "string" ? body.phone : "";
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (!isPhone(phone) || !email || !password || Buffer.byteLength(password, "utf8") > 72) {
    return NextResponse.json(
      { error: "The old phone/password or new email is invalid." },
      { status: 400 },
    );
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
      return NextResponse.json(
        { error: "The old phone number or password is incorrect." },
        { status: 401 },
      );
    }

    const token = await createSession(email);
    const result = await users.updateOne(
      { _id: account._id, email: { $exists: false } },
      { $set: { email, updatedAt: new Date() }, $unset: { phone: "" } },
    );
    if (!result.matchedCount) {
      return NextResponse.json(
        { error: "This account was already migrated. Please sign in with email." },
        { status: 409 },
      );
    }

    const response = NextResponse.json({
      user: { email, name: account.name, data: account.data },
    });
    setSessionCookie(response, token);
    return response;
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json(
        { error: "That email is already in use. Try signing in instead." },
        { status: 409 },
      );
    }
    console.error(
      "MongoDB account migration failed.",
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
