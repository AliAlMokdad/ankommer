/**
 * ANKOMMER — SEO build script
 *
 * Reads CHAPTERS from js/data.js and writes one indexable static
 * HTML page per chapter, plus a sitemap.xml covering everything.
 *
 *   node tools/build-seo.js
 *
 * Why: the SPA renders chapters via JS only after openChapter(). To
 * search-engine crawlers the homepage HTML contains zero chapter
 * content, so 95% of the site's value is invisible. These static
 * pages give Google/Bing/Yandex an indexable surface that links
 * back into the live SPA for the interactive experience.
 */

const fs   = require('fs');
const path = require('path');

const ROOT       = path.resolve(__dirname, '..');
const SITE_URL   = 'https://ankommer.org';
const TODAY      = new Date().toISOString().slice(0, 10);

/* ── 1. Load CHAPTERS — concat data.js + data-chapters.js ────── */
function loadChapters() {
  const dataSrc = fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8');
  const chapSrc = fs.readFileSync(path.join(ROOT, 'js', 'data-chapters.js'), 'utf8');
  // Both files declare globals via `const NAME = ...`. Concat them and wrap
  // in a function that returns the bindings — no pollution of Node globals.
  // data-chapters.js assigns window.CHAPTERS (not a top-level const), so provide
  // a window stub and read CHAPTERS off it; TIMELINE_EVENTS is a const in data.js.
  const wrapped = `const window = {};\n${dataSrc}\n${chapSrc}\nreturn { CHAPTERS: window.CHAPTERS, TIMELINE_EVENTS };`;
  return new Function(wrapped)();
}

/* ── 2. URL slug from English title ──────────────────────────── */
function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/* ── 3. HTML escape for attributes/text ──────────────────────── */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}

/* ── 4. Strip HTML tags + normalise whitespace (for meta desc) ── */
function plain(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function teaser(s, max = 170) {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  if (end >= 60) return cut.slice(0, end + 1);
  return cut.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:\u2014\u2013-]+$/, '') + '\u2026';
}

function clip(s, max) {
  if (!s) return '';
  if (s.length <= max) return s;
  return s.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
}

/* ── 5. Render one chapter's HTML body sections ──────────────── */
function renderSections(ch) {
  if (!Array.isArray(ch.sections)) return '';
  return ch.sections.map(sec => {
    const title = (sec.title?.en) || sec.title || '';
    // A warning that starts with its own sign is marked so the page does not add a second one.
    const body  = ((sec.content?.en) || sec.content || '').replace(/class="callout-warning"((?:\s[^>]*)?>(?:\s*<(?:strong|b|em|span)\b[^>]*>)*\s*)(?=\p{Extended_Pictographic})/gu, 'class="callout-warning callout-signed"$1');
    return `
      <section class="ch-section">
        <h2>${esc(title)}</h2>
        <div class="ch-section-body">${body}</div>
      </section>`;
  }).join('\n');
}

