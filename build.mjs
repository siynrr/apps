// CateLitco (app.siynrr.me) — static site generator.
// Layout and type scale follow playdead.com. No JavaScript is emitted anywhere:
// the menu is CSS-only and every page is plain HTML.
//
//   node build.mjs
//
// Output: index.html, umbrae.html and umbrae/index.html (the game's share link is
// the slashless /umbrae, so that path must answer without a redirect), about/,
// policies/, 404.html and sitemap.xml.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('./apps.json', import.meta.url), 'utf8'));
const site = data.site;
const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const GO = 'https://go.siynrr.me';

// Header icon row. One entry per account that is actually live; add the rest
// here when Sameh sends the URLs. YouTube is linked by channel id so the link
// survives the handle being renamed. Monochrome inline SVG only: no icon font,
// no external requests.
const SOCIALS = [
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/channel/UCYw8elAFzjwEPbdNyujmMzQ',
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
];

function socials() {
  const items = SOCIALS.map(
    (s) => `<a href="${s.href}" rel="noopener" aria-label="${esc(s.name)}" title="${esc(s.name)}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${s.path}"/></svg></a>`
  ).join('\n      ');
  return `<div class="socials">\n      ${items}\n    </div>`;
}

// The stylesheet URL carries a hash of its own contents, so a phone that cached
// last deploy's CSS asks for a URL it has never seen and gets the current file.
const CSSV = (() => {
  const css = readFileSync(new URL('./assets/base.css', import.meta.url), 'utf8');
  let h = 5381;
  for (let i = 0; i < css.length; i++) h = ((h * 33) ^ css.charCodeAt(i)) >>> 0;
  return h.toString(36).slice(0, 8);
})();

// The studio mark (mark 08, "eclipse"): one path for the ring with the disc's
// clearance cut out, one circle for the disc. Inlined so its fill follows the
// bar's colour, and sized in em so it scales with the bar.
const MARK = `<svg class="brand-mark" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false"><g fill="currentColor"><path d="M 623.666 165.397 A 400.000 400.000 0 1 0 768.410 715.425 A 288.000 288.000 0 0 1 559.223 724.647 A 252.000 252.000 0 1 1 437.036 260.337 A 288.000 288.000 0 0 1 623.666 165.397 Z"/><circle cx="652.000" cy="452.000" r="258.000"/></g></svg>`;

// ---------- shell ----------
function bar() {
  return `<nav class="bar">
  <div class="wrap">
    <a class="brand" href="/">${MARK}<span class="wm"><span class="name">${esc(site.name)}</span><span class="tag">${esc(site.tagline)}</span></span></a>
    <div class="item has-sub" tabindex="0">
      <a href="/games/">Games</a>
      <div class="sub">
        <a href="/umbrae">UMBRAE</a>
        <a href="https://humetc.app" rel="noopener">HUMETC</a>
      </div>
    </div>
    <a class="item" href="/about/">About</a>
    <a class="item" href="/policies/">Policies</a>
    ${socials()}
  </div>
</nav>`;
}

function footer() {
  return `<footer>
  <div class="wrap">
    <span>© 2026 ${esc(site.name)}. All rights reserved.</span>
    <a href="/policies/">Policies</a>
  </div>
</footer>`;
}

function head({ title, description, canonical, ogImage = '/assets/img/og-site.jpg', ogImageAlt = 'CateLitco', ogType = 'website', jsonLd = '' }) {
  const origin = `https://${site.domain}`;
  const image = `${origin}${ogImage}`;
  const ld = jsonLd ? `\n<script type="application/ld+json">${jsonLd}</script>` : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="keywords" content="${esc(site.keywords || '')}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${esc(canonical)}">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/oswald.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/base.css?v=${CSSV}">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${esc(ogImageAlt)}">${ld}
</head>`;
}

function page({ title, description, canonical, ogImage, ogImageAlt, ogType, jsonLd, body }) {
  return `${head({ title, description, canonical, ogImage, ogImageAlt, ogType, jsonLd })}
<body>
${bar()}
${body}
${footer()}
</body>
</html>
`;
}

const bySlug = Object.fromEntries(data.apps.map((a) => [a.slug, a]));
const umbrae = bySlug.umbrae;
const humetc = bySlug.humetc;

// ---------- home ----------
const siteLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `https://${site.domain}/#organization`,
      name: 'CateLitco',
      url: GO,
      logo: `https://${site.domain}/assets/icon-umbrae.png`,
      slogan: site.tagline,
      description: site.description500,
    },
    {
      '@type': 'WebSite',
      '@id': `https://${site.domain}/#website`,
      name: site.name,
      url: `https://${site.domain}/`,
      inLanguage: 'en',
      publisher: { '@id': `https://${site.domain}/#organization` },
    },
  ],
});

