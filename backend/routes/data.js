import { Router } from "express";
import { getUsersCollection } from "../lib/mongodb.js";
import { getSession } from "../lib/session.js";
import { cleanUserData } from "../lib/user-data.js";

const router = Router();

router.put("/", async (req, res) => {
  const session = await getSession(req);
  if (!session) {
    return res.status(401).json({
      error: "Please sign in again to save your data.",
    });
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const data = cleanUserData(req.body.data);
  if (!data) {
    return res.status(400).json({
      error: "The app data is invalid and could not be saved.",
    });
  }

  try {
    const users = await getUsersCollection();
    const result = await users.updateOne(
      { email: session.email },
      { $set: { data, name: data.name, updatedAt: new Date() } },
    );
    if (!result.matchedCount) {
      return res.status(404).json({
        error: "Your account could not be found.",
      });
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error(
      "MongoDB data save failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return res.status(503).json({
      error:
        "The account database is unavailable. Check the MongoDB connection and network access.",
    });
  }
});

export default router;
