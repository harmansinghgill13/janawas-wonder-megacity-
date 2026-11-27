#!/usr/bin/env node
/* ==========================================================================
   generate-seo.js — one-shot SEO artifact generator
   --------------------------------------------------------------------------
   Reads seo.siteUrl from assets/js/config.js and writes:
     - robots.txt
     - sitemap.xml
   and rewrites the absolute-URL tags in index.html:
     - <link rel="canonical">
     - <meta property="og:url">
     - <meta property="og:image">
     - <meta name="twitter:image">
     - <title> and <meta name="description"> (synced from config)

   It refuses to invent a domain. If seo.siteUrl is empty it prints what to
   do and exits with code 1, changing nothing on disk.

   USAGE
     node tools/generate-seo.js          # write files
     node tools/generate-seo.js --check  # report only, write nothing
     node tools/generate-seo.js --domain https://www.example.com
                                      # override the domain for this run

   The script is idempotent: running it twice produces the same result.
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const INDEX = path.join(ROOT, 'index.html');
const CONFIG = path.join(ROOT, 'assets', 'js', 'config.js');
const ROBOTS = path.join(ROOT, 'robots.txt');
const SITEMAP = path.join(ROOT, 'sitemap.xml');

const args = process.argv.slice(2);
const CHECK_ONLY = args.includes('--check');
const DOMAIN_OVERRIDE = (() => {
  const i = args.indexOf('--domain');
  return i >= 0 && args[i + 1] ? args[i + 1] : '';
})();

/* ---------- read the config without executing it in a browser ---------- */
function readConfig() {
  const src = fs.readFileSync(CONFIG, 'utf8');
  const sandbox = { window: {} };
  // eslint-disable-next-line no-new-func
  new Function('window', src)(sandbox.window);
  return sandbox.window.SITE_CONFIG || {};
}

function normalizeDomain(raw) {
  let d = String(raw || '').trim();
  if (!d) return '';
  if (!/^https?:\/\//i.test(d)) d = 'https://' + d;
  d = d.replace(/\/+$/, '');
  // A hostname must contain a dot and no spaces to be considered real.
  if (/\s/.test(d)) return '';
  try {
    const u = new URL(d);
    if (!u.hostname.includes('.')) return '';
    return d;
  } catch (e) {
    return '';
  }
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ---------- main ---------- */
const cfg = readConfig();
const seo = cfg.seo || {};
const domain = normalizeDomain(DOMAIN_OVERRIDE || seo.siteUrl);

if (!domain) {
  console.error('');
  console.error('  ✖ No production domain configured.');
  console.error('');
  console.error('  Set it in assets/js/config.js:');
  console.error('');
  console.error("      seo: { siteUrl: 'https://www.yourdomain.com' }");
  console.error('');
  console.error('  or run once with an override:');
  console.error('');
  console.error('      node tools/generate-seo.js --domain https://www.yourdomain.com');
  console.error('');
  console.error('  Nothing was written.');
  console.error('');
  process.exit(1);
}

const site = domain + '/';
const ogImageRel = seo.ogImage || 'assets/img/og-cover.jpg';
const ogImageAbs = /^https?:\/\//i.test(ogImageRel) ? ogImageRel : domain + '/' + ogImageRel.replace(/^\/+/, '');

const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  'Sitemap: ' + site + 'sitemap.xml',
  ''
].join('\n');

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  '  <url>',
  '    <loc>' + esc(site) + '</loc>',
  '    <changefreq>monthly</changefreq>',
  '    <priority>1.0</priority>',
  '  </url>',
  '</urlset>',
  ''
].join('\n');

let html = fs.readFileSync(INDEX, 'utf8');
const changes = [];

function patch(re, label, replacement) {
  const next = html.replace(re, replacement);
  if (next !== html) {
    changes.push(label);
    html = next;
  }
}

// canonical
patch(
  /(<link\s+rel="canonical"\s+href=")[^"]*(")/i,
  'canonical',
  '$1' + site + '$2'
);
// og:url
patch(
  /(<meta\s+property="og:url"\s+content=")[^"]*(")/i,
  'og:url',
  '$1' + site + '$2'
);
// og:image + twitter:image
patch(
  /(<meta\s+property="og:image"\s+content=")[^"]*(")/i,
  'og:image',
  '$1' + ogImageAbs + '$2'
);
patch(
  /(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i,
  'twitter:image',
  '$1' + ogImageAbs + '$2'
);
// title + description kept in sync with config
if (seo.title) {
  patch(/<title>[\s\S]*?<\/title>/i, '<title>', '<title>' + esc(seo.title) + '</title>');
}
if (seo.description) {
  patch(
    /(<meta\s+name="description"\s+content=")[^"]*(")/i,
    'meta description',
    '$1' + esc(seo.description) + '$2'
  );
}

// the "domain not confirmed yet" note is replaced with an accurate one
patch(
  /<!--\s*SEO:DOMAIN_NOTE\s*-->/i,
  'domain note',
  [
    '<!-- Canonical + og:url are absolute URLs generated from',
    '     seo.siteUrl in assets/js/config.js. Re-run `node tools/generate-seo.js`',
    '     after changing the domain. -->'
  ].join('\n')
);

if (CHECK_ONLY) {
  console.log('  siteUrl      : ' + site);
  console.log('  og:image     : ' + ogImageAbs);
  console.log('  would write  : robots.txt, sitemap.xml');
  console.log('  would patch  : ' + (changes.length ? changes.join(', ') : 'nothing'));
  console.log('  (--check: no files written)');
  process.exit(0);
}

fs.writeFileSync(ROBOTS, robots, 'utf8');
fs.writeFileSync(SITEMAP, sitemap, 'utf8');
fs.writeFileSync(INDEX, html, 'utf8');

console.log('  siteUrl     : ' + site);
console.log('  wrote       : robots.txt, sitemap.xml');
console.log('  patched     : ' + (changes.length ? changes.join(', ') : 'nothing'));
console.log('  og:image    : ' + ogImageAbs);
console.log('');
console.log('  Next: upload the whole folder to your host and confirm HTTPS.');
