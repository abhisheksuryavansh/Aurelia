const COOLDOWN_RATE_LIMIT_MS = 60 * 1000;
const COOLDOWN_QUOTA_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 22000;

const providerState = {
  gemini: { cooldownUntil: 0, requests: 0, lastUsedAt: 0 },
  chatgpt: { cooldownUntil: 0, requests: 0, lastUsedAt: 0 },
  grok: { cooldownUntil: 0, requests: 0, lastUsedAt: 0 },
  openrouter: { cooldownUntil: 0, requests: 0, lastUsedAt: 0 },
};

let rrCursor = 0;

function getKeys() {
  return {
    gemini: (process.env.gemini_api_key || process.env.GEMINI_API_KEY || "").trim(),
    chatgpt: (process.env.chatgpt_api_key || process.env.OPENAI_API_KEY || "").trim(),
    grok: (process.env.grok_api_key || process.env.XAI_API_KEY || "").trim(),
    openrouter: (process.env.open_router_api_key || process.env.OPENROUTER_API_KEY || "").trim(),
  };
}

function markCooldown(id, status, message = "") {
  const isQuota =
    status === 402 ||
    /quota|insufficient|billing|credit|exceeded/i.test(message);
  providerState[id].cooldownUntil =
    Date.now() + (isQuota ? COOLDOWN_QUOTA_MS : COOLDOWN_RATE_LIMIT_MS);
}

/**
 * Selects provider order:
 * 1. Prefer Gemini first when healthy.
 * 2. When Gemini hits a rate/quota limit (or fails), load-balance across ChatGPT, Grok, and OpenRouter.
 * 3. Always include remaining configured providers as fallbacks.
 */
function getOrderedProviders() {
  const keys = getKeys();
  const now = Date.now();
  const configured = ["gemini", "chatgpt", "grok", "openrouter"].filter(
    (id) => Boolean(keys[id]),
  );
  if (!configured.length) return [];

  const healthy = configured.filter((id) => providerState[id].cooldownUntil <= now);
  const cooling = configured
    .filter((id) => providerState[id].cooldownUntil > now)
    .sort((a, b) => providerState[a].cooldownUntil - providerState[b].cooldownUntil);

  // If Gemini is healthy, prefer Gemini first, then load-balance the rest
  if (healthy.includes("gemini")) {
    const others = healthy.filter((id) => id !== "gemini");
    const rotated = others.length
      ? others.map((_, i) => others[(i + rrCursor) % others.length])
      : [];
    return ["gemini", ...rotated, ...cooling];
  }

  // Gemini is on cooldown -> load-balance across healthy fallback models
  if (healthy.length) {
    const rotated = healthy.map((_, i) => healthy[(i + rrCursor) % healthy.length]);
    rrCursor = (rrCursor + 1) % healthy.length;
    return [...rotated, ...cooling];
  }

  return cooling;
}

async function callGemini(apiKey, systemPrompt, messages) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 700,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `Gemini HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  if (!text) throw new Error("Empty Gemini response");
  return text;
}

async function callOpenAICompatible({ url, apiKey, model, extraHeaders = {}, systemPrompt, messages }) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 700,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  const text = data?.choices?.[0]?.message?.content || "";
  if (!text) throw new Error("Empty model response");
  return text;
}

const PROVIDER_LABELS = {
  gemini: "Gemini",
  chatgpt: "ChatGPT",
  grok: "Grok",
  openrouter: "OpenRouter",
};

export async function generateAiCoachReply(systemPrompt, messages) {
  const keys = getKeys();
  const order = getOrderedProviders();
  if (!order.length) {
    throw new Error("No AI API keys are configured on the server.");
  }

  let lastError = null;
  for (const id of order) {
    try {
      providerState[id].requests += 1;
      providerState[id].lastUsedAt = Date.now();
      let raw = "";
      if (id === "gemini") {
        raw = await callGemini(keys.gemini, systemPrompt, messages);
      } else if (id === "chatgpt") {
        raw = await callOpenAICompatible({
          url: "https://api.openai.com/v1/chat/completions",
          apiKey: keys.chatgpt,
          model: "gpt-4o-mini",
          systemPrompt,
          messages,
        });
      } else if (id === "grok") {
        raw = await callOpenAICompatible({
          url: "https://api.x.ai/v1/chat/completions",
          apiKey: keys.grok,
          model: "grok-3-mini",
          systemPrompt,
          messages,
        });
      } else if (id === "openrouter") {
        raw = await callOpenAICompatible({
          url: "https://openrouter.ai/api/v1/chat/completions",
          apiKey: keys.openrouter,
          model: "openrouter/auto",
          extraHeaders: { "X-Title": "Aurelia AI Coach" },
          systemPrompt,
          messages,
        });
      }
      return { raw, provider: PROVIDER_LABELS[id] };
    } catch (err) {
      lastError = err;
      const status = err?.status || 0;
      const msg = err?.message || "";
      console.warn(`AI provider ${id} failed (${status}): ${msg}`);
      if (status === 429 || status === 402 || status === 503 || /rate|limit|quota|credit/i.test(msg)) {
        markCooldown(id, status, msg);
      } else {
        providerState[id].cooldownUntil = Date.now() + 20 * 1000;
      }
    }
  }

  throw lastError || new Error("All AI providers failed.");
}
