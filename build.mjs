// SIYNRR Apps — static site generator.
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

// ---------- shell ----------
function bar() {
  return `<nav class="bar">
  <div class="wrap">
    <a class="brand" href="/">${esc(site.name)}</a>
    <div class="item has-sub" tabindex="0">
      <span>Games</span>
      <div class="sub">
        <a href="/umbrae">UMBRAE</a>
        <a href="https://humetc.app" rel="noopener">HUMETC</a>
      </div>
    </div>
    <a class="item" href="/about/">About</a>
    <a class="item" href="/policies/">Policies</a>
    <a class="item right" href="${GO}" rel="noopener">Go.Siynrr.me</a>
  </div>
</nav>`;
}

function footer() {
  return `<footer>
  <div class="wrap">
    © 2026 SIYNRR. All rights reserved.<br>
    Cairo, Egypt - <a href="/policies/">Policies</a>
  </div>
</footer>`;
}

function head({ title, description, canonical, ogImage = '/assets/img/umbrae-ashfall.png' }) {
  const origin = `https://${site.domain}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${esc(canonical)}">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/oswald.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/base.css">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${origin}${esc(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${origin}${esc(ogImage)}">
</head>`;
}

function page({ title, description, canonical, ogImage, body }) {
  return `${head({ title, description, canonical, ogImage })}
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
const home = page({
  title: `${site.name} — every app, in one place`,
  description: site.lede,
  canonical: `https://${site.domain}/`,
  body: `<main>
  <div class="wrap">
    <p class="intro">${esc(site.intro)}</p>

    <a class="banner" href="/umbrae">
      <img src="/assets/img/umbrae-ashfall.png" width="1440" height="810" alt="UMBRAE, floor 14 in the Ashfall region: the figure on a ledge under a saw, spikes below, the HUD showing floor, height and time.">
      <span class="cap">UMBRAE — out now</span>
    </a>

    <div class="two">
      <a class="tile" href="/umbrae">
        <img src="/assets/img/umbrae-darkv-2.png" width="1440" height="810" alt="UMBRAE, floor 4,200: a saw and spikes in frame.">
        <span class="cap">UMBRAE</span>
      </a>
      <a class="tile panel" href="https://humetc.app" rel="noopener">
        <img src="/assets/icon-humetc.png" width="88" height="88" alt="">
        <span class="cap">HUMETC</span>
      </a>
    </div>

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
  </div>
</main>`,
});

// ---------- app pages ----------
function downloadRow(app) {
  if (app.download) {
    const also = app.alsoOn
      ? `\n      <a class="btn" href="${esc(app.alsoOn.href)}" rel="noopener">${esc(app.alsoOn.label)}<small>${esc(app.alsoOn.note)}</small></a>`
      : '';
    const note = app.alsoOn
      ? `\n    <p class="row-note">Both buttons are the same free game: the APK from this page, or the itch.io page.</p>`
      : '';
    return `<h2>Download ${esc(app.name)}:</h2>
    <div class="row">
      <a class="btn" href="${esc(app.download.href)}" rel="noopener">${esc(app.download.label)}<small>${esc(app.download.note)}</small></a>${also}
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
  const shots = (app.shots || []).slice(0, 5);
  if (!shots.length) return '';
  return `<div class="shots n${shots.length}">
${shots.map((src, i) => `      <a href="${esc(src)}"><img src="${esc(src)}" alt="${esc(app.name)} screenshot ${i + 1}" loading="lazy"></a>`).join('\n')}
    </div>`;
}

function appPage(app) {
  const extra = app.slug === 'umbrae'
    ? `<img class="ending" src="/assets/img/umbrae-ending.png" width="1440" height="810" alt="The floor 10,000 screen: the record, and the words you climbed ten thousand floors." loading="lazy">`
    : '';
  return page({
    title: `${app.name} — ${site.name}`,
    description: app.description,
    canonical: `https://${site.domain}/${app.slug}/`,
    ogImage: app.slug === 'umbrae' ? '/assets/img/umbrae-ashfall.png' : '/assets/og.png',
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

// ---------- about ----------
const about = page({
  title: `About — ${site.name}`,
  description: 'What this site is, who makes it, and what the two apps are.',
  canonical: `https://${site.domain}/about/`,
  body: `<main>
  <div class="wrap prose">
    <h2>About</h2>
    <p>${esc(site.name)} is the home for the apps I build. This page says what they are and who makes them.</p>
    <p>I'm Sameh Nassar, SIYNRR online. I work in business intelligence and strategic research, and the apps here are mine.</p>
    <p>There are two of them today.</p>
    <p><strong>UMBRAE</strong> is a black-and-white climb into the dark, out now for Android. Ledges that end, rocks that fall, hands out of the walls, and arrows that turn to follow you. It plays offline, needs no account, and keeps your progress on your phone. <a href="/umbrae">The game page</a>.</p>
    <p><strong>HUMETC</strong> is live at <a href="https://humetc.app" rel="noopener">humetc.app</a>. A text-only social app for people rather than bots: invite-only, a person approves every new member, and there is no feed built to keep you scrolling.</p>
    <p>Both are free to download and use, with the detail on each app's own page. Android first. This site has no accounts, no advertising and no analytics.</p>
    <p>My other work is at <a href="${GO}" rel="noopener">Go.Siynrr.me</a>.</p>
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
    <h2>Policies</h2>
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
    <h2>Not found</h2>
    <p>That page is not on this site. The apps are on <a href="/">the home page</a>.</p>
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
write('./404.html', notFound);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://${site.domain}/</loc><priority>1.0</priority></url>
  <url><loc>https://${site.domain}/umbrae</loc><priority>0.9</priority></url>
  <url><loc>https://${site.domain}/jisro/</loc><priority>0.6</priority></url>
  <url><loc>https://${site.domain}/focusup/</loc><priority>0.6</priority></url>
  <url><loc>https://${site.domain}/about/</loc><priority>0.6</priority></url>
  <url><loc>https://${site.domain}/policies/</loc><priority>0.5</priority></url>
</urlset>
`;
writeFileSync(new URL('./sitemap.xml', import.meta.url), sitemap);

console.log('built: home, umbrae (slashless + folder), about, policies, 404, sitemap');
