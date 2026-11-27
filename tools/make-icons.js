#!/usr/bin/env node
/* ==========================================================================
   make-icons.js — generates the PNG favicon set from the brand monogram
   --------------------------------------------------------------------------
   The monogram is the same "W" polygon used by the inline SVG favicon in
   index.html, flattened from its path and rasterised with 4x4 supersampled
   anti-aliasing. No image libraries or dependencies are used — the PNG is
   encoded directly (IHDR / IDAT / IEND, 8-bit RGBA).

   Outputs (into assets/img/):
     - apple-touch-icon.png  180x180  opaque square, iOS applies its own mask
     - favicon-32x32.png      32x32   transparent background, rounded tile
     - favicon-16x16.png      16x16   transparent background, rounded tile
     - icon-192.png          192x192  PWA icon
     - icon-512.png          512x512  PWA icon

   Re-run this if the brand colours change:
     node tools/make-icons.js
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT = path.resolve(__dirname, '..', 'assets', 'img');

const NAVY = [0x0c, 0x1b, 0x2e];
const GOLD = [0xa2, 0x80, 0x3c];

/* "W" monogram, flattened from the SVG path
   M14 44V20h6l12 15 12-15h6v24h-6V30L32 45 20 30v14z  (64x64 viewBox) */
const W_PATH = [
  [14, 44], [14, 20], [20, 20], [32, 35], [44, 20], [50, 20],
  [50, 44], [44, 44], [44, 30], [32, 45], [20, 30], [20, 44]
];

/* ------------------------------------------------------------------ */
/* geometry                                                            */
/* ------------------------------------------------------------------ */
function insidePolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function insideRoundedRect(px, py, w, h, r) {
  if (px < 0 || py < 0 || px > w || py > h) return false;
  const cx = Math.min(Math.max(px, r), w - r);
  const cy = Math.min(Math.max(py, r), h - r);
  const dx = px - cx, dy = py - cy;
  return dx * dx + dy * dy <= r * r;
}

function blend(dst, src, alpha) {
  dst[0] = Math.round(dst[0] * (1 - alpha) + src[0] * alpha);
  dst[1] = Math.round(dst[1] * (1 - alpha) + src[1] * alpha);
  dst[2] = Math.round(dst[2] * (1 - alpha) + src[2] * alpha);
}

/* ------------------------------------------------------------------ */
/* renderer                                                            */
/* ------------------------------------------------------------------ */
function render(size, opts) {
  const { rounded, opaque } = opts;
  const SS = 4;                       // supersampling factor
  const data = Buffer.alloc(size * size * 4);
  const radius = size * 0.22;         // corner radius of the tile
  const inset = size * 0.18;          // margin around the monogram
  const scale = (size - inset * 2) / 64;

  const monogram = W_PATH.map(([x, y]) => [x * scale + inset, y * scale + inset]);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let tileHits = 0, glyphHits = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const px = x + (sx + 0.5) / SS;
          const py = y + (sy + 0.5) / SS;
          const inTile = opaque ? true : insideRoundedRect(px, py, size, size, radius);
          if (inTile) tileHits++;
          if (insidePolygon(px, py, monogram)) glyphHits++;
        }
      }
      const total = SS * SS;
      const tileA = tileHits / total;
      const glyphA = glyphHits / total;

      const o = (y * size + x) * 4;
      if (tileA <= 0) { data[o + 3] = 0; continue; }
      const px = [NAVY[0], NAVY[1], NAVY[2]];
      blend(px, GOLD, glyphA / tileA);
      data[o] = px[0];
      data[o + 1] = px[1];
      data[o + 2] = px[2];
      data[o + 3] = Math.round(tileA * 255);
    }
  }
  return data;
}

/* ------------------------------------------------------------------ */
/* PNG encoder                                                         */
/* ------------------------------------------------------------------ */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePNG(size, rgba) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;                       // filter: none
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;    // bit depth
  ihdr[9] = 6;    // colour type: RGBA
  ihdr[10] = 0;   // compression
  ihdr[11] = 0;   // filter
  ihdr[12] = 0;   // interlace

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

/* ------------------------------------------------------------------ */
/* main                                                                */
/* ------------------------------------------------------------------ */
const TARGETS = [
  { file: 'apple-touch-icon.png', size: 180, rounded: false, opaque: true },
  { file: 'favicon-32x32.png', size: 32, rounded: true, opaque: false },
  { file: 'favicon-16x16.png', size: 16, rounded: true, opaque: false },
  { file: 'icon-192.png', size: 192, rounded: true, opaque: false },
  { file: 'icon-512.png', size: 512, rounded: true, opaque: false }
];

fs.mkdirSync(OUT, { recursive: true });

for (const t of TARGETS) {
  const rgba = render(t.size, t);
  const png = encodePNG(t.size, rgba);
  fs.writeFileSync(path.join(OUT, t.file), png);
  console.log('  wrote assets/img/' + t.file + '  (' + t.size + 'x' + t.size + ', ' + png.length + ' bytes)');
}

console.log('');
console.log('  Favicon set regenerated. Update the <link rel="icon"> tags in');
console.log('  index.html if you want browsers to use the PNG files.');