/* ── 6. JSON-LD blocks (Article + BreadcrumbList + FAQPage) ──── */
function buildJsonLd(ch, slug, idx, allChapters) {
  const url = `${SITE_URL}/chapter/${slug}.html`;
  const title = ch.title?.en || `Chapter ${idx + 1}`;
  const intro = plain(ch.intro?.en || '');

  // Article: each chapter is a long-form guide article
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": title,
    "description": clip(intro, 200),
    "image": `${SITE_URL}/og-image.png`,
    "datePublished": "2026-05-04",
    "dateModified": ch.lastUpdated ? `${ch.lastUpdated}-01` : TODAY,
    "author": { "@type": "Organization", "name": "ANKOMMER" },
    "publisher": {
      "@type": "Organization",
      "name": "ANKOMMER",
      "logo": { "@type": "ImageObject", "url": `${SITE_URL}/icons/icon-512.png` }
    },
    "mainEntityOfPage": { "@type": "WebPage", "@id": url },
    "inLanguage": "en",
    "isPartOf": {
      "@type": "WebSite",
      "name": "ANKOMMER — Moving to Denmark Guide",
      "url": SITE_URL
    }
  };

  // Breadcrumb: Home → Chapters → This chapter
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
      { "@type": "ListItem", "position": 2, "name": "Chapters", "item": `${SITE_URL}/chapter/` },
      { "@type": "ListItem", "position": 3, "name": title, "item": url }
    ]
  };

  // FAQ: pull section titles + first sentence as Q&A pairs (Google rich result)
  const faqEntities = (ch.sections || []).slice(0, 5).map(sec => {
    const q = sec.title?.en || sec.title;
    const a = clip(plain(sec.content?.en || ''), 300);
    if (!q || !a) return null;
    return {
      "@type": "Question",
      "name": q,
      "acceptedAnswer": { "@type": "Answer", "text": a }
    };
  }).filter(Boolean);
  const faq = faqEntities.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqEntities
  } : null;

  const out = [article, breadcrumb];
  if (faq) out.push(faq);
  return out.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
}

/* ── 7. Cross-link rail (prev / next / all) ──────────────────── */
function buildCrossLinks(idx, slugs, titles) {
  const prev = idx > 0 ? `<a href="/chapter/${slugs[idx-1]}.html" rel="prev"><small><span class="ch-end-arrow" aria-hidden="true">←</span>Previous</small><b>${esc(titles[idx-1])}</b></a>` : '<span></span>';
  const next = idx < slugs.length-1 ? `<a href="/chapter/${slugs[idx+1]}.html" rel="next" class="ch-nav-next"><small>Next<span class="ch-end-arrow" aria-hidden="true">→</span></small><b>${esc(titles[idx+1])}</b></a>` : '<span></span>';
  return `
    <nav class="ch-nav" aria-label="Chapter navigation">
      <div class="ch-nav-row">
        ${prev}
        ${next}
      </div>
      <a href="/" class="ch-nav-home">All chapters</a>
    </nav>`;
}

/* ── 8. Render full chapter HTML page ────────────────────────── */
function renderChapter(ch, idx, slug, slugs, titles) {
  const stylesheet = fs.readFileSync(path.join(ROOT, 'css/main.css'), 'utf8');
  const tokens = stylesheet.slice(stylesheet.indexOf(':root {'), stylesheet.indexOf('/* RTL support'));
  const shell = fs.readFileSync(path.join(ROOT, 'guide.html'), 'utf8');
  const sprite = shell.match(/<svg xmlns="http:\/\/www.w3.org\/2000\/svg" class="icon-sprite"[\s\S]*?<\/svg>/)[0];
  const fontUrl = shell.match(/<link href="(https:\/\/fonts.googleapis.com\/css2[^"]+)"/)[1];

  const title = ch.title?.en || `Chapter ${idx + 1}`;
  const subtitle = ch.subtitle?.en || '';
  const intro = ch.intro?.en || '';
  const introPlain = plain(intro);
  const desc = clip(introPlain, 158);
  const url = `${SITE_URL}/chapter/${slug}.html`;
  const sectionsHtml = renderSections(ch);
  const jsonld = buildJsonLd(ch, slug, idx, slugs);
  const crosslinks = buildCrossLinks(idx, slugs, titles);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<script>
try {
  var theme = localStorage.getItem('ankommer_theme') || localStorage.getItem('ankommer-theme');
  if (!theme) theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
} catch (e) {}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fontUrl}">
<script defer src="/js/icons.js?v=3"></script>
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.open-meteo.com https://open.er-api.com https://ankommer-bjorn-proxy.ankommer.workers.dev; base-uri 'self'; form-action 'self'; object-src 'none';" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<meta http-equiv="Permissions-Policy" content="camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), accelerometer=(), gyroscope=()" />
<title>${esc(title)} — Moving to Denmark | ANKOMMER</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="keywords" content="${esc(slug.replace(/-/g, ', '))}, Denmark, moving to Denmark, expat Denmark, Denmark guide">
<link rel="canonical" href="${url}">

