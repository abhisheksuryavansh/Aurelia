import { NextResponse } from "next/server";
import { getUsersCollection } from "../../../lib/mongodb";
import { getSession, isSameOrigin } from "../../../lib/session";
import { cleanUserData } from "../../../lib/user-data";

export const runtime = "nodejs";

export async function PUT(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Request could not be verified." }, { status: 403 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in again to save your data." }, { status: 401 });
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

  const data = cleanUserData(body.data);
  if (!data) {
    return NextResponse.json({ error: "The app data is invalid and could not be saved." }, { status: 400 });
  }

  try {
    const users = await getUsersCollection();
    const result = await users.updateOne(
      { email: session.email },
      { $set: { data, name: data.name, updatedAt: new Date() } },
    );
    if (!result.matchedCount) {
      return NextResponse.json({ error: "Your account could not be found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      "MongoDB data save failed.",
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
