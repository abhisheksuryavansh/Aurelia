import crypto from "node:crypto";
import { Router } from "express";
import { isEmailConfigured, sendEmail } from "../lib/email.js";
import { getDatabase } from "../lib/mongodb.js";
import { getSession } from "../lib/session.js";
import { normalizeEmail } from "../lib/user-data.js";

const router = Router();

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

  try {
    const db = await getDatabase();
    await db.collection("support_tickets").insertOne({
      ticketId,
      name,
      email,
      userEmail: session?.email || null,
      subject,
      message,
      status: "open",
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

  if (isEmailConfigured()) {
    const supportInbox = (
      process.env.BREVO_SUPPORT_EMAIL ||
      process.env.BREVO_SENDER_EMAIL ||
      "abhishektech004@gmail.com"
    ).trim();

    sendEmail({
      to: supportInbox,
      subject: `[Aurelia Support ${ticketId}] ${subject}`,
      text: `Ticket: ${ticketId}\nFrom: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
      html: `
        <div style="font-family:'Segoe UI',Arial,sans-serif;background:#0b1612;color:#f4eee2;padding:28px 20px;">
          <div style="max-width:520px;margin:0 auto;background:#11201a;border:1px solid rgba(217,189,134,0.3);border-radius:8px;padding:24px;">
            <div style="font-size:11px;letter-spacing:0.35em;color:#d9bd86;text-transform:uppercase;margin-bottom:10px;">Aurelia 2027 Support</div>
            <h2 style="margin:0 0 12px;color:#f4eee2;">${escapeHtml(subject)}</h2>
            <p style="margin:0 0 6px;color:#cfc7b8;"><strong>Ticket:</strong> ${ticketId}</p>
            <p style="margin:0 0 16px;color:#cfc7b8;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
            <div style="background:#0b1612;border:1px solid rgba(217,189,134,0.22);border-radius:6px;padding:14px;white-space:pre-wrap;color:#f4eee2;line-height:1.5;">${escapeHtml(message)}</div>
          </div>
        </div>
      `.trim(),
    }).catch((err) => {
      console.error("Support notification email failed:", err?.message || err);
    });
  }

  return res.status(201).json({ ok: true, ticketId });
});

export default router;
