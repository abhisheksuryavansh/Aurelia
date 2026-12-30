import nodemailer from "nodemailer";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const BREVO_SMTP_HOST = "smtp-relay.brevo.com";
const BREVO_SMTP_PORT = 587;

let cachedResolvedSender = null;

function getSender() {
  const email = (
    process.env.BREVO_SENDER_EMAIL ||
    process.env.BREVO_SMTP_USER ||
    ""
  ).trim();
  const name = (process.env.BREVO_SENDER_NAME || "Aurelia 2027").trim();
  return { email, name };
}

async function resolveSender(mode) {
  const configured = getSender();
  if (configured.email) return configured;

  if (mode === "api") {
    if (cachedResolvedSender) return cachedResolvedSender;
    const apiKey = (process.env.BREVO_API_KEY || "").trim();
    const res = await fetch("https://api.brevo.com/v3/senders", {
      headers: { accept: "application/json", "api-key": apiKey },
    });
    if (res.ok) {
      const data = await res.json();
      const active = (data.senders || []).find((s) => s.active && s.email);
      if (active) {
        cachedResolvedSender = {
          email: active.email,
          name: configured.name || active.name || "Aurelia 2027",
        };
        return cachedResolvedSender;
      }
    }
  }
  return configured;
}

export function getBrevoMode() {
  const apiKey = (process.env.BREVO_API_KEY || "").trim();
  const smtpKey = (process.env.BREVO_SMTP_KEY || "").trim();
  const smtpUser = (process.env.BREVO_SMTP_USER || "").trim();

  if (apiKey.startsWith("xkeysib-")) {
    return "api";
  }
  if ((smtpKey || apiKey.startsWith("xsmtpsib-")) && smtpUser) {
    return "smtp";
  }
  return null;
}

export function isEmailConfigured() {
  const mode = getBrevoMode();
  if (mode === "api") return true;
  const sender = getSender();
  return Boolean(mode && sender.email);
}

let cachedTransporter = null;
let cachedTransporterKey = "";

function getSmtpTransporter() {
  const smtpUser = (process.env.BREVO_SMTP_USER || "").trim();
  const smtpPass = (
    process.env.BREVO_SMTP_KEY ||
    process.env.BREVO_API_KEY ||
    ""
  ).trim();

  if (!smtpUser || !smtpPass) {
    throw new Error(
      "Brevo SMTP is not configured. Set BREVO_SMTP_USER and BREVO_SMTP_KEY.",
    );
  }

  const cacheKey = `${smtpUser}:${smtpPass}`;
  if (!cachedTransporter || cachedTransporterKey !== cacheKey) {
    cachedTransporter = nodemailer.createTransport({
      host: BREVO_SMTP_HOST,
      port: BREVO_SMTP_PORT,
      secure: false,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    cachedTransporterKey = cacheKey;
  }
  return cachedTransporter;
}

export async function sendEmail({ to, subject, html, text }) {
  const mode = getBrevoMode();
  const sender = await resolveSender(mode);

  if (!mode || !sender.email) {
    throw new Error(
      "Email service is not configured. Set BREVO_API_KEY (or BREVO_SMTP_USER + BREVO_SMTP_KEY) and BREVO_SENDER_EMAIL.",
    );
  }

  if (mode === "api") {
    const apiKey = (process.env.BREVO_API_KEY || "").trim();
    const response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { name: sender.name, email: sender.email },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      throw new Error(
        `Brevo API error (${response.status}): ${errorBody || response.statusText}`,
      );
    }
    return response.json();
  }

  const transporter = getSmtpTransporter();
  return transporter.sendMail({
    from: `"${sender.name}" <${sender.email}>`,
    to,
    subject,
    text,
    html,
  });
}

const PURPOSE_COPY = {
  register: {
    subject: "Your Aurelia 2027 verification code",
    heading: "Verify your email",
    intro: "Use this one-time code to complete your Aurelia 2027 registration:",
  },
  login: {
    subject: "Your Aurelia 2027 sign-in code",
    heading: "Sign in to Aurelia 2027",
    intro: "Use this one-time code to sign in to your Aurelia 2027 account:",
  },
  reset: {
    subject: "Reset your Aurelia 2027 password",
    heading: "Password reset code",
    intro: "Use this one-time code to reset your Aurelia 2027 password:",
  },
  verify: {
    subject: "Your Aurelia 2027 verification code",
    heading: "Verification code",
    intro: "Use this one-time code to verify your email address:",
  },
};

export async function sendOtpEmail({
  to,
  otp,
  purpose = "verify",
  expiresMinutes = 10,
}) {
  const copy = PURPOSE_COPY[purpose] || PURPOSE_COPY.verify;
  const text = `${copy.intro}\n\n${otp}\n\nThis code expires in ${expiresMinutes} minutes. If you did not request this, you can safely ignore this email.`;
  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#0b1612; color:#f4eee2; padding:32px 20px;">
      <div style="max-width:460px; margin:0 auto; background:#11201a; border:1px solid rgba(217,189,134,0.28); border-radius:8px; padding:28px;">
        <div style="font-size:12px; letter-spacing:0.35em; color:#d9bd86; text-transform:uppercase; margin-bottom:12px;">Aurelia 2027</div>
        <h1 style="font-size:24px; font-weight:500; margin:0 0 12px; color:#f4eee2;">${copy.heading}</h1>
        <p style="font-size:15px; line-height:1.5; color:#cfc7b8; margin:0 0 22px;">${copy.intro}</p>
        <div style="background:#0b1612; border:1px solid rgba(217,189,134,0.45); border-radius:6px; padding:16px; text-align:center; font-size:32px; font-weight:600; letter-spacing:0.3em; color:#d9bd86; margin-bottom:22px;">
          ${otp}
        </div>
        <p style="font-size:13px; line-height:1.5; color:#9e978b; margin:0;">
          This code expires in ${expiresMinutes} minutes. If you did not request this, you can ignore this email.
        </p>
      </div>
    </div>
  `.trim();

  return sendEmail({
    to,
    subject: copy.subject,
    html,
    text,
  });
}
