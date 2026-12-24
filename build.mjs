// SIYNRR Apps — static site generator.
// Adding an app = add one entry to apps.json, then run: node build.mjs
// Output: index.html, a page per app with "local_page": true at /<slug>/index.html,
// plus the static pages listed in PAGES (about, policies).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('./apps.json', import.meta.url), 'utf8'));
const site = data.site;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const DL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a1 1 0 0 1 1 1v9.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.4L11 13.6V4a1 1 0 0 1 1-1Zm-7 15a1 1 0 0 1 1 1v1h12v-1a1 1 0 1 1 2 0v1.5A1.5 1.5 0 0 1 18.5 22h-13A1.5 1.5 0 0 1 4 20.5V19a1 1 0 0 1 1-1Z"/></svg>';
const ARROW_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.2 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 1 1-1.4-1.4l4.3-4.3H4a1 1 0 1 1 0-2h13.5l-4.3-4.3a1 1 0 0 1 0-1.4Z"/></svg>';

const GO = 'https://go.siynrr.me';
const PAYPAL = 'https://paypal.me/siynrrr';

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
  <a class="btn ghost sm head-btn" href="${GO}">Go.Siynrr.me</a>
</header>`;
}

function footer(up) {
  return `<footer class="site">
  <div class="foot-cta">
    <a class="btn ghost sm" href="${GO}">Go.Siynrr.me</a>
    <a class="btn sm" href="${PAYPAL}" rel="noopener">Support The Story</a>
  </div>
  <nav class="foot-nav" aria-label="Site">
    <a href="${up}about/">About</a>
    <a href="${up}policies/">Policies</a>
  </nav>
  <p class="made">Made With Care By <a href="${GO}">${esc(site.owner)}</a></p>
</footer>`;
}

function actions(app, onAppPage = false) {
  const out = [];
  if (app.download) {
    // A download that is not open yet renders as a disabled button in the same place the live
    // one will sit, so the page shows where the file will be instead of hiding it. Turning it on
    // later is removing "disabled" and adding the href in apps.json.
    if (app.download.disabled) {
      out.push(`<span class="btn is-disabled" aria-disabled="true">${DL_ICON}<span>${esc(app.download.label)}</span></span>`);
    } else {
      out.push(`<a class="btn" href="${esc(app.download.href)}" rel="noopener">${DL_ICON}<span>${esc(app.download.label)}</span></a>`);
    }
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
  if (app.icon_note) bits.push(app.icon_note);
  if (!bits.length) return '';
  const clean = bits.map((s) => esc(String(s).replace(/\.$/, '')));
  return `<p class="note">${clean.join('. ')}.</p>`;
}

// ---------- screenshot row ----------
// Five swipeable cards per app page, no JavaScript: native horizontal scrolling with CSS scroll-snap.
// ADDING IMAGES: put up to 5 entries in the app's "shots" array in apps.json (src + one short line).
// Missing entries render as a deliberate empty slot, so the row is always SHOT_SLOTS wide and the
// page never looks half-built. Do not add a carousel library and do not add JS for this: a focusable
// scroll container already answers the keyboard, and the Policies page promises no JavaScript.
const SHOT_SLOTS = 5;
function shots(app, up) {
  const list = Array.isArray(app.shots) ? app.shots.slice(0, SHOT_SLOTS) : [];
  const cards = [];
  for (let i = 0; i < SHOT_SLOTS; i++) {
    const s = list[i];
    if (s && s.src) {
      const w = s.w || 1080, h = s.h || 2340;
      cards.push(`      <li class="shot"><img src="${up}${esc(s.src)}" width="${w}" height="${h}" alt="${esc(s.line || `${app.name} screenshot`)}" loading="${i === 0 ? 'eager' : 'lazy'}"${i === 0 ? ' fetchpriority="high"' : ''} decoding="async">${s.line ? `<p class="shot-line">${esc(s.line)}</p>` : ''}</li>`);
    } else {
      cards.push(`      <li class="shot empty"><div class="shot-void"><span>Screenshot coming</span></div></li>`);
    }
  }
  return `  <section class="shots-sec" aria-labelledby="shots-${esc(app.slug)}">
    <h2 class="shots-head" id="shots-${esc(app.slug)}">Inside ${esc(app.name)}</h2>
    <ul class="shots${app.shot_wide ? ' wide' : ''}" tabindex="0" aria-label="${esc(app.name)} screenshots, ${SHOT_SLOTS} cards, scroll sideways">
