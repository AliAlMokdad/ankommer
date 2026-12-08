/* ANKOMMER counter.
   Two public totals shown in the hero: visitors and questions answered by Bjørn.
   Stores the two numbers and a per-day tally only. No IP address, cookie or
   identifier is stored or logged.

   POST /hit/visitors          add one, answer with both totals
   POST /hit/bjorn-questions   add one, answer with both totals
   GET  /counts                both totals, nothing added
*/

const KEYS = ['visitors', 'bjorn-questions'];
const SITES = ['https://ankommer.org', 'https://www.ankommer.org'];
/* Ceiling on what one day can add, far above normal traffic. Past it the
   totals are still answered, just not raised, so a script cannot run them up. */
const DAILY_CAP = { 'visitors': 200, 'bjorn-questions': 400 };

const json = (body, status, origin) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': origin || '*',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff',
  },
});

const readCounts = async (db) => {
  const { results } = await db.prepare('SELECT k, n FROM counters').all();
  const counts = {};
  for (const key of KEYS) counts[key] = 0;
  for (const row of results || []) if (KEYS.includes(row.k)) counts[row.k] = row.n;
  return counts;
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const fromSite = SITES.includes(origin);
    const allow = fromSite ? origin : '*';

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': allow,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Max-Age': '86400',
          'Vary': 'Origin',
        },
      });
    }

    try {
      if (request.method === 'GET' && url.pathname === '/counts') {
        return json({ counts: await readCounts(env.DB) }, 200, allow);
      }

      const hit = url.pathname.match(/^\/hit\/([a-z-]+)$/);
      if (request.method === 'POST' && hit && KEYS.includes(hit[1])) {
        const key = hit[1];
        if (!fromSite) return json({ error: 'forbidden' }, 403, allow);

        let counted = true;
        if (env.HIT_LIMITER) {
          const who = request.headers.get('CF-Connecting-IP') || 'unknown';
          const { success } = await env.HIT_LIMITER.limit({ key: `${key}:${who}` });
          if (!success) counted = false;
        }

        if (counted) {
          const day = new Date().toISOString().slice(0, 10);
          const today = await env.DB
            .prepare('INSERT INTO daily (day, k, n) VALUES (?1, ?2, 1) ON CONFLICT (day, k) DO UPDATE SET n = n + 1 WHERE daily.n < ?3 RETURNING n')
            .bind(day, key, DAILY_CAP[key]).first();
          if (today && today.n === 1) {
            await env.DB.prepare('DELETE FROM daily WHERE day < ?1').bind(day).run();
          }
          // No row back: today's tally is at its ceiling and was left as it is.
          if (!today) {
            counted = false;
          } else {
            await env.DB.prepare('UPDATE counters SET n = n + 1 WHERE k = ?1').bind(key).run();
          }
        }

        const counts = await readCounts(env.DB);
        return json({ count: counts[key], counts, counted }, 200, allow);
      }

      return json({ error: 'not found' }, 404, allow);
    } catch (_) {
      return json({ error: 'unavailable' }, 503, allow);
    }
  },
};
