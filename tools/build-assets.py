#!/usr/bin/env python3
# ==========================================================================
#  build-assets.py — turns the raw photo library into web-ready media
#  --------------------------------------------------------------------------
#  Source :  source-media/phase-2/   (raw photos + videos, as supplied)
#            source-media/logo.png   (raw logo)
#  Output :  assets/img/             (optimised, clean filenames)
#
#  What it does
#    - resizes photos to a sensible max width (2400px hero / 1600px gallery)
#    - re-encodes to progressive JPEG at quality 80
#    - renames to clean, URL-safe, lowercase names
#    - skips exact duplicate files
#    - downscales the logo to 256px while preserving alpha
#    - copies the videos through with clean names
#    - writes assets/img/manifest.json describing every output
#
#  Run:  python tools/build-assets.py
# ==========================================================================
import os
import sys
import json
import shutil
import hashlib
import subprocess
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_PHOTOS = os.path.join(ROOT, 'source-media', 'phase-2')
SRC_LOGO = os.path.join(ROOT, 'source-media', 'logo.png')
OUT = os.path.join(ROOT, 'assets', 'img')

HERO_W = 2400
GALLERY_W = 1600
THUMB_W = 800
LOGO_W = 256
QUALITY = 80
THUMB_QUALITY = 74

# --------------------------------------------------------------------------
# explicit source -> output mapping (ordered; this is the gallery order)
# --------------------------------------------------------------------------
PHOTOS = [
    # (source filename,                      output name,     category,      caption)
    ('Building view-01.jpg.jpeg',            'building-01.jpg', 'buildings', 'Building View'),
    ('Building view-02.jpg.jpeg',            'building-02.jpg', 'buildings', 'Building View'),
    ('Park entry view-01.jpg.jpeg',          'park-entry-01.jpg', 'park',    'Park Entry'),
    ('Park entry view-02.jpg.jpeg',          'park-entry-02.jpg', 'park',    'Park Entry'),
    ('Park view-01.jpg.jpeg',               'park-01.jpg',   'park',        'Park View'),
    ('park view -02.png',                    'park-02.jpg',   'park',        'Park View'),
    ('Park view -03.jpg.jpeg',               'park-03.jpg',   'park',        'Park View'),
    ('Park view -04.jpg.jpeg',               'park-04.jpg',   'park',        'Park View'),
    ('Park view -05.jpg.jpeg',               'park-05.jpg',   'park',        'Park View'),
    ('WhatsApp Image 2026-09-17 at 3.16.31 PM.jpeg',   'site-01.jpg', 'site', 'Site Photograph'),
    ('WhatsApp Image 2026-09-17 at 3.16.31 PM (1).jpeg','site-02.jpg', 'site', 'Site Photograph'),
    ('WhatsApp Image 2026-09-17 at 3.16.31 PM (2).jpeg','site-03.jpg', 'site', 'Site Photograph'),
    ('WhatsApp Image 2026-09-17 at 3.16.31 PM (3).jpeg','site-04.jpg', 'site', 'Site Photograph'),
    ('WhatsApp Image 2026-09-17 at 3.16.31 PM (4).jpeg','site-05.jpg', 'site', 'Site Photograph'),
    ('WhatsApp Image 2026-09-17 at 3.16.31 PM (5).jpeg','site-06.jpg', 'site', 'Site Photograph'),
]

VIDEOS = [
    ('WhatsApp Video 2026-09-17 at 3.16.31 PM.mp4',    'project-video-01.mp4', 'videos', 'Project Video'),
    ('WhatsApp Video 2026-09-17 at 3.16.31 PM (1).mp4','project-video-02.mp4', 'videos', 'Project Video'),
]

# the wide panorama makes the strongest hero frame
HERO_SOURCE = 'park view -02.png'
HERO_NAME = 'hero.jpg'
# the featured gallery tile is a different image from the hero
FEATURED_SOURCE = 'Building view-01.jpg.jpeg'
FEATURED_NAME = 'featured.jpg'


