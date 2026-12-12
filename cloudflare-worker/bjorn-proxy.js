/**
 * ANKOMMER Bjorn chatbot proxy (Cloudflare Worker)
 *
 * Why this exists: hides provider API keys from the client. The browser
 * never sees the key, it talks to the Worker, and the Worker talks to AI
 * providers.
 *
 * Security:
 *   - Origin allowlist, only requests from the deployed site work
 *   - Rate limit per IP: 20 a minute on the platform limiter, 60 an hour in memory
 *   - Provider secrets stay in Worker bindings and secrets, never in source
 *
 * How to deploy: see DEPLOY.md in this folder.
 */

const ALLOWED_ORIGINS = [
  'https://ankommer.org',            // production
  'https://www.ankommer.org',        // www to apex, kept just in case
  'https://alialmokdad.github.io',   // legacy GH Pages URL, still works
  'http://localhost:3456',           // local dev
  'http://localhost:8080',
  'http://127.0.0.1:3456'
];

const RATE_LIMIT_PER_HOUR = 60;

// Cloudflare Workers AI is the primary engine. Client model input is ignored
// for this path so Bjorn always uses the intended Llama model.
const CLOUDFLARE_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

// Pin the fallback model server-side to the allowed Groq set, regardless of
// client input, so callers cannot request arbitrary models under the account key.
const ALLOWED_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
const HOUR_MS = 60 * 60 * 1000;

// In-memory bucket, resets when the Worker restarts. Good enough for free tier.
// If persistent rate limiting is needed later, use Cloudflare KV or Durable Objects.
const rateLimitBucket = new Map();

// The site's chat sends one system prompt of about 25,000 characters, at most 16 earlier turns,
// messages typed into boxes capped at 2,000 and 4,000 characters, and asks for 1,024 tokens.
// These limits sit well above that and stop anything larger reaching the models.
const MAX_BODY_CHARS = 300000;
const MAX_MESSAGES = 40;
const MAX_SYSTEM_CHARS = 60000;
const MAX_MESSAGE_CHARS = 12000;
const MAX_TOTAL_CHARS = 150000;
const MAX_TOKENS = 2048;
const ROLES = ['system', 'user', 'assistant'];

// What callers are told when a provider fails. Provider details stay on the server.
const BUSY_MESSAGE = 'Rate limit reached. Please wait a minute and try again.';
const DOWN_MESSAGE = 'The assistant is unavailable right now. Please try again shortly.';

// Returns a request body the providers can be given, or null when it is not one.
function cleanBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { messages } = body;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return null;
  let total = 0;
  let systems = 0;
  for (const m of messages) {
    if (!m || typeof m !== 'object' || !ROLES.includes(m.role) || typeof m.content !== 'string') return null;
    if (m.role === 'system' && ++systems > 1) return null;
    if (m.content.length > (m.role === 'system' ? MAX_SYSTEM_CHARS : MAX_MESSAGE_CHARS)) return null;
    total += m.content.length;
  }
  if (total > MAX_TOTAL_CHARS) return null;
  return {
    model: body.model,
    stream: body.stream === true,
    messages: messages.map(m => ({ role: m.role, content: m.content })),
    max_tokens: Number.isFinite(body.max_tokens) ? Math.min(Math.max(1, Math.floor(body.max_tokens)), MAX_TOKENS) : undefined,
    temperature: Number.isFinite(body.temperature) ? Math.min(Math.max(0, body.temperature), 1) : undefined
  };
}

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function rateLimited(ip) {
  const now = Date.now();
  const bucket = rateLimitBucket.get(ip) || { count: 0, resetAt: now + HOUR_MS };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + HOUR_MS;
  }
  bucket.count++;
  rateLimitBucket.set(ip, bucket);
  return bucket.count > RATE_LIMIT_PER_HOUR;
}

function jsonResponse(payload, status, origin) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) }
  });
}

function errorResponse(message, status, origin) {
  return jsonResponse({ error: { message } }, status, origin);
}

function openAiResponse(content, origin) {
  return jsonResponse({
    choices: [
      {
        index: 0,
        message: {
          role: 'assistant',
          content
        },
        finish_reason: 'stop'
      }
    ],
    model: CLOUDFLARE_MODEL
  }, 200, origin);
}

function sseHeaders(origin) {
  return {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    ...corsHeaders(origin)
  };
}

function sseTextResponse(content, origin) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ response: content })}\n\n`));
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    }
  });
  return new Response(stream, { status: 200, headers: sseHeaders(origin) });
}

function sseErrorResponse(message, origin) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`));
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    }
  });
  return new Response(stream, { status: 200, headers: sseHeaders(origin) });
}