const home = page({
  title: 'CateLitco — Independent Game Studio',
  description: site.description150,
  canonical: `https://${site.domain}/`,
  ogImage: '/assets/img/og-site.jpg',
  ogImageAlt: 'CateLitco: an independent game studio. Beyond Categories. Into Worlds.',
  jsonLd: siteLd,
  body: `<main>
  <div class="wrap">
    <h1 class="sr-only">CateLitco: an independent game studio</h1>
    <p class="intro">${esc(site.intro)}</p>

    <a class="wide" href="/umbrae">
      <img src="/assets/icon-umbrae.png" width="56" height="56" alt="">
      <span><span class="nm">UMBRAE</span><span class="st">Out now — Android, free, offline</span></span>
    </a>

    <a class="wide" href="https://humetc.app" rel="noopener">
      <img src="/assets/icon-humetc.png" width="56" height="56" alt="">
      <span><span class="nm">HUMETC</span><span class="st">Out now — humetc.app</span></span>
    </a>

    <div class="dev-wrap">
      <h2>In development</h2>
      <div class="dev">
        <a class="tile" href="/jisro/">
          <img src="/assets/icon-jisro-tile.svg" width="44" height="44" alt="">
          <span><span class="nm">Jisro</span><span class="st">Not open for download yet</span></span>
        </a>
        <a class="tile" href="/focusup/">
          <img src="/assets/icon-focusup-256.png" width="44" height="44" alt="">
          <span><span class="nm">FocusUp</span><span class="st">Not released yet</span></span>
        </a>
      </div>
    </div>

    <section class="studio">
      <h2>About CateLitco</h2>
      <p>${esc(site.description500)}</p>
      <p class="studio-line">${esc(site.positioning)} · ${esc(site.industry)} · ${esc(site.tagline)}</p>
    </section>
  </div>
</main>`,
});

// ---------- app pages ----------
function downloadRow(app) {
  if (app.download) {
    // Every store the game is listed on gets its own button in the same row as the
    // APK. The row wraps, so one store or three sit side by side and stack on a
    // phone; adding a listing is a new object in apps.json and nothing else.
    const stores = app.stores || (app.alsoOn ? [app.alsoOn] : []);
    const also = stores.map((s) =>
      `\n      <a class="btn" href="${esc(s.href)}" rel="noopener">${esc(s.label)}<small>${esc(s.note)}</small></a>`).join('');
    const note = app.storesNote ? `\n    <p class="row-note">${esc(app.storesNote)}</p>` : '';
    return `<h2>Download ${esc(app.name)}:</h2>
    <div class="row">
      <a class="btn primary" href="${esc(app.download.href)}" rel="noopener">${esc(app.download.label)}<small>${esc(app.download.note)}</small></a>${also}
    </div>${note}`;
  }
  return `<h2>Download ${esc(app.name)}:</h2>
    <div class="row"><span class="notyet">${esc(app.requirements)}</span></div>`;
}

function clipBlock(app) {
  const v = app.video;
  if (!v) return '';
  // No autoplay: the clip starts only when the visitor presses play. muted and
  // playsinline keep a phone from taking the video full-screen or making noise,
  // preload=metadata keeps the page light, and the poster plus the link inside
  // the element mean the page still reads if the file never loads.
  return `<figure class="clip">
      <video controls muted playsinline preload="metadata" width="${v.width}" height="${v.height}" poster="${esc(v.poster)}">
        <source src="${esc(v.src)}" type="video/mp4">
        <a href="${esc(v.src)}">${esc(v.fallback)}</a>
      </video>
      <figcaption>${esc(v.caption)}</figcaption>
    </figure>`;
}

