/**
 * Mukhtasar Dental — Gemini X-ray Proxy (Cloudflare Worker)
 * ════════════════════════════════════════════════════════════
 * Purpose: keep the Gemini API key server-side so it never ships
 * inside the PWA. The app POSTs the radiograph + prompt here; the
 * Worker injects the key and forwards to Google.
 *
 * Deploy:
 *   1. Cloudflare Dashboard → Workers & Pages → Create Worker
 *   2. Paste this file, Deploy.
 *   3. Settings → Variables → add a SECRET named GEMINI_API_KEY
 *      (get the key from https://aistudio.google.com/apikey)
 *   4. Settings → Variables → add ALLOWED_ORIGINS (comma list),
 *      e.g. "https://mukhtasar-dental.pages.dev"
 *   5. Copy the Worker URL into the app:
 *      Settings → 🤖 AI → "Worker proxy URL"
 *
 * The app sends: { model, systemInstruction, contents, generationConfig }
 * The Worker forwards to: /v1beta/models/{model}:generateContent?key=...
 */

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = corsHeaders(origin, env);

    // Preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    if (request.method !== "POST") {
      return json({ error: "Method not allowed" }, 405, cors);
    }
    if (!env.GEMINI_API_KEY) {
      return json({ error: "Server missing GEMINI_API_KEY" }, 500, cors);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400, cors);
    }

    // Sanitize model name (allow only safe chars)
    const model = String(body.model || "gemini-2.0-flash").replace(/[^a-zA-Z0-9.\-]/g, "");

    // Rebuild the payload Google expects (strip our extra `model` field)
    const payload = {
      systemInstruction: body.systemInstruction,
      contents: body.contents,
      generationConfig: body.generationConfig || { temperature: 0.2, maxOutputTokens: 800 },
    };

    const url = `${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent?key=${env.GEMINI_API_KEY}`;

    let upstream;
    try {
      upstream = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      return json({ error: "Upstream fetch failed", detail: String(e) }, 502, cors);
    }

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  },
};

function corsHeaders(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "*")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const allow = allowed.includes("*") || allowed.includes(origin) ? (origin || "*") : allowed[0] || "*";
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(obj, status, extra) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...(extra || {}), "Content-Type": "application/json" },
  });
}
