#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني صفحة «مختارات مِعراج» من بيانات الموقع نفسها (books.json + books-head.json).

الترتيب مبني على مؤشرات موجودة فعلًا:
  • عدد النسخ المتاحة لكل عمل (كتب بنفس العنوان في books.json)
  • عدد كتب القسم (من books-head.json)
مفيش عدّاد قراءة لكل كتاب، فالصفحة بتقول ده صريح ومش بتدّعي «الأكثر قراءة».
"""
import html
import json
import os
import re
import sys
from collections import Counter, defaultdict

OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'

CAT_NAMES = {
    'heritage': 'التراث الإسلامي والعربي', 'adab': 'الأدب العربي', 'hist': 'التاريخ والحضارات',
    'novel': 'الروايات والقصص', 'rel': 'الأديان والمقارنة', 'phil': 'الفلسفة والفكر',
    'kids': 'كتب الأطفال', 'fiqh': 'الفقه والحديث', 'sci': 'العلوم والتقنية',
    'soc': 'العلوم الاجتماعية', 'lit': 'الأدب العالمي', 'lang': 'اللغة واللغويات',
    'tafsir': 'القرآن والتفسير', 'qanun': 'القانون والتشريع', 'qanun_hadith': 'قانون عربي حديث',
    'iqtisad': 'اقتصاد واجتماع', 'sawtiya': 'كتب صوتية', 'yabani': 'أدب ياباني',
    'tabii': 'تاريخ طبيعي', 'shi3r_en': 'شعر إنجليزي', 'chech': 'كتب تشيكية',
    'matbuat_nadira': 'مطبوعات نادرة', 'yabani_musawwar': 'تراث ياباني مصوّر',
    'tibb_arabi': 'طب عربي تراثي', 'bulac': 'مخطوطات BULAC', 'dawriyat': 'الدوريات والصحف',
    'hadith': 'الحديث', 'foreign': 'كتب أجنبية معاصرة', 'makhtutat': 'المخطوطات',
    'biz': 'الاقتصاد والإدارة', 'lawhat': 'لوحات الخط', 'atfal': 'قصص أطفال',
    'yunani': 'الأدب اليوناني', 'latini': 'الأدب اللاتيني',
}

books_path = os.path.join(OUT, 'books.json')
if not os.path.exists(books_path):
    print('most-read: books.json مش موجود — تخطّي')
    raise SystemExit(0)

books = json.load(open(books_path, encoding='utf-8'))
print('most-read: كتب =', len(books))

# عدد النسخ لكل عنوان (إشارة حقيقية على توفّر العمل)
copies = Counter()
for b in books:
    t = (b.get('t') or '').strip()
    if t:
        copies[t] += 1

# مرشّحون: كتب عربية لها رابط قراءة وتحميل
cand = [b for b in books if (b.get('r') or b.get('d')) and (b.get('t') or '').strip()]

by_copies = []
seen_t = set()
for b in cand:
    t = (b.get('t') or '').strip()
    if not t or t in seen_t:
        continue
    seen_t.add(t)
    by_copies.append((copies[t], b))
by_copies.sort(key=lambda x: (-x[0], x[1].get('t') or ''))
by_copies = by_copies[:12]

# أكبر الأقسام (من books-head.json إن وُجد)
cat_counts = Counter(b.get('c') for b in books if b.get('c'))
head_path = os.path.join(OUT, 'books-head.json')
if os.path.exists(head_path):
    try:
        head = json.load(open(head_path, encoding='utf-8'))
        for k, v in (head.get('cat') or {}).items():
            if isinstance(v, int) and v > 0:
                cat_counts[k] = v
    except Exception:
        pass
top_cats = cat_counts.most_common(8)

# عيّنة عربية من أكبر قسمين
arabic = [b for b in cand if b.get('l') == 'ar' or b.get('c') in ('heritage', 'adab', 'tafsir', 'fiqh', 'hist')]
pick = arabic[:12]


def card(b, note=''):
    t = html.escape((b.get('t') or '').strip() or 'بدون عنوان')
    a = html.escape((b.get('a') or b.get('ae') or '').strip())
    c = CAT_NAMES.get(b.get('c'), '')
    link = f"/miraj/book/{b['id']}.html"
    extra = f'<span class="n">{html.escape(note)}</span>' if note else ''
    return (f'<a class="card" href="{html.escape(link)}">'
            f'<span class="t">{t}</span>'
            f'<span class="a">{a}</span>'
            f'<span class="c">{html.escape(c)}</span>{extra}</a>')


def grid(items):
    out = []
    for it in items:
        if isinstance(it, tuple):
            n, b = it
            out.append(card(b, note=f'{n} نسخ' if n > 1 else ''))
        else:
            out.append(card(it))
    return '\n'.join(out)


cat_cards = '\n'.join(
    f'<a class="chip" href="/miraj/cat/{html.escape(k)}">{html.escape(CAT_NAMES.get(k, k))} '
    f'<b>{n:,}</b></a>' for k, n in top_cats)

page = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>مختارات مِعراج — الأكثر توفّرًا والأكثر كتبًا</title>
<meta name="description" content="مختارات من مكتبة مِعراج: الأعمال اللي لها أكبر عدد نسخ متاحة، وأكبر أقسام المكتبة.">
<link rel="canonical" href="https://samisaleh875-ai.github.io/miraj/most-read/">
<link rel="icon" href="/miraj/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/miraj/style.css?v=272c7afd69">
<style>
  .mr-wrap{{max-width:1100px;margin:0 auto;padding:28px 16px 64px}}
  .mr-wrap h1{{font-size:26px;margin:6px 0 10px}}
  .mr-wrap p.lead{{opacity:.82;line-height:1.9;margin:0 0 26px}}
  .mr-wrap h2{{font-size:20px;margin:30px 0 12px}}
  .mr-note{{font-size:13px;opacity:.65;margin:0 0 18px}}
  .mr-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}}
  .card{{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:14px;
    border:1px solid rgba(233,216,166,.18);background:rgba(255,255,255,.03);
    color:inherit;text-decoration:none}}
  .card:hover{{border-color:rgba(233,216,166,.5);background:rgba(233,216,166,.06)}}
  .card .t{{font-weight:700;font-size:15px;line-height:1.6}}
  .card .a{{font-size:13px;opacity:.78}}
  .card .c{{font-size:12px;opacity:.6}}
  .chips{{display:flex;flex-wrap:wrap;gap:8px}}
  .chip{{padding:8px 12px;border-radius:999px;border:1px solid rgba(233,216,166,.25);
    color:inherit;text-decoration:none;font-size:13px}}
  .chip b{{opacity:.7;font-weight:600}}
  .back{{display:inline-block;margin-top:34px;font-size:14px;color:#e9d8a6}}
</style>
</head>
<body>
<main class="mr-wrap">
  <h1>مختارات مِعراج</h1>
  <p class="lead">صفحة بتجمع حاجتين حقيقيتين من بيانات المكتبة نفسها: الأعمال اللي لها أكبر عدد نسخ متاحة،
  وأكبر أقسام المكتبة. مِعراج مش بيسجّل عدّاد قراءة لكل كتاب، فمفيش ترتيب «الأكثر قراءة» بمعدّل قارئ حقيقي —
  والأمانة إننا نقول ده بدل ما نخترعه.</p>

  <h2>الأكثر توفّرًا — أكبر عدد نسخ لكل عمل</h2>
  <p class="mr-note">الترتيب بعدد النسخ المتاحة في المكتبة لنفس العمل.</p>
  <div class="mr-grid">
{grid(by_copies)}
  </div>

  <h2>أكبر الأقسام</h2>
  <div class="chips">
{cat_cards}
  </div>

  <h2>من قلب المكتبة العربية</h2>
  <p class="mr-note">عيّنة من أكبر الأقسام العربية، كل كتاب بصفحته.</p>
  <div class="mr-grid">
{grid(pick)}
  </div>

  <a class="back" href="/miraj/">← رجوع للرئيسية</a>
</main>
</body>
</html>
"""

dst = os.path.join(OUT, 'most-read', 'index.html')
os.makedirs(os.path.dirname(dst), exist_ok=True)
open(dst, 'w', encoding='utf-8').write(page)
print('most-read: كتبت', dst, len(page), 'بايت ·', len(by_copies), 'كتاب في التوفّر ·', len(top_cats), 'قسم')
