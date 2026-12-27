#!/usr/bin/env python3
"""إعادة بناء فهرس مِعراج وبحثه وتصنيفاته من الشاردات نفسها (out/data/meta/*.json).

بيتولّد منه:
  • out/books-index.json                     (كل سجل ظاهر — ٧ حقول زي الشارد)
  • out/data/search.json + search-N.json      (٣ حقول: id، عنوان، مؤلف)
  • out/data/search-parts.json                (عدد الأجزاء)
  • out/data/cat/<قسم>.json + <قسم>-N.json    (نفس صفوف البحث لكل قسم)
  • out/data/cat/parts.json                   ({قسم: عدد الأجزاء})
  • out/counts.json                           (من نفس المجموعة الظاهرة)

الاستخدام: python3 scripts/rebuild_index.py out [--chunk 20000]
"""
import argparse
import glob
import json
import os
import re
import sys

AR_DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def ar(n):
    return f"{int(n):,}".replace(',', '٬').translate(AR_DIGITS)


def fix_html(text, counts):
    """نفس الأرقام اللي في counts.json تتكتب في HTML وقت البناء — مفيش رقم مكتوب بالإيد."""
    cat = counts['category_counts']
    # ٢٦ ديسمبر ٢٠٢٦: الرقم الكبير في HTML الثابت لازم يساوي اللي miraj-fresh-numbers.js بيحطه
    # (readable)، وإلا بوابة النشر بتشوف رقمين مختلفين قبل ما السكربت يشتغل.
    text = re.sub(r'(<p class="bc-num">)[^<]*(</p>)',
                  lambda m: m.group(1) + ar(counts.get('readable', counts['visible'])) + m.group(2), text)
    cards = len(re.findall(r'<a class="catcard" href="/cat/', text))
    fields = [('بالعربية', counts.get('arabic_readable', counts['arabic_visible'])),
              ('بلغات أخرى', counts.get('other_language_readable', counts['other_language_visible'])),
              ('كتابًا بالعربية تقرأه الآن', counts.get('arabic_readable', counts['arabic_visible'])),
              ('كتابًا بلغات أخرى تقرأه الآن', counts.get('other_language_readable', counts['other_language_visible'])),
              ('سجلًا بالعربية', counts['arabic_visible']),
              ('سجلًا بلغات أخرى', counts['other_language_visible']),
              ('عملًا فريدًا', counts['works_visible']),
              ('عملًا', counts['works_visible']),
              ('قسمًا', cards or None)]
    for label, val in fields:
        if val is None:
            continue
        text = re.sub(r'(<li><b>)[^<]*(</b><span>)' + re.escape(label) + r'(</span></li>)',
                      lambda m, v=val, lb=label: m.group(1) + ar(v) + m.group(2) + lb + m.group(3), text)
    def card(m):
        cid, inner = m.group(1), m.group(2)
        if cid not in cat:
            return m.group(0)
        newinner = re.sub(r'^\s*[٠-٩0-9٬,\.]*\s*', ar(cat[cid]) + ' ', inner).strip()
        if 'كتابًا' not in newinner:
            newinner = ar(cat[cid]) + ' كتابًا'
        return m.group(0)[:m.start(2) - m.start(0)] + newinner + m.group(0)[m.end(2) - m.start(0):]
    return re.sub(r'<a class="catcard" href="/cat/([A-Za-z0-9_\-]+)">(?:(?!</a>).)*?<span class="n"[^>]*>([^<]*)</span>',
                  card, text, flags=re.S)


def load(p, default=None):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return default


def dump(p, obj):
    tmp = p + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, p)


def chunks(seq, n):
    for i in range(0, len(seq), n):
        yield seq[i:i + n]



def norm_work(title, author):
    """مفتاح «العمل الفريد»: عنوان مطبّع + مؤلف مطبّع (نفس قاعدة mkcounts.py)."""
    def n(s):
        s = str(s or '')
        s = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', s)
        s = s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
        s = re.sub(r'[^\w\u0600-\u06FF]+', ' ', s).strip().lower()
        return re.sub(r'\s+', ' ', s)
    return (n(title), n(author))


