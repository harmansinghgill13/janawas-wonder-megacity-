# Wonder Megacity (Phase 2) — Pre-Publish Checklist

**Status: NOT READY TO PUBLISH.** The site is complete and functional, but the items
below are marked as clearly-labelled placeholders because the information has not been
supplied or verified yet. Each one is a deliberate, visible placeholder — never invented
content.

---

## 1. BLOCKING — required before the site goes live

| # | Item | Where | Status |
|---|---|---|---|
| 1 | **Official logo file** | `assets/img/logo.png`, `config.js → logo.src` | ✅ Set — `assets/img/logo.png` |
| 2 | **Hero image or video** | `assets/img/hero.jpg`, `config.js → hero` | ✅ Set — `assets/img/hero.jpg` |
| 3 | **RERA registration number + verification** | `config.js → rera.number` + `rera.verified` | ✅ `RAJ/P/2026/5371`, `verified: true` — confirm against official RERA records before public claim |
| 4 | **CMJAY-3A project-specific approval** | `config.js → cmjay.approved` | ✅ `approved: true` — confirm the exact approval wording before the public claim |
| 5 | **Phone number** (click-to-call) | `config.js → contact.phone` | ⬜ `[OFFICIAL PHONE NUMBER]` — call card is disabled |
| 6 | **WhatsApp number** | `config.js → contact.whatsapp` | ⬜ `[OFFICIAL WHATSAPP NUMBER]` — card is disabled |
| 7 | **Email address** | `config.js → contact.email` | ⬜ `[OFFICIAL EMAIL ADDRESS]` — card is disabled |
| 8 | **Legal entity / registered owner name** | `config.js → legal.copyrightEntity` | ✅ `Saagar build estate` — footer, Privacy §11, Terms §7 & §12 |
| 9 | **Form submission endpoint** (backend / CRM) | `config.js → form.endpoint` | ⬜ Form shows an honest "not yet connected" message — it does **not** fake a success |
| 10 | **Confirmed facilities list** (6 items) | `config.js → facilities` | ✅ Gym, Clubhouse, Kids Play Area, Gated Security, Hindu Temple, 50+ Amenities — all `confirmed: true` |
| 11 | **Project photos & videos** | `config.js → gallery.items` | ✅ Set — 15 photos + 2 videos via `tools/build-assets.py` output |
| 12 | **Google Maps embed URL** (exact location) | `config.js → map.embedUrl` | ✅ Set — official Google Maps embed |
| 13 | **Production domain** | `config.js → seo.siteUrl` | ⬜ `https://__DOMAIN__/` sentinel — run `node tools/generate-seo.js` |
| 14 | **आवेदन निर्देशिका section — official figures** | `index.html` → `#guidelines` | ⬜ 35 placeholders marked — see section 2a below |
| 15 | **Project brochure (PDF)** | `assets/wonder-megacity-phase2-brochure.pdf` | ✅ 13 pages, 5.7 MB — download button in the hero and in `#guidelines` |

---

## 2. REQUIRED — legal content, needs a qualified review

The Hindi text is **original** and structured to match a real residential flats
site, but it is **not legal advice and has not been reviewed by a lawyer**. Before
publication, a qualified professional should review:

- **परियोजना के नियम एवं शर्तें** (10 accordion items) — `index.html` → `#rules`
  The repeated `[आधिकारिक नियम यहाँ जोड़ें]` placeholders have been **removed** and the
  clauses now read as complete standard CM JAY conditions. **Review every clause
  anyway** — the wording is generic, not your official rulebook, and it should be
  checked against your own agreement and the Rajasthan scheme rules.
- **गोपनीयता नीति** (11 accordion items) — `index.html` → `#privacy`
  **7 distinct markers.** This section must be adapted to the **actual** form provider,
  host, analytics, cookies and third-party services once those are chosen. The current
  text only claims what the implementation genuinely does today.
- **उपयोग की शर्तें एवं नियम** (12 accordion items) — `index.html` → `#terms`
  **1 marker.** The jurisdiction clause currently reads
  `[आधिकारिक क्षेत्र/जिला — जैसे अलवर, राजस्थान]`.
  Confirm this with counsel. Do not copy another company's jurisdiction clause.

**Remaining markers on the page (complete list):**