${cards.join('\n')}
    </ul>
  </section>`;
}

// ---------- other sites ----------
// Data lives in apps.json under "sites". ADDING A SITE: one item in an existing group's items.
// ADDING A GROUP: one object in sites.groups with a "label" and "items" — the label is the only
// style a group has, so a new group needs no new CSS or markup and cannot invent a fourth look.
function sitesSection(s) {
  if (!s || !Array.isArray(s.groups) || !s.groups.length) return '';
  const groups = s.groups.map((g) => `  <div class="site-group">
    <p class="site-label">${esc(g.label)}</p>
    <ul class="site-list">
${(g.items || []).map((it) => `      <li><a class="site-row" href="${esc(it.href)}" rel="noopener">
        <span class="site-top"><span class="site-name">${esc(it.name)}</span><span class="site-arrow">${ARROW_ICON}</span></span>
        <span class="site-line">${esc(it.line)}</span>
      </a></li>`).join('\n')}
    </ul>
  </div>`).join('\n');
  return `  <section class="sites" aria-labelledby="sites-heading">
    <h2 class="sites-heading" id="sites-heading">${esc(s.heading)}</h2>
${groups}
  </section>`;
}

const og = `${site.domain.replace(/\/$/, '')}/assets/og.png`;
const ogUrl = `https://${og}`;

// ---------- landing page ----------
const landing = `${head({
  title: `${site.name} — every app, in one place`,
  description: site.lede,
  depth: 0,
  ogImage: ogUrl,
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
${sitesSection(data.sites)}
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
  const appShare = app.share_image ? `https://${site.domain}/${app.share_image}` : ogUrl;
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
      ${actions(app, true) || `<span class="none">${esc(app.download_state || (app.state === 'private' ? 'No public download.' : 'No download yet.'))}</span>`}
  </div>
${shots(app, '../')}
  ${app.pending ? `<div class="pending"><h2>${esc(app.pending_heading || 'Not ready to download')}</h2><p>${esc(app.pending)}</p></div>` : ''}
  <p class="back"><a href="../">← All apps</a></p>
