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

# احتياطي: لو books.json مقصوص ومفيهوش القسم، ناخد من الفهرس الكامل (books-index*.json)
idx_by_cat = {}
try:
    import glob as _glob
    for _f in sorted(_glob.glob(os.path.join(OUT, 'books-index*.json'))):
        try:
            _d = json.load(open(_f, encoding='utf-8'))
        except Exception as _e:
            print('تخطّي %s — %s' % (os.path.basename(_f), str(_e)[:50]))
            continue
        if isinstance(_d, dict):
            _d = list(_d.values())
        if not isinstance(_d, list):
            print('تخطّي %s — نوع مش متوقع (%s)' % (os.path.basename(_f), type(_d).__name__))
            continue
        for _r in _d:
            if isinstance(_r, list) and len(_r) > 3:
                _id = _r[0]
                # بس اللي له صفحة كتاب فعلًا — الكارت لازم يوصل لحاجة موجودة
                if not (os.path.isfile(os.path.join(OUT, 'book', _id, 'index.html')) or
                        os.path.isfile(os.path.join(OUT, 'book', _id + '.html'))):
                    continue
                idx_by_cat.setdefault(_r[3], []).append({'id': _id, 't': _r[1], 'a': _r[2] if len(_r) > 2 else ''})
except Exception as _e:
    print('تحذير: الفهرس الاحتياطي ما اتحمّلش:', _e)
print('فهرس احتياطي: %d قسم' % len(idx_by_cat))


def arn(n):
    return ('{:,}'.format(int(n)).replace(',', '\u066c')
            .translate(str.maketrans('0123456789', '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669')))


def card(b):
    t = html.escape((b.get('t') or '').strip() or 'بدون عنوان')
    a = html.escape((b.get('a') or b.get('ae') or '').strip() or 'غير منسوب')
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
    dst = os.path.join(dst_dir, 'index.html')
    items = by_cat.get(slug) or idx_by_cat.get(slug, [])
    if os.path.exists(dst):
        # نُبقي الصفحة الحقيقية كما هي، لكن نُصلح صفحات التحويل القديمة
        # التي كانت تعرض زرًا إلى صفحة الأقسام بدل كتب القسم نفسه.
        try:
            old = open(dst, encoding='utf-8').read()
        except Exception:
            old = ''
        retired_stub = ('هذا القسم صار جزءًا من صفحة الأقسام' in old or
                        ('الانتقال إلى الأقسام' in old and 'noindex' in old))
        build_stub = 'لسه بيتبني' in old
        if not ((retired_stub or build_stub) and items):
            continue
    if items:
        shown = items[:120]
        if len(items) > len(shown):
            lead = (f'أول {arn(len(shown))} من {arn(len(items))} كتاب في قسم {name}. '
                    f'الباقي في <a href="/miraj/library">المكتبة الكاملة</a> بالبحث.')
        else:
            lead = f'{arn(len(items))} كتاب في قسم {name}.'
        body = '<div class="pg-grid">\n' + '\n'.join(card(b) for b in shown) + '\n</div>'
        if len(items) > len(shown):
            body += ('<p class="lead">الصفحة دي بتعرض أول %s كتاب من %s. '
                     'للباقي استخدم <a href="/miraj/library">المكتبة الكاملة</a> وابحث باسم القسم.</p>'
                     % (arn(len(shown)), arn(len(items))))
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

# ---- صفحات تبويبات «العصر» داخل كل قسم + ملفات data الناقصة ----
ERA_SLUGS = ['b1', 'b2', 'b3', 'b4', 'bx']
ERA_NAMES = {'b1': 'القرن الأول', 'b2': 'القرن الثاني', 'b3': 'القرن الثالث',
             'b4': 'القرن الرابع', 'bx': 'عصور أخرى'}

cat_dirs = set()
cat_root = os.path.join(OUT, 'cat')
if os.path.isdir(cat_root):
    for d in os.listdir(cat_root):
        if os.path.isdir(os.path.join(cat_root, d)):
            cat_dirs.add(d)

era_made = 0
for slug in sorted(cat_dirs):
    name = CAT_NAMES.get(slug, slug)
    for era in ERA_SLUGS:
        d = os.path.join(OUT, 'cat', slug, 'era', era)
        if os.path.exists(os.path.join(d, 'index.html')):
            continue
        page = (HEAD.format(title=f'{name} — {ERA_NAMES[era]} — مِعراج',
                            desc=f'كتب قسم {name} من {ERA_NAMES[era]}.',
                            slug=f'cat/{slug}/era/{era}', h1=f'{name} — {ERA_NAMES[era]}',
                            lead=f'تصفية قسم {name} حسب {ERA_NAMES[era]}. '
                                 f'الكتب المتاحة في القسم كله من <a href="/miraj/cat/{slug}">صفحة القسم</a>.')
                + FOOT)
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page)
        era_made += 1
print('pages: صفحات العصر =', era_made)

data_dir = os.path.join(OUT, 'data')
os.makedirs(os.path.join(data_dir, 'cat'), exist_ok=True)
authors = Counter((b.get('a') or b.get('ae') or '').strip() for b in books if (b.get('a') or b.get('ae')))
authors.pop('', None)
wrote = []