function shotRow(app) {
  const shots = (app.shots || []).slice(0, 8).map((s) =>
    typeof s === 'string' ? { src: s, alt: `${app.name} screenshot` } : s);
  if (!shots.length) return '';
  return `<div class="shots n${shots.length}">
${shots.map((s) => `      <a href="${esc(s.src)}"><img src="${esc(s.src)}" alt="${esc(s.alt)}" width="1200" height="675" loading="lazy"></a>`).join('\n')}
    </div>`;
}

const umbraeLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'VideoGame',
  name: 'UMBRAE',
  url: `https://${site.domain}/umbrae`,
  description: 'UMBRAE is a free black-and-white climbing game for Android: ledges that end, rocks that fall, hands out of the walls, and arrows that turn to follow you. It plays offline, needs no account and keeps your progress on your phone.',
  image: [
    `https://${site.domain}/assets/img/umbrae-01-ashfall.jpg`,
    `https://${site.domain}/assets/img/umbrae-03-ironworks.jpg`,
    `https://${site.domain}/assets/img/umbrae-06-ossuary.jpg`,
  ],
  screenshot: [
    `https://${site.domain}/assets/img/umbrae-01-ashfall.jpg`,
    `https://${site.domain}/assets/img/umbrae-02-chalk.jpg`,
    `https://${site.domain}/assets/img/umbrae-03-ironworks.jpg`,
    `https://${site.domain}/assets/img/umbrae-04-glass.jpg`,
    `https://${site.domain}/assets/img/umbrae-05-sump.jpg`,
    `https://${site.domain}/assets/img/umbrae-06-ossuary.jpg`,
    `https://${site.domain}/assets/img/umbrae-07-ossuary-x.jpg`,
    `https://${site.domain}/assets/img/umbrae-08-death-card.jpg`,
  ],
  applicationCategory: 'GameApplication',
  operatingSystem: 'Android 7 or newer',
  gamePlatform: 'Android',
  genre: 'Platformer',
  inLanguage: 'en',
  playMode: 'SinglePlayer',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    availability: 'https://schema.org/InStock',
    url: `https://${site.domain}/umbrae`,
  },
  downloadUrl: `https://${site.domain}/download/umbrae.apk`,
  sameAs: ['https://siynrr.itch.io/umbrae'],
  author: { '@type': 'Organization', name: 'CateLitco', url: GO },
  publisher: { '@type': 'Organization', name: 'CateLitco', url: GO },
});

function appPage(app) {
  const extra = app.slug === 'umbrae'
    ? `<img class="ending" src="/assets/img/umbrae-ending.png" width="1440" height="810" alt="The floor 10,000 screen: the record, and the words you climbed ten thousand floors." loading="lazy">`
    : '';
  const umbrae = app.slug === 'umbrae';
  return page({
    title: umbrae ? 'UMBRAE — a free black-and-white climbing game for Android' : `${app.name} — coming to Android from CateLitco`,
    description: umbrae
      ? 'A free black-and-white climbing game for Android: ledges that end, rocks that fall, hands out of the walls, arrows that follow you. Plays offline, no account.'
      : app.description,
    canonical: umbrae ? `https://${site.domain}/umbrae` : `https://${site.domain}/${app.slug}/`,
    ogImage: umbrae ? '/assets/img/og-umbrae.jpg' : '/assets/og.png',
    ogImageAlt: umbrae ? 'UMBRAE: a small figure on a stone ledge in a dark shaft.' : `${app.name}, from CateLitco`,
    jsonLd: umbrae ? umbraeLd : '',
    body: `<main>
  <div class="wrap">
    <h1 class="mark">${esc(app.name)}</h1>

    ${downloadRow(app)}

    <p class="body-text">${app.body}</p>

    ${clipBlock(app)}

    ${shotRow(app)}

    ${extra}

    <p class="req">${esc(app.requirements)}</p>
  </div>
</main>`,
  });
}