<!-- Open Graph -->
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)} — Moving to Denmark | ANKOMMER">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE_URL}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta property="og:site_name" content="ANKOMMER">
<meta property="article:section" content="Moving to Denmark">
${ch.lastUpdated ? `<meta property="article:modified_time" content="${ch.lastUpdated}-01T00:00:00Z">` : ''}

<!-- Twitter -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)} | ANKOMMER">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE_URL}/og-image.png">

<!-- Chapter pages are English-only static documents. The localized experience
     lives on the SPA at /?lang=xx, so we emit ONLY self-referential en +
     x-default here. The old per-language #chapter-N fragment URLs were not
     real localized documents and formed an invalid hreflang cluster. -->
<link rel="alternate" hreflang="en" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">

<meta name="theme-color" content="${ch.color || '#C60C30'}">
<link rel="manifest" href="/manifest.json">
<link rel="icon" href="/icons/icon-192.png">

${jsonld}

<style>
  ${tokens}
  * { box-sizing: border-box; }
  body { margin: 0; font-family: var(--font-body); font-size: var(--fs-read); line-height: var(--lh-body); color: var(--ink); background: var(--page); overflow-wrap: break-word; }
  a { color: var(--accent); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .topbar { position: sticky; top: 0; z-index: 10; min-block-size: calc(var(--bar-h) + var(--sat)); padding-block-start: var(--sat); padding-inline: max(16px, env(safe-area-inset-left)) max(16px, env(safe-area-inset-right)); background: var(--surface); border-bottom: 1px solid var(--line); }
  .topbar-inner { max-width: calc(33 * var(--fs-read)); min-block-size: var(--bar-h); margin: 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 4px 16px; flex-wrap: wrap; padding-block: 6px; }
  @media (max-width: 359px) { .topbar { position: static; } } /* two rows here: let the bar scroll away */
  .brand { display: inline-flex; align-items: center; min-block-size: 44px; font-weight: 800; font-size: 20px; letter-spacing: 0.05em; color: var(--ink); }
  .brand-a { color: var(--wm-a); }
  .topbar-cta { display: inline-flex; align-items: center; min-block-size: 44px; background: var(--accent); color: var(--accent-ink) !important; padding: 8px 16px; border-radius: var(--r-pill); font-size: var(--fs-2); font-weight: 600; }
  .topbar-cta:hover { text-decoration: none; opacity: 0.9; }
  main { max-width: calc(33 * var(--fs-read) + 2 * 16px); margin: 0 auto; padding: var(--s-6) 16px var(--s-8); }
  .ch-eyebrow { display: flex; align-items: center; gap: var(--s-3); color: var(--ink-2); font-size: var(--fs-2); font-weight: 500; }
  .ch-eyebrow .ch-icon { width: 40px; height: 40px; flex: 0 0 40px; color: var(--accent); }
  h1, h2 { font-family: var(--font-display); }
  h1 { margin: var(--s-4) 0 0; font-size: min(var(--fs-6), 11vw); font-weight: 900; line-height: var(--lh-display); letter-spacing: -.015em; text-wrap: balance; }
  .ch-intro { max-width: 34ch; margin: var(--s-4) 0 0; color: var(--ink); font-size: var(--fs-4); line-height: 1.5; text-wrap: pretty; }
  .ch-section { margin: 0; border-bottom: 1px solid var(--line); }
  .ch-intro + .ch-section { margin-top: var(--s-6); border-top: 1px solid var(--line); }
  .ch-section h2 { margin: 0; padding: var(--s-4) 0 var(--s-2); font-size: var(--fs-4); font-weight: 700; line-height: 1.25; text-wrap: balance; }
  .ch-section-body { padding: var(--s-1) 0 var(--s-6); }
  .ch-section-body > * { margin-top: 0; margin-bottom: 0; }
  .ch-section-body > * + * { margin-top: var(--s-4); }
  .ch-section-body :is(ul, ol):not(.step-list) { padding-inline-start: var(--s-5); }
  .ch-section-body li + li { margin-top: var(--s-2); }
  .ch-section-body li::marker { color: var(--ink-2); }
  .ch-section-body a { color: var(--accent); font-weight: 500; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .ch-section-body strong { color: var(--ink); font-weight: 600; }
  .ch-section-body [style*="font-size"] { font-size: inherit !important; }
  .ch-section-body :is(.callout-warning, .callout-info, .callout-success, .callout) { padding: var(--s-4) var(--s-5); border-inline-start: 3px solid var(--accent); border-start-end-radius: var(--r-1); border-end-end-radius: var(--r-1); background: color-mix(in srgb, var(--accent) 8%, transparent); color: var(--ink); }
  .ch-section-body .callout-warning { border-inline-start-color: var(--urgent); background: var(--urgent-wash); }
  .ch-section-body .callout-warning > .icon-leading { margin-inline-end: var(--s-1); color: var(--urgent); }
  .ch-section-body .callout-signed > .icon-leading { display: none; }
  .ch-section-body .step-list { padding: 0; list-style: none; }
  .ch-section-body .step-list > li { position: relative; padding-inline-start: calc(28px + var(--s-3)); }
  .ch-section-body .step-list > li + li { margin-top: var(--s-3); }
  .ch-section-body .step-num { position: absolute; inset-inline-start: 0; top: calc((var(--lh-body) * var(--fs-read) - 28px) / 2); width: 28px; height: 28px; border-radius: var(--r-1); box-shadow: inset 0 0 0 1.5px var(--accent); color: var(--accent); font: 500 var(--fs-2)/28px var(--font-mono); text-align: center; }
  .ch-section-body table { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; font-size: var(--fs-2); line-height: 1.5; }
  .ch-section-body table:focus-visible { outline-offset: -2px; }
  .ch-section-body :is(th, td) { padding-block: 10px; padding-inline: 0 var(--s-3); border-bottom: 1px solid var(--line); text-align: start; vertical-align: top; overflow-wrap: normal; }
  .ch-section-body th { border-bottom-color: var(--line-strong); color: var(--ink-2); font-weight: 600; }
  .ch-section-body .app-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: var(--s-3); }
  .ch-section-body .app-card { padding: var(--s-3); border-radius: var(--r-1); box-shadow: inset 0 0 0 1px var(--line); background: var(--surface); font-size: var(--fs-2); }
  .ch-section-body .app-card-name { font-weight: 700; }
  .ch-section-body .app-card-desc { color: var(--ink-2); }
  .interactive-cta { display: block; margin: var(--s-7) 0 0; padding: var(--s-4) var(--s-5); background: var(--accent); color: var(--accent-ink) !important; border-radius: var(--r-2); text-align: center; font-weight: 600; }
  .interactive-cta:hover { text-decoration: none; opacity: 0.92; }
  .ch-nav { display: grid; gap: var(--s-3); margin: var(--s-7) 0 0; }
  .ch-nav-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-3); }
  .ch-nav-row a { display: grid; align-content: start; gap: 2px; min-height: 64px; padding: var(--s-3) var(--s-4); border-radius: var(--r-1); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink); }
  .ch-nav-row a:hover { box-shadow: inset 0 0 0 1px var(--ink); text-decoration: none; }
  .ch-nav-row .ch-nav-next { text-align: end; }
  .ch-nav-row small { display: flex; align-items: center; gap: var(--s-1); color: var(--ink-2); font-size: var(--fs-2); }
  .ch-nav-row .ch-nav-next small { justify-content: flex-end; }
  .ch-nav-row b { font: 700 var(--fs-3)/1.3 var(--font-display); }
  .ch-nav-row .icon { width: 16px; height: 16px; }
  .ch-nav-home { display: inline-flex; align-items: center; justify-self: start; min-height: 44px; color: var(--ink-2) !important; text-decoration: underline; text-underline-offset: 3px; }
  .footer { max-width: calc(33 * var(--fs-read) + 2 * 16px); margin: 0 auto; padding: var(--s-6) 16px; border-top: 1px solid var(--line); color: var(--ink-2); font-size: var(--fs-2); }
  .footer a { color: var(--ink-2); }
  .icon { display: inline-block; width: 24px; height: 24px; vertical-align: middle; }
  .icon-back { rotate: 180deg; }
  :focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
  @media (forced-colors: active) { :focus-visible { outline-color: Highlight; } }
  @media (max-width: 359px) {
    .ch-nav-row { grid-template-columns: minmax(0, 1fr); }
    .ch-nav-row .ch-nav-next { text-align: start; }
    .ch-nav-row .ch-nav-next small { justify-content: flex-start; }
  }
  @media (min-width: 600px) {
    main, .footer { max-width: calc(33 * var(--fs-read) + 2 * 24px); padding-inline: 24px; }
  }
  @media (min-width: 769px) {
    .ch-section-body table { display: table; width: 100%; }
  }
  @media (min-width: 1024px) {
    main { padding-top: var(--s-8); }
    .ch-eyebrow .ch-icon { width: 48px; height: 48px; flex-basis: 48px; }
    h1 { font-size: var(--fs-7); }
    .ch-intro { max-width: 40ch; }
    .ch-section h2 { padding-top: var(--s-5); font-size: var(--fs-5); }
    .ch-section-body table { font-size: var(--fs-3); }
  }