</main>
${footer('../')}
</div>
</body>
</html>
`;
  writeFileSync(new URL(`./${app.slug}/index.html`, import.meta.url), page);
}

// ---------- static pages ----------
const PAGES = [
  {
    slug: 'about',
    title: `About — ${site.name}`,
    description: 'What this site is, who makes it, and what each app does.',
    body: `
  <section class="page-head">
    <h1>About</h1>
    <p class="lede">${esc(site.name)} is the home for the apps I build. This page says what they are and who makes them.</p>
  </section>
  <div class="prose">
    <p>I'm Sameh Nassar, SIYNRR online. I work in business intelligence and strategic research, and the apps on this page are mine.</p>
    <p>There are four of them today.</p>
    <p><strong>Jisro</strong> is a language app, still in development. It is built around the gaps in a day: picture puzzles, a word bank you build yourself, and short lessons with review that keeps them.</p>
    <p><strong>Ombrium</strong> is a black-and-white puzzle platformer, still in development. A small figure crosses a chapter of ledges, pits and hanging lights, with an echo that answers back. It is built in Godot and plays offline on Android.</p>
    <p><strong>HUMETC</strong> is live at <a href="https://humetc.app">humetc.app</a>. A text-only social app for people rather than bots: invite-only, a person approves every new member, and there is no feed built to keep you scrolling.</p>
    <p><strong>FocusUp</strong> is an anti-scroll app, being rebuilt for everyone. Tracked apps count from the first second, stop at an hour a day, and the extra half hour has to be earned. It is not released yet.</p>
    <p>The apps are free to download and use, with the detail on each app's own page. Android first. This site has no accounts, no advertising and no analytics.</p>
    <p>My other work is at <a href="${GO}">Go.Siynrr.me</a>.</p>
  </div>`,
  },
  // READ BEFORE ADDING ANYTHING TO THIS SITE: the Policies page below says there is no analytics,
  // no tracking pixel, no cookie and no third-party script. If a script, tracker, embed or form is
  // ever added, that page becomes a false claim in the owner's name. Update it, and its date, in the
  // same change as the script. Do not ship the script without the page.
  {
    slug: 'policies',
    title: `Policies — ${site.name}`,
    description: 'What this site collects (nothing), what it stores, and what leaves it.',
    body: `
  <!-- Adding analytics, a tracker, a cookie, a form or any third-party script makes this page false. Update this page and its date in the same change. -->
  <section class="page-head">
    <h1>Policies</h1>
    <p class="lede">What this site does with your visit. Last updated 24 December 2026.</p>
  </section>
  <div class="prose">
    <h2>What this site is</h2>
    <p>${esc(site.name)} is a small set of static pages: HTML, CSS and images. There is no JavaScript on any page, no account to create, no form to fill in, no comment box, no newsletter and no advertising.</p>

    <h2>What it collects</h2>
    <p>Nothing. There is no analytics, no tracking pixel, no cookie set by this site and no profile built about you. Nothing you do here is recorded by it.</p>

    <h2>What the host sees</h2>
    <p>The pages are served by Cloudflare Pages, on Cloudflare's infrastructure, and the certificate is issued by Let's Encrypt. Like any web host, Cloudflare receives the technical request needed to serve a page, which can include your IP address and details of your browser, and handles that under Cloudflare's own privacy statement. The domain's DNS is managed at Cloudflare as well. Cloudflare is not controlled by this site.</p>

    <h2>What leaves this site</h2>
    <p>Some buttons take you somewhere else. Each place has its own rules, and none of them is this site:</p>
    <ul>
      <li><strong>Download for Android</strong> on HUMETC hands you a file from humetc.app.</li>
      <li><strong>Join the Discord</strong> on Ombrium opens an invite to the game's Discord server, which is Discord's service and not this one.</li>
      <li><strong>Go.Siynrr.me</strong> and the app links open my other sites.</li>
      <li><strong>Support The Story</strong> opens PayPal. This site takes no payment, handles no card details and never sees them; PayPal does that under its own policies.</li>
    </ul>

    <h2>What it does not do</h2>
    <p>No accounts, no email collection, no advertising, no selling of anything, no third-party fonts, scripts or images. Everything a page loads comes from this domain.</p>

    <h2>Changes</h2>
    <p>If any of this stops being true, this page will say so and the date at the top will change.</p>

    <h2>Contact</h2>
    <p>Through <a href="${GO}">Go.Siynrr.me</a>.</p>
  </div>`,
  },
];

for (const p of PAGES) {
  const dir = new URL(`./${p.slug}/`, import.meta.url);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const html = `${head({
    title: p.title,
    description: p.description,
    depth: 1,
    ogImage: ogUrl,
    canonical: `https://${site.domain}/${p.slug}/`,
    css: 'assets/base.css',
  })}
<body>
<div class="wrap">
${header('../')}
<main>${p.body}
  <p class="back"><a href="../">← All apps</a></p>
</main>
${footer('../')}
</div>
</body>
</html>
`;
  writeFileSync(new URL(`./${p.slug}/index.html`, import.meta.url), html);
}

console.log('built', data.apps.length, 'apps and', PAGES.length, 'pages');
