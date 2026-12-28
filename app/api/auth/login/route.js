import { compare, hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { getUsersCollection } from "../../../../lib/mongodb";
import {
  createSession,
  isSameOrigin,
  setSessionCookie,
} from "../../../../lib/session";
import { normalizeEmail } from "../../../../lib/user-data";

export const runtime = "nodejs";

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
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
  if (!email || !password || Buffer.byteLength(password, "utf8") > 72) {
    return NextResponse.json({ error: "The email or password is incorrect." }, { status: 401 });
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
      return NextResponse.json({ error: "The email or password is incorrect." }, { status: 401 });
    }

    const token = await createSession(email);
    const response = NextResponse.json({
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
      "MongoDB sign-in failed.",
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
