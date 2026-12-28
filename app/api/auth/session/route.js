import { NextResponse } from "next/server";
import { getUsersCollection } from "../../../../lib/mongodb";
import { getSession } from "../../../../lib/session";

export const runtime = "nodejs";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null });

  try {
    const users = await getUsersCollection();
    const account = await users.findOne({ email: session.email });
    if (!account) return NextResponse.json({ user: null });

    return NextResponse.json({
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
    return NextResponse.json(
      {
        error:
          "The account database is unavailable. Check the MongoDB connection and network access.",
      },
      { status: 503 },
    );
  }
}