| Marker | Section | Times |
|---|---|---|
| `[आधिकारिक विवरण यहाँ जोड़ें]` | `#privacy` | 1 |
| `[FORM PROVIDER / CRM का नाम]` | `#privacy` | 1 |
| `[आधिकारिक फ़ॉर्म प्रदाता का विवरण यहाँ जोड़ें]` | `#privacy` | 1 |
| `[ANALYTICS / ट्रैकिंग TOOL का विवरण यहाँ जोड़ें — …]` | `#privacy` | 1 |
| `[HTTPS / एन्क्रिप्शन, ऐक्सेस नियंत्रण, लॉगिंग …]` | `#privacy` | 1 |
| `[आधिकारिक सूची यहाँ जोड़ें]` | `#privacy` | 1 |
| `[आधिकारिक शिकायत निवारण तंत्र का विवरण यहाँ जोड़ें]` | `#privacy` | 1 |
| `[आधिकारिक क्षेत्र/जिला — जैसे अलवर, राजस्थान]` | `#terms` | 1 |

**Total: 8 markers remaining** (plus 35 gold `.to-fill` markers inside
`#guidelines` — see section 2a). Every one is visually obvious on the page and easy
to find with a single Ctrl+F for `[`.

---

## 2a. आवेदन निर्देशिका section — placeholders to fill

The **आवेदन निर्देशिका** section (`#guidelines`) was built from the CM JAY application
framework. The legal/process wording is standard and reusable as-is. Everything that is
**specific to Wonder Megacity** is marked with a gold `[…]` placeholder — **41 in total**.
Search the page for `[` or the gold `.to-fill` markers.

| Where | What is missing |
|---|---|
| परियोजना की विशेषताएँ | Saleable area + unit count for Studio / 2BHK / 3BHK; building height, tower count, basement/stilt/ground structure; per-floor amenities — **the brochure button here is a placeholder for this; the official brochure PDF is already live** |
| भुगतान राशि का विवरण | Base price + registration amount for all 4 configurations |
| भुगतान राशि का विवरण | The official notice (allotment/lottery dates & serial no.) |
| भुगतान राशि का विवरण | Floor numbers in the 4 upper-floor slab milestones of the payment plan |
| भुगतान राशि का विवरण | Current construction progress |
| भुगतान राशि का विवरण | Club House Infrastructure charge, PLC % |
| भुगतान राशि का विवरण | Special discount amount per configuration |
| आवेदन में सफल होने पर आवंटन प्रक्रिया | **Developer's bank account name** for payment |
| ऑनलाइन आवेदन प्रक्रिया | Developer name, full postal address, email, contact number, and bank details (account name / number / IFSC / branch) |

> ⚠️ **The bank details are the most critical item.** Application money is paid to
> the developer's account, so these must be the real Wonder Megacity details — do not
> copy them from any other project or from `cmjanaawas.com` (which is a different
> project in Jaipur).

---

## 3. REQUIRED — project facts still missing

The About section and the facts list intentionally avoid stating anything unverified.
Supply from the official brochure / layout plan:

- ⬜ Land area (कुल क्षेत्रफल)
- ⬜ Flat sizes / carpet area (फ्लैट आकार) — brochure button links to the PDF
- ⬜ Number of flats / units (कुल फ्लैट/इकाई संख्या)
- ⬜ Approved amenities (स्वीकृत सुविधाएँ)
- ⬜ Development / possession schedule (विकास एवं कब्जा समय-सीमा)
- ⬜ Land parcel / revenue record details
- ⬜ Any nearby landmarks — **only** ones you can verify. The site currently states
  **no** distances to schools, hospitals, railway stations or highways.

Edit these in `index.html` (`#about` block) or in `config.js → about`.

---

## 4. RECOMMENDED — before launch polish

- ⬜ **Production domain** → set `seo.siteUrl` in `config.js`, then run
  `node tools/generate-seo.js`. That writes `robots.txt` + `sitemap.xml` and turns
  the `canonical`, `og:url`, `og:image` and `twitter:image` tags into absolute URLs.
  Until then the canonical holds a deliberately invalid `https://__DOMAIN__/`
  sentinel — a *wrong* canonical can deindex the real domain, an invalid one is
  simply ignored. The generator refuses to invent a domain.
- ⬜ **Social share cover image** (1200×630) → `assets/img/og-cover.jpg`, referenced in
  the `og:image` and `twitter:image` meta tags.
- ⬜ **Real favicon** → replace the inline SVG monogram in `index.html`, or replace
  the monogram in `tools/make-icons.js` and re-run it to regenerate the PNG set.
- ⬜ **Social media links** → `config.js → contact.social` (footer icons appear only for
  links that are actually set).
- ⬜ **Business hours** → `config.js → contact.businessHours`. The card is hidden while
  this is empty — hours were never invented, so set it only with real times.
- ⬜ **Privacy / grievance email** → `config.js → contact.privacyEmail`. It fills the
  "गोपनीयता संपर्क" row in Privacy Policy §11. Leave it empty and `contact.email` is
  used for both.