def count_visible(vis, shown):
    """الأرقام اللي بتتحسب من الفهرس نفسه. نفس الدالة بتُستخدم في البناء وفي إعادة العدّ
    في آخر الخط (بعد add-unindexed) — عشان الرقم المعروض يفضل مقيس من الفهرس مش معدّل بالإيد."""
    bycat = {}
    for r in vis:
        cat = r[3] if len(r) > 3 else ''
        if cat:
            bycat.setdefault(cat, []).append([r[0], r[1], r[2]])
    langs = {}
    for r in vis:
        lg = r[4] if len(r) > 4 else ''
        langs[lg] = langs.get(lg, 0) + 1
    out = {
        'visible': len(vis),
        'arabic_visible': sum(1 for r in vis if len(r) > 4 and r[4] == 'ar'),
        'other_language_visible': sum(1 for r in vis if not (len(r) > 4 and r[4] == 'ar')),
        # ٢٧ ديسمبر ٢٠٢٦: «عمل فريد» = (عنوان مطبّع + مؤلف مطبّع) مختلفين — مش عدد السجلات.
        # قبل كده كان len(shown) فالسجل المكرر كان بيتعدّ عملًا جديدًا.
        'works_visible': len({norm_work(r[1], r[2]) for r in shown}),
        'works_arabic_visible': len({norm_work(r[1], r[2]) for r in shown
                                     if len(r) > 4 and r[4] == 'ar'}),
        'records_visible': len(shown),
        'categories': len(bycat),
        'category_counts': dict(sorted(((k, len(v)) for k, v in bycat.items()), key=lambda kv: -kv[1])),
        'languages': dict(sorted(langs.items(), key=lambda kv: -kv[1])),
    }
    return out, bycat


def index_rows(root):
    """الفهرس النهائي كما هو على القرص — كل الأجزاء، بلا مكرر (المفتاح هو المعرّف)."""
    def _no(p):
        m = re.match(r'^books-index(?:-(\d+))?\.json$', os.path.basename(p))
        return int(m.group(1)) if (m and m.group(1)) else 1
    files = sorted((p for p in glob.glob(os.path.join(root, 'books-index*.json'))
                    if re.match(r'^books-index(?:-\d+)?\.json$', os.path.basename(p))), key=_no)
    seen = {}
    for f in files:
        for r in load(f, []):
            seen[r[0]] = r
    return list(seen.values()), len(files)


