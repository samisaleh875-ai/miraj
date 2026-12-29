#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""توليد صفحات كتب ثابتة (SSR) لمِعراج — دفعات، بصفحة مخفّفة ~٢–٣ ك.ب.

بيقرأ شاردات الفهرس (data/meta/*.json) + اختياريًا books.json لتفاصيل أغنى،
وبيكتب out/book/<id>/index.html لكل سجل عنده عنوان ومؤلف.

قواعد الجودة (بترفض السجل، مش بتعمل صفحة فاضية):
  • لازم عنوان ومؤلف.
  • ممنوع تكرار: الوصف بيتبني من حقول السجل نفسه، والسجلات المتطابقة في
    (عنوان+مؤلف+قسم) بتتخطى بعد أول واحد.
  • الصفحة لازم يكون فيها على الأقل ٣ حقول حقيقية غير العنوان.

الاستخدام:
  python3 scripts/gen_book_pages.py --meta out/data/meta --out out \
      --limit 10000 --offset 0 [--lang ar] [--hidden out/hidden.json] [--report out/gen-report.json]
"""
import argparse, glob, json, os, re, sys, unicodedata
from html import escape as E

CAT = {
    'hist': 'التاريخ', 'sci': 'العلوم', 'novel': 'الروايات', 'atfal': 'كتب الأطفال', 'lit': 'الأدب',
    'sawtiya': 'الصوتيات', 'heritage': 'التراث', 'foreign': 'الكتب الأجنبية', 'soc': 'المجتمع',
    'yabani': 'اليابانية', 'phil': 'الفلسفة', 'tabii': 'الطبيعة', 'lang': 'اللغة', 'language': 'اللغة',
    'chech': 'الشيشانية', 'shi3r_en': 'الشعر الإنجليزي', 'biz': 'الأعمال', 'adab': 'الأدب',
    'dawriyat': 'الدوريات', 'qanun': 'القانون', 'qanun_hadith': 'القانون الحديث', 'rel': 'الدين',
    'yabani_musawwar': 'اليابانية المصوّرة', 'fiqh': 'الفقه', 'makhtutat': 'المخطوطات', 'bulac': 'بولاق',
    'tibb_arabi': 'الطب العربي', 'matbuat_nadira': 'المطبوعات النادرة', 'yunani': 'اليونانية',
    'tafsir': 'التفسير', 'kids': 'كتب الأطفال', 'hadith': 'الحديث', 'latini': 'اللاتينية',
    'lawhat': 'اللوحات', 'iqtisad': 'الاقتصاد', 'poetry': 'الشعر', 'history': 'التاريخ',
    'geo': 'الجغرافيا', 'med': 'الطب', 'art': 'الفنون', 'pol': 'السياسة', 'tech': 'التقنية',
    'ref': 'المراجع', 'misc': 'متفرقات', 'aqida': 'العقيدة', 'nahw': 'النحو', 'balagha': 'البلاغة',
    'quran': 'القرآن وعلومه', 'sira': 'السيرة', 'falsafa': 'الفلسفة', 'tibb': 'الطب',
    'riyadiyat': 'الرياضيات', 'lugha': 'اللغة', 'siasa': 'السياسة', 'ijtima': 'المجتمع',
    'rihla': 'الرحلات', 'shi3r': 'الشعر', 'qissa': 'القصص', 'masrah': 'المسرح',
    'tarbiya': 'التربية', 'iqtisad': 'الاقتصاد',
}
LANG = {'ar': 'العربية', 'en': 'الإنجليزية', 'fr': 'الفرنسية', 'de': 'الألمانية', 'es': 'الإسبانية',
        'it': 'الإيطالية', 'ru': 'الروسية', 'tr': 'التركية', 'fa': 'الفارسية', 'ur': 'الأردية',
        'bn': 'البنغالية', 'id': 'الإندونيسية', 'nl': 'الهولندية', 'pt': 'البرتغالية', 'hi': 'الهندية',
        'sw': 'السواحيلية', 'ku': 'الكردية', 'ms': 'الملايوية', 'sv': 'السويدية', 'la': 'اللاتينية'}
LIC = {'pd-us': 'ملكية عامة', 'public-domain': 'ملكية عامة', 'cc0': 'CC0', 'cc-by': 'CC BY',
       'cc-by-sa': 'CC BY-SA', 'pd': 'ملكية عامة', 'none': 'غير محددة'}
SRC = {'pg': 'مشروع جوتنبرج', 'ia': 'أرشيف الإنترنت', 'ws': 'ويكي مصدر', 'hw': 'مكتبة هنداوية',
       'aco': 'الأرشيف العربي', 'aozora': 'أوزورا', 'doab': 'DOAB', 'jps': 'JPS',
       'gal': 'مكتبة فرنسا الوطنية (Gallica)'}

CSS = ("*{box-sizing:border-box}html{color-scheme:dark}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% -15%,rgba(228,192,121,.13),transparent 48%),linear-gradient(155deg,#0a172b 0%,#102443 52%,#0b1729 100%);color:#edf2f8;font:16px/1.85 system-ui,'Segoe UI',Tahoma,sans-serif}"
        "main{position:relative;max-width:820px;margin:clamp(18px,5vw,56px) auto;padding:clamp(22px,5vw,48px);border:1px solid rgba(228,192,121,.2);border-radius:24px;background:linear-gradient(145deg,rgba(21,42,72,.96),rgba(12,27,48,.97));box-shadow:0 24px 80px rgba(0,0,0,.28);overflow:hidden}"
        "main:before{content:'';position:absolute;inset:0 0 auto;height:3px;background:linear-gradient(90deg,transparent,#e4c079,transparent)}"
        "main>a:first-child{display:inline-flex;align-items:center;gap:8px;padding:8px 13px;border:1px solid rgba(228,192,121,.25);border-radius:999px;background:rgba(228,192,121,.07);color:#f0d69a;text-decoration:none;font-size:14px;font-weight:700}"
        "h1{font-size:clamp(25px,5vw,38px);line-height:1.5;margin:24px 0 10px;color:#fff;font-weight:800;overflow-wrap:anywhere}"
        ".mut{color:#b7c4d4;font-size:14px}.acts{display:flex;flex-wrap:wrap;gap:11px;margin:26px 0}"
        ".btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:11px 19px;border:1px solid #e4c079;border-radius:13px;background:linear-gradient(135deg,#f0d69a,#d6aa56);color:#172238;text-decoration:none;font-weight:800;box-shadow:0 7px 20px rgba(0,0,0,.15);transition:transform .18s,filter .18s}"
        ".btn:hover{transform:translateY(-2px);filter:brightness(1.06)}.btn.alt{background:rgba(228,192,121,.07);color:#f0d69a;border-color:rgba(228,192,121,.3);box-shadow:none}"
        "ul.rel{padding:16px 24px 16px 0;border:1px solid rgba(228,192,121,.14);border-radius:15px;background:rgba(4,14,28,.22)}ul.rel li{margin:8px 0;padding-inline:8px}ul.rel a{color:#f0d69a;text-decoration-thickness:1px;text-underline-offset:4px}"
        "footer{margin-top:30px;border-top:1px solid rgba(228,192,121,.18);padding-top:18px;font-size:13px;color:#aebdd0}"
        "@media(max-width:520px){main{margin:10px;padding:22px 18px;border-radius:18px}.acts{display:grid;grid-template-columns:1fr}.btn{width:100%}}"
        "@media(prefers-reduced-motion:reduce){.btn{transition:none}.btn:hover{transform:none}}")


AR_MAP = str.maketrans({'أ':'ا','إ':'ا','آ':'ا','ى':'ي','ة':'ه','ؤ':'و','ئ':'ي'})

def _norm_name(x):
    x = re.sub(r'[\u064B-\u0652\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069]', '', x or '')
    x = x.translate(AR_MAP)
    x = re.sub(r'[^\w\s]', ' ', x)
    return [t for t in re.split(r'\s+', x) if len(t) > 1]

def _name_match(seg, author):
    a = set(_norm_name(author)); sgs = _norm_name(seg)
    if not a or not sgs: return False
    if len(sgs) < 2:                      # كلمة واحدة مش اسم — مش بنشيلها
        return ' '.join(sgs) == ' '.join(_norm_name(author))
    return len(a & set(sgs)) / len(sgs) >= 0.6

def clean_title(title, author):
    """يشيل من آخر العنوان أي جزء بيكرر اسم المؤلف أو محققه بعد - / —"""
    title = title.strip()
    for sep in (' — ', ' – ', ' - ', ' / '):
        if sep in title:
            parts = [x.strip() for x in title.split(sep) if x.strip()]
            if len(parts) < 2: continue
            keep = [parts[0]]
            for seg in parts[1:]:
                if _name_match(seg, author) or _name_match(seg, parts[0]):
                    break
                # جزء فيه أسماء أشخاص (٣ كلمات أو أكتر) وآخر جزء — نسيبه لو مش مطابق
                keep.append(seg)
            if len(keep) >= 1:
                title = sep.join(keep)
    return re.sub(r'[\s/\-:]+$', '', title).strip()

def slugq(s):
    return re.sub(r'\s+', '-', (s or '').strip())

def load_shards(meta_dir):
    rows = {}
    for f in sorted(glob.glob(os.path.join(meta_dir, '*.json'))):
        try:
            d = json.load(open(f, encoding='utf-8'))
        except Exception:
            continue
        for k, v in d.items():
            rows[k] = v
    return rows

def norm(s):
    s = unicodedata.normalize('NFKC', s or '')
    return re.sub(r'[\u064B-\u0652\u0640]', '', s).strip()

def build_page(rid, row, extra, base, author_books, base_url=''):
    title, author, cat, lang, src, lic = (row + [None] * 7)[1:7]
    title = re.sub(r'[\u200e\u200f\u202a-\u202e\u2066-\u2069]', '', (title or '')).strip()
    title = re.sub(r'[\s/\-:]+$', '', title)
    title = clean_title(title, author)
    author = re.sub(r'[\u200e\u200f\u202a-\u202e\u2066-\u2069]', '', (author or '')).strip()
    author = re.sub(r'[\s،,\.\-:]+$', '', author)
    cat_ar = CAT.get(cat, '')
    lang_ar = LANG.get(lang, lang or '')
    src_ar = SRC.get(src, src or '')
    o = (extra.get('o') or '').strip() if extra else ''
    tr = (extra.get('tr') or '').strip() if extra else ''
    url = (extra.get('u') or '').strip() if extra else ''
    year = extra.get('y') if extra else None

    facts = [f for f in (author, cat_ar, lang_ar, src_ar, lic, o, tr) if f]
    if not title or not author or len(facts) < 3:
        return None

    # وصف حقيقي مبني على حقول السجل — ميكررش العنوان، بيضيف معلومة
    d1 = []
    if cat_ar: d1.append('كتاب في %s' % cat_ar)
    if lang_ar: d1.append('باللغة %s' % lang_ar)
    if src_ar: d1.append('مصدره %s' % src_ar)
    desc1 = ('، '.join(d1) + '.') if d1 else ''
    d2 = ['المؤلف: %s' % author]
    if o and norm(o).rstrip('. ') != norm(title).rstrip('. '): d2.append('النص الأصلي بعنوان «%s»' % o)
    if tr: d2.append('ترجمه %s' % tr)
    if year: d2.append('سنة النشر %s' % year)
    _lk = (lic or '').lower()
    lic_ar = LIC.get(_lk) or ('ملكية عامة' if _lk.endswith('-pd') or _lk.startswith('pd') else (lic or ''))
    if lic_ar: d2.append('الرخصة: %s' % lic_ar)
    desc2 = (' · '.join(d2) + '.') if d2 else ''
    body_desc = (desc1 + ' ' + desc2).strip()
    meta_desc = ('%s — %s. %s%s اقرأ أو حمّل مجانًا من مِعراج.' % (title, author, cat_ar and ('قسم %s. ' % cat_ar) or '', lang_ar and ('اللغة: %s. ' % lang_ar) or '')).strip()
    short = ' · '.join([x for x in (author, cat_ar, lang_ar, src_ar) if x])
    rel = ''
    others = [x for x in author_books.get(author, []) if x[0] != rid][:5]
    if others:
        rel = ('<h2 style="font-size:18px;margin:22px 0 6px">كتب أخرى لـ%s</h2><ul class="rel">' % E(author) +
               ''.join('<li><a href="%s/book/%s">%s</a></li>' % (base, E(x[0]), E(x[1])) for x in others) + '</ul>')

    import urllib.parse as _u
    acts = ['<a class="btn" href="%s/#/search/%s">ابحث عنه في المكتبة</a>' % (base, _u.quote(title, safe=''))]
    _is_aco = bool(re.match(r'^(?:[a-z]+_aco\d+|aco_.+)$', rid))
    if not url and (src or '') == 'gal' and rid.startswith('gal_'):
        url = 'https://gallica.bnf.fr/ark:/12148/' + rid[4:]
    if url and not _is_aco:
        acts.append('<a class="btn alt" href="%s" rel="noopener nofollow">صفحة الكتاب في المصدر</a>' % E(url))
    acts.append('<a class="btn alt" href="%s/">تصفّح المكتبة</a>' % base)

    ld = {"@context": "https://schema.org", "@type": "Book", "name": title, "author": {"@type": "Person", "name": author},
          "inLanguage": lang or "ar", "url": "%s/book/%s.html" % (base_url.rstrip('/'), rid)}
    if o:
        ld["alternateName"] = o
    if cat_ar:
        ld["genre"] = cat_ar
    if lic:
        ld["license"] = lic_ar
    if year:
        ld["datePublished"] = str(year)

    return ('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>%s — %s | مِعراج</title>'
            '<meta name="description" content="%s">'
            '<link rel="canonical" href="%s/book/%s.html">'
            '<meta property="og:type" content="book">'
            '<meta property="og:title" content="%s — %s">'
            '<meta property="og:description" content="%s">'
            '<meta property="og:image" content="%s/og.png">'
            '<meta name="twitter:card" content="summary_large_image">'
            '<style>%s</style></head><body><main>'
            '<a href="%s/">مِعراج — المكتبة</a>'
            '<h1 dir="auto">%s</h1>'
            '<p class="mut" dir="auto">%s</p>'
            '<p dir="auto">%s</p>'
            '%s'
            '<div class="acts">%s</div>'
            '%s'
            '<footer>مِعراج مكتبة رقمية مجانية للقراءة والتحميل. بيانات هذا الكتاب من %s.</footer>'
            '</main><script type="application/ld+json">%s</script></body></html>') % (
        E(title), E(author), E(meta_desc), base_url.rstrip('/'), E(rid),
        E(title), E(author), E(meta_desc), base_url.rstrip('/'),
        CSS, base, E(title), E(short), E(body_desc),
        ('<p class="mut" style="color:#e0b84a">المصدر الأصلي مش متاح حاليًا — الكتاب متاح للقراءة من المكتبة.</p>' if _is_aco else ''), ''.join(acts), rel, E(src_ar or 'مصدره المذكور'), json.dumps(ld, ensure_ascii=False))

LICMAP = {}
def _lic(rid):
    return LICMAP.get(rid)

LANG_AR = {'ar':'العربية','en':'الإنجليزية','de':'الألمانية','fr':'الفرنسية','it':'الإيطالية','pt':'البرتغالية','es':'الإسبانية','nl':'الهولندية','pl':'البولندية','cs':'التشيكية','sl':'السلوفينية','ru':'الروسية','fi':'الفنلندية','no':'النرويجية','zh':'الصينية','sv':'السويدية','da':'الدنماركية','tr':'التركية','fa':'الفارسية','ur':'الأردية','la':'اللاتينية','el':'اليونانية','hu':'المجرية','ro':'الرومانية','uk':'الأوكرانية','he':'العبرية','ja':'اليابانية','ko':'الكورية','ca':'الكتالونية','bg':'البلغارية'}
_CSS_WRITTEN = {'done': False}

def enrich_page(h, rid, css_base, outdir):
    import html as _h
    e = LICMAP.get(rid) or {}
    st = e.get('st') or '4'
    name = e.get('n') or ''
    if not name and e.get('u'):
        mm = re.search(r'licenses/([a-z\-]+)/([\d.]+)', e['u'])
        if mm:
            name = 'CC %s %s' % (mm.group(1).upper(), mm.group(2))
    deed = e.get('d') or ''
    src = e.get('s') or ''
    pub = e.get('p') or ''
    yr = e.get('y') or ''
    m = re.search(r'<p class="mut" dir="auto">(.*?)</p>', h, re.S)
    author = ''; lang = ''
    if m:
        segs = [x.strip() for x in re.sub(r'<[^>]+>', '', m.group(1)).split('·')]
        if segs: author = segs[0]
        for x in segs[1:]:
            if re.fullmatch(r'[a-z]{2,3}', x): lang = x; break
    if lang == 'un':
        h = re.sub(r'·\s*un\s*·', '·', h)
        lang = ''
    parts = []
    if author: parts.append('بقلم %s.' % author)
    if pub and yr: parts.append('صدر عن %s سنة %s.' % (pub, yr))
    elif pub: parts.append('صدر عن %s.' % pub)
    elif yr: parts.append('صدر سنة %s.' % yr)
    if lang in LANG_AR: parts.append('باللغة %s.' % LANG_AR[lang])
    desc = ' '.join(parts)
    h = re.sub(r'<p dir="auto">(.*?)</p>', lambda mo: ('<p dir="auto">%s</p>' % desc if desc else '') if ('المؤلف:' in mo.group(1) or 'كتاب في' in mo.group(1)) else mo.group(0), h, count=3, flags=re.S)
    src_name = 'مكتبة OAPEN' if rid.startswith('oapen') else 'دليل DOAB'
    clean = '%s — %s. بيانات الكتاب ورخصته من سجل %s الرسمي.' % (e.get('t') or '', author, src_name)
    h = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % _h.escape(clean, True), h, count=1)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % _h.escape(clean, True), h, count=1)
    h = h.replace('بيانات هذا الكتاب من oapen.', 'بيانات هذا الكتاب من مكتبة OAPEN.')
    h = h.replace('بيانات هذا الكتاب من doab.', 'بيانات هذا الكتاب من دليل DOAB.')
    blk = ['<div class="licbox">']
    if st == '2' and name:
        blk.append('<p><b>الرخصة: %s</b></p>' % _h.escape(name))
        if deed: blk.append('<p><a href="%s" rel="noopener nofollow">نص الرخصة على creativecommons.org</a></p>' % _h.escape(deed))
    elif st == '3':
        blk.append('<p><b>متاح للقراءة على موقع المصدر فقط</b>%s</p>' % (' — ' + _h.escape(name) if name else ''))
    else:
        blk.append('<p><b>غير متاح عند المصدر</b> — السجل موجود في المكتبة لكن سجل المصدر نفسه غير متاح.</p>')
    if src: blk.append('<p><a href="%s" rel="noopener nofollow">سجل الكتاب في المصدر</a></p>' % _h.escape(src))
    blk.append('</div>')
    h = h.replace('</main>', ''.join(blk) + '</main>', 1)
    mc = re.search(r'<style>(.*?)</style>', h, re.S)
    if mc:
        if not _CSS_WRITTEN['done']:
            css = mc.group(1) + '.licbox{margin:22px 0;padding:14px 16px;border:1px solid rgba(228,192,121,.35);border-radius:14px;background:rgba(228,192,121,.06)}'
            open(os.path.join(outdir, 'book.css'), 'w', encoding='utf-8').write(css)
            _CSS_WRITTEN['done'] = True
        h = h[:mc.start()] + '<link rel="stylesheet" href="%s/book.css">' % css_base + h[mc.end():]
    return h

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--meta', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--books', default='')
    ap.add_argument('--hidden', default='')
    ap.add_argument('--years', default='')
    ap.add_argument('--base', default='/miraj')
    ap.add_argument('--base-url', default='https://samisaleh875-ai.github.io/miraj')
    ap.add_argument('--limit', type=int, default=10000)
    ap.add_argument('--offset', type=int, default=0)
    ap.add_argument('--lang', default='')
    ap.add_argument('--ids-file', default='', help='ملف JSON فيه معرّفات (أو سجلات) لتوليد صفحاتها بالاسم')
    ap.add_argument('--report', default='')
    ap.add_argument('--licenses', default='data/licenses_map.json', help='ملف خريطة الرخصة (id → اسم/رابط/مصدر)')
    ap.add_argument('--css-base', default='/miraj', help='مسار ملف CSS المشترك')
    a = ap.parse_args()
    global LICMAP
    if a.licenses and os.path.exists(a.licenses):
        try:
            LICMAP = json.load(open(a.licenses, encoding='utf-8'))
        except Exception:
            LICMAP = {}

    hidden = set(json.load(open(a.hidden, encoding='utf-8'))) if a.hidden and os.path.exists(a.hidden) else set()
    extra = json.load(open(a.books, encoding='utf-8')) if a.books and os.path.exists(a.books) else {}
    years = json.load(open(a.years, encoding='utf-8')) if a.years and os.path.exists(a.years) else {}
    rows = load_shards(a.meta)
    cand = []
    for rid, row in rows.items():
        if rid in hidden: continue
        if a.lang and (row[4] if len(row) > 4 else '') != a.lang: continue
        if not (row[1] or '').strip() or not (row[2] or '').strip(): continue
        cand.append((rid, row))
    cand.sort()
    by_author = {}
    for rid, row in cand:
        by_author.setdefault((row[2] or '').strip(), []).append((rid, (row[1] or '').strip()))

    seen = set(); made = 0; skipped_dup = 0; skipped_thin = 0
    if a.ids_file:
        raw = json.load(open(a.ids_file, encoding='utf-8'))
        ids = [r[0] if isinstance(r, (list, tuple)) else (r.get('id') if isinstance(r, dict) else r) for r in raw]
        batch = [(i, rows[i]) for i in ids if i in rows and i not in hidden]
    else:
        batch = cand[a.offset:a.offset + a.limit]
        if a.lang == 'ar' and LICMAP:
            extra_ids = [r for r in LICMAP.keys() if r in rows]
            batch = batch + [(rid, rows[rid]) for rid in extra_ids]
    for rid, row in batch:
        key = (norm(row[1]), norm(row[2]), (row[3] or ''))
        if key in seen:
            skipped_dup += 1; continue
        seen.add(key)
        ex = dict(extra.get(rid) or {})
        if rid in years and not ex.get('y'):
            ex['y'] = years[rid]
        html_text = build_page(rid, row, ex, a.base, by_author, a.base_url)
        if html_text is None:
            skipped_thin += 1; continue
        d = os.path.join(a.out, 'book')
        os.makedirs(d, exist_ok=True)
        lp = os.path.join(d, rid + '.html')
        if rid in LICMAP:
            html_text = enrich_page(html_text, rid, a.css_base, a.out)
        open(lp, 'w', encoding='utf-8').write(html_text)
        made += 1
    rep = {'candidates': len(cand), 'batch': len(batch), 'written': made,
           'skipped_duplicate': skipped_dup, 'skipped_thin': skipped_thin,
           'offset': a.offset, 'limit': a.limit, 'lang': a.lang or 'all',
           'ids_file': bool(a.ids_file)}
    if a.report:
        json.dump(rep, open(a.report, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(rep, ensure_ascii=False))

if __name__ == '__main__':
    main()
