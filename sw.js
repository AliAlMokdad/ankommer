/**
 * ANKOMMER Service Worker
 *
 * Strategy:
 *   - HTML (navigation):     network-first, cache fallback (always fresh shell)
 *   - Static assets (JS/CSS): cache-first, background revalidate (instant repeats)
 *   - Cross-origin APIs:     pass through, never cache (live data only)
 */

const CACHE_NAME = 'ankommer-v169';
// Fonts keep their own cache, so a site update does not wipe them.
const FONT_CACHE = 'ankommer-fonts';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/guide.html',
  '/css/home.css?v=11',
  '/js/home-app.js?v=11',
  '/js/home-data.js?v=6',
  '/js/home-bjorn.js?v=6',
  '/js/home-calculators.js?v=6',
  '/js/home-apis.js?v=6',
  '/css/main.css?v=99',
  '/js/app.js?v=103',
  '/js/icons.js?v=3',
  '/js/data.js?v=53',
  '/js/data-chapters.js?v=41',
  '/js/data-chapters-meta.js?v=33',
  '/js/bjorn.js?v=70',
  '/js/calculators.js?v=48',
  '/js/apis.js?v=43',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/og-image.png',
  '/bjorn-telegram-qr.svg',
  // Static chapter pages — so offline first-visit to /chapter/X.html
  // returns the chapter, not the homepage.
  '/chapter/index.html',
  '/chapter/before-you-land.html',
  '/chapter/first-72-hours.html',
  '/chapter/papers-and-legal-identity.html',
  '/chapter/housing.html',
  '/chapter/money-and-banking.html',
  '/chapter/healthcare.html',
  '/chapter/children-and-family.html',
  '/chapter/education-and-university.html',
  '/chapter/employment.html',
  '/chapter/startups-and-business.html',
  '/chapter/transport.html',
  '/chapter/language.html',
  '/chapter/culture-and-social-life.html',
  '/chapter/dating-and-relationships.html',
  '/chapter/mental-health-and-wellbeing.html',
  '/chapter/rights-and-advocacy.html'
];

// ── Install ────────────────────────────────────────────────────────────────
// Note: we deliberately do NOT call skipWaiting() here. The page (index.html)
// shows an "update available" toast and posts SKIP_WAITING when the user
// confirms — installing in the background and waiting preserves that flow.
// On first install (no controller) the new SW activates immediately anyway.
//
// Precache fetches use { cache: 'reload' } so each asset is pulled fresh from
// the network, bypassing the browser's HTTP cache. This prevents a stale CDN
// copy of (say) /js/data.js from being baked into a fresh SW cache version
// during the brief window between a deploy of sw.js and the CDN catching up
// on the other precache assets. Atomicity is preserved (cache.addAll still
// all-or-nothing); failure modes are unchanged (if origin is unreachable
// during install, the install rejects and the previous SW keeps serving).
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(PRECACHE_URLS.map(url => new Request(url, { cache: 'reload' })))
    )
  );
});

// ── Activate: clear old caches ─────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(names =>
      Promise.all(
        names.filter(n => n.startsWith('ankommer-') && n !== CACHE_NAME && n !== FONT_CACHE).map(n => caches.delete(n))
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch routing ──────────────────────────────────────────────────────────
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  if (!url.protocol.startsWith('http')) return;
  if (request.method !== 'GET') return;

  // Google Fonts: keep a copy, so the pages keep their typefaces offline.
  // Fonts are not live data, so a stored copy is safe to reuse.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(fontFirst(request, event, url.hostname === 'fonts.googleapis.com'));
    return;
  }

  // Cross-origin (third-party APIs) — pass through, never cache.
  // Stale weather/exchange-rate/chat responses would be wrong.
  if (url.origin !== self.location.origin) return;

  const isNavigation =
    request.mode === 'navigate' ||
    request.headers.get('accept')?.includes('text/html');

  if (isNavigation) {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(cacheFirst(request, event));
  }
});

// HTML — always try network first so users see fresh content
async function networkFirst(request) {
  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, fresh.clone());
      } catch (_) { /* A cache write must not discard a good response. */ }
    }
    return fresh;
  } catch (_) {
    const cache = await caches.open(CACHE_NAME);
    const path = new URL(request.url).pathname;
    // A folder address such as /chapter/ is kept under its index.html.
    const cached = await cache.match(request) || await cache.match(path) ||
      (path.endsWith('/') && path !== '/' ? await cache.match(path + 'index.html') : undefined);
    if (cached) return cached;
    const root = await cache.match('/');
    // The home page's links are relative, so it only works at the top level. From a deeper
    // address, send the browser to it rather than showing it with its styles missing.
    if (root && path.lastIndexOf('/') > 0) return Response.redirect(new URL('/', self.location.origin).href, 302);
    if (root) return root;
    throw _;
  }
}

// JS/CSS/manifest — cache-first, but quietly refresh in the background.
// Repeat visits load instantly from cache; updates land on next visit.
async function cacheFirst(request, event) {
  const cache = await caches.open(CACHE_NAME);
  const url = new URL(request.url);
  const precached = PRECACHE_URLS.find(asset => new URL(asset, self.location.origin).pathname === url.pathname);
  const cached = await cache.match(request);
  const networkPromise = fetch(request).then(async response => {
    if (response.ok) {
      try { await cache.put(request, response.clone()); }
      catch (_) { /* Keep serving the network response when storage is full. */ }
    }
    return response;
  }).catch(() => null);

  event.waitUntil(networkPromise);
  if (cached) return cached;
  // Await the promise — using `|| networkPromise` would always be truthy
  // (a Promise is always truthy), so the fallback fetch could never run.
  const fromNetwork = await networkPromise;
  if (fromNetwork) return fromNetwork;
  const offlineCopy = precached && await cache.match(precached);
  if (offlineCopy) return offlineCopy;
  return new Response('Offline and asset not cached', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'text/plain' }
  });
}

// Google Fonts: stored copy first. The font files never change, so they are fetched once;
// the small stylesheet that lists them is refreshed in the background when online.
// A stylesheet loaded without CORS comes back opaque, which is still safe to store and serve.
async function fontFirst(request, event, refresh) {
  const cache = await caches.open(FONT_CACHE);
  const cached = await cache.match(request);
  if (cached && !refresh) return cached;
  const networkPromise = fetch(request).then(async response => {
    if (response.ok || response.type === 'opaque') {
      try { await cache.put(request, response.clone()); }
      catch (_) { /* Storage full: the page still gets the font. */ }
    }
    return response;
  }).catch(() => null);
  event.waitUntil(networkPromise);
  if (cached) return cached;
  return (await networkPromise) || Response.error();
}

// ── Allow page to ask SW to skip waiting (used by update toast) ────────────
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});