def counts_only(root):
    """إعادة كتابة counts.json من الفهرس النهائي، في آخر خط البناء."""
    base_p = os.path.join(root, 'counts.json')
    base = load(base_p, {})
    vis, nfiles = index_rows(root)
    if not vis:
        print('FAIL: الفهرس فاضي — مفيش عدّ')
        return 1
    idx, _ = count_visible(vis, vis)
    counts = dict(base)
    # ٢٧ ديسمبر ٢٠٢٦: الأرقام اللي بتتجاب من readable-ids.json تفضل من الأساس،
    # وإلا fix_html بيكتب الرقم الكبير = visible قبل ما mark_readable يحسب الreadable.
    for _k in ('readable', 'arabic_readable', 'other_language_readable'):
        if _k in base:
            counts[_k] = base[_k]
    counts['works_visible'] = idx['works_visible']
    counts['category_counts'] = idx['category_counts']
    counts['languages'] = idx['languages']
    counts['categories'] = idx['categories']
    counts['shards'] = nfiles
    counts['works'] = counts['works_visible']
    counts['counted_from'] = 'index'
    # الأرقام اللي الزائر بيفتحها فعلًا: متاحة للقراءة ∩ الفهرس
    rid = load(os.path.join(root, 'readable-ids.json'), [])
    rset = set(rid) if isinstance(rid, list) else set()
    readable = [r for r in vis if r[0] in rset]
    # ٢٧ ديسمبر ٢٠٢٦: visible = عدد صفوف الفهرس الظاهرة نفسها. كان بيتضاف عليه display_hidden
    # فبقى أكبر من مجموع اللغات بـ١٦٦٩ — رقمين متناقضين على نفس الصفحة. مصدر واحد لكل رقم.
    counts['visible'] = len(vis)
    counts['works'] = counts['works_visible']
    counts['works_arabic'] = counts.get('works_arabic_visible')
    counts['duplicate_surplus'] = counts['visible'] - counts['works_visible']
    counts['definitions'] = {
        'records': 'سجل — كل صف في الفهرس بمعرّف فريد (نسخة/طبعة)',
        'visible': 'سجل ظاهر — records ناقص المخفي',
        'works_visible': 'عمل فريد — (عنوان مطبّع + مؤلف مطبّع) مختلفين بين الظاهر',
        'readable': 'كتاب تقرأه دلوقتي — له نص مفتوح في القارئ',
    }
    assert counts['visible'] == counts['arabic_visible'] + counts['other_language_visible'], \
        'المعروض لازم يساوي العربي + لغات أخرى'
    assert counts['works_visible'] <= counts['visible'], 'الأعمال الفريدة مش أكبر من السجلات'
    counts['readable'] = len(readable)
    counts['arabic_readable'] = sum(1 for r in readable if len(r) > 4 and r[4] == 'ar')
    counts['other_language_readable'] = counts['readable'] - counts['arabic_readable']
    dump(base_p, counts)
    changed = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        t0 = open(f, encoding='utf-8').read()
        t1 = fix_html(t0, counts)
        if t1 != t0:
            open(f, 'w', encoding='utf-8').write(t1)
            changed += 1
    s = sum(counts['category_counts'].values())
    print('عدّ من الفهرس: صفوف %d · معروض %d · أقسام %d · صفحات اتصلّحت %d'
          % (len(vis), counts['works_visible'], s, changed))
    if s != counts['works_visible']:
        print('تنبيه: مجموع الأقسام %d ≠ المعروض %d (فرق %d عمل من غير قسم)'
              % (s, counts['works_visible'], counts['works_visible'] - s))
    return 0

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('root')
    ap.add_argument('--chunk', type=int, default=20000)
    ap.add_argument('--parts', type=int, default=0, help='عدد أجزاء البحث — 16 يماشي app.js الحالي')
    ap.add_argument('--counts-only', action='store_true',
                    help='يعيد كتابة counts.json من الفهرس النهائي (بعد add-unindexed) ويحدّث أرقام الصفحات')
    a = ap.parse_args()
    root = a.root
    if a.counts_only:
        sys.exit(counts_only(root))

    files = sorted(glob.glob(os.path.join(root, 'data', 'meta', '*.json')),
                   key=lambda p: int(os.path.basename(p)[:-5]) if os.path.basename(p)[:-5].isdigit() else 0)
    if not files:
        sys.exit('FAIL: مفيش /data/meta')
    rows = {}
    for f in files:
        d = load(f, {})
        if isinstance(d, dict):
            rows.update(d)

    hidden = set(load(os.path.join(root, 'hidden.json'), []))
    # المخفي بيخرج من العدّاد الكبير، والمكرر/الميت/الفاضي بيخرج من العرض بس (الرقم الكبير بيفضل)
    dh = set(load(os.path.join(root, 'display-hide.json'), []))
    shown = [r for k, r in rows.items() if k not in hidden and k not in dh]
    shown.sort(key=lambda r: r[0])
    vis = shown
    vis.sort(key=lambda r: r[0])
    if not vis:
        sys.exit('FAIL: مفيش سجلات ظاهرة')

    # ١) الفهرس — مقسوم ١٦ جزء زي ما app.js بيكمّل (books-index-2..N)
    N = 16
    size = (len(vis) + N - 1) // N
    iparts = [vis[i:i + size] for i in range(0, len(vis), size)]
    dump(os.path.join(root, 'books-index.json'), iparts[0])
    for i, ch in enumerate(iparts[1:], start=2):
        dump(os.path.join(root, 'books-index-%d.json' % i), ch)
    for old_p in glob.glob(os.path.join(root, 'books-index-*.json')):
        n = os.path.basename(old_p)[len('books-index-'):-5]
        if n.isdigit() and int(n) > len(iparts):
            os.remove(old_p)

    # ٢) البحث
    dd = os.path.join(root, 'data')
    os.makedirs(dd, exist_ok=True)
    search_rows = [[r[0], r[1], r[2]] for r in vis]
    if a.parts and a.parts > 1:
        n = a.parts
        size = (len(search_rows) + n - 1) // n
        parts = [search_rows[i:i + size] for i in range(0, len(search_rows), size)]
    else:
        parts = list(chunks(search_rows, a.chunk))
    for i, ch in enumerate(parts, start=1):
        name = 'search.json' if i == 1 else 'search-%d.json' % i
        dump(os.path.join(dd, name), ch)
    for old in glob.glob(os.path.join(dd, 'search-*.json')):
        n = os.path.basename(old)[len('search-'):-5]
        if n.isdigit() and int(n) > len(parts):
            os.remove(old)
    dump(os.path.join(dd, 'search-parts.json'), len(parts))

    # ٣) التصنيفات
    cd = os.path.join(dd, 'cat')
    os.makedirs(cd, exist_ok=True)
    bycat = {}
    for r in vis:
        cat = r[3] if len(r) > 3 else ''
        if cat:
            bycat.setdefault(cat, []).append([r[0], r[1], r[2]])
    catparts = {}
    for cat, rs in bycat.items():
        cps = list(chunks(rs, a.chunk))
        catparts[cat] = len(cps)
        for i, ch in enumerate(cps, start=1):
            name = '%s.json' % cat if i == 1 else '%s-%d.json' % (cat, i)
            dump(os.path.join(cd, name), ch)
    dump(os.path.join(cd, 'parts.json'), catparts)

    # ٤) العدّاد — من نفس دالة العدّ اللي بتُستخدم في آخر الخط
    counts, _bycat = count_visible(vis, shown)
    # ٢٧ ديسمبر ٢٠٢٦: الرقم الكبير = «تقرأه دلوقتي» (readable) — بيتحفظ من الأساس
    _base = load(os.path.join(root, 'counts.json'), {})
    for _k in ('readable', 'arabic_readable', 'other_language_readable'):
        if _k in _base:
            counts[_k] = _base[_k]
    counts['records'] = len(rows)
    counts['hidden'] = len(hidden)
    counts['display_hidden'] = len(dh)
    counts['shards'] = len(files)
    assert sum(counts['category_counts'].values()) == counts['visible'], 'مجموع الأقسام = السجلات الظاهرة'
    dump(os.path.join(root, 'counts.json'), counts)

    # الرقم الكبير بيفضل من غير المكرر (المخفي بس)، والعرض بيستخدم المجموعة المنقّاة
    big = [r for k, r in rows.items() if k not in hidden]
    counts['visible'] = len(big)
    counts['arabic_visible'] = sum(1 for r in big if len(r) > 4 and r[4] == 'ar')
    counts['other_language_visible'] = len(big) - counts['arabic_visible']
    counts['works'] = counts['works_visible']
    dump(os.path.join(root, 'counts.json'), counts)
    changed = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        t0 = open(f, encoding='utf-8').read()
        t1 = fix_html(t0, counts)
        if t1 != t0:
            open(f, 'w', encoding='utf-8').write(t1)
            changed += 1
    print('صفحات اتصلّحت:', changed)
    print('سجلات %d · مخفي %d · الرقم الكبير %d · عربي %d · معروض للعرض %d · أجزاء البحث %d'
          % (counts['records'], counts['hidden'], counts['visible'],
             counts['arabic_visible'], counts['works_visible'], len(parts)))


if __name__ == '__main__':
    main()
