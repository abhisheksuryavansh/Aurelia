import { compare, hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { getUsersCollection } from "../../../../lib/mongodb";
import {
  createSession,
  isSameOrigin,
  setSessionCookie,
} from "../../../../lib/session";
import { isPhone } from "../../../../lib/user-data";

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

  const phone = typeof body.phone === "string" ? body.phone : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!isPhone(phone) || !password || Buffer.byteLength(password, "utf8") > 72) {
    return NextResponse.json({ error: "The phone number or password is incorrect." }, { status: 401 });
  }

  try {
    const users = await getUsersCollection();
    const account = await users.findOne({ phone });
    let validPassword = false;
    if (account?.passwordHash) {
      validPassword = await compare(password, account.passwordHash);
    } else {
      await hash(password, 12);
    }
    if (!account || !validPassword) {
      return NextResponse.json({ error: "The phone number or password is incorrect." }, { status: 401 });
    }

    const token = await createSession(phone);
    const response = NextResponse.json({
      user: {
        phone: account.phone,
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
      { error: "Sign-in is temporarily unavailable. Please try again." },
      { status: 503 },
    );
  }
}
