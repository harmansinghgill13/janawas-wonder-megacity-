# Wonder Megacity (Phase 2) — Website

Static, single-page website for **Wonder Megacity (Phase 2)**, 200 Feet Road, Alwar,
Rajasthan – 301001, India.

No build step, no framework, no dependencies. Open `index.html` in a browser and it
works. Upload the folder to any static host and it works.

---

## Status

> **The site is complete and functional, but not ready to publish.**
> Every piece of official project information that has not been supplied is shown as a
> clearly-labelled placeholder (`[OFFICIAL RERA NUMBER]`, `[FACILITY 1]`, …) rather than
> invented. See **[LAUNCH-CHECKLIST.md](LAUNCH-CHECKLIST.md)** for the complete list of
> what must be filled in before launch.

---

## Folder structure

```
index.html                  All page markup, Hindi legal text, SEO meta, inline SVG icon sprite
assets/
  css/styles.css            Design system, layout, responsive rules, a11y + print styles
  js/config.js          ←    All editable project content lives here
  js/app.js                 Rendering, gallery, accordions, form, navigation
  img/                      Logo, hero, gallery media, favicon PNGs
  img/README.md             What to drop in this folder, and in what format
  wonder-megacity-phase2-brochure.pdf   Official 13-page brochure (5.7 MB)
tools/
  generate-seo.js           Writes robots.txt + sitemap.xml, patches canonical/og URLs
  make-icons.js             Regenerates the PNG favicon set from the brand monogram
  build-assets.py           Rebuilds the optimised web media from source-media/
LAUNCH-CHECKLIST.md         Everything that needs your input before publishing
site.webmanifest            PWA manifest
```

---

## Editing content

**Almost everything is in one file: `assets/js/config.js`.** Edit, save, refresh.

| What | Where |
|---|---|
| Logo, hero, gallery media, facilities, contact details, form endpoint | `assets/js/config.js` |
| Hindi legal text (नियम, गोपनीयता नीति, उपयोग की शर्तें) | `index.html` — search for `[` |
| About copy and the project facts list | `index.html` → `#about` |
| Page title, meta description, production domain | `assets/js/config.js` → `seo` |

The About copy and the Hindi legal sections are **static HTML on purpose** — search
engines and visitors with JavaScript disabled still get the full text. Everything
else is rendered from the config.

### Turning on the "verified" states

Two flags control the RERA and CMJAY-3A chips:

```js
rera:  { number: 'RERA-RAJ/2026/XXXX', verified: true },   // chip clears
cmjay: { approved: true },                                  // chip clears
```

Only set these after you have verified the value against the official record.

---

## Deployment

1. Set your domain in `assets/js/config.js`:
   ```js
   seo: { siteUrl: 'https://www.yourdomain.com' }
   ```
2. Generate the SEO files and patch the absolute URLs:
   ```bash
   node tools/generate-seo.js
   ```
   This writes `robots.txt` and `sitemap.xml`, and rewrites the `canonical`,
   `og:url`, `og:image` and `twitter:image` tags in `index.html` as absolute URLs.
   It refuses to run if `siteUrl` is empty — it will not invent a domain.
3. Upload the whole folder. `index.html` must sit at the domain root.
4. Confirm HTTPS is on — the enquiry form needs it.

`node tools/generate-seo.js --check` reports what it would do without writing.
`node tools/generate-seo.js --domain https://x.com` overrides the domain for one run.

---

## The enquiry form

The form posts to `form.endpoint` in the config. **While that is empty the form shows
an honest "not yet connected" message** — it never fakes a successful submission.

```js
form: {
  endpoint: 'https://formspree.io/f/xxxxxxx',
  endpointType: 'json'          // 'json' | 'formdata'
}
```

A honeypot field is included for spam. For a public launch, also add rate limiting or
a CAPTCHA at the endpoint, and update the Privacy Policy section on form providers to
match the provider you actually choose.

---

## Accessibility & browser support

- Semantic landmarks, one `h1`, labelled controls, visible focus rings
- Keyboard-operable accordion, gallery filters, lightbox and mobile nav
- `prefers-reduced-motion` honoured; the lightbox and nav are fully usable without animation
- All Hindi legal content renders with JavaScript disabled
- No horizontal overflow from 320px to 1920px
- Text contrast meets WCAG 2.2 AA
- Print stylesheet included

---

## Rebuilding the favicons

```bash
node tools/make-icons.js
```

Regenerates `apple-touch-icon.png`, `favicon-32x32.png`, `favicon-16x16.png`,
`icon-192.png` and `icon-512.png` from the monogram in the brand colours. Replace the
monogram in that script if the official logo arrives, or point the `<link rel="icon">`
tags in `index.html` at the real logo files instead.
