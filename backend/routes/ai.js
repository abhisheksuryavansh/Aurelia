import { Router } from "express";
import { generateAiCoachReply } from "../lib/ai-providers.js";

const router = Router();
const CATS = ["Wellness", "Movement", "Mind", "Beauty", "Career", "Wealth", "Home"];
const FIRST = "2027-01-01";
const LAST = "2027-12-31";
const isDate = (s) => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s);
const isTime = (s) => typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

function buildSystemPrompt({ userName, today, tasks }) {
  const safeToday = isDate(today) ? today : FIRST;
  const taskLines = tasks.length
    ? tasks
        .slice(0, 60)
        .map(
          (t) =>
            `- id:"${t.id}" | name:"${t.name}" | cat:${t.cat} | repeat:${t.repeat} | time:${t.time || "none"} | todayStatus:${t.doneToday === 1 ? "DONE" : t.doneToday === -1 ? "MISSED" : "PENDING"}`,
        )
        .join("\n")
    : "No tasks yet.";

  return `You are "AI Coach", a helpful, friendly, and smart general-purpose AI assistant inside Aurelia 2027.
You can talk naturally about ANYTHING (general knowledge, daily life, coding, advice, casual chat, etc.) just like a normal AI assistant, AND you can also manage the user's Aurelia tasks when asked.

Tone & Length Rules:
- Keep replies concise, natural, and to the point (1–3 sentences for normal/casual chat; only go longer if the user asks a detailed question).
- For greetings (like "hi", "hello"), simply greet them warmly and ask how you can help today.
- Do NOT mention or list the user's tasks unless they ask about their tasks, routine, or productivity.
- Language rule: Always speak in clear English by default. If the user writes in Hindi, Hinglish, or another language, reply naturally in that same language.

Current date (today): ${safeToday}
User name: ${userName || "Friend"}
User's current tasks (for reference only if asked):
${taskLines}

IMPORTANT: Always respond with a single valid JSON object (no markdown fences needed, though valid JSON only) with this exact schema:
{
  "reply": "Your helpful message to the user",
  "actions": []
}

Supported action objects inside "actions":
1. Create/assign a task:
   { "type": "create_task", "name": "Task title (max 80 chars)", "cat": "Wellness|Movement|Mind|Beauty|Career|Wealth|Home", "repeat": "daily|once|days", "days": [0..6], "start": "${safeToday}", "end": "${LAST}", "time": "HH:MM or empty string", "part": "Day|Night" }
   - Never set "start" earlier than "${safeToday}". If user says "today" or doesn't specify, use "${safeToday}".
   - If time is between 06:00 and 17:59 use part "Day", otherwise if evening/night use "Night".
2. Delete a task:
   { "type": "delete_task", "id": "task_id_if_known", "name": "task name" }
3. Mark a task completed for today:
   { "type": "complete_task", "id": "task_id_if_known", "name": "task name" }
4. Mark a task missed for today:
   { "type": "miss_task", "id": "task_id_if_known", "name": "task name" }
5. Switch app theme/brightness (Dark or Light/Bright mode):
   { "type": "set_theme", "theme": "dark|bright" }
6. Write or update today's daily note ("My note"):
   { "type": "set_note", "note": "Note text (max 600 chars)" }
7. Start or stop the Focus Timer (countdown or stopwatch):
   { "type": "start_timer", "mode": "countdown|stopwatch", "minutes": 25, "seconds": 0 }
   { "type": "stop_timer" }
8. Add steps to today's step counter:
   { "type": "add_steps", "steps": 1000 }
9. Navigate to a page/tab:
   { "type": "navigate", "tab": "today|journal|year|insights|timer" }

Rules:
- Only include actions when the user asks to perform them (add/delete/complete task, change theme, write note, start/stop timer, add steps, or open a page).
- For general coaching, motivation, or questions, return "actions": [].
- You can include multiple actions in one reply if the user asks for multiple tasks.`;
}

