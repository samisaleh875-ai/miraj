#!/usr/bin/env python3
"""أرقام مِعراج كلها من books.json — مفيش رقم مكتوب بالإيد ومفيش مجموع مش مربوط بالفهرس.

المصدر الوحيد: out/books.json ناقص out/hidden.json (الكتب المخفية مش بتفتح على الموقع).
بيتولّد منه:
  • out/counts.json           (records / hidden / visible / arabic_visible / other_language_visible / works / categories / category_counts)
  • out/miraj-numbers.json    (نسخة للقراءة السريعة من المتصفح)
  • الأرقام المكتوبة جوه كل HTML: bc-num، خلايا bc-grid، كروت الأقسام، window.MIRAJ_CATCOUNT

الاستخدام: python3 scripts/numbers_from_books.py out
"""
import glob
import json
import os
import re
import sys

AR_DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def ar(n):
    return f"{int(n):,}".replace(',', '٬').translate(AR_DIGITS)


def load(p, default):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return default


def compute(root):
    books = load(os.path.join(root, 'books.json'), [])
    hidden = set(load(os.path.join(root, 'hidden.json'), []))
    vis = [b for b in books if b.get('id') not in hidden]
    arabic = sum(1 for b in vis if str(b.get('l') or '').strip().lower() == 'ar')
    works = len({(str(b.get('t') or '').strip(), str(b.get('a') or '').strip()) for b in vis})
    cats = {}
    for b in vis:
        c = b.get('c')
        for k in (c if isinstance(c, list) else [c] if c else []):
            k = str(k).strip()
            if k:
                cats[k] = cats.get(k, 0) + 1
    cats = dict(sorted(cats.items(), key=lambda kv: -kv[1]))
    return {
        'records': len(books),
        'hidden': len(hidden),
        'visible': len(vis),
        'arabic_visible': arabic,
        'other_language_visible': len(vis) - arabic,
        'works': works,
        'categories': len(cats),
        'category_counts': cats,
    }


def fix_html(s, nums):
    catname = nums['category_counts']
    # ١) الرقم الكبير
    s = re.sub(r'(<p class="bc-num">)[^<]*(</p>)',
               lambda m: m.group(1) + ar(nums['visible']) + m.group(2), s)

    # ٢) خلايا الشريط — كل خلية مربوطة بحقلها
    fields = {'بالعربية': nums['arabic_visible'], 'بلغات أخرى': nums['other_language_visible'],
              'عملًا': nums['works'], 'قسمًا': nums['categories']}
    for label, val in fields.items():
        s = re.sub(r'(<li><b>)[^<]*(</b><span>)' + re.escape(label) + r'(</span></li>)',
                   lambda m, v=val, lb=label: m.group(1) + ar(v) + m.group(2) + lb + m.group(3), s)

    # ٣) كروت الأقسام — عدّاد كل كارت من مفتاح القسم نفسه (قسم مالوش كتب = ٠)
    def card_repl(m):
        cid, inner = m.group(1), m.group(2)
        newinner = re.sub(r'^\s*[٠-٩0-9٬,\.]+', ar(catname.get(cid, 0)), inner)
        return m.group(0)[:m.start(2) - m.start(0)] + newinner + m.group(0)[m.end(2) - m.start(0):]

    s = re.sub(r'<a class="catcard" href="/cat/([A-Za-z0-9_\-]+)">(?:(?!</a>).)*?<span class="n">([^<]*)</span>',
               card_repl, s, flags=re.S)

    # ٤) العدّاد اللي في الـJS
    payload = json.dumps(catname, ensure_ascii=False)
    s = re.sub(r'window\.MIRAJ_CATCOUNT\s*=\s*\{[^}]*\}',
               lambda m: 'window.MIRAJ_CATCOUNT=' + payload, s)
    return s


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else 'out'
    nums = compute(root)

    assert sum(nums['category_counts'].values()) == nums['visible'], \
        'مجموع الأقسام لازم يساوي عدد الكتب المعروضة'

    json.dump(nums, open(os.path.join(root, 'counts.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    json.dump(nums, open(os.path.join(root, 'miraj-numbers.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)

    changed = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        s = open(f, encoding='utf-8').read()
        t = fix_html(s, nums)
        if t != s:
            open(f, 'w', encoding='utf-8').write(t)
            changed += 1

    print('كتب %d · مخفي %d · معروض %d · عربي %d · لغات أخرى %d · أعمال %d · أقسام %d'
          % (nums['records'], nums['hidden'], nums['visible'], nums['arabic_visible'],
             nums['other_language_visible'], nums['works'], nums['categories']))
    print('مجموع الأقسام %d = المعروض %d' % (sum(nums['category_counts'].values()), nums['visible']))
    print('صفحات اتصلّحت:', changed)


if __name__ == '__main__':
    main()
