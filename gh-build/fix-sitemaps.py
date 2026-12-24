#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يصلّح خرائط الموقع على مرآة جيت هاب:
  • sitemap.xml يذكر بس الملفات الموجودة فعلًا
  • robots.txt يشاور على خريطة جيت هاب مش كلاود فلير
"""
import glob
import os
import re
import sys

OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
BASE = 'https://samisaleh875-ai.github.io/miraj/'

maps = sorted(os.path.basename(p) for p in glob.glob(os.path.join(OUT, 'sitemap-*.xml'))
              if os.path.basename(p) != 'sitemap.xml')
if maps:
    body = '\n'.join(f'  <sitemap><loc>{BASE}{m}</loc></sitemap>' for m in maps)
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           f'{body}\n</sitemapindex>\n')
    open(os.path.join(OUT, 'sitemap.xml'), 'w', encoding='utf-8').write(xml)
    print('sitemap.xml: بيذكر', len(maps), 'خريطة موجودة')

rob = os.path.join(OUT, 'robots.txt')
if os.path.exists(rob):
    s = open(rob, encoding='utf-8').read()
    s = re.sub(r'Sitemap:\s*\S+', f'Sitemap: {BASE}sitemap.xml', s)
    open(rob, 'w', encoding='utf-8').write(s)
    print('robots.txt: اتصلّح')

# أي خريطة صفحات فيها روابط 404 نعرفها؟ نطبع عدد الروابط بس
for m in maps:
    p = os.path.join(OUT, m)
    try:
        t = open(p, encoding='utf-8', errors='ignore').read()
    except Exception:
        continue
    n = len(re.findall(r'<loc>', t))
    print(f'  {m}: {n} رابط')