function parseAiOutput(raw, today) {
  const safeToday = isDate(today) ? today : FIRST;
  let parsed = null;
  const trimmed = String(raw || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    parsed = JSON.parse(candidate);
  } catch {
    const startIdx = candidate.indexOf("{");
    const endIdx = candidate.lastIndexOf("}");
    if (startIdx !== -1 && endIdx > startIdx) {
      try {
        parsed = JSON.parse(candidate.slice(startIdx, endIdx + 1));
      } catch {
        parsed = null;
      }
    }
  }

  if (!parsed || typeof parsed !== "object") {
    return { reply: trimmed || "I'm here to help with your habits!", actions: [] };
  }

  const reply = typeof parsed.reply === "string" && parsed.reply.trim()
    ? parsed.reply.trim()
    : "Done!";

  const rawActions = Array.isArray(parsed.actions) ? parsed.actions : [];
  const actions = [];

  for (const a of rawActions.slice(0, 10)) {
    if (!a || typeof a !== "object") continue;
    if (a.type === "create_task" && typeof a.name === "string" && a.name.trim()) {
      const start = isDate(a.start) && a.start >= safeToday && a.start <= LAST ? a.start : safeToday;
      const end = isDate(a.end) && a.end >= start && a.end <= LAST ? a.end : LAST;
      const time = isTime(a.time) ? a.time : "";
      const repeat = ["once", "daily", "days"].includes(a.repeat) ? a.repeat : "daily";
      const days = Array.isArray(a.days)
        ? a.days.filter((n) => Number.isInteger(n) && n >= 0 && n < 7)
        : [];
      const part =
        a.part === "Night" || (time && (time < "06:00" || time >= "18:00"))
          ? "Night"
          : "Day";
      actions.push({
        type: "create_task",
        name: a.name.trim().slice(0, 80),
        cat: CATS.includes(a.cat) ? a.cat : "Wellness",
        repeat,
        days,
        start,
        end,
        time,
        part,
      });
    } else if (["delete_task", "complete_task", "miss_task"].includes(a.type)) {
      actions.push({
        type: a.type,
        id: typeof a.id === "string" ? a.id.trim() : "",
        name: typeof a.name === "string" ? a.name.trim().slice(0, 80) : "",
      });
    } else if (a.type === "set_theme" && ["dark", "bright", "light"].includes(String(a.theme || "").toLowerCase())) {
      const th = String(a.theme).toLowerCase() === "dark" ? "dark" : "bright";
      actions.push({ type: "set_theme", theme: th });
    } else if (a.type === "set_note" && typeof a.note === "string") {
      actions.push({ type: "set_note", note: a.note.trim().slice(0, 600) });
    } else if (a.type === "start_timer") {
      const mode = a.mode === "stopwatch" ? "stopwatch" : "countdown";
      const minutes = Math.max(0, Math.min(999, Number(a.minutes) || 0));
      const seconds = Math.max(0, Math.min(59, Number(a.seconds) || 0));
      actions.push({ type: "start_timer", mode, minutes: mode === "countdown" && !minutes && !seconds ? 25 : minutes, seconds });
    } else if (a.type === "stop_timer") {
      actions.push({ type: "stop_timer" });
    } else if (a.type === "add_steps") {
      const steps = Math.max(1, Math.min(100000, Math.round(Number(a.steps) || 0)));
      if (steps > 0) actions.push({ type: "add_steps", steps });
    } else if (a.type === "navigate" && ["today", "journal", "year", "insights", "timer"].includes(a.tab)) {
      actions.push({ type: "navigate", tab: a.tab });
    }
  }

  return { reply, actions };
}

router.post("/chat", async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 1000) {
      return res.status(400).json({ error: "Please enter a message (1–1000 characters)." });
    }

    const today = isDate(body.today) ? body.today : FIRST;
    const userName = typeof body.userName === "string" ? body.userName.slice(0, 40) : "";
    const tasks = Array.isArray(body.tasks) ? body.tasks : [];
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

    const systemPrompt = buildSystemPrompt({ userName, today, tasks });
    const messages = [...history, { role: "user", content: message }];

    const { raw, provider } = await generateAiCoachReply(systemPrompt, messages);
    const { reply, actions } = parseAiOutput(raw, today);

    return res.json({ reply, actions, provider });
  } catch (error) {
    console.error("AI Coach error:", error?.message || error);
    return res.status(503).json({
      error: "AI Coach is temporarily busy across all models. Please try again in a moment.",
    });
  }
});

export default router;
