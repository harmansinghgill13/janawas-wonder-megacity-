/* ==========================================================================
   WONDER MEGACITY (PHASE 2) — CENTRAL CONTENT CONFIGURATION
   --------------------------------------------------------------------------
   This is the ONLY file you need to edit to replace all project content.
   Every value below that is empty ("") or in [SQUARE BRACKETS] is a
   placeholder waiting for official information.

   HOW PLACEHOLDERS WORK
   - Logo / hero / gallery: if `src` is empty, a clearly-labelled
     placeholder tile is rendered. The moment you set `src` to a real file
     path, the real media is used instead. If a path is set but the file is
     missing, the placeholder returns automatically (no broken images).
   - Static copy (About, the project facts list, the Hindi legal
     sections) lives directly in index.html so it is SEO-friendly and
     works without JavaScript. Search index.html for
     "[आधिकारिक" to find every spot that needs your
     official wording.
   - RERA / CMJAY-3A: they are only shown as "confirmed" when you flip the
     `verified` / `approved` flags to true.
   - `seo.siteUrl`: set this to your production domain, then run
     `node tools/generate-seo.js` to write robots.txt + sitemap.xml and
     to turn the canonical/og:url placeholders into absolute URLs.
   ========================================================================== */

window.SITE_CONFIG = {

  /* ------------------------------------------------------------------ *
   * 1. PROJECT IDENTITY
   * ------------------------------------------------------------------ */
  project: {
    name: 'Wonder Megacity',
    phase: 'Phase 2',
    fullName: 'Wonder Megacity (Phase 2)',
    tagline: 'A Place to Build Your Family.',
    taglineHi: 'आपके व पुरे परिवार के लिए आराम, सुरक्षा, सुकून व बेहतर जीवनशैली का संगम ।',
    locationHi: '200 फीट रोड, अलवर सिटी — राजस्थान के विकासशील मध्य राजस्थान क्षेत्र में।'
  },

  /* ------------------------------------------------------------------ *
   * 2. LOGO
   *    Set `src` to your logo file (e.g. "assets/img/logo.svg").
   * ------------------------------------------------------------------ */
  logo: {
    src: 'assets/img/logo.png',
    placeholder: '[ADD PROJECT LOGO]',
    alt: 'Wonder Megacity (Phase 2) logo'
  },

  /* ------------------------------------------------------------------ *
   * 3. HERO MEDIA
   *    type: 'image' | 'video'
   *    Set src to "assets/img/hero.jpg" (or your MP4 for video).
   * ------------------------------------------------------------------ */
  hero: {
    type: 'image',
    src: 'assets/img/hero.jpg',
    placeholder: '[HERO MEDIA]',
    alt: 'Landscaped park area inside Wonder Megacity (Phase 2), 200 Feet Road, Alwar City',
    videoPoster: '',
    overlay: 0.55
  },

  /* ------------------------------------------------------------------ *
   * 4. REGULATORY & SCHEME DETAILS
   *    Only verified items are presented as confirmed.
   * ------------------------------------------------------------------ */
  rera: {
    number: 'RAJ/P/2026/5371',
    verified: true,          // set true ONLY after verification
    authority: 'Rajasthan Real Estate Regulatory Authority'
  },

  cmjay: {
    name: 'Chief Minister Jan Awas Yojana (CMJAY-3A)',
    approved: true,           // set true ONLY after official approval
    detail: 'Phase 2 project under the scheme'
  },

  bank: {
    available: true,
    note: 'Subject to bank eligibility and approval',
    bankNames: ''             // leave empty until verified; no bank logos shown
  },

  /* ------------------------------------------------------------------ *
   * 5. ADDRESS & MAP
   *    `embedUrl` — paste a Google Maps embed src once the exact location
   *    is confirmed. Empty = elegant placeholder panel.
   * ------------------------------------------------------------------ */
  address: {
    line1: '200 Feet Road',
    city: 'Alwar City',
    state: 'Rajasthan',
    pincode: '301001',
    country: 'India',
    full: '200 Feet Road, Alwar City, In the Heart of Alwar'
  },

  map: {
    embedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1768.2629448152156!2d76.64418069322232!3d27.577220976257433!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3972976e57f728dd%3A0x13246eb14ec1fb7e!2sWonder%20Mega%20City%20-%20PremiumFlatsinAlwar!5e0!3m2!1sen!2sin!4v1792648730879!5m2!1sen!2sin',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=200%20Feet%20Road%2C%20Alwar%20City%2C%20Rajasthan%20301001'
  },

  /* ------------------------------------------------------------------ *
   * 6. CONTACT DETAILS
   *    Fill in and the click-to-call / WhatsApp buttons light up.
   *    Leave blank and they render as disabled placeholders.
   * ------------------------------------------------------------------ */
  contact: {
    phone: '',                        // e.g. "+91XXXXXXXXXX"
    phoneDisplay: '[OFFICIAL PHONE NUMBER]',
    whatsapp: '',                     // e.g. "91XXXXXXXXXX" (country code, no +)
    whatsappDisplay: '[OFFICIAL WHATSAPP NUMBER]',
    email: 'saagarbuildestate@gmail.com',
    emailDisplay: 'saagarbuildestate@gmail.com',
    privacyEmail: '',                 // grievance / privacy contact (privacy policy §11)
    privacyEmailDisplay: '[OFFICIAL EMAIL ADDRESS]',
    businessHours: '',                // e.g. "Mon-Sat, 10:00 AM - 6:00 PM" — card stays hidden until set
    social: {
      facebook: '',
      instagram: '',
      youtube: '',
      linkedin: '',
      x: ''
    }
  },

  /* ------------------------------------------------------------------ *
   * 7. BOOKING FORM ENDPOINT
   *    Leave `endpoint` empty to keep the form in a safe, honest
   *    "not yet connected" state — it will never fake a success.
   *    Example: endpoint: "https://formspree.io/f/xxxxxxx"
   *    NOTE: this form collects Aadhaar/PAN and date of birth. Use a
   *    storage provider that meets your legal obligations for KYC data.
   * ------------------------------------------------------------------ */
  form: {
    endpoint: '',
    endpointType: 'json',             // 'json' | 'formdata'
    successMessage:
      'धन्यवाद! आपकी बुकिंग प्राप्त हो गई है। हमारी टीम पुष्टि के लिए आपसे संपर्क करेगी।',
    errorMessage:
      'क्षमा करें, बुकिंग भेजी नहीं जा सकी। कृपया पुनः प्रयास करें या हमसे सीधे संपर्क करें।',
    notConfiguredMessage:
      'यह बुकिंग फ़ॉर्म अभी कनेक्ट नहीं किया गया है। भुगतान गेटवे भी जल्द ही जोड़ा जाएगा। कृपया तब तक नीचे दिए गए फ़ोन / WhatsApp विकल्पों का उपयोग करें, अथवा [FORM ENDPOINT] कॉन्फ़िगर करें।'
  },

  /* ------------------------------------------------------------------ *
   * 7b. PAYMENT (BOOKING AMOUNT)
   *    `checkoutUrl` — paste your payment gateway link here once ready
   *    (Razorpay / Cashfree / BillDesk payment page or hosted checkout).
   *    While empty, submitting the booking shows an honest "gateway
   *    coming soon" message instead of a broken redirect.
   * ------------------------------------------------------------------ */
  payment: {
    amount: 11000,
    amountDisplay: '₹11,000',
    checkoutUrl: 'https://rzp.io/rzp/v6kxMEl',
    notConfiguredMessage:
      'आपकी बुकिंग राशि ₹11,000 तय है। भुगतान गेटवे अभी जोड़ा नहीं गया है — जल्द ही यहाँ से ₹11,000 का भुगतान किया जा सकेगा। तब तक कृपया हमसे फ़ोन अथवा WhatsApp पर संपर्क करें।'
  },

  /* ------------------------------------------------------------------ *
   * 8. ABOUT SECTION
   *    The About copy and the project facts list live as static HTML in
   *    index.html (#about) so that search engines and visitors with
   *    JavaScript disabled still receive the full text. Edit them there.
   * ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ *
   * 9. PROJECT HIGHLIGHTS (4 blocks)
   * ------------------------------------------------------------------ */
  highlights: [
    {
      icon: 'shield',
      label: 'RERA Registration',
      bind: 'rera.number',
      value: '[OFFICIAL REGISTRATION NUMBER]',
      note: 'Verified against official records — Rajasthan Real Estate Regulatory Authority',
      pending: false
    },
    {
      icon: 'landmark',
      label: 'Scheme',
      bind: 'cmjay.name',
      value: 'Chief Minister Jan Awas Yojana (CMJAY-3A)',
      note: 'Phase 2 project under the scheme',
      pending: false
    },
    {
      icon: 'pin',
      label: 'Location',
      value: '200 Feet Road, Alwar City, Rajasthan',
      note: 'Pincode 301001, India',
      pending: false
    },
    {
      icon: 'bank',
      label: 'Financing',
      value: 'Bank Loan Facility Available',
      note: 'Subject to bank terms and eligibility',
      pending: false
    }
  ],

  /* ------------------------------------------------------------------ *
   * 10. GALLERY
   *     - `src` empty  -> labelled placeholder tile
   *     - `src` set    -> real media (falls back to placeholder if missing)
   *     - `thumb`      -> small derivative used by the grid tile
   *     - type: 'image' | 'video' | 'youtube' | 'vimeo'
   *     Regenerate with: python tools/build-assets.py
   * ------------------------------------------------------------------ */
  gallery: {
    categories: [
      { key: 'all', label: 'All' },
      { key: 'buildings', label: 'Building Views' },
      { key: 'park', label: 'Park & Landscaping' },
      { key: 'site', label: 'Site Photographs' },
      { key: 'videos', label: 'Videos' }
    ],
    featured: {
      type: 'image',
      src: 'assets/img/featured.jpg',
      placeholder: '[HERO_MEDIA]',
      alt: 'Completed building at Wonder Megacity (Phase 2)',
      caption: 'Wonder Megacity (Phase 2) — 200 Feet Road, Alwar City',
      category: 'buildings'
    },
    items: [
      {
        type: 'image', src: 'assets/img/building-01.jpg', thumb: 'assets/img/thumbs/building-01.jpg',
        alt: 'Completed building at Wonder Megacity (Phase 2)',
        caption: 'Building View', category: 'buildings', size: 'tall'
      },
      {
        type: 'image', src: 'assets/img/building-02.jpg', thumb: 'assets/img/thumbs/building-02.jpg',
        alt: 'Completed building at Wonder Megacity (Phase 2)',
        caption: 'Building View', category: 'buildings', size: 'wide'
      },
      {
        type: 'image', src: 'assets/img/park-entry-01.jpg', thumb: 'assets/img/thumbs/park-entry-01.jpg',
        alt: 'Park entry area at Wonder Megacity (Phase 2)',
        caption: 'Park Entry', category: 'park', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/park-entry-02.jpg', thumb: 'assets/img/thumbs/park-entry-02.jpg',
        alt: 'Park entry area at Wonder Megacity (Phase 2)',
        caption: 'Park Entry', category: 'park', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/park-01.jpg', thumb: 'assets/img/thumbs/park-01.jpg',
        alt: 'Landscaped park area within Wonder Megacity (Phase 2)',
        caption: 'Park View', category: 'park', size: 'tall'
      },
      {
        type: 'image', src: 'assets/img/park-02.jpg', thumb: 'assets/img/thumbs/park-02.jpg',
        alt: 'Wide view of the landscaped park area at Wonder Megacity (Phase 2)',
        caption: 'Park View', category: 'park', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/park-03.jpg', thumb: 'assets/img/thumbs/park-03.jpg',
        alt: 'Landscaped park area within Wonder Megacity (Phase 2)',
        caption: 'Park View', category: 'park', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/park-04.jpg', thumb: 'assets/img/thumbs/park-04.jpg',
        alt: 'Landscaped park area within Wonder Megacity (Phase 2)',
        caption: 'Park View', category: 'park', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/park-05.jpg', thumb: 'assets/img/thumbs/park-05.jpg',
        alt: 'Landscaped park area within Wonder Megacity (Phase 2)',
        caption: 'Park View', category: 'park', size: 'wide'
      },
      {
        type: 'image', src: 'assets/img/site-01.jpg', thumb: 'assets/img/thumbs/site-01.jpg',
        alt: 'Site photograph from Wonder Megacity (Phase 2)',
        caption: 'Site Photograph', category: 'site', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/site-02.jpg', thumb: 'assets/img/thumbs/site-02.jpg',
        alt: 'Site photograph from Wonder Megacity (Phase 2)',
        caption: 'Site Photograph', category: 'site', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/site-03.jpg', thumb: 'assets/img/thumbs/site-03.jpg',
        alt: 'Site photograph from Wonder Megacity (Phase 2)',
        caption: 'Site Photograph', category: 'site', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/site-04.jpg', thumb: 'assets/img/thumbs/site-04.jpg',
        alt: 'Site photograph from Wonder Megacity (Phase 2)',
        caption: 'Site Photograph', category: 'site', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/site-05.jpg', thumb: 'assets/img/thumbs/site-05.jpg',
        alt: 'Site photograph from Wonder Megacity (Phase 2)',
        caption: 'Site Photograph', category: 'site', size: 'normal'
      },
      {
        type: 'image', src: 'assets/img/site-06.jpg', thumb: 'assets/img/thumbs/site-06.jpg',
        alt: 'Site photograph from Wonder Megacity (Phase 2)',
        caption: 'Site Photograph', category: 'site', size: 'normal'
      },
      {
        type: 'video', src: 'assets/img/project-video-01.mp4',
        poster: 'assets/img/thumbs/project-video-01-poster.jpg',
        alt: 'Wonder Megacity (Phase 2) project video',
        caption: 'Project Video', category: 'videos', size: 'wide'
      },
      {
        type: 'video', src: 'assets/img/project-video-02.mp4',
        poster: 'assets/img/thumbs/project-video-02-poster.jpg',
        alt: 'Wonder Megacity (Phase 2) project video',
        caption: 'Project Video', category: 'videos', size: 'normal'
      }
    ]
  },

  /* ------------------------------------------------------------------ *
   * 11. FACILITIES
   *     Only list what is confirmed in the official brochure.
   *     Set `confirmed: true` and replace the label to publish an item.
   * ------------------------------------------------------------------ */
  facilities: [],   // rendered statically in index.html (#facilities)

  /* ------------------------------------------------------------------ *
   * 12. SITE-WIDE SEO / SOCIAL
   *     `siteUrl` is required before publishing. Run
   *     `node tools/generate-seo.js` after setting it.
   * ------------------------------------------------------------------ */
  seo: {
    title: 'Wonder Megacity (Phase 2) — Residential Flats on 200 Feet Road, Alwar City, Rajasthan',
    description:
      'Wonder Megacity (Phase 2) is a residential flats development on 200 Feet Road, Alwar City, Rajasthan – 301001, in the Chief Minister Jan Awas Yojana framework. RERA registration details, project photos and videos, Hindi rules, privacy policy and enquiry form in one place.',
    keywords:
      'Wonder Megacity Phase 2, Alwar residential flats, Alwar City flats, 200 Feet Road Alwar City, CMJAY-3A Alwar, RERA Alwar residential flats',
    siteUrl: 'https://janawas.co.in',   // run `node tools/generate-seo.js` after each deploy
    ogImage: 'assets/img/og-cover.jpg', // 1200x630 social cover
    twitterHandle: '',
    locale: 'en_IN',
    alternateLocale: 'hi_IN'
  },

  /* ------------------------------------------------------------------ *
   * 13. LEGAL / FOOTER
   * ------------------------------------------------------------------ */
  legal: {
    copyrightEntity: 'Saagar build estate',
    copyrightEntityDisplay: 'Saagar build estate',
    lastUpdated: ''                    // e.g. "21 अक्टूबर 2026"
  }
};