def md5(path):
    h = hashlib.md5()
    with open(path, 'rb') as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def save_jpeg(im, path, max_w, quality=QUALITY):
    if im.width > max_w:
        h = round(im.height * max_w / im.width)
        im = im.resize((max_w, h), Image.LANCZOS)
    im = im.convert('RGB')
    im.save(path, 'JPEG', quality=quality, optimize=True, progressive=True)
    return im.size


def thumb_path(name):
    return os.path.join(OUT, 'thumbs', name)


def ffmpeg_exe():
    """Locate an ffmpeg binary. Prefers the one bundled with imageio-ffmpeg
    (pip install imageio-ffmpeg); falls back to a system ffmpeg on PATH."""
    try:
        import imageio_ffmpeg
        p = imageio_ffmpeg.get_ffmpeg_exe()
        if p and os.path.exists(p):
            return p
    except Exception:
        pass
    exe = shutil.which('ffmpeg')
    return exe


def encode_video(src, dst):
    """Re-encode to a web-friendly H.264/AAC MP4 with the moov atom moved to
    the front (faststart) so playback begins before the file fully downloads."""
    ff = ffmpeg_exe()
    if not ff:
        return False
    cmd = [
        ff, '-y', '-hide_banner', '-loglevel', 'error',
        '-i', src,
        '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0',
        '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'slow',
        '-movflags', '+faststart',
        '-c:a', 'aac', '-b:a', '96k', '-ac', '2',
        dst,
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(dst):
        sys.stderr.write('    ffmpeg failed, copying original: ' + r.stderr[-400:] + '\n')
        return False
    return True


def extract_poster(src, name):
    """Grab a representative frame so the video tile is not an empty box."""
    ff = ffmpeg_exe()
    if not ff:
        return None, 0
    poster_name = name.rsplit('.', 1)[0] + '-poster.jpg'
    pp = os.path.join(OUT, 'thumbs', poster_name)
    os.makedirs(os.path.dirname(pp), exist_ok=True)
    cmd = [
        ff, '-y', '-hide_banner', '-loglevel', 'error',
        '-ss', '1.0', '-i', src, '-frames:v', '1',
        '-vf', 'scale=%d:-2' % THUMB_W,
        '-q:v', '6',
        pp,
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(pp):
        return None, 0
    return poster_name, os.path.getsize(pp)


def make_thumb(src_path, out_name):
    """Small derivative used by the gallery grid so a tile never downloads
    the full-size image. The lightbox still loads the full-size file."""
    tp = thumb_path(out_name)
    os.makedirs(os.path.dirname(tp), exist_ok=True)
    with Image.open(src_path) as im:
        size = save_jpeg(im, tp, THUMB_W, THUMB_QUALITY)
    return size, os.path.getsize(tp)


def main():
    if not os.path.isdir(SRC_PHOTOS):
        print('ERROR: source photos not found at', SRC_PHOTOS)
        print('Expected the raw library in source-media/phase-2/')
        return 1
    os.makedirs(OUT, exist_ok=True)

    seen = {}
    manifest = {'images': [], 'videos': [], 'logo': None, 'skipped': []}
    before = 0

    for src, out, cat, caption in PHOTOS:
        sp = os.path.join(SRC_PHOTOS, src)
        if not os.path.isfile(sp):
            print('  MISSING source:', src)
            manifest['skipped'].append({'file': src, 'reason': 'not found'})
            continue
        before += os.path.getsize(sp)
        h = md5(sp)
        if h in seen:
            print('  skip duplicate:', src, '==', seen[h])
            manifest['skipped'].append({'file': src, 'reason': 'duplicate of ' + seen[h]})
            continue
        seen[h] = src

        op = os.path.join(OUT, out)
        with Image.open(sp) as im:
            size = save_jpeg(im, op, GALLERY_W)
        tsize, tbytes = make_thumb(sp, out)
        manifest['images'].append({
            'src': 'assets/img/' + out,
            'thumb': 'assets/img/thumbs/' + out,
            'source': src,
            'category': cat,
            'caption': caption,
            'width': size[0],
            'height': size[1],
            'bytes': os.path.getsize(op),
            'thumb_bytes': tbytes,
        })
        print('  %-46s -> %-20s %5dx%-5d %6.0f KB   thumb %4dx%-4d %4.0f KB' % (
            src[:46], out, size[0], size[1], os.path.getsize(op) / 1024,
            tsize[0], tsize[1], tbytes / 1024))

    # hero: larger render of the panorama
    hero_src = os.path.join(SRC_PHOTOS, HERO_SOURCE)
    if os.path.isfile(hero_src):
        with Image.open(hero_src) as im:
            size = save_jpeg(im, os.path.join(OUT, HERO_NAME), HERO_W)
        manifest['hero'] = {
            'src': 'assets/img/' + HERO_NAME,
            'source': HERO_SOURCE,
            'width': size[0], 'height': size[1],
            'bytes': os.path.getsize(os.path.join(OUT, HERO_NAME)),
        }
        print('  %-46s -> %-20s %5dx%-5d %6.0f KB  (hero)' % (
            HERO_SOURCE[:46], HERO_NAME, size[0], size[1],
            os.path.getsize(os.path.join(OUT, HERO_NAME)) / 1024))

    # featured tile
    feat_src = os.path.join(SRC_PHOTOS, FEATURED_SOURCE)
    if os.path.isfile(feat_src):
        with Image.open(feat_src) as im:
            size = save_jpeg(im, os.path.join(OUT, FEATURED_NAME), GALLERY_W)
        manifest['featured'] = {
            'src': 'assets/img/' + FEATURED_NAME,
            'source': FEATURED_SOURCE,
            'width': size[0], 'height': size[1],
            'bytes': os.path.getsize(os.path.join(OUT, FEATURED_NAME)),
        }
        print('  %-46s -> %-20s %5dx%-5d %6.0f KB  (featured)' % (
            FEATURED_SOURCE[:46], FEATURED_NAME, size[0], size[1],
            os.path.getsize(os.path.join(OUT, FEATURED_NAME)) / 1024))

    # videos: re-encode with faststart + extract a real poster frame
    for src, out, cat, caption in VIDEOS:
        sp = os.path.join(SRC_PHOTOS, src)
        if not os.path.isfile(sp):
            print('  MISSING source:', src)
            continue
        op = os.path.join(OUT, out)
        if not encode_video(sp, op):
            shutil.copyfile(sp, op)
        poster, poster_bytes = extract_poster(sp, out)
        manifest['videos'].append({
            'src': 'assets/img/' + out,
            'poster': 'assets/img/thumbs/' + poster if poster else '',
            'source': src,
            'category': cat,
            'caption': caption,
            'bytes': os.path.getsize(op),
            'poster_bytes': poster_bytes,
        })
        print('  %-46s -> %-20s %17s %6.0f KB  poster %4.0f KB' % (
            src[:46], out, '', os.path.getsize(op) / 1024, poster_bytes / 1024))

    # logo
    if os.path.isfile(SRC_LOGO):
        op = os.path.join(OUT, 'logo.png')
        with Image.open(SRC_LOGO) as im:
            im = im.convert('RGBA')
            if im.width > LOGO_W:
                h = round(im.height * LOGO_W / im.width)
                im = im.resize((LOGO_W, h), Image.LANCZOS)
            im.save(op, 'PNG', optimize=True)
        manifest['logo'] = {
            'src': 'assets/img/logo.png',
            'source': 'source-media/logo.png',
            'width': im.width, 'height': im.height,
            'bytes': os.path.getsize(op),
        }
        print('  %-46s -> %-20s %5dx%-5d %6.0f KB  (logo)' % (
            'logo.png', 'logo.png', im.width, im.height, os.path.getsize(op) / 1024))

    with open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8') as fh:
        json.dump(manifest, fh, indent=2, ensure_ascii=False)

    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)
                if os.path.isfile(os.path.join(OUT, f)))
    print()
    print('  source library : %.1f MB' % (before / 1048576))
    print('  output total   : %.2f MB (all files in assets/img)' % (total / 1048576))
    print('  manifest       : assets/img/manifest.json')
    return 0


if __name__ == '__main__':
    sys.exit(main())
