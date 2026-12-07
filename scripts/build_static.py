#!/usr/bin/env python3
"""Buat halaman statis untuk berita dan forum dari Supabase, plus sitemap.xml dan 404.html.

Jalankan dari root repo: python3 scripts/build_static.py
Hasil: berita/<slug>.html, forum-detail/<slug>.html, sitemap.xml, 404.html.
Halaman ini berisi konten inti sejak HTML pertama. Script di browser tetap jalan dan
menggantinya dengan tampilan lengkap.
"""
import html
import json
import os
import re
import urllib.request
from xml.sax.saxutils import escape

SITE = 'https://perpaksinas.web.id'
SUPABASE_URL = 'https://scxflkmpaxnxnuqfvxtg.supabase.co'
# Publishable key (sama dengan yang sudah ada di script halaman). Bukan secret.
SUPABASE_KEY = 'sb_publishable_T8AE_ybRKa4yUvY7ioEwqQ_hsK1wR4A'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

LABEL = {'provinsi': 'Forum provinsi', 'kl': 'Kementerian, lembaga & BUMN', 'komunitas': 'Komunitas',
         'lainnya': 'Lainnya', 'kabupaten_kota': 'Kabupaten/Kota', 'profesi': 'Profesi', 'bumn': 'BUMN'}
BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus',
         'September', 'Oktober', 'November', 'Desember']
STATIC_PAGES = ['/jadwal-tapaksiapi', '/', '/berita', '/berita?kat=perpaksinas', '/berita?kat=tapaksiapi',
                '/berita?kat=forum', '/forum', '/aturan-organisasi']


def get(path):
    req = urllib.request.Request(SUPABASE_URL + '/rest/v1/' + path, headers={'apikey': SUPABASE_KEY})
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.load(res)


def foto(u):
    if re.match(r'^(https?:)?//', u or '') or (u or '').startswith('/'):
        return u
    return '/' + u


def tanggal(iso):
    if not iso:
        return ''
    y, m, d = iso[:10].split('-')
    return f'{int(d)} {BULAN[int(m) - 1]} {y}'


def ringkas(teks, batas=155):
    teks = re.sub(r'\s+', ' ', teks or '').strip()
    return teks if len(teks) <= batas else teks[:batas].rsplit(' ', 1)[0] + '…'


def set_head(page, title, desc, canonical_path):
    page = re.sub(r'<title>[^<]*</title>', f'<title>{html.escape(title)}</title>', page, count=1)
    page = re.sub(r'<meta name="description" content="[^"]*">',
                  f'<meta name="description" content="{html.escape(desc, quote=True)}">', page, count=1)
    page = re.sub(r'<link rel="canonical" href="[^"]*">',
                  f'<link rel="canonical" href="{SITE}{canonical_path}">', page, count=1)
    return page


def set_content(page, inner):
    # Ganti isi <div id="content"> atau <div id="detail"> (termasuk <noscript> di dalamnya).
    page, n = re.subn(r'(<div id="(?:content|detail)">)[\s\S]*?</noscript></div>',
                      lambda m: m.group(1) + inner + '</div>', page, count=1)
    assert n == 1, 'placeholder konten tidak ditemukan'
    return page


def render_berita(b):
    box = ['<article class="detail">']
    forum = (b.get('forums') or {}).get('nama')
    box.append(f'<div class="meta">{html.escape(" · ".join(x for x in [forum, tanggal(b.get("published_at"))] if x))}</div>')
    if b.get('gambar_url'):
        box.append(f'<img src="{html.escape(foto(b["gambar_url"]))}" alt="">')
    for para in re.split(r'\n\n+', b.get('isi') or b.get('ringkasan') or ''):
        if para.strip():
            box.append(f'<p class="body">{html.escape(para.strip())}</p>')
    src = b.get('sumber_url') or ''
    if re.match(r'^https://', src, re.I):
        nama = f' di {html.escape(b["sumber_nama"])}' if b.get('sumber_nama') else ''
        box.append(f'<a class="btn-src" href="{html.escape(src, quote=True)}" target="_blank" '
                   f'rel="noopener noreferrer">Baca berita asli{nama} →</a>')
    box.append('<a class="back" href="/berita">← Semua berita</a></article>')
    return ''.join(box)