const umbraePage = appPage(umbrae);

// ---------- donate ----------
// One button that opens a small menu above it, with no JavaScript. The open and
// closed state is a plain <details>, which every browser has had for years, so
// the menu always opens. Nothing inside the menu sits under the finger that
// opened it, so opening can never choose an option by accident: the options take
// a second, deliberate tap.
function donateBlock() {
  const d = site.donate;
  if (!d || !d.providers || !d.providers.length) return '';
  const items = d.providers.map((p) =>
    `\n      <a href="${esc(p.href)}" rel="noopener"${p.newTab ? ' target="_blank"' : ''}>${esc(p.label)}</a>`).join('');
  return `<details class="donate">
    <summary class="btn donate-trigger">${esc(d.label)}</summary>
    <div class="donate-menu">${items}
    </div>
  </details>`;
}

// ---------- about ----------
const about = page({
  title: `About — ${site.name}`,
  description: 'What this site is, who makes it, and what the two apps are.',
  canonical: `https://${site.domain}/about/`,
  body: `<main>
  <div class="wrap prose">
    <h1>About</h1>
    <p>${esc(site.name)} is the home for the apps I build. This page says what they are and who makes them.</p>
    <p>${esc(site.description500)}</p>
    <p>${esc(site.positioning)} · ${esc(site.industry)} · ${esc(site.socialCategory)}</p>
    <p>I'm Sameh Nassar, CateLitco online. I work in business intelligence and strategic research, and the apps here are mine.</p>
    <p>There are two of them today.</p>
    <p><strong>UMBRAE</strong> is a black-and-white climb into the dark, out now for Android. Ledges that end, rocks that fall, hands out of the walls, and arrows that turn to follow you. It plays offline, needs no account, and keeps your progress on your phone. <a href="/umbrae">The game page</a>.</p>
    <p><strong>HUMETC</strong> is live at <a href="https://humetc.app" rel="noopener">humetc.app</a>. A text-only social app for people rather than bots: invite-only, a person approves every new member, and there is no feed built to keep you scrolling.</p>
    <p>Both are free to download and use, with the detail on each app's own page. Android first. This site has no accounts, no advertising and no analytics.</p>
    <p>My other work is at <a href="${GO}" rel="noopener">Go.Siynrr.me</a>.</p>
    ${donateBlock()}
  </div>
</main>`,
});

// ---------- policies ----------
const policies = page({
  title: `Policies — ${site.name}`,
  description: 'What this site collects (nothing), what it stores, and what leaves it.',
  canonical: `https://${site.domain}/policies/`,
  body: `<main>
  <div class="wrap prose">
    <h1>Policies</h1>
    <p class="stamp">What this site does with your visit. Last updated 30 December 2026.</p>

    <h2>What this site is</h2>
    <p>${esc(site.name)} is a small set of static pages: HTML, CSS, a font file and images. There is no JavaScript on any page, no account to create, no form to fill in, no comment box, no newsletter and no advertising.</p>

    <h2>What it collects</h2>
    <p>Nothing. There is no analytics, no tracking pixel, no cookie set by this site and no profile built about you. Nothing you do here is recorded by it.</p>

    <h2>What the host sees</h2>
    <p>The pages are served by Cloudflare Pages, on Cloudflare's infrastructure, and the certificate is issued by Let's Encrypt. Like any web host, Cloudflare receives the technical request needed to serve a page, which can include your IP address and details of your browser, and handles that under Cloudflare's own privacy statement. The domain's DNS is managed at Cloudflare as well. Cloudflare is not controlled by this site.</p>

    <h2>What leaves this site</h2>
    <p>Some links take you somewhere else. Each place has its own rules, and none of them is this site:</p>
    <ul>
      <li><strong>Android</strong> on UMBRAE hands you a file from this domain.</li>
      <li><strong>HUMETC</strong> and its download take you to humetc.app.</li>
      <li><strong>Go.Siynrr.me</strong> opens my other sites.</li>
    </ul>

    <h2>What it does not do</h2>
    <p>No accounts, no email collection, no advertising, no selling of anything, no third-party fonts, scripts or images. Everything a page loads comes from this domain.</p>

    <h2>Changes</h2>
    <p>If any of this stops being true, this page will say so and the date at the top will change.</p>

    <h2>Contact</h2>
    <p>Through <a href="${GO}" rel="noopener">Go.Siynrr.me</a>.</p>
  </div>
</main>`,
});