</style>
</head>
<body>
${sprite}

<header class="topbar">
  <div class="topbar-inner">
    <a href="/" class="brand"><span class="brand-a">A</span>NKOMMER</a>
    <a href="/guide.html#chapter-${idx}" class="topbar-cta">Open interactive guide →</a>
  </div>
</header>

<main>
  <article>
    <div class="ch-eyebrow"><svg class="icon ch-icon" aria-hidden="true" focusable="false"><use href="#c-${idx + 1}"></use></svg><span>Chapter ${idx + 1} · ${esc(subtitle)}</span></div>
    <h1>${esc(title)}</h1>
    <p class="ch-intro">${esc(introPlain)}</p>

    ${sectionsHtml}

    <a class="interactive-cta" href="/guide.html#chapter-${idx}">Read this chapter in the interactive guide — with checklists, tools, and Bjørn AI →</a>

    ${crosslinks}
  </article>
</main>

<footer class="footer">
  <p>ANKOMMER is a free, multilingual guide for newcomers to Denmark. Independent, ad-free.</p>
  <p>Always verify with official Danish authorities. Built by <a href="https://alialmokdad.com/" target="_blank" rel="noopener noreferrer">Ali Al Mokdad</a>.</p>
  <p>© ${new Date().getFullYear()} ANKOMMER · <a href="/">Home</a> · <a href="/sitemap.xml">Sitemap</a></p>
