#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يولّد صفحات الأقسام الناقصة + صفحة اللغات من بيانات الموقع نفسها."""
import html
import json
import os
import sys
from collections import Counter

OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'

CAT_NAMES = {
    'hadith': 'الحديث', 'qanun_hadith': 'قانون عربي حديث', 'iqtisad': 'اقتصاد واجتماع',
    'sawtiya': 'كتب صوتية', 'yabani': 'أدب ياباني', 'tabii': 'تاريخ طبيعي',
    'shi3r_en': 'شعر إنجليزي', 'chech': 'كتب تشيكية', 'matbuat_nadira': 'مطبوعات نادرة',
    'yabani_musawwar': 'تراث ياباني مصوّر', 'tibb_arabi': 'طب عربي تراثي',
    'bulac': 'مخطوطات BULAC', 'foreign': 'كتب أجنبية معاصرة', 'atfal': 'قصص أطفال',
    'yunani': 'الأدب اليوناني', 'latini': 'الأدب اللاتيني',
}

LANG_NAMES = {
    'ar': 'العربية', 'en': 'الإنجليزية', 'fr': 'الفرنسية', 'de': 'الألمانية', 'es': 'الإسبانية',
    'it': 'الإيطالية', 'pt': 'البرتغالية', 'fa': 'الفارسية', 'tr': 'التركية', 'ur': 'الأردية',
    'la': 'اللاتينية', 'grc': 'اليونانية القديمة', 'nl': 'الهولندية', 'pl': 'البولندية',
    'no': 'النرويجية', 'cs': 'التشيكية', 'ru': 'الروسية', 'fi': 'الفنلندية', 'ca': 'الكتالونية',
    'sv': 'السويدية', 'da': 'الدنماركية', 'hu': 'الهنغارية', 'el': 'اليونانية', 'he': 'العبرية',
    'ja': 'اليابانية', 'zh': 'الصينية', 'ko': 'الكورية', 'hi': 'الهندية', 'id': 'الإندونيسية',
}

books_path = os.path.join(OUT, 'books.json')
books = json.load(open(books_path, encoding='utf-8')) if os.path.exists(books_path) else []
print('pages: كتب =', len(books))

by_cat = {}
for b in books:
    by_cat.setdefault(b.get('c') or '', []).append(b)


def card(b):
    t = html.escape((b.get('t') or '').strip() or 'بدون عنوان')
    a = html.escape((b.get('a') or b.get('ae') or '').strip())
    return (f'<a class="card" href="/miraj/book/{html.escape(b["id"])}.html">'
            f'<span class="t">{t}</span><span class="a">{a}</span></a>')


HEAD = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://samisaleh875-ai.github.io/miraj/{slug}/">
<link rel="icon" href="/miraj/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/miraj/style.css?v=272c7afd69">
<style>
  .pg{{max-width:1100px;margin:0 auto;padding:28px 16px 64px}}
  .pg h1{{font-size:26px;margin:6px 0 10px}}
  .pg p.lead{{opacity:.82;line-height:1.9;margin:0 0 22px}}
  .pg-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}}
  .card{{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:14px;
    border:1px solid rgba(233,216,166,.18);background:rgba(255,255,255,.03);color:inherit;text-decoration:none}}
  .card:hover{{border-color:rgba(233,216,166,.5);background:rgba(233,216,166,.06)}}
  .card .t{{font-weight:700;font-size:15px;line-height:1.6}}
  .card .a{{font-size:13px;opacity:.78}}
  .back{{display:inline-block;margin-top:30px;font-size:14px;color:#e9d8a6}}
</style>
</head>
<body>
<main class="pg">
  <h1>{h1}</h1>
  <p class="lead">{lead}</p>
"""

FOOT = """
  <a class="back" href="/miraj/">← رجوع للرئيسية</a>
</main>
</body>
</html>
"""

made = 0
for slug, name in CAT_NAMES.items():
    dst_dir = os.path.join(OUT, 'cat', slug)
    if os.path.exists(os.path.join(dst_dir, 'index.html')):
        continue
    items = by_cat.get(slug, [])
    if items:
        lead = f'{len(items):,} كتاب في قسم {name}.'
        body = '<div class="pg-grid">\n' + '\n'.join(card(b) for b in items[:120]) + '\n</div>'
        if len(items) > 120:
            body += f'<p class="lead">وباقي الكتب في صفحة القسم الكاملة.</p>'
    else:
        lead = f'قسم {name} لسه بيتبني — مفيش كتب منشورة فيه على النسخة دي لحد الآن.'
        body = ('<p class="lead">تقدر تتفرّج على الأقسام المليانة من '
                '<a href="/miraj/sections">صفحة الأقسام</a> أو '
                '<a href="/miraj/library">المكتبة الكاملة</a>.</p>')
    page = HEAD.format(title=f'{name} — مِعراج', desc=f'كتب قسم {name} في مكتبة مِعراج.',
                       slug=f'cat/{slug}', h1=name, lead=lead) + body + FOOT
    os.makedirs(dst_dir, exist_ok=True)
    open(os.path.join(dst_dir, 'index.html'), 'w', encoding='utf-8').write(page)
    made += 1

# صفحة اللغات
lang_counts = Counter((b.get('l') or '').lower() for b in books if b.get('l'))
dst_dir = os.path.join(OUT, 'languages')
if not os.path.exists(os.path.join(dst_dir, 'index.html')):
    rows = []
    for code, n in lang_counts.most_common(40):
        nm = LANG_NAMES.get(code, code.upper())
        rows.append(f'<a class="card" href="/miraj/library"><span class="t">{html.escape(nm)}</span>'
                    f'<span class="a">{n:,} كتاب</span></a>')
    page = (HEAD.format(title='اللغات — مِعراج', desc='الكتب في مكتبة مِعراج حسب اللغة.',
                        slug='languages', h1='اللغات في المكتبة',
                        lead=f'{len(books):,} كتاب موزّعين على {len(lang_counts)} لغة. '
                             'اضغط أي لغة للوصول للمكتبة الكاملة.')
            + '<div class="pg-grid">\n' + '\n'.join(rows) + '\n</div>' + FOOT)
    os.makedirs(dst_dir, exist_ok=True)
    open(os.path.join(dst_dir, 'index.html'), 'w', encoding='utf-8').write(page)
    made += 1

print('pages: اتولدت', made, 'صفحة')
