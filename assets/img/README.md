# Media assets — drop your project files here

This folder is where the logo, hero media, project photos and project videos live.

The website is built so that **nothing breaks while these files are missing**. Until a
path is set in `assets/js/config.js`, the site shows a clearly-labelled placeholder
(e.g. `[PROJECT_IMAGE_01]`) instead of a broken image or an empty box. If you set a
path but the file is missing, the placeholder returns automatically.

---

## Recommended file names

| Purpose | Suggested path | Config key |
|---|---|---|
| Logo (SVG preferred) | `assets/img/logo.svg` | `logo.src` |
| Hero image | `assets/img/hero.jpg` | `hero.src` |
| Hero video (MP4) | `assets/img/hero.mp4` | `hero.src` + `hero.type: 'video'` |
| Project photo 1 | `assets/img/project-01.jpg` | `gallery.items[0].src` |
| Project photo 2 | `assets/img/project-02.jpg` | `gallery.items[1].src` |
| Project video 1 | `assets/img/project-video-01.mp4` | `gallery.items[5].src` |
| Social share cover (1200×630) | `assets/img/og-cover.jpg` | `seo.ogImage` |

## Files that already exist here

| File | What it is |
|---|---|
| `apple-touch-icon.png` | 180×180 iOS home-screen icon (opaque, iOS applies its own mask) |
| `favicon-32x32.png`, `favicon-16x16.png` | Browser tab icons |
| `icon-192.png`, `icon-512.png` | PWA / manifest icons |
| `logo.png` | Your Wonder Megacity logo, downscaled to 256×256 (transparent) |
| `cmjay-logo.png` | CM JAY URBAN — Joypur official logo, cropped and scaled to 240×109 (transparent) |
| `hero.jpg` | Hero background, 2400px wide |
| `featured.jpg` | Large gallery tile |
| `building-*.jpg`, `park-*.jpg`, `site-*.jpg` | Gallery photos, 1600px wide |
| `project-video-*.mp4` | Gallery videos, re-encoded with faststart |
| `thumbs/` | 800px-wide thumbnails used by the gallery grid, plus video poster frames |

These are **generated placeholders** — the same monogram as the inline SVG favicon,
in the brand navy and gold. They are not the official logo.

Regenerate them after changing the brand colours or the monogram:

```bash
node tools/make-icons.js
```

To use the real logo instead, add it here and point the `<link rel="icon">` tags in
`index.html` at it.

---

## Format guidance

**Images**
- JPEG or WebP, 1600–2000px wide for the hero, 1200px wide for gallery items.
- Keep each file under ~300 KB. Use a squoosh-style tool (Squoosh.app, TinyPNG) if needed.
- Gallery images are lazily loaded, so large images will not block first paint.
- Always supply meaningful `alt` text in `config.js` describing what the photo shows.

**Videos**
- MP4 (H.264) is the safest format for browsers.
- Suggested: 1920×1080, under ~15 MB, muted + looping if used as the hero.
- For YouTube or Vimeo, set `type: 'youtube'` or `type: 'vimeo'` and paste the
  normal share URL — the site converts it to a privacy-friendly embed
  (`youtube-nocookie.com`).

**Favicon**
- The site currently ships an inline SVG monogram placeholder plus the generated
  PNG set above.
  To use the official logo, replace the `<link rel="icon">` block in `index.html`
  with a file reference, e.g. `<link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg">`.

---

## Important

Only upload **genuine photographs and footage of this project**. The site deliberately
never shows stock imagery that could be mistaken for Wonder Megacity (Phase 2).
