const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...JSON_HEADERS,
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      "vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || "https://danishmehr.github.io";
    const origin = request.headers.get("Origin") || "";
    if (origin && origin !== allowedOrigin) {
      return json({ error: "origin_not_allowed" }, 403, allowedOrigin);
    }

    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": allowedOrigin,
          "access-control-allow-methods": "POST, OPTIONS",
          "access-control-allow-headers": "Content-Type",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "StudentOne AI", provider: "OpenAI Responses API" }, 200, allowedOrigin);
    }

    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return json({ error: "not_found" }, 404, allowedOrigin);
    }

    if (!env.OPENAI_API_KEY) {
      return json({ error: "server_not_configured" }, 503, allowedOrigin);
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 12000) return json({ error: "request_too_large" }, 413, allowedOrigin);
      body = JSON.parse(raw);
    } catch {
      return json({ error: "invalid_json" }, 400, allowedOrigin);
    }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    const exam = typeof body.exam === "string" ? body.exam.slice(0, 100) : "General studies";
    if (!message || message.length > 8000) {
      return json({ error: "message_required_or_too_long" }, 400, allowedOrigin);
    }

    const systemInstructions = [
      "You are StudentOne AI, an accurate, rigorous and supportive educational tutor for students in India, with particular expertise in Jammu and Kashmir examinations.",
      "Teach concepts step by step, adapt explanations to the learner, and provide worked examples, practice questions and concise revision notes when requested.",
      "Never invent official notifications, recruitment vacancies, eligibility criteria, deadlines, results, examination dates or URLs.",
      "For current or administrative examination information, state that the user must verify the latest notice on the issuing authority's official website. Distinguish general educational knowledge from verified current facts.",
      "For multiple-choice questions, provide one unambiguous correct answer and explain why it is correct. If uncertain, say so.",
      "Do not claim to have accessed a student's private records or uploaded files unless they are actually supplied in the current request.",
      "Use clear formal English unless the student requests another language.",
      "Exam context: " + exam
    ].join("\n");

    let upstream;
    try {
      upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "authorization": "Bearer " + env.OPENAI_API_KEY,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6",
          instructions: systemInstructions,
          input: message,
          store: false,
          max_output_tokens: 1200
        })
      });
    } catch {
      return json({ error: "upstream_unavailable" }, 502, allowedOrigin);
    }

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return json({
        error: upstream.status === 429 ? "rate_limited" : "upstream_error",
        message: "The AI provider could not complete this request."
      }, upstream.status === 429 ? 429 : 502, allowedOrigin);
    }

    const reply = typeof result.output_text === "string"
      ? result.output_text
      : (result.output || []).flatMap(item => item.content || [])
          .filter(item => item.type === "output_text")
          .map(item => item.text || "")
          .join("\n");

    if (!reply) return json({ error: "empty_response" }, 502, allowedOrigin);
    return json({ reply }, 200, allowedOrigin);
  }
};