async function runCloudflareAi(body, env) {
  const out = await env.AI.run(CLOUDFLARE_MODEL, {
    messages: body.messages,
    max_tokens: body.max_tokens ?? 1024,
    temperature: body.temperature ?? 0.7
  });

  if (out && typeof out.response === 'string' && out.response.trim() !== '') {
    return out.response;
  }

  return null;
}

async function runCloudflareAiStream(body, env) {
  const stream = await env.AI.run(CLOUDFLARE_MODEL, {
    messages: body.messages,
    max_tokens: body.max_tokens ?? 1024,
    temperature: Math.min(body.temperature ?? 0.5, 0.7),
    stream: true
  });

  if (!stream || typeof stream.getReader !== 'function') {
    throw new Error('Cloudflare stream unavailable');
  }

  return stream;
}

async function runGroqFallbackText(body, env) {
  if (!env.GROQ_API_KEY) {
    throw new Error(DOWN_MESSAGE);
  }

  const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: ALLOWED_MODELS.includes(body.model) ? body.model : DEFAULT_GROQ_MODEL,
      messages: body.messages,
      temperature: body.temperature ?? 0.7,
      max_tokens: body.max_tokens ?? 1024,
      stream: false
    })
  });

  const text = await groqRes.text();
  let data = {};
  try { data = JSON.parse(text); } catch (_) {}

  if (!groqRes.ok) {
    throw new Error(groqRes.status === 429 ? BUSY_MESSAGE : DOWN_MESSAGE);
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Groq fallback returned an empty response.');
  }

  return content;
}

async function runGroqFallback(body, env, origin) {
  if (!env.GROQ_API_KEY) {
    return errorResponse(DOWN_MESSAGE, 502, origin);
  }

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: ALLOWED_MODELS.includes(body.model) ? body.model : DEFAULT_GROQ_MODEL,
        messages: body.messages,
        temperature: body.temperature ?? 0.7,
        max_tokens: body.max_tokens ?? 1024,
        stream: false
      })
    });

    if (!groqRes.ok) {
      return groqRes.status === 429 ? errorResponse(BUSY_MESSAGE, 429, origin) : errorResponse(DOWN_MESSAGE, 502, origin);
    }
    const text = await groqRes.text();
    return new Response(text, {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) }
    });
  } catch (_) {
    return errorResponse(DOWN_MESSAGE, 502, origin);
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    // Preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    // Only POST chat completions
    if (request.method !== 'POST') {
      return errorResponse('Only POST allowed', 405, origin);
    }

    // Origin allowlist
    if (!ALLOWED_ORIGINS.includes(origin)) {
      return errorResponse('Origin not allowed', 403, origin);
    }

    // Per-IP rate limit
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (rateLimited(ip)) {
      return errorResponse(BUSY_MESSAGE, 429, origin);
    }
    // The platform limiter is shared across Worker instances, unlike the bucket above.
    if (env.CHAT_LIMITER) {
      try {
        const { success } = await env.CHAT_LIMITER.limit({ key: ip });
        if (!success) return errorResponse(BUSY_MESSAGE, 429, origin);
      } catch (_) {}
    }

    // Validate body
    if (Number(request.headers.get('Content-Length')) > MAX_BODY_CHARS * 4) {
      return errorResponse('Request too large', 413, origin);
    }
    let body;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY_CHARS) return errorResponse('Request too large', 413, origin);
      body = JSON.parse(raw);
    } catch (_) {
      return errorResponse('Invalid JSON body', 400, origin);
    }

    body = cleanBody(body);
    if (!body) {
      return errorResponse('A messages array of a reasonable size is required', 400, origin);
    }

    if (body.stream === true) {
      try {
        const stream = await runCloudflareAiStream(body, env);
        return new Response(stream, { status: 200, headers: sseHeaders(origin) });
      } catch (_) {
        try {
          const content = await runGroqFallbackText(body, env);
          return sseTextResponse(content, origin);
        } catch (fallbackErr) {
          return sseErrorResponse(fallbackErr?.message === BUSY_MESSAGE ? BUSY_MESSAGE : DOWN_MESSAGE, origin);
        }
      }
    }

    // Primary path: Cloudflare Workers AI with Llama 3.3 70B.
    try {
      const content = await runCloudflareAi(body, env);
      if (content) {
        return openAiResponse(content, origin);
      }
    } catch (_) {
      // Fall through to Groq fallback.
    }

    return runGroqFallback(body, env, origin);
  }
};
