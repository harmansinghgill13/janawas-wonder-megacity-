/* ==========================================================================
   WONDER MEGACITY (PHASE 2) — INTERACTION LAYER
   --------------------------------------------------------------------------
   Reads window.SITE_CONFIG (assets/js/config.js) and wires up:
   - content binding + logo / hero media
   - highlights, facilities, gallery (filters + lightbox + video)
   - map embed, contact links
   - Hindi accordions
   - booking form (validation, honest submit state)
   - sticky header, mobile nav, scroll-spy, scroll reveal
   All behaviour degrades gracefully: with JS off the Hindi legal content,
   address, form structure and footer still render as static markup.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.SITE_CONFIG || {};
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------------- *
   * 0. SMALL HELPERS
   * ---------------------------------------------------------------- */
  function get(path) {
    return path.split('.').reduce(function (o, k) {
      return (o && o[k] !== undefined) ? o[k] : undefined;
    }, CFG);
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function icon(name) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }

  function isValidUrl(u) {
    return typeof u === 'string' && /^https?:\/\//i.test(u.trim());
  }

  /* Total height of everything fixed to the top of the viewport
     (notification bar + gap + header). Measured from the DOM so it stays
     correct whatever the heights and offsets are set to in CSS. */
  function stickyOffset() {
    var header = $('#siteHeader');
    if (header) {
      var hr = header.getBoundingClientRect();
      // the header is position:fixed, so its bottom edge IS the height of
      // the whole sticky stack (bar + gap + header)
      if (hr.height) return hr.bottom;
    }
    var bar = $('#hero__notify');
    if (bar && bar.getBoundingClientRect().height) {
      return bar.getBoundingClientRect().height;
    }
    return 68;
  }

  function youtubeEmbed(url) {
    var m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);
    if (!m) return null;
    return 'https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&rel=0&modestbranding=1';
  }

  function vimeoEmbed(url) {
    var m = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (!m) return null;
    return 'https://player.vimeo.com/video/' + m[1] + '?autoplay=1';
  }

  /* ---------------------------------------------------------------- *
   * 1. NORMALIZE CONFIG
   *    If a real value is supplied for a field that still shows the
   *    default placeholder label, the real value wins.
   * ---------------------------------------------------------------- */
  function normalizeConfig() {
    if (CFG.legal) {
      if (CFG.legal.copyrightEntity &&
          CFG.legal.copyrightEntityDisplay === '[OFFICIAL LEGAL ENTITY NAME]') {
        CFG.legal.copyrightEntityDisplay = CFG.legal.copyrightEntity;
      }
    }
    if (CFG.contact) {
      if (CFG.contact.phone && CFG.contact.phoneDisplay === '[OFFICIAL PHONE NUMBER]') {
        CFG.contact.phoneDisplay = CFG.contact.phone;
      }
      if (CFG.contact.whatsapp && CFG.contact.whatsappDisplay === '[OFFICIAL WHATSAPP NUMBER]') {
        CFG.contact.whatsappDisplay = CFG.contact.whatsapp;
      }
      if (CFG.contact.email && CFG.contact.emailDisplay === '[OFFICIAL EMAIL ADDRESS]') {
        CFG.contact.emailDisplay = CFG.contact.email;
      }
      if (CFG.contact.privacyEmail && CFG.contact.privacyEmailDisplay === '[OFFICIAL EMAIL ADDRESS]') {
        CFG.contact.privacyEmailDisplay = CFG.contact.privacyEmail;
      }
    }
    if (CFG.rera && CFG.rera.number && CFG.rera.placeholder === '[OFFICIAL RERA NUMBER]') {
      CFG.rera.placeholder = CFG.rera.number;
    }
  }

  /* ---------------------------------------------------------------- *
   * 2. BIND CONFIG VALUES INTO STATIC MARKUP
   *    Only non-empty values replace the visible placeholder.
   * ---------------------------------------------------------------- */
  function applyBindings() {
    $$('[data-bind]').forEach(function (node) {
      var val = get(node.getAttribute('data-bind'));
      if (val === undefined || val === null || val === '') return;
      node.textContent = String(val);
    });
  }

  /* ---------------------------------------------------------------- *
   * 2. LOGO
   * ---------------------------------------------------------------- */
  function renderLogo() {
    var logo = CFG.logo || {};
    var holders = [$('#brandLogo'), $('#footerLogo')];
    holders.forEach(function (holder) {
      if (!holder) return;
      holder.innerHTML = '';
      if (logo.src) {
        var img = el('img', {
          src: logo.src,
          alt: logo.alt || 'Wonder Megacity (Phase 2) logo',
          loading: 'eager',
          onerror: function () { swapToPlaceholder(holder); }
        });
        holder.appendChild(img);
      } else {
        swapToPlaceholder(holder);
      }
    });

    function swapToPlaceholder(holder) {
      holder.innerHTML = '';
      holder.appendChild(el('span', {
        text: 'W',
        style: 'font-family:var(--font-display);font-weight:700;font-size:1.05rem;color:var(--accent);line-height:1;'
      }));
      holder.setAttribute('title', logo.placeholder || '[ADD PROJECT LOGO]');
    }
  }

  /* ---------------------------------------------------------------- *
   * 3. HERO MEDIA
   * ---------------------------------------------------------------- */
  function renderHero() {
    var hero = CFG.hero || {};
    var wrap = $('#heroMedia');
    if (!wrap) return;

    if (hero.src) {
      if (hero.type === 'video') {
        var v = el('video', {
          src: hero.src,
          autoplay: '', muted: '', loop: '', playsinline: '',
          'aria-label': hero.alt || 'Wonder Megacity (Phase 2) project video'
        });
        if (hero.videoPoster) v.setAttribute('poster', hero.videoPoster);
        v.addEventListener('error', function () { fallback(); });
        wrap.appendChild(v);
      } else {
        var img = el('img', {
          src: hero.src,
          alt: hero.alt || '',
          fetchpriority: 'high',
          decoding: 'async',
          onerror: function () { fallback(); }
        });
        wrap.appendChild(img);
      }
    } else {
      fallback();
    }

    function fallback() {
      wrap.innerHTML = '';
      var ph = el('div', { class: 'hero__placeholder' }, [
        el('span', { class: 'hero__placeholder-label', text: hero.placeholder || '[HERO MEDIA]' })
      ]);
      wrap.appendChild(ph);
    }
  }

  /* ---------------------------------------------------------------- *
   * 4. HERO FACTS — verification-aware
   * ---------------------------------------------------------------- */
  function renderHeroFacts() {
    var rera = CFG.rera || {};
    var cmjay = CFG.cmjay || {};

    var reraRow = $('[data-fact="rera"]');
    if (reraRow) {
      var chip = reraRow.querySelector('[data-role="pending"]');
      if (rera.verified && rera.number) {
        if (chip) chip.remove();
      } else if (chip) {
        chip.textContent = 'Verification pending';
      }
    }

    var cmRow = $('[data-fact="cmjay"]');
    if (cmRow) {
      var cchip = cmRow.querySelector('[data-role="pending"]');
      if (cmjay.approved) {
        if (cchip) cchip.remove();
      } else if (cchip) {
        cchip.textContent = cmjay.detail || 'Approval confirmation pending';
      }
    }

    var reraStatus = $('#reraStatus');
    if (reraStatus) {
      if (rera.verified && rera.number) {
        reraStatus.textContent = 'Verified against official records';
        reraStatus.style.opacity = '.85';
      } else {
        reraStatus.textContent = 'Verification pending';
        reraStatus.style.opacity = '.75';
      }
    }
  }

  /* ---------------------------------------------------------------- *
   * 5. PROJECT HIGHLIGHTS
   * ---------------------------------------------------------------- */
  function renderHighlights() {
    var grid = $('#highlightsGrid');
    if (!grid) return;
    var list = CFG.highlights || [];
    grid.innerHTML = '';

    list.forEach(function (h, i) {
      // `bind` pulls the value straight from another config path so the card
      // can never drift from the source of truth (e.g. rera.number)
      var bound = h.bind ? get(h.bind) : '';
      var value = bound || h.value;
      var pending = h.pending === true;
      if (pending && bound) pending = false;

      var card = el('div', { class: 'highlight' }, [
        el('div', { class: 'highlight__icon' }, [icon(h.icon || 'shield')]),
        el('p', { class: 'highlight__label', text: h.label }),
        el('p', { class: 'highlight__value', text: value }),
        h.note ? el('p', { class: 'highlight__note', text: h.note }) : null,
        pending ? el('span', { class: 'pending-chip', text: 'Verification pending' }) : null
      ]);
      card.setAttribute('data-reveal-delay', String(Math.min(i, 5)));
      grid.appendChild(card);
    });
  }

  /* ---------------------------------------------------------------- *
   * 6. FACILITIES
   * ---------------------------------------------------------------- */
  function renderFacilities() {
    var grid = $('#facilitiesGrid');
    if (!grid) return;
    var list = CFG.facilities || [];
    grid.innerHTML = '';

    list.forEach(function (f, i) {
      var confirmed = f.confirmed === true;
      var card = el('div', { class: 'facility' + (confirmed ? '' : ' facility--pending') }, [
        el('div', { class: 'facility__icon' }, [icon(f.icon || 'road')]),
        el('div', {}, [
          el('p', { class: 'facility__title', text: f.label }),
          el('p', { class: 'facility__note', text: confirmed ? (f.note || '') : (f.note || 'Confirm from the official project brochure before publishing.') })
        ])
      ]);
      card.setAttribute('data-reveal-delay', String(Math.min(i, 5)));
      grid.appendChild(card);
    });
  }

  /* ---------------------------------------------------------------- *
   * 7. GALLERY
   * ---------------------------------------------------------------- */
  var galleryState = { active: 'all', items: [], visible: [] };

  function mediaPlaceholder(item) {
    return el('span', { class: 'media-placeholder' }, [
      el('span', { class: 'media-placeholder__label', text: item.placeholder || '[PROJECT_MEDIA]' }),
      el('span', { class: 'media-placeholder__hint', text: 'Add the file to assets/img/ and set its path in config.js' })
    ]);
  }

  function buildMedia(item, opts) {
    opts = opts || {};
    var wrap = document.createDocumentFragment();

    if (!item.src) {
      wrap.appendChild(mediaPlaceholder(item));
      return wrap;
    }

    // grid tiles use the small derivative; the lightbox uses the full file
    var mediaSrc = (opts.thumb && item.thumb) ? item.thumb : item.src;

    if (item.type === 'video') {
      var v = el('video', {
        src: item.src,
        controls: opts.controls === false ? null : '',
        playsinline: '',
        preload: 'none',
        'aria-label': item.alt || item.caption || 'Project video'
      });
      if (item.poster) v.setAttribute('poster', item.poster);
      v.addEventListener('error', function () { replaceWithPlaceholder(v, item); });
      wrap.appendChild(v);
    } else if (item.type === 'youtube' || item.type === 'vimeo') {
      var src = item.type === 'youtube' ? youtubeEmbed(item.src) : vimeoEmbed(item.src);
      if (!src) {
        wrap.appendChild(mediaPlaceholder(item));
        return wrap;
      }
      var f = el('iframe', {
        src: src + (src.indexOf('?') > -1 ? '&' : '?') + 'title=0&byline=0',
        title: item.caption || item.alt || 'Project video',
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
        allowfullscreen: '',
        loading: 'lazy',
        style: 'width:100%;height:100%;border:0;'
      });
      wrap.appendChild(f);
    } else {
      var img = el('img', {
        src: mediaSrc,
        alt: item.alt || item.caption || 'Project image',
        loading: 'lazy',
        decoding: 'async',
        onerror: function () { replaceWithPlaceholder(img, item); }
      });
      wrap.appendChild(img);
    }
    return wrap;
  }

  function replaceWithPlaceholder(node, item) {
    var ph = mediaPlaceholder(item);
    if (node.parentNode) node.parentNode.replaceChild(ph, node);
  }

  function renderGalleryFilters() {
    var box = $('#galleryFilters');
    if (!box) return;
    var cats = (CFG.gallery && CFG.gallery.categories) || [];
    if (cats.length <= 1) { box.remove(); return; }
    box.innerHTML = '';

    cats.forEach(function (c, i) {
      var btn = el('button', {
        type: 'button',
        class: 'filter-btn',
        'aria-pressed': i === 0 ? 'true' : 'false',
        'data-cat': c.key,
        text: c.label
      });
      btn.addEventListener('click', function () {
        galleryState.active = c.key;
        $$('.filter-btn', box).forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-cat') === c.key ? 'true' : 'false');
        });
        renderGalleryGrid();
      });
      box.appendChild(btn);
    });
  }

  function renderGalleryFeatured() {
    var host = $('#galleryFeatured');
    if (!host) return;
    var f = (CFG.gallery && CFG.gallery.featured) || {};
    host.innerHTML = '';
    host.setAttribute('role', 'button');
    host.setAttribute('tabindex', '0');
    host.setAttribute('aria-label', 'Open featured media: ' + (f.caption || 'Project media'));
    host.appendChild(buildMedia(f, { controls: false }));

    if (f.caption) {
      host.appendChild(el('span', { class: 'gallery__featured-caption' }, [
        el('strong', { text: f.caption }),
        f.alt ? el('span', { text: f.alt }) : null
      ]));
    }

    function open(e) {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      // the featured tile opens the featured media itself, not the first grid item
      var f = (CFG.gallery && CFG.gallery.featured) || {};
      var grid = (galleryState.visible && galleryState.visible.length)
        ? galleryState.visible
        : galleryState.items;
      openLightbox(0, [f].concat(grid || []));
    }
    host.addEventListener('click', open);
    host.addEventListener('keydown', open);
  }

  function renderGalleryGrid() {
    var grid = $('#galleryGrid');
    if (!grid) return;
    var all = (CFG.gallery && CFG.gallery.items) || [];
    galleryState.items = all;

    var visible = galleryState.active === 'all'
      ? all
      : all.filter(function (m) { return m.category === galleryState.active; });

    galleryState.visible = visible;
    grid.innerHTML = '';

    if (!visible.length) {
      grid.appendChild(el('p', {
        class: 'section-lede',
        style: 'grid-column:1/-1',
        text: 'इस श्रेणी में अभी कोई मीडिया प्रकाशित नहीं है।'
      }));
      return;
    }

    visible.forEach(function (item, i) {
      var isVideo = item.type && item.type !== 'image';
      var btn = el('button', {
        type: 'button',
        class: 'gallery__item' + (item.size ? ' gallery__item--' + item.size : ''),
        'aria-label': 'Open ' + (item.caption || 'media')
      });
      btn.appendChild(buildMedia(item, { controls: false, thumb: true }));

      if (isVideo) {
        btn.appendChild(el('span', { class: 'play-badge' }, [
          el('span', {}, [icon('play')])
        ]));
      }
      if (item.caption) {
        btn.appendChild(el('span', { class: 'gallery__caption', text: item.caption }));
      }

      btn.addEventListener('click', function () { openLightbox(i); });
      grid.appendChild(btn);
    });
  }

  /* ---------------------------------------------------------------- *
   * 8. LIGHTBOX
   * ---------------------------------------------------------------- */
  var lb = { items: [], index: 0, lastFocus: null };

  function openLightbox(index, list) {
    var items = list || (galleryState.visible && galleryState.visible.length
      ? galleryState.visible
      : galleryState.items);
    if (!items || !items.length) return;

    lb.items = items;
    lb.index = (index + items.length) % items.length;
    lb.lastFocus = document.activeElement;

    var box = $('#lightbox');
    box.hidden = false;
    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    renderLightbox();
    $('#lbClose').focus();
  }

  function renderLightbox() {
    var item = lb.items[lb.index];
    var wrap = $('#lbMediaWrap');
    var cap = $('#lbCaption');
    var counter = $('#lbCounter');

    wrap.innerHTML = '';
    if (item) {
      wrap.appendChild(buildMedia(item, { controls: true }));
      cap.textContent = item.caption || '';
    }
    counter.textContent = (lb.index + 1) + ' / ' + lb.items.length;

    var multi = lb.items.length > 1;
    $('#lbPrev').style.display = multi ? '' : 'none';
    $('#lbNext').style.display = multi ? '' : 'none';
  }

  function closeLightbox() {
    var box = $('#lightbox');
    box.classList.remove('is-open');
    box.hidden = true;
    $('#lbMediaWrap').innerHTML = '';
    document.body.style.overflow = '';
    if (lb.lastFocus && lb.lastFocus.focus) lb.lastFocus.focus();
  }

  function step(delta) {
    if (!lb.items.length) return;
    lb.index = (lb.index + delta + lb.items.length) % lb.items.length;
    renderLightbox();
  }

  function initLightbox() {
    var box = $('#lightbox');
    if (!box) return;
    $('#lbClose').addEventListener('click', closeLightbox);
    $('#lbPrev').addEventListener('click', function () { step(-1); });
    $('#lbNext').addEventListener('click', function () { step(1); });

    box.addEventListener('click', function (e) {
      if (e.target === box) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') { closeLightbox(); return; }
      if (e.key === 'ArrowLeft') { step(-1); return; }
      if (e.key === 'ArrowRight') { step(1); return; }
      if (e.key === 'Tab') {
        var focusables = $$('button, [href], iframe, video', box).filter(function (n) {
          return n.offsetParent !== null;
        });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------------------------------------------------------------- *
   * 8b. LAYOUT PLANS LIGHTBOX
   * ---------------------------------------------------------------- */
  var LAYOUTS = [
    { type: 'image', src: 'assets/img/layout-studio.jpg', caption: 'EWS — Studio फ्लैट लेआउट प्लान' },
    { type: 'image', src: 'assets/img/layout-2bhk.jpg', caption: 'LIG — 2BHK फ्लैट लेआउट प्लान' },
    { type: 'image', src: 'assets/img/layout-3bhk.jpg', caption: 'LIG — 3BHK फ्लैट लेआउट प्लान' }
  ];

  function initLayouts() {
    var buttons = $$('.layout-card__open');
    if (!buttons.length) return;
    buttons.forEach(function (btn, i) {
      btn.addEventListener('click', function () { openLightbox(i, LAYOUTS); });
    });
  }

  /* ---------------------------------------------------------------- *
   * 9. MAP
   * ---------------------------------------------------------------- */
  function renderMap() {
    var frame = $('#mapFrame');
    if (!frame) return;
    var map = CFG.map || {};

    if (isValidUrl(map.embedUrl)) {
      frame.innerHTML = '';
      frame.appendChild(el('iframe', {
        src: map.embedUrl,
        title: 'Wonder Megacity (Phase 2) location on 200 Feet Road, Alwar City',
        loading: 'lazy',
        referrerpolicy: 'no-referrer-when-downgrade',
        allowfullscreen: ''
      }));
    }

    if (isValidUrl(map.directionsUrl)) {
      ['#directionsBtn', '#mapDirectionsBtn', '#mapSearchBtn'].forEach(function (sel) {
        var b = $(sel);
        if (b) b.setAttribute('href', map.directionsUrl);
      });
    }
  }

  /* ---------------------------------------------------------------- *
   * 10. CONTACT CARDS
   * ---------------------------------------------------------------- */
  function renderContact() {
    var c = CFG.contact || {};

    var call = $('#callCard');
    if (call) {
      if (c.phone) {
        call.setAttribute('href', 'tel:' + c.phone);
        call.removeAttribute('aria-disabled');
      } else {
        call.setAttribute('aria-disabled', 'true');
        call.classList.add('contact-card--pending');
        call.removeAttribute('href');
      }
    }

    var wa = $('#whatsappCard');
    if (wa) {
      if (c.whatsapp) {
        var digits = String(c.whatsapp).replace(/[^\d]/g, '');
        wa.setAttribute('href', 'https://wa.me/' + digits + '?text=' +
          encodeURIComponent('नमस्ते, मुझे Wonder Megacity (Phase 2) के बारे में जानकारी चाहिए।'));
        wa.setAttribute('target', '_blank');
        wa.setAttribute('rel', 'noopener noreferrer');
        wa.removeAttribute('aria-disabled');
      } else {
        wa.setAttribute('aria-disabled', 'true');
        wa.classList.add('contact-card--pending');
        wa.removeAttribute('href');
      }
    }

    var mail = $('#emailCard');
    if (mail) {
      if (c.email) {
        mail.setAttribute('href', 'mailto:' + c.email + '?subject=' +
          encodeURIComponent('Wonder Megacity (Phase 2) — Enquiry'));
        mail.removeAttribute('aria-disabled');
      } else {
        mail.setAttribute('aria-disabled', 'true');
        mail.classList.add('contact-card--pending');
        mail.removeAttribute('href');
      }
    }

    // Business hours — only shown when a real value is configured.
    // Hours were never invented, so this card stays hidden until then.
    var hours = $('#hoursCard');
    if (hours) {
      var hv = String(c.businessHours || '').trim();
      if (hv) {
        hours.hidden = false;
        var hvNode = hours.querySelector('[data-bind="contact.businessHours"]');
        if (hvNode) hvNode.textContent = hv;
      } else {
        hours.hidden = true;
      }
    }

    // Social links
    var social = $('#footerSocial');
    if (social && c.social) {
      social.innerHTML = '';
      Object.keys(c.social).forEach(function (key) {
        var url = c.social[key];
        if (!isValidUrl(url)) return;
        var map = { facebook: 'i-facebook', instagram: 'i-instagram', youtube: 'i-youtube', linkedin: 'i-linkedin', x: 'i-x' };
        var a = el('a', {
          href: url, target: '_blank', rel: 'noopener noreferrer',
          'aria-label': key.charAt(0).toUpperCase() + key.slice(1)
        }, [icon(map[key] || 'i-link')]);
        social.appendChild(a);
      });
    }
  }

  /* ---------------------------------------------------------------- *
   * 11. HINDI ACCORDIONS
   * ---------------------------------------------------------------- */
  function initAccordions() {
    $$('[data-accordion]').forEach(function (acc) {
      var triggers = $$('.accordion__trigger', acc);
      triggers.forEach(function (trig) {
        var panel = document.getElementById(trig.getAttribute('aria-controls'));
        if (!panel) return;

        var expanded = trig.getAttribute('aria-expanded') === 'true';
        setHeight(panel, expanded, trig);

        trig.addEventListener('click', function () {
          var open = trig.getAttribute('aria-expanded') === 'true';
          triggers.forEach(function (t) {
            if (t === trig) return;
            t.setAttribute('aria-expanded', 'false');
            var p = document.getElementById(t.getAttribute('aria-controls'));
            if (p) setHeight(p, false, t);
          });
          trig.setAttribute('aria-expanded', open ? 'false' : 'true');
          setHeight(panel, !open, trig);
        });
      });
    });

    function setHeight(panel, open, trig) {
      if (open) {
        panel.style.height = panel.scrollHeight + 'px';
        var onEnd = function (e) {
          if (e.propertyName !== 'height') return;
          panel.removeEventListener('transitionend', onEnd);
          if (trig && trig.getAttribute('aria-expanded') === 'true') {
            panel.style.height = 'auto';
          }
        };
        panel.addEventListener('transitionend', onEnd);
      } else {
        var current = panel.getBoundingClientRect().height;
        panel.style.height = current + 'px';
        void panel.offsetHeight; // force reflow so the 0px transition runs
        requestAnimationFrame(function () {
          if (trig && trig.getAttribute('aria-expanded') === 'true') return;
          panel.style.height = '0px';
        });
      }
    }
  }

  /* ---------------------------------------------------------------- *
   * 12. BOOKING FORM
   * ---------------------------------------------------------------- */
  function initForm() {
    var form = $('#bookingForm');
    if (!form) return;

    // field key -> input element id
    var FIELD_INPUTS = {
      name: 'fullName',
      fatherName: 'fatherName',
      address: 'address',
      mobile: 'mobile',
      dob: 'dob',
      idNumber: 'idNumber'
    };

    var status = $('#formStatus');
    var btn = $('#submitBtn');
    var cfg = CFG.form || {};
    var endpoint = cfg.endpoint || '';
    var pay = CFG.payment || {};
    var checkoutUrl = pay.checkoutUrl || '';

    function setStatus(type, html) {
      status.className = 'form-status is-visible form-status--' + type;
      status.innerHTML = html;
      status.focus();
    }

    function fieldError(name, message) {
      var wrap = $('#f-' + name);
      var err = $('#err-' + name);
      var input = document.getElementById(FIELD_INPUTS[name] || name);
      if (wrap) wrap.classList.add('has-error');
      if (err) err.textContent = message;
      if (input) input.setAttribute('aria-invalid', 'true');
    }

    function clearError(name) {
      var wrap = $('#f-' + name);
      var err = $('#err-' + name);
      var input = document.getElementById(FIELD_INPUTS[name] || name);
      if (wrap) wrap.classList.remove('has-error');
      if (err) err.textContent = '';
      if (input) input.removeAttribute('aria-invalid');
    }

    /* Booking confirmed -> push user details to the provided WhatsApp
       number (config -> contact -> whatsapp) via prefilled wa.me chat. */
    function whatsappDigits() {
      var raw = (CFG.contact && CFG.contact.whatsapp) || '';
      return String(raw).replace(/[^\d]/g, '');
    }

    function bookingWhatsAppMessage(p) {
      var lines = [
        'Wonder Megacity (Phase 2) - Booking Confirmation',
        'Name: ' + (p.fullName || ''),
        "Father's Name: " + (p.fatherName || ''),
        'Address: ' + (p.address || ''),
        'Mobile: ' + (p.mobile || ''),
        'DOB: ' + (p.dob || ''),
        'ID / PAN: ' + (p.idNumber || ''),
        'Booking Amount: ₹11,000'
      ];
      return lines.join('\n');
    }

    function notifyBookingViaWhatsApp(p) {
      var digits = whatsappDigits();
      if (!digits) return false;
      var url = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(bookingWhatsAppMessage(p));
      window.open(url, 'whatsappBooking', 'noopener,noreferrer');
      return true;
    }

    function validate() {
      var ok = true;
      Object.keys(FIELD_INPUTS).forEach(clearError);

      var name = $('#fullName').value.trim();
      if (name.length < 2) { fieldError('name', 'कृपया अपना पूरा नाम लिखें।'); ok = false; }

      var fatherName = $('#fatherName').value.trim();
      if (fatherName.length < 2) { fieldError('fatherName', 'कृपया पिता का पूरा नाम लिखें।'); ok = false; }

      var address = $('#address').value.trim();
      if (address.length < 10) {
        fieldError('address', 'कृपया अपना पूरा पता लिखें (मकान, मोहल्ला, शहर, राज्य, पिन कोड)।');
        ok = false;
      }

      var mobile = $('#mobile').value.replace(/[^\d+]/g, '');
      var digits = mobile.replace(/^(\+?91)/, '');
      if (!/^[6-9]\d{9}$/.test(digits)) {
        fieldError('mobile', 'कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।');
        ok = false;
      }

      var dob = $('#dob').value;
      var today = new Date();
      today.setHours(23, 59, 59, 999);
      if (!dob) {
        fieldError('dob', 'कृपया अपनी जन्म तिथि चुनें।');
        ok = false;
      } else if (new Date(dob + 'T00:00:00') > today) {
        fieldError('dob', 'जन्म तिथि भविष्य की नहीं हो सकती।');
        ok = false;
      }

      var idv = $('#idNumber').value.trim().toUpperCase();
      var isAadhaar = /^\d{4}\s?\d{4}\s?\d{4}$/.test(idv);
      var isPan = /^[A-Z]{5}\d{4}[A-Z]$/.test(idv);
      if (!isAadhaar && !isPan) {
        fieldError('idNumber', 'कृपया सही 12 अंकों का आधार नंबर अथवा 10 अक्षरों का पैन नंबर दर्ज करें।');
        ok = false;
      }

      return ok;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // spam trap
      if ($('#website').value) {
        setStatus('error', cfg.errorMessage || 'अनुरोध प्रोसेस नहीं हो सका।');
        return;
      }

      if (!validate()) {
        setStatus('error', 'कृपया चिह्नित फ़ील्ड में सुधार करें।');
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      // payment gateway hook: when checkoutUrl is set the user is handed
      // off to the gateway to pay the booking amount (₹11,000)
      if (checkoutUrl) {
        btn.disabled = true;
        btn.textContent = 'भुगतान हेतु जा रहे हैं…';
        setStatus('info', 'भुगतान पेज पर ले जाया जा रहा है… (बुकिंग राशि ₹11,000)');
        try { sessionStorage.setItem('bookingDraft', JSON.stringify(payload)); } catch (err) {}
        window.location.href = checkoutUrl;
        return;
      }

      if (!endpoint) {
        setStatus('info', pay.notConfiguredMessage || cfg.notConfiguredMessage ||
          'यह फ़ॉर्म अभी कनेक्ट नहीं है। कृपया फ़ोन अथवा WhatsApp से संपर्क करें।');
        return;
      }

      var payload = {
        fullName: $('#fullName').value.trim(),
        fatherName: $('#fatherName').value.trim(),
        address: $('#address').value.trim(),
        mobile: $('#mobile').value.trim(),
        dob: $('#dob').value,
        idNumber: $('#idNumber').value.trim().toUpperCase(),
        project: (CFG.project && CFG.project.fullName) || '',
        source: 'wonder-megacity-phase2-website'
      };

      btn.disabled = true;
      btn.textContent = 'भेजा जा रहा है…';
      setStatus('info', 'आपकी बुकिंग भेजी जा रही है…');

      var request;
      if (cfg.endpointType === 'formdata') {
        var fd = new FormData();
        Object.keys(payload).forEach(function (k) { fd.append(k, payload[k]); });
        request = fetch(endpoint, { method: 'POST', body: fd });
      } else {
        request = fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      request.then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.reset();
        setStatus('success', cfg.successMessage || 'धन्यवाद! आपकी बुकिंग प्राप्त हो गई है।');
        // booking confirmed -> send user details via WhatsApp to configured number
        notifyBookingViaWhatsApp(payload);
      }).catch(function () {
        setStatus('error', cfg.errorMessage ||
          'क्षमा करें, बुकिंग भेजी नहीं जा सकी। कृपया पुनः प्रयास करें।');
      }).then(function () {
        btn.disabled = false;
        btn.textContent = 'बुकिंग भेजें';
      });
    });

    // clear a field's error as soon as the user starts fixing it
    Object.keys(FIELD_INPUTS).forEach(function (key) {
      var node = document.getElementById(FIELD_INPUTS[key]);
      if (!node) return;
      var ev = node.type === 'checkbox' || node.tagName === 'TEXTAREA' ? 'input' : 'input';
      node.addEventListener(ev, function () { clearError(key); });
    });

    /* Payment completed -> booking confirmed -> send user details via WhatsApp
       to the configured number. Razorpay returns to the retUrl with a
       payment identifier; any of these marks a completed payment. */
    function handlePaymentReturn() {
      var q = {};
      window.location.search.replace(/^\?/, '').split('&').forEach(function (kv) {
        var parts = kv.split('=');
        if (parts[0]) q[parts[0]] = parts[1] ? parts[1].replace(/\+/g, ' ') : '';
      });
      var paid = q['payment_id'] || q['razorpay_payment_id'] || q['payment'] || q['success'];
      if (!paid) return;

      var payload = null;
      try { payload = JSON.parse(sessionStorage.getItem('bookingDraft') || 'null'); } catch (err) { payload = null; }
      sessionStorage.removeItem('bookingDraft');

      if (payload) notifyBookingViaWhatsApp(payload);
      setStatus('success', cfg.successMessage || 'धन्यवाद! आपकी बुकिंग प्राप्त हो गई है।');
    }

    handlePaymentReturn();
  }

  /* ---------------------------------------------------------------- *
   * 13. HEADER, NAV, SCROLL-SPY, REVEAL
   * ---------------------------------------------------------------- */
  function initHeader() {
    var header = $('#siteHeader');
    var lastY = 0;

    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      header.classList.toggle('is-stuck', y > 40);
      lastY = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileNav() {
    var burger = $('#hamburger');
    var nav = $('#mobileNav');
    if (!burger || !nav) return;

    function open() {
      nav.hidden = false;
      requestAnimationFrame(function () { nav.classList.add('is-open'); });
      document.body.classList.add('nav-open');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Close menu');
    }
    function close() {
      nav.classList.remove('is-open');
      document.body.classList.remove('nav-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Open menu');
      setTimeout(function () { nav.hidden = true; }, 300);
    }

    burger.addEventListener('click', function () {
      if (burger.getAttribute('aria-expanded') === 'true') close(); else open();
    });

    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', function () { close(); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        close();
        burger.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 940 && burger.getAttribute('aria-expanded') === 'true') close();
    });
  }

  function initScrollSpy() {
    var links = $$('.nav__link');
    if (!links.length) return;

    var map = {};
    links.forEach(function (l) {
      var id = l.getAttribute('href').replace('#', '');
      map[id] = l;
    });

    var sections = Object.keys(map)
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('is-active'); });
        var active = map[entry.target.id];
        if (active) active.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });
  }

  function initReveal() {
    var nodes = $$('[data-reveal]');
    if (!nodes.length) return;

    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    nodes.forEach(function (n) { io.observe(n); });
  }

  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - stickyOffset() - 12;
      window.scrollTo({ top: top, behavior: 'smooth' });
      if (history.replaceState) history.replaceState(null, '', id);
    });
  }

  /* ---------------------------------------------------------------- *
   * 14. BOOT
   * ---------------------------------------------------------------- */
  function init() {
    normalizeConfig();
    applyBindings();
    renderLogo();
    renderHero();
    renderHeroFacts();
    renderHighlights();
    renderGalleryFilters();
    renderGalleryFeatured();
    renderGalleryGrid();
    renderMap();
    renderContact();
    initLightbox();
    initLayouts();
    initAccordions();
    initForm();
    initHeader();
    initMobileNav();
    initScrollSpy();
    initSmoothScroll();
    initReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