</footer>
<script>
(function () {
  var tables = document.querySelectorAll('.ch-section-body table');
  function mark() {
    tables.forEach(function (t) {
      if (t.scrollWidth > t.clientWidth + 1) t.setAttribute('tabindex', '0'); else t.removeAttribute('tabindex');
    });
  }
  mark();
  addEventListener('resize', mark);
})();
</script>

</body>
</html>
`;
}

/* ── 9. Build sitemap covering everything ────────────────────── */
function buildSitemap(chapterUrls) {
  const langs = ['en','fr','ar','es','da','de','uk','pl','ur','fa'];
  const hreflang = (path) => langs.map(l =>
    `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}/${l === 'en' ? '' : `?lang=${l}`}${path}"/>`
  ).join('\n    ') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/${path}"/>`;

  const homepageEntry = `
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    ${hreflang('')}
  </url>`;

  const hubEntry = `
  <url>
    <loc>${SITE_URL}/chapter/</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}/chapter/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/chapter/"/>
  </url>`;

  const chapterEntries = chapterUrls.map(({ url, slug }) => `
  <url>
    <loc>${url}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${url}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${url}"/>
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${homepageEntry}${hubEntry}
${chapterEntries}
</urlset>
`;
}

/* ── 10. Run ────────────────────────────────────────────────── */
function main() {
  const stylesheet = fs.readFileSync(path.join(ROOT, 'css/main.css'), 'utf8');
  const foundation = stylesheet.slice(stylesheet.indexOf(':root {'), stylesheet.indexOf('/* RTL support'));

  const { CHAPTERS } = loadChapters();
  if (!Array.isArray(CHAPTERS)) {
    console.error('Failed to load CHAPTERS from data.js');
    process.exit(1);
  }

  const outDir = path.join(ROOT, 'chapter');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  // Two-pass: compute slugs first so prev/next links can use them
  const slugs  = CHAPTERS.map(ch => slugify(ch.title?.en || `chapter-${ch.id}`));
  const titles = CHAPTERS.map(ch => ch.title?.en || `Chapter ${ch.id + 1}`);

  // De-duplicate slug collisions
  const seen = new Set();
  slugs.forEach((s, i) => {
    let final = s;
    let n = 2;
    while (seen.has(final)) { final = `${s}-${n++}`; }
    slugs[i] = final;
    seen.add(final);
  });

  const chapterUrls = [];
  CHAPTERS.forEach((ch, i) => {
    const slug = slugs[i];
    const html = renderChapter(ch, i, slug, slugs, titles);
    const fp = path.join(outDir, `${slug}.html`);
    fs.writeFileSync(fp, html, 'utf8');
    chapterUrls.push({ url: `${SITE_URL}/chapter/${slug}.html`, slug });
    console.log(`✓ chapter/${slug}.html (${(html.length/1024).toFixed(1)} KB)`);
  });

  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), buildSitemap(chapterUrls), 'utf8');
  console.log(`✓ sitemap.xml (${chapterUrls.length + 1} URLs)`);

  // Friendly index of all chapters at /chapter/index.html — also helps crawlers
  const indexHtml = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.open-meteo.com https://open.er-api.com https://ankommer-bjorn-proxy.ankommer.workers.dev; base-uri 'self'; form-action 'self'; object-src 'none';" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<title>All Chapters — Moving to Denmark Guide | ANKOMMER</title>
