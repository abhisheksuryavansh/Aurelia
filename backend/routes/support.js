import crypto from "node:crypto";
import { Router } from "express";
import { generateAiCoachReply } from "../lib/ai-providers.js";
import { getDatabase } from "../lib/mongodb.js";
import { getSession } from "../lib/session.js";
import { normalizeEmail } from "../lib/user-data.js";

const router = Router();

const SUPPORT_SYSTEM_PROMPT = `You are "Aurelia Customer Support AI", the official, polite, and helpful support specialist for Aurelia 2027 (The Habit Tracker).
Language rule: Always reply in clear, professional English by default. If the user writes in Hindi, Hinglish, or another language, reply in that same language.
Keep answers concise, accurate, and step-by-step (2-5 sentences).

Product Knowledge (use only accurate facts):
- Account & OTP: Sign up and password reset use a 6-digit email verification code (OTP) valid for 10 minutes. If not received, check Spam/Junk or wait 60 seconds to resend. Passwords must be 8-72 bytes.
- Data Sync: Habits, tasks, marks, and notes are saved automatically to the user's Aurelia account in the cloud.
- Same-Day Lock: For accountability, tasks can only be marked Done (✓) or Missed (✕) on the current day (today). Past days and future days are locked.
- Theme (Dark / Light): Users can switch between Dark and Light mode anytime inside Profile -> Theme.
- Android App & Updates: Users can download the Android APK from the "Download My App" button on the website or Profile menu. App updates are delivered automatically over-the-air (OTA) when reopening the app.
- Reminders & Calendar: Users can set reminder times on any task, enable in-app alerts in Profile, or export a calendar (.ics) file on the website.
- Never share any personal/admin email addresses or internal server details.`;

async function getSupportAiResponse(messages) {
  try {
    const { raw, provider } = await generateAiCoachReply(SUPPORT_SYSTEM_PROMPT, messages);
    const trimmed = String(raw || "").trim();
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : trimmed;
    try {
      const parsed = JSON.parse(candidate);
      const txt = parsed && (parsed.reply || parsed.response || parsed.answer || parsed.message);
      if (typeof txt === "string" && txt.trim()) {
        return { reply: txt.trim(), provider };
      }
    } catch {
      // Plain text response is expected for support
    }
    return { reply: trimmed || "Thank you for contacting Aurelia Support. Please try refreshing or restarting the app, and let me know if you need more help!", provider };
  } catch (err) {
    console.warn("Support AI fallback:", err?.message || err);
    return {
      reply:
        "Thank you for reaching out to Aurelia Support! Your ticket has been logged. For quick fixes: check your Spam folder for OTPs (valid 10 min), switch Dark/Light mode in Profile, and note that tasks can only be marked on the current day.",
      provider: "Aurelia Support",
    };
  }
}

router.post("/", async (req, res) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  const session = await getSession(req).catch(() => null);
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const email = normalizeEmail(req.body.email || session?.email || "");
  const subject =
    typeof req.body.subject === "string" ? req.body.subject.trim() : "";
  const message =
    typeof req.body.message === "string" ? req.body.message.trim() : "";

  if (!name || name.length > 60) {
    return res.status(400).json({ error: "Please enter your name (max 60 characters)." });
  }
  if (!email) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (subject.length < 2 || subject.length > 120) {
    return res.status(400).json({ error: "Please enter a subject (2–120 characters)." });
  }
  if (message.length < 5 || message.length > 2000) {
    return res.status(400).json({ error: "Please enter a message (5–2000 characters)." });
  }

  const ticketId = `AUR-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const promptMsg = `Ticket ${ticketId}\nUser: ${name}\nSubject: ${subject}\nIssue: ${message}`;
  const { reply: aiReply, provider } = await getSupportAiResponse([
    { role: "user", content: promptMsg },
  ]);

  try {
    const db = await getDatabase();
    await db.collection("support_tickets").insertOne({
      ticketId,
      name,
      email,
      userEmail: session?.email || null,
      subject,
      message,
      aiReply,
      aiProvider: provider,
      status: "answered_by_ai",
      createdAt: new Date(),
    });
  } catch (error) {
    console.error(
      "MongoDB support ticket save failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return res.status(503).json({
      error: "Support service is temporarily unavailable. Please try again shortly.",
    });
  }

  return res.status(201).json({ ok: true, ticketId, aiReply, provider });
});

router.post("/chat", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1000) {
    return res.status(400).json({ error: "Please enter a message (1–1000 characters)." });
  }
  const history = Array.isArray(body.history)
    ? body.history
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string" &&
            m.content.trim(),
        )
        .slice(-8)
        .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 600) }))
    : [];

  const { reply, provider } = await getSupportAiResponse([
    ...history,
    { role: "user", content: message },
  ]);

  return res.json({ reply, provider });
});

export default router;
