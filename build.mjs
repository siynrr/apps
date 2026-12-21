// SIYNRR Apps — static site generator.
// Adding an app = add one entry to apps.json, then run: node build.mjs
// Output: index.html, plus a page for every app with "local_page": true at /<slug>/index.html
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('./apps.json', import.meta.url), 'utf8'));
const site = data.site;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const DL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a1 1 0 0 1 1 1v9.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.4L11 13.6V4a1 1 0 0 1 1-1Zm-7 15a1 1 0 0 1 1 1v1h12v-1a1 1 0 1 1 2 0v1.5A1.5 1.5 0 0 1 18.5 22h-13A1.5 1.5 0 0 1 4 20.5V19a1 1 0 0 1 1-1Z"/></svg>';
const ARROW_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.2 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 1 1-1.4-1.4l4.3-4.3H4a1 1 0 1 1 0-2h13.5l-4.3-4.3a1 1 0 0 1 0-1.4Z"/></svg>';

const SITE_FAVICONS = {
  svg: 'assets/favicon.svg', ico: 'assets/favicon.ico',
  png32: 'assets/favicon-32.png', png16: 'assets/favicon-16.png',
  apple: 'assets/apple-touch-icon.png',
};

function faviconLinks(up, set = SITE_FAVICONS) {
  const rows = [];
  if (set.ico) rows.push(`<link rel="icon" href="${up}${set.ico}" sizes="any">`);
  if (set.svg) rows.push(`<link rel="icon" type="image/svg+xml" href="${up}${set.svg}">`);
  if (set.png32) rows.push(`<link rel="icon" type="image/png" sizes="32x32" href="${up}${set.png32}">`);
  if (set.png16) rows.push(`<link rel="icon" type="image/png" sizes="16x16" href="${up}${set.png16}">`);
  if (set.apple) rows.push(`<link rel="apple-touch-icon" href="${up}${set.apple}">`);
  return rows.join('\n');
}

function head({ title, description, depth, ogImage, canonical, css, favicons = SITE_FAVICONS, ogW = 1200, ogH = 630 }) {
  const up = depth ? '../'.repeat(depth) : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${esc(canonical)}">
${faviconLinks(up, favicons)}
<link rel="stylesheet" href="${up}${css}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="${ogW}">
<meta property="og:image:height" content="${ogH}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(ogImage)}">
</head>`;
}

function header(up) {
  return `<header class="site">
  <a class="brand" href="${up}./" aria-label="${esc(site.name)}, home">
    <img class="mark" src="${up}${site.mark_small}" width="38" height="38" alt="" decoding="async">
    <span>${esc(site.name)}</span>
  </a>
  <nav><a href="${esc(site.home_url)}">siynrr.me</a></nav>
</header>`;
}

function footer(up) {
  return `<footer class="site">
  <p class="made">Made With Care By <a href="${esc(site.owner_url)}">${esc(site.owner)}</a></p>
  <p class="fine"><a href="${esc(site.home_url)}">siynrr.me</a> · <a href="mailto:hello@siynrr.me">hello@siynrr.me</a></p>
</footer>`;
}

function actions(app, onAppPage = false) {
  const out = [];
  if (app.download) {
    out.push(`<a class="btn" href="${esc(app.download.href)}" rel="noopener">${DL_ICON}<span>${esc(app.download.label)}</span></a>`);
  }
  if (app.local_page && !onAppPage) {
    out.push(`<a class="btn ghost" href="${esc(app.slug)}/">What it does${ARROW_ICON}</a>`);
  }
  for (const l of app.links || []) {
    out.push(`<a class="btn ${l.style === 'ghost' ? 'ghost' : ''}" href="${esc(l.href)}">${esc(l.label)}${l.style === 'ghost' ? ARROW_ICON : ''}</a>`);
  }
  if (app.home) {
    out.push(`<a class="btn ghost" href="${esc(app.home.href)}" rel="noopener">${esc(app.home.label)}${ARROW_ICON}</a>`);
  }
  return out.join('\n      ');
}

function noteFor(app) {
  const bits = [];
  if (app.download && app.download.note) bits.push(app.download.note);
  if (app.note) bits.push(app.note);
  if (app.icon_note) bits.push('Icon is a placeholder.');
  if (!bits.length) return '';
  const clean = bits.map((s) => esc(String(s).replace(/\.$/, '')));
  return `<p class="note">${clean.join('. ')}.</p>`;
}

// ---------- landing page ----------
const og = `${site.domain.replace(/\/$/, '')}/assets/og.png`;
const landing = `${head({
  title: `${site.name} — every app, in one place`,
  description: site.lede,
  depth: 0,
  ogImage: `https://${og}`,
  canonical: `https://${site.domain}/`,
  css: 'assets/base.css',
})}
<body>
<a class="skip" href="#apps">Skip to the apps</a>
<div class="wrap">
${header('')}
<main>
  <section class="hero">
    <img class="mark" src="${site.mark}" width="104" height="104" alt="${esc(site.name)} mark" decoding="async">
    <h1>${esc(site.name)}</h1>
    <p class="lede">${esc(site.lede)}</p>
  </section>

  <ul class="timeline" id="apps">
${data.apps.map((app) => `    <li class="state-${esc(app.state)}">
      <div class="entry">
        <img class="icon" src="${esc(app.icon)}" width="64" height="64" alt="" decoding="async">
        <div class="body">
          <div class="line"><h2>${esc(app.name)}</h2><span class="status">${esc(app.status)}</span></div>
          <p class="desc">${esc(app.description)}</p>
          <div class="actions">
      ${actions(app) || `<span class="none">${app.state === 'private' ? 'No public download.' : 'No download yet.'}</span>`}
          </div>
          ${noteFor(app)}
        </div>
      </div>
    </li>`).join('\n')}
  </ul>
</main>
${footer('')}
</div>
</body>
</html>
`;
writeFileSync(new URL('./index.html', import.meta.url), landing);

// ---------- per-app pages ----------
for (const app of data.apps) {
  if (!app.local_page) continue;
  const dir = new URL(`./${app.slug}/`, import.meta.url);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const appShare = app.share_image ? `https://${site.domain}/${app.share_image}` : `https://${og}`;
  const page = `${head({
    title: `${app.name} — ${site.name}`,
    description: app.description,
    depth: 1,
    ogImage: appShare,
    canonical: `https://${site.domain}/${app.slug}/`,
    css: 'assets/base.css',
    favicons: app.favicon || SITE_FAVICONS,
    ogW: app.share_size ? app.share_size[0] : 1200,
    ogH: app.share_size ? app.share_size[1] : 630,
  })}
<body>
<div class="wrap">
${header('../')}
<main>
  <section class="hero app">
    <img class="mark" src="../${esc(app.page_icon || app.icon)}" width="104" height="104" alt="${esc(app.name)} icon" decoding="async">
    <div class="line"><h1>${esc(app.name)}</h1><span class="status">${esc(app.status)}</span></div>
    <p class="lede">${esc(app.description)}</p>
  </section>
  <div class="actions app-actions">
      ${actions(app, true) || `<span class="none">${app.state === 'private' ? 'No public download.' : 'No download yet.'}</span>`}
  </div>
  ${app.pending ? `<div class="pending"><h2>Not ready to download</h2><p>${esc(app.pending)}</p></div>` : ''}
  <p class="back"><a href="../">← All apps</a></p>
</main>
${footer('../')}
</div>
</body>
</html>
`;
  writeFileSync(new URL(`./${app.slug}/index.html`, import.meta.url), page);
}
console.log('built', data.apps.length, 'apps');