<meta name="description" content="Browse all 16 chapters of the ANKOMMER moving-to-Denmark guide: CPR, MitID, housing, banking, healthcare, work permits, family reunification, and more.">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${SITE_URL}/chapter/">
<style>
${foundation}
body { font: 16px/var(--lh-body) var(--font-body); max-width: 760px; margin: 40px auto; padding: 0 16px; background: var(--page); color: var(--ink); }
h1 { font-family: var(--font-display); font-size: var(--fs-6); }
a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }
li { margin-block: 12px; }
small { font-size: var(--fs-2); color: var(--ink-2); }
:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
</style>
</head><body>
<p><a href="/">← Home</a></p>
<h1>All chapters</h1>
<p>Every chapter of the Moving-to-Denmark guide, indexable and shareable.</p>
<ol>
${CHAPTERS.map((ch, i) => `  <li><a href="/chapter/${slugs[i]}.html">${esc(ch.title?.en || `Chapter ${i + 1}`)}</a> <small>— ${esc(teaser(plain(ch.intro?.en || '')))}</small></li>`).join('\n')}
</ol>
<p><a href="/">Open the interactive guide →</a></p>
</body></html>`;
  fs.writeFileSync(path.join(outDir, 'index.html'), indexHtml, 'utf8');
  console.log('✓ chapter/index.html');

  console.log(`\nDone. ${CHAPTERS.length} chapter pages + sitemap + index.`);
}

main();
