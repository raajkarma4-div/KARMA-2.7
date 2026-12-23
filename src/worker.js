const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === "/api/health") {
      return json({
        name: env.APP_NAME || "KARMA 2.7",
        status: "online",
        version: "0.1.0",
        chatConfigured: Boolean(env.AI_BASE_URL && env.AI_API_KEY && env.AI_MODEL),
        modes: {
          chat: Boolean(env.AI_BASE_URL && env.AI_API_KEY && env.AI_MODEL),
          coding: Boolean(env.AI_BASE_URL && env.AI_API_KEY && env.AI_MODEL),
          image: false,
          video: false,
          voice: false,
          research: false
        },
        note: "Image, video, voice and research adapters are not configured in this starter."
      });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.AI_BASE_URL || !env.AI_API_KEY || !env.AI_MODEL) {
        return json({
          error: "AI provider is not configured yet.",
          setup: "Add AI_BASE_URL, AI_API_KEY and AI_MODEL as Worker secrets/variables."
        }, 503);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Request body must be valid JSON." }, 400);
      }

      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (!messages.length || messages.length > 30) {
        return json({ error: "Send between 1 and 30 messages." }, 400);
      }

      const safeMessages = messages
        .filter(m => m && ["system", "user", "assistant"].includes(m.role))
        .map(m => ({ role: m.role, content: String(m.content || "").slice(0, 12000) }));

      try {
        const base = env.AI_BASE_URL.replace(/\/+$/, "");
        const upstream = await fetch(`${base}/chat/completions`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.AI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: env.AI_MODEL,
            messages: safeMessages,
            temperature: 0.7,
            max_tokens: 1200
          })
        });

        const raw = await upstream.text();
        if (!upstream.ok) {
          return json({ error: "AI provider returned an error.", providerStatus: upstream.status,
            detail: raw.slice(0, 1200) }, 502);
        }

        let data;
        try { data = JSON.parse(raw); } catch {
          return json({ error: "AI provider returned an unreadable response." }, 502);
        }

        const answer = data?.choices?.[0]?.message?.content;
        if (!answer) return json({ error: "No answer returned by the configured model." }, 502);
        return json({ answer, model: data.model || env.AI_MODEL });
      } catch (err) {
        return json({ error: "Could not reach the AI provider.", detail: String(err).slice(0, 500) }, 502);
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "API route not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