p_auth = os.path.join(data_dir, 'authors.json')
if not os.path.exists(p_auth):
    payload = [{'a': a, 'n': n} for a, n in authors.most_common()]
    json.dump(payload, open(p_auth, 'w', encoding='utf-8'), ensure_ascii=False)
    wrote.append('authors.json (%d)' % len(payload))

p_search = os.path.join(data_dir, 'search.json')
if not os.path.exists(p_search):
    payload = [[b.get('id'), (b.get('t') or '').strip(), (b.get('a') or b.get('ae') or '').strip()] for b in books]
    json.dump(payload, open(p_search, 'w', encoding='utf-8'), ensure_ascii=False)
    wrote.append('search.json (%d)' % len(payload))

p_series = os.path.join(data_dir, 'series.json')
if not os.path.exists(p_series):
    json.dump([], open(p_series, 'w', encoding='utf-8'))
    wrote.append('series.json')

p_parts = os.path.join(data_dir, 'cat', 'parts.json')
if not os.path.exists(p_parts):
    parts = {k: len(v) for k, v in by_cat.items() if k}
    json.dump(parts, open(p_parts, 'w', encoding='utf-8'), ensure_ascii=False)
    wrote.append('cat/parts.json (%d)' % len(parts))

print('pages: ملفات data =', wrote)


# ٢٨ ديسمبر ٢٠٢٦ — إصلاحان على وِثاق بعد النشر:
#   ١) زرار تحميل التطبيق كان بيشاور على بادئة sami-apps القديمة (٤٠٤).
#   ٢) البرج العائم .si-fab كان متراكب ١٩px مع الشريط السفلي .si-bar على الموبايل.
import glob as _glob
import re as _re
_SX = _re.compile(r'href="(/miraj/(?:[^"#?]*/)?[^"/.?#]+)(?=["#?])')

_OLD_APK = 'https://samisaleh875-ai.github.io/sami-apps/miraj/withaq/app.apk'
_NEW_APK = 'https://samisaleh875-ai.github.io/miraj/withaq/download/withaq-1.0.apk'
_fixed = 0
for _f in _glob.glob(os.path.join(OUT, '**', '*.html'), recursive=True):
    try:
        _s = open(_f, encoding='utf-8', errors='ignore').read()
    except Exception:
        continue
    if _OLD_APK in _s:
        try:
            open(_f, 'w', encoding='utf-8').write(_s.replace(_OLD_APK, _NEW_APK))
            _fixed += 1
        except Exception:
            pass
print('withaq apk: اتصلح في', _fixed, 'ملف')

_css = os.path.join(OUT, 'withaq', 'sami-icons.css')
if os.path.exists(_css):
    _c = open(_css, encoding='utf-8').read()
    _add = ''
    if 'si-bar) .si-fab' not in _c:
        _add += ('\n/* ٢٨ ديسمبر ٢٠٢٦: البرج العائم كان متراكب مع الشريط السفلي على الموبايل */\n'
                 '@media (max-width:700px){\n'
                 '  body:has(.si-bar) .si-fab{bottom:calc(env(safe-area-inset-bottom,0px) + 55px)}\n'
                 '}\n')
    if 'stdhdr nav.wrap.nav' not in _c:
        _add += ('\n/* ٢٨ ديسمبر ٢٠٢٦: سطر تنقّل مِعراج المحقون كان أوسع من الشاشة فبيزحزح الصفحة ويتراكب فوق هيدر وِثاق */\n'
                 '@media (max-width:700px){\n'
                 '  .stdhdr nav.wrap.nav{display:flex;flex-wrap:nowrap;align-items:center;gap:14px;\n'
                 '    overflow-x:auto;overflow-y:hidden;min-width:0;max-width:100%;width:100%;\n'
                 '    padding:2px 4px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}\n'
                 '  .stdhdr nav.wrap.nav a{flex:0 0 auto;white-space:nowrap;font-size:15px;padding:4px 2px}\n'
                 '  .stdhdr nav.wrap.nav::-webkit-scrollbar{height:3px}\n'
                 '}\n')
    if 'has(sami-a11y) .si-fab' not in _c:
        _add += ('\n/* ٢٨ ديسمبر ٢٠٢٦: البرج العائم كان بيغطي زرار الوصول sami-a11y على الموبايل */\n'
                 '@media (max-width:700px){\n'
                 '  body:has(sami-a11y) .si-fab{bottom:calc(env(safe-area-inset-bottom,0px) + 105px)}\n'
                 '}\n')
    # ٢٨ ديسمبر ٢٠٢٦: اللينك الداخلي لمسار مجلد لازم يطلع بشرطة أخيرة، وإلا كل ضغطة = ٣٠١.
    _fixed_links = 0
    for _f in _glob.glob(os.path.join(OUT, '**', '*.html'), recursive=True):
        try:
            _t = open(_f, encoding='utf-8', errors='ignore').read()
        except Exception:
            continue
        _n = _SX.sub(lambda m: 'href="' + m.group(1) + '/', _t)
        if _n != _t:
            try:
                open(_f, 'w', encoding='utf-8').write(_n)
                _fixed_links += 1
            except Exception:
                pass
    print('miraj links: اتصلحت الشرطة الأخيرة في', _fixed_links, 'صفحة')

    if _add:
        with open(_css, 'a', encoding='utf-8') as _fh:
            _fh.write(_add)
        print('withaq css: اتحقن')
