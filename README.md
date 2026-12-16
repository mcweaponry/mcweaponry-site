# M.C. Weaponry — mcweaponry.com

Landing page for M.C. Weaponry, hand engraving and gunsmithing in York, PA.
A single-page Svelte 5 + Vite site, hosted on GitHub Pages at
[mcweaponry.com](https://mcweaponry.com).

## Local development

```sh
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/ (pre-rendered, see below)
npm run preview    # serve dist/ locally to check the build
```

## Deploying

The live site is served from the **`gh-pages` branch**, not `main`. Merging a
PR does not update the site; someone has to deploy from their machine:

```sh
git checkout main && git pull
npm run build && npm run deploy
```

Things to know:

- **Always build first.** `npm run deploy` only runs `gh-pages -d dist`, so it
  publishes whatever `dist/` is on disk, stale or not.
- **The whole `gh-pages` branch is replaced by `dist/` on every deploy.** The
  custom domain survives only because `public/CNAME` is copied into `dist/`.
  Don't move or delete it, or mcweaponry.com stops resolving to the site
  until it's re-added under repo Settings → Pages.
- **Everything in `public/` on your machine ships**, including files that are
  gitignored (such as `public/images/deprecated/`).
- GitHub Pages usually picks up a deploy within a minute or two.

## Project layout

```
index.html               Page shell, fonts, SEO + link-preview meta tags
public/                  Served as-is from the site root
  CNAME                  Custom domain (must stay here, see Deploying)
  og-image.png           Link-preview image (1200×630)
  images/                Hero, gallery and team photos (.webp)
scripts/prerender.js     Writes the rendered page into dist/index.html
src/
  main.js                Browser entry (hydrates the pre-rendered page)
  entry-server.js        Build-time entry used by scripts/prerender.js
  App.svelte             Page sections and most styles
  app.css                Document-level defaults (colour scheme, font smoothing)
  lib/Header.svelte      Fixed nav bar + mobile menu
  lib/LogoIntro.svelte   Scroll-driven logo intro / hero
  lib/AgeGate.svelte     18+ click-through gate (remembered 30 days)
  assets/mcw-logo.svg    Logo used by the intro
```

## Photos

Resize photos before committing them: gallery shots to 1600px wide, team
photos to 800px, as WebP at about quality 80. Camera originals are several
thousand pixels and megabytes each, which makes the page slow on phones. For
example, with [`cwebp`](https://developers.google.com/speed/webp/docs/cwebp):

```sh
cwebp -q 80 -resize 1600 0 original.jpg -o public/images/new_gun.webp
```

**Strip metadata from every asset before it goes up** (images, audio, video,
documents). Camera files carry EXIF data such as GPS location, device serial
numbers and timestamps:

```sh
exiftool -all= -overwrite_original public/images/new_gun.webp
exiftool -a -G1 public/images/new_gun.webp   # check: only file/size info left
```

exiftool can't write SVGs. Check those by eye for `<metadata>` blocks,
comments and editor attributes (`inkscape:*`, `sodipodi:*`, `serif:*`).

Then add it to `galleryImages` in `src/App.svelte` with a short `alt`
description of what's in the photo.

## Pre-rendering

`npm run build` renders the page to HTML at build time and writes it into
`dist/index.html`, so search engines and link-preview bots that don't run
JavaScript still see the address, introduction and team. In the browser,
`main.js` attaches to that HTML (hydrates) instead of drawing the page again.
The dev server skips this and renders in the browser as before.

Because of this, code in components must not touch `window` or `document`
outside `onMount` (or event handlers): it also runs in Node during the build.

## Logo intro (`src/lib/LogoIntro.svelte`)

The hero is a pinned [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
sequence. The logo assembles on a white surface, then crossfades into the dark
photo hero while the black linework turns white, and finally the subtitle and
tagline fade in and the page unpins into the Introduction section.

- **Swapping the logo:** replace `src/assets/mcw-logo.svg`. The file must keep
  the top-level groups `#letter-m`, `#letter-c`, `#text-weaponry` (class
  `logo-dark-element`), `#Crown`, `#spark` and `#eyes-xx`. IDs are
  case-sensitive and are mapped in the `SEL` object near the top of the
  script.
- **Colours:** the SVG's baked-in black (`#030404`) and pink (`#cc3493`) are
  swapped at import time for `currentColor` and `--logo-accent`. If a new
  export uses different hex values, update `SVG_INK` / `SVG_ACCENT`. The
  on-site pink is set by `--logo-accent` (currently `#e1007a`).
- **Background photo:** the `url()` in `.stage-dark`.
- **Timing:** `end: '+=200%'` is the pinned scroll distance. Timeline
  positions are relative units spread across that distance; the logo finishes
  assembling around the first 75vh.
- Visitors with *reduce motion* enabled get the finished hero with no pin, and
  so do visitors without JavaScript (the `no-js` class on `<html>`).
- `index.html` swaps `no-js` for `intro-pending` straight away, which keeps
  the logo and header hidden until the intro's start state is applied, so the
  pre-rendered logo doesn't flash before the animation takes over.

## Link previews

The Open Graph / Twitter tags in `index.html` control what appears when the
URL is pasted into iMessage, Slack, WhatsApp, Discord, X, etc. Preview
crawlers don't run JavaScript, so these tags must stay in `index.html`.

- The image is `public/og-image.png`: 1200×630 PNG, logo kept inside the
  centre square because some apps crop to a square thumbnail. Keep it under
  ~300 KB (WhatsApp's limit).
- Apps cache previews for days. After changing them, refresh via the
  [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) or
  [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/);
  others update on their own schedule.