- ⬜ **Privacy policy last-updated date** → `index.html` → `#privacy` item 10.
- ⬜ **Terms last-updated date** → `index.html` → `#terms` item 11.
- ⬜ **Map privacy** → if the exact location should not be public, keep
  `map.embedUrl` empty and publish only the "Get Directions" link.
- ⬜ **Spam protection** → the form ships with a honeypot field. For a public launch,
  also add rate limiting or a CAPTCHA at the form endpoint.
- ⬜ **HTTPS** → required, especially for the enquiry form.
- ⬜ **`legal.lastUpdated`** → `config.js → legal.lastUpdated`, if you want the footer
  to carry a revision date.

---

## 5. HOW TO FILL EACH THING IN

Almost everything lives in one file: **`assets/js/config.js`**. Edit, save, refresh.

```js
// 1. Logo
logo: { src: 'assets/img/logo.svg', ... }

// 2. Hero
hero: { type: 'image', src: 'assets/img/hero.jpg', ... }

// 3. RERA — set the number AND flip the flag
rera: {
  number: 'RERA-RAJ/2026/XXXX',
  verified: true          // <- only after verification
}

// 4. CMJAY-3A — flip the flag
cmjay: { approved: true }

// 5. Contact — the call / WhatsApp / email cards activate automatically
contact: {
  phone: '+91XXXXXXXXXX',
  whatsapp: '91XXXXXXXXXX',
  email: 'info@example.com',
  privacyEmail: 'privacy@example.com',   // fills Privacy Policy §11
  businessHours: 'Mon-Sat, 10:00 AM - 6:00 PM'  // card appears only when set
}

// 6. Form endpoint
form: { endpoint: 'https://formspree.io/f/xxxxxxx', endpointType: 'json' }

// 7. Map
map: { embedUrl: 'https://www.google.com/maps/embed?pb=...' }

// 8. Facilities — replace label, set confirmed: true
facilities: [
  { icon: 'road', label: 'Internal Roads', note: '...', confirmed: true },
  ...
]

// 9. Production domain — then run: node tools/generate-seo.js
seo: { siteUrl: 'https://www.yourdomain.com' }
```

The RERA and CMJAY-3A "pending" chips disappear automatically once `verified: true` /
`approved: true` is set. The RERA footer status changes to
"Verified against official records" at the same time.

### The two helper tools

```bash
node tools/generate-seo.js   # robots.txt + sitemap.xml + absolute canonical/og URLs
node tools/make-icons.js     # regenerate the PNG favicon set from the monogram
```

`generate-seo.js` refuses to run when `seo.siteUrl` is empty — it will not invent a
domain. Use `--check` to preview and `--domain https://…` to override for one run.

---

## 6. DEPLOYMENT

The site is **static** — no build step, no dependencies, no server-side code.

1. Upload the whole folder to any static host (Netlify, Vercel, Cloudflare Pages,
   GitHub Pages, cPanel, S3, or plain shared hosting).
2. Keep the folder structure exactly as it is:
   ```
   index.html
   site.webmanifest
   robots.txt          (generated)
   sitemap.xml         (generated)
   assets/css/styles.css
   assets/js/config.js
   assets/js/app.js
   assets/img/…
   tools/…
   ```
3. `index.html` must be at the domain root (or adjust paths if deploying to a subfolder).
4. Point the domain at the host and confirm HTTPS is on.

**Hosting notes**
- `config.js` is a plain script, not a module, so it works on any host.
- `robots.txt` and `sitemap.xml` are generated — if you deploy to GitHub Pages you can
  also add an empty `.nojekyll` file to stop Jekyll from ignoring any folder that
  begins with an underscore.
- If you change the form provider after launch, update the Privacy Policy section 4
  and 6 to match the new provider, cookies and analytics.

---

## 7. WHAT WAS DELIBERATELY NOT DONE

Per the brief, the site does **not** contain, and must not be added without evidence:

- ❌ Fabricated RERA numbers, certificates or government logos
- ❌ Self-awarded approval or trust badges. The CM JAY URBAN mark shown in the hero
  and footer is the official scheme logo, not a project-specific endorsement — do not
  add any further badge implying an approval the project does not hold.
- ❌ Bank logos or named bank partnerships
- ❌ Fake reviews, testimonials, visitor counters or ratings
- ❌ "Limited units available" urgency, countdown timers or pop-ups
- ❌ Invented prices, ROI claims, possession dates or area figures
- ❌ Unverified distances to nearby landmarks
- ❌ Any claim that RERA / CMJAY-3A / bank financing guarantees an outcome
- ❌ A marketing-consent checkbox (the only checkbox is the privacy-policy consent,
  and it is never pre-selected)
- ❌ A fake "enquiry sent" success message when no backend is connected
