#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""صفحات مِعراج الأساسية: المكتبة · الأقسام · التطبيق.

المشكلة اللي بيصلحها: البناء كان بينسخ index.html في مسارات ناقصة
(library · sections · series · shelf · app · search)، فكل مسار كان بيرجّع
نفس صفحة الرئيسية بالبايت. القاعدة: صفحة ليها بيانات حقيقية تتولّد منها،
والصفحة اللي ملهاش بيانات تتشال من التنقل بدل ما تتكرّر.

الاستخدام: python3 gh-build/make-core-pages.py out
"""
import glob
import html
import json
import os
import sys
from collections import Counter

OUT = sys.argv[1] if len(sys.argv) > 1 else 'out'
HOST = 'https://samisaleh875-ai.github.io/miraj'

CAT_NAMES = {
    'heritage': 'التراث الإسلامي والعربي', 'adab': 'الأدب العربي', 'hist': 'التاريخ والحضارات',
    'novel': 'الروايات والقصص', 'rel': 'الأديان والمقارنة', 'phil': 'الفلسفة والفكر',
    'kids': 'كتب الأطفال', 'fiqh': 'الفقه والحديث', 'sci': 'العلوم والتقنية',
    'soc': 'العلوم الاجتماعية', 'lit': 'الأدب العالمي', 'lang': 'اللغة واللغويات',
    'tafsir': 'القرآن الكريم والتفسير', 'qanun': 'القانون والتشريع',
    'qanun_hadith': 'قانون عربي حديث', 'iqtisad': 'اقتصاد واجتماع',
    'sawtiya': 'كتب صوتية', 'yabani': 'أدب ياباني — ملك عام',
    'tabii': 'تاريخ طبيعي — ملك عام', 'shi3r_en': 'شعر إنجليزي — ملك عام',
    'chech': 'كتب تشيكية — ملك عام', 'matbuat_nadira': 'مطبوعات نادرة',
    'yabani_musawwar': 'تراث ياباني مصوّر — ملك عام', 'tibb_arabi': 'طب عربي تراثي',
    'bulac': 'مخطوطات ومطبوعات — BULAC', 'dawriyat': 'الدوريات والصحف',
    'hadith': 'الحديث', 'foreign': 'كتب أجنبية معاصرة', 'makhtutat': 'المخطوطات',
    'biz': 'الاقتصاد والإدارة', 'lawhat': 'لوحات الخط', 'atfal': 'قصص أطفال',
    'yunani': 'الأدب اليوناني', 'latini': 'الأدب اللاتيني',
}


def arn(n):
    return ('{:,}'.format(int(n)).replace(',', '\u066c')
            .translate(str.maketrans('0123456789', '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669')))


def load_books():
    """كتب حقيقية من books.json، وبعدها الفهرس الكامل لو books.json مقصوص."""
    recs = []
    p = os.path.join(OUT, 'books.json')
    if os.path.exists(p):
        try:
            d = json.load(open(p, encoding='utf-8'))
            if isinstance(d, dict):
                d = list(d.values())
            for r in d:
                if isinstance(r, dict) and r.get('id'):
                    recs.append({'id': r['id'], 't': (r.get('t') or '').strip(),
                                 'a': (r.get('a') or r.get('ae') or '').strip(),
                                 'c': (r.get('c') or '').strip()})
        except Exception as e:
            print('تحذير: books.json ما اتحمّلش:', str(e)[:80])
    if recs:
        return recs, 'books.json'
    for f in sorted(glob.glob(os.path.join(OUT, 'books-index*.json'))):
        try:
            d = json.load(open(f, encoding='utf-8'))
        except Exception:
            continue
        if isinstance(d, dict):
            d = list(d.values())
        if not isinstance(d, list):
            continue
        for r in d:
            if isinstance(r, list) and len(r) > 3:
                recs.append({'id': r[0], 't': str(r[1] or '').strip(),
                             'a': str(r[2] or '').strip(), 'c': str(r[3] or '').strip()})
    return recs, 'books-index*.json'


def card(b):
    t = html.escape(b['t'] or 'بدون عنوان')
    a = html.escape(b['a'] or 'غير منسوب')
    return ('<a class="card" href="/miraj/book/%s.html"><span class="t">%s</span>'
            '<span class="a">%s</span></a>' % (html.escape(str(b['id'])), t, a))


HEAD = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://samisaleh875-ai.github.io/miraj/{slug}/">
<meta name="robots" content="index,follow">
<link rel="icon" href="/miraj/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/miraj/style.css">
<style>
  .pg{{max-width:1100px;margin:0 auto;padding:28px 16px 64px}}
  .pg h1{{font-size:26px;margin:6px 0 10px}}
  .pg p.lead{{opacity:.82;line-height:1.9;margin:0 0 18px}}
  .pg-grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}}
  .card{{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:14px;
    border:1px solid rgba(233,216,166,.18);background:rgba(255,255,255,.03);color:inherit;text-decoration:none}}
  .card:hover{{border-color:rgba(233,216,166,.5);background:rgba(233,216,166,.06)}}
  .card .t{{font-weight:700;font-size:15px;line-height:1.6}}
  .card .a{{font-size:13px;opacity:.78}}
  .pgq{{width:100%;max-width:520px;padding:12px 14px;border-radius:12px;margin:0 0 20px;
    border:1px solid rgba(233,216,166,.28);background:rgba(255,255,255,.04);color:inherit;font:inherit}}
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

SEARCH_JS = """<script>(function(){
  var box=document.getElementById('pgq'), grid=document.getElementById('pggrid');
  if(!box||!grid) return;
  var idx=null, cards=[].slice.call(grid.children);
  var data={};
  cards.forEach(function(c){ var id=(c.getAttribute('href')||'').split('/').pop().replace('.html','');
    data[id]={el:c, txt:(c.textContent||'')}; });
  box.addEventListener('input',function(){
    var q=box.value.trim().toLowerCase();
    if(!q){ cards.forEach(function(c){ c.style.display=''; }); return; }
    cards.forEach(function(c){
      var id=(c.getAttribute('href')||'').split('/').pop().replace('.html','');
      var d=data[id]||{txt:''};
      c.style.display = d.txt.toLowerCase().indexOf(q) > -1 ? '' : 'none';
    });
  });
})();</script>"""

made = []

books, src = load_books()
print('pages: كتب حقيقية =', len(books), 'من', src)

# ---------- المكتبة الكاملة ----------
if books:
    shown = books[:240]
    body = ('<input class="pgq" id="pgq" type="search" placeholder="ابحث باسم الكتاب أو المؤلف…" autocomplete="off">'
            '<div class="pg-grid" id="pggrid">\n' + '\n'.join(card(b) for b in shown) + '\n</div>')
    lead = ('%s كتاب في فهرس مِعراج، مرتبين زي ما هم في الفهرس. '
            'اكتب في الخانة لو عايز توصل لكتاب معيّن، أو اتفرّج على '
            '<a href="/miraj/sections/">الأقسام</a>.' % arn(len(books)))
    if len(books) > len(shown):
        lead += ' الصفحة بتعرض أول %s؛ الباقي من <a href="/miraj/sections/">الأقسام</a>.' % arn(len(shown))
    page = (HEAD.format(title='المكتبة الكاملة — مِعراج',
                        desc='كل كتب مكتبة مِعراج في صفحة واحدة، مع البحث بالاسم أو المؤلف.',
                        slug='library', h1='المكتبة الكاملة', lead=lead)
            + body + SEARCH_JS + FOOT)
    d = os.path.join(OUT, 'library')
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page)
    made.append('library')

# ---------- الأقسام ----------
cat_counts = Counter(b['c'] for b in books if b['c'])
# من صفحات الأقسام الحقيقية على الموقع، لو الفهرس مقلوب
cat_dirs = []
root = os.path.join(OUT, 'cat')
if os.path.isdir(root):
    cat_dirs = sorted(x for x in os.listdir(root) if os.path.isdir(os.path.join(root, x)))
rows = []
for slug in cat_dirs:
    n = cat_counts.get(slug, 0)
    nm = CAT_NAMES.get(slug, slug)
    rows.append('<a class="card" href="/miraj/cat/%s/"><span class="t">%s</span>'
                '<span class="a">%s كتاب</span></a>' % (slug, html.escape(nm), arn(n)))
if rows:
    lead = ('%s قسم في مكتبة مِعراج، و%s كتاب في الفهرس. اضغط أي قسم تشوف كتبه.'
            % (arn(len(rows)), arn(len(books))))
    page = (HEAD.format(title='الأقسام — مِعراج',
                        desc='أقسام مكتبة مِعراج مع عدد كتب كل قسم.',
                        slug='sections', h1='أقسام المكتبة', lead=lead)
            + '<div class="pg-grid">\n' + '\n'.join(rows) + '\n</div>' + FOOT)
    d = os.path.join(OUT, 'sections')
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page)
    made.append('sections')

# ---------- تطبيق مِعراج ----------
apk = os.path.join(OUT, 'download', 'miraj.apk')
if os.path.exists(apk):
    mb = os.path.getsize(apk) / (1024.0 * 1024.0)
    body = ('<p class="lead">ملف التطبيق موجود على الموقع نفسه: '
            '<a href="/miraj/download/miraj.apk">miraj.apk</a> — حجمه %s ميجابايت تقريبًا، '
            'وصيغته تطبيق أندرويد (APK).</p>'
            '<p class="lead"><a class="card" style="display:inline-flex;max-width:320px" '
            'href="/miraj/download/miraj.apk"><span class="t">تحميل التطبيق</span>'
            '<span class="a">miraj.apk · أندرويد</span></a></p>' % ('%.1f' % mb))
    page = HEAD.format(title='تطبيق مِعراج — تحميل',
                       desc='تحميل تطبيق مِعراج لأندرويد من الموقع الرسمي.',
                       slug='app', h1='تطبيق مِعراج', lead='نسخة أندرويد من مكتبة مِعراج.') + body + FOOT
    d = os.path.join(OUT, 'app')
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page)
    made.append('app')

print('pages: اتولدت', len(made), 'صفحة:', ', '.join(made))