def render_forum(r):
    logo = (r['logo_path'] + '?v=2') if r.get('logo_path') else 'assets/logo-icon-256.webp'
    parts = [f'<div class="fd-head"><div class="forum-logo"><img src="{html.escape(foto(logo))}" '
             f'alt="Logo {html.escape(r["nama"])}"></div><div>',
             f'<div class="tag">{html.escape(LABEL.get(r.get("kategori"), r.get("kategori") or ""))}</div>',
             f'<h1>{html.escape(r["nama"])}</h1>']
    if r.get('nama_lengkap'):
        parts.append(f'<p class="lengkap">{html.escape(r["nama_lengkap"])}</p>')
    if r.get('wilayah'):
        parts.append(f'<p>{html.escape(r["wilayah"])}</p>')
    if r.get('ketua'):
        parts.append(f'<p class="ketua">Ketua: {html.escape(r["ketua"])}</p>')
    parts.append('</div></div>')
    parts.append('<div class="fd-box"><h2>Tentang forum</h2>'
                 '<p>Halaman ini belum diisi oleh pengurus forum.</p></div>')
    return ''.join(parts)


def write(path, text):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf8') as f:
        f.write(text)


def main():
    berita_tpl = open(os.path.join(ROOT, 'berita.html'), encoding='utf8').read()
    forum_tpl = open(os.path.join(ROOT, 'forum-detail.html'), encoding='utf8').read()

    rows = get('berita?select=judul,slug,ringkasan,isi,published_at,sumber_nama,sumber_url,gambar_url,forums(nama)'
               '&status=eq.terbit&order=published_at.desc')
    forums = get('forums?select=slug,nama,nama_lengkap,wilayah,kategori,ketua,logo_path&order=nama.asc')

    # Halaman berita
    for b in rows:
        page = berita_tpl
        page = set_head(page, f'{b["judul"]} | PERPAKSINAS', ringkas(b.get('ringkasan') or b.get('isi')),
                        f'/berita/{b["slug"]}')
        page = re.sub(r'(<h1 id="page-title">)[^<]*(</h1>)', lambda m: m.group(1) + html.escape(b['judul']) + m.group(2), page, count=1)
        page = page.replace('<nav class="kat-tabs"', '<nav class="kat-tabs" hidden', 1)
        page = page.replace('<div id="timeline"></div>', '<div id="timeline" hidden></div>', 1)
        page = set_content(page, render_berita(b))
        write(f'berita/{b["slug"]}.html', page)

    # Halaman forum
    for r in forums:
        page = set_head(forum_tpl, f'{r["nama"]} | PERPAKSINAS',
                        f'Profil {r["nama"]}' + (f', {r["wilayah"]}' if r.get('wilayah') else '') +
                        ', anggota PERPAKSINAS: wilayah, ketua, dan kontak.',
                        f'/forum-detail/{r["slug"]}')
        page = set_content(page, render_forum(r))
        write(f'forum-detail/{r["slug"]}.html', page)

    # 404 dengan status 404 sungguhan (Pages memakai 404.html untuk path yang tidak ada)
    page = set_head(berita_tpl, 'Halaman tidak ditemukan | PERPAKSINAS',
                    'Halaman yang Anda cari tidak ditemukan.', '/')
    page = page.replace('<head>', '<head>\n  <meta name="robots" content="noindex">', 1)
    page = re.sub(r'\s*<link rel="canonical" href="[^"]*">', '', page, count=1)
    page = re.sub(r'(<h1 id="page-title">)[^<]*(</h1>)', r'\1Halaman tidak ditemukan\2', page, count=1)
    page = page.replace('<nav class="kat-tabs"', '<nav class="kat-tabs" hidden', 1)
    page = page.replace('<div id="timeline"></div>', '<div id="timeline" hidden></div>', 1)
    page = set_content(page, '<p class="body">Alamat ini tidak ada. Mulai dari <a href="/">beranda</a> atau '
                             '<a href="/berita">berita</a>.</p>')
    page = re.sub(r'\s*<script src="/assets/js/berita-inline-1\.js"></script>', '', page)
    write('404.html', page)

    # Sitemap dari data yang sama dengan halaman di atas
    urls = [SITE + p for p in STATIC_PAGES]
    urls += [f'{SITE}/berita/{b["slug"]}' for b in rows]
    urls += [f'{SITE}/forum-detail/{r["slug"]}' for r in forums]
    body = ''.join(f'  <url><loc>{escape(u)}</loc></url>\n' for u in urls)
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n'
                         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + '</urlset>\n')
    print(f'berita: {len(rows)}, forum: {len(forums)}, url sitemap: {len(urls)}')


if __name__ == '__main__':
    main()