// ---------- 404 ----------
const notFound = page({
  title: `Not found — ${site.name}`,
  description: 'That page is not on this site.',
  canonical: `https://${site.domain}/`,
  body: `<main>
  <div class="wrap prose">
    <h1>Not found</h1>
    <p>That page is not on this site. The apps are on <a href="/">the home page</a>.</p>
  </div>
</main>`,
});

// ---------- games index ----------
const gamesList = data.apps.map((a) => {
  const href = a.slug === 'humetc' ? 'https://humetc.app' : `/${a.slug === 'umbrae' ? 'umbrae' : a.slug + '/'}`;
  const ext = a.slug === 'humetc' ? ' rel="noopener"' : '';
  const meta = a.state === 'live' ? 'Out now' : a.status;
  return `      <li><a href="${href}"${ext}><img src="${a.icon}" width="56" height="56" alt="" loading="lazy"><span class="nm">${esc(a.name)}</span><span class="meta">${esc(meta)}</span></a></li>`;
}).join('\n');

const games = page({
  title: 'Games — UMBRAE, HUMETC and what is coming next',
  description: 'Everything CateLitco makes for Android: UMBRAE, a black-and-white climbing game out now; HUMETC, a text-only social app; and Jisro and FocusUp, still in development.',
  canonical: `https://${site.domain}/games/`,
  body: `<main>
  <div class="wrap prose">
    <h1>Games</h1>
    <p class="stamp">Small, free Android apps, made by one person. No account, no ads.</p>
  </div>
  <div class="wrap">
    <ul class="gamelist">
${gamesList}
    </ul>
  </div>
</main>`,
});

// ---------- write ----------
function write(path, html) {
  const url = new URL(path, import.meta.url);
  if (path.includes('/')) {
    const dir = new URL('./' + path.slice(0, path.lastIndexOf('/') + 1), import.meta.url);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  }
  writeFileSync(url, html);
}

write('./index.html', home);
write('./umbrae.html', umbraePage);
write('./umbrae/index.html', umbraePage);
write('./jisro/index.html', appPage(bySlug.jisro));
write('./focusup/index.html', appPage(bySlug.focusup));
write('./about/index.html', about);
write('./policies/index.html', policies);
write('./games/index.html', games);
write('./404.html', notFound);

const LASTMOD = '2026-12-30';
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://${site.domain}/</loc><lastmod>${LASTMOD}</lastmod><priority>1.0</priority></url>
  <url><loc>https://${site.domain}/umbrae</loc><lastmod>${LASTMOD}</lastmod><priority>0.9</priority></url>
  <url><loc>https://${site.domain}/games/</loc><lastmod>${LASTMOD}</lastmod><priority>0.7</priority></url>
  <url><loc>https://${site.domain}/about/</loc><lastmod>${LASTMOD}</lastmod><priority>0.6</priority></url>
  <url><loc>https://${site.domain}/jisro/</loc><lastmod>${LASTMOD}</lastmod><priority>0.5</priority></url>
  <url><loc>https://${site.domain}/focusup/</loc><lastmod>${LASTMOD}</lastmod><priority>0.5</priority></url>
  <url><loc>https://${site.domain}/policies/</loc><lastmod>${LASTMOD}</lastmod><priority>0.4</priority></url>
</urlset>
`;
writeFileSync(new URL('./sitemap.xml', import.meta.url), sitemap);

console.log('built: home, umbrae (slashless + folder), games, about, policies, 404, sitemap');
