# SIYNRR Apps

The home for every app: **app.siynrr.me**

- `/` is the home page: one intro line, the newest app as a wide banner, then a
  two-up row of the apps that are out.
- `/umbrae` is the game's page, and the address the game's own Share button sends.
  It is written twice on purpose: `umbrae.html` answers `/umbrae` with no redirect,
  and `umbrae/index.html` answers the trailing-slash form. Both carry the same
  canonical, `https://app.siynrr.me/umbrae`.
- `/about/` and `/policies/` are static pages built by the same generator.

## Build

```
node build.mjs
```

Output: `index.html`, `umbrae.html`, `umbrae/index.html`, `about/`, `policies/`,
`404.html` and `sitemap.xml`. Commit the output with the source: this site is
served as plain files.

## Layout

Layout and type scale follow playdead.com: black page, a fixed black bar with the
wordmark and an uppercase menu, one 900px column, Oswald throughout, and media
blocks that carry the weight. `assets/base.css` is the only stylesheet.

Oswald is self-hosted at `assets/fonts/oswald.woff2` (SIL Open Font License), so
no page requests anything from another domain. The Policies page says so, and it
must stay true.

There is no JavaScript anywhere on this site, and none should be added. The menu
opens on hover and on keyboard focus, in CSS.

## Content

`apps.json` holds the site text and the two apps. Each app has `name`,
`description`, `icon`, and either `download` (`label`, `href`, `note`) or `home`.
UMBRAE's APK is committed at `download/umbrae.apk` and the page links to it there,
so a new build is a straight replacement of that one file and the link never
changes.
