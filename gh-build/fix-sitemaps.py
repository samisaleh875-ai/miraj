#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يصلّح خرائط الموقع على مرآة جيت هاب:
  • sitemap-pages.xml يُبنى من شجرة البناء نفسها (مش ملف منقول)
  • sitemap.xml يذكر بس الملفات الموجودة فعلًا
  • robots.txt يشاور على خريطة جيت هاب مش كلاود فلير
"""
import glob
import os
import re
import sys

OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
BASE = 'https://samisaleh875-ai.github.io/miraj/'

# مجلدات ليها خرائط لوحدها — مش بتتكرر في sitemap-pages
SKIP_DIRS = {'book'}


def ascii_url(u):
    """جيت هاب بيرجّع 400/404 للروابط اللي فيها حروف غير ASCII (أسماء مؤلفين بالحركات)،
    فمش بنحطها في الخريطة أصلًا."""
    try:
        u.encode('ascii')
        return True
    except UnicodeEncodeError:
        return False


def page_urls(out):
    """كل صفحة HTML حقيقية في شجرة البناء، بالشكل اللي بيرد 200."""
    urls = set()
    for dp, dn, fn in os.walk(out):
        rel = os.path.relpath(dp, out).replace(os.sep, '/')
        rel = '' if rel == '.' else rel
        if rel.split('/')[0] in SKIP_DIRS:
            dn[:] = []
            continue
        for f in fn:
            if not f.endswith('.html'):
                continue
            p = f if not rel else rel + '/' + f
            if p == '404.html':
                continue
            if p == 'index.html':
                urls.add(BASE)
            elif p.endswith('/index.html'):
                urls.add(BASE + p[:-len('index.html')])
            else:
                urls.add(BASE + p[:-len('.html')])
    return urls


def url_to_file(out, url):
    """يرجّع الملف اللي بيخدم الرابط ده، أو None لو الرابط ميت."""
    rel = url[len(BASE):] if url.startswith(BASE) else url
    rel = rel.strip('/')
    if rel == '':
        cands = ['index.html']
    elif url.endswith('/'):
        cands = [rel + '/index.html']
    else:
        cands = [rel + '.html', rel + '/index.html']
    for c in cands:
        if os.path.isfile(os.path.join(out, c)):
            return os.path.join(out, c)
    return None


def is_noindex(path):
    if not path:
        return False
    try:
        with open(path, encoding='utf-8', errors='ignore') as fh:
            head = fh.read(8000)
    except OSError:
        return False
    m = re.search(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\']([^"\']*)', head, re.I)
    return bool(m and 'noindex' in m.group(1).lower())


def rebuild_pages_sitemap(out):
    p = os.path.join(out, 'sitemap-pages.xml')
    old = []
    if os.path.isfile(p):
        old = re.findall(r'<loc>([^<]+)</loc>', open(p, encoding='utf-8', errors='ignore').read())

    real = page_urls(out)

    # رابط واحد لكل ملف: لو الصفحة متفهّرة قبل كده بِنحافظ على شكل رابطها القديم بالظبط،
    # والجديد بس هو اللي بياخد شكل تاني (مجلد = بشرطة، ملف = من غير امتداد).
    by_file = {}
    kept, dropped = [], []
    for u in old:
        f = url_to_file(out, u)
        if not f:
            dropped.append(u)
            continue
        kept.append(u)
        by_file.setdefault(f, u)

    added = []
    for u in sorted(real):
        f = url_to_file(out, u)
        if not f or f in by_file:
            continue
        if is_noindex(f) or not ascii_url(u):
            continue
        by_file[f] = u
        added.append(u)

    final = sorted(u for u in by_file.values() if ascii_url(u))
    body = '\n'.join('  <url><loc>%s</loc></url>' % u for u in final)
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           '%s\n</urlset>\n' % body)
    open(p, 'w', encoding='utf-8').write(xml)

    print('sitemap-pages.xml: قبل %d -> بعد %d (اتضاف %d · اتشال %d)'
          % (len(old), len(final), len(added), len(dropped)))
    for u in added:
        print('  +', u)
    skipped_nonascii = len([u for u in kept if not ascii_url(u)])
    if skipped_nonascii:
        print('  اتشال %d رابط فيه حروف غير ASCII (جيت هاب بيرفضها)' % skipped_nonascii)
    for u in dropped[:20]:
        print('  -', u)
    return old, final, added, dropped


maps = sorted(os.path.basename(p) for p in glob.glob(os.path.join(OUT, 'sitemap-*.xml'))
              if os.path.basename(p) != 'sitemap.xml')
if maps:
    body = '\n'.join('  <sitemap><loc>%s%s</loc></sitemap>' % (BASE, m) for m in maps)
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           '%s\n</sitemapindex>\n' % body)
    open(os.path.join(OUT, 'sitemap.xml'), 'w', encoding='utf-8').write(xml)
    print('sitemap.xml: بيذكر', len(maps), 'خريطة موجودة')

rob = os.path.join(OUT, 'robots.txt')
if os.path.exists(rob):
    s = open(rob, encoding='utf-8').read()
    s = re.sub(r'Sitemap:\s*\S+', 'Sitemap: ' + BASE + 'sitemap.xml', s)
    open(rob, 'w', encoding='utf-8').write(s)
    print('robots.txt: اتصلّح')

# الخريطة تُبنى من البناء نفسه — بعد ما الفهرس و robots يتصلّحوا
rebuild_pages_sitemap(OUT)

for m in maps:
    q = os.path.join(OUT, m)
    try:
        t = open(q, encoding='utf-8', errors='ignore').read()
    except Exception:
        continue
    n = len(re.findall(r'<loc>', t))
    print('  %s: %d رابط' % (m, n))
