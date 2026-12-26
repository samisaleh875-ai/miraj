#!/usr/bin/env python3
"""ينقل الأعمال اللي وقعت في مفاتيح أقسام يتيمة (history/poetry/language) لأقسامها الصح.

الخلفية: ٢٠ عمل في الفهرس كانوا متصنّفين على مفاتيح إنجليزية مالهاش كارت ولا صفحة،
فكانوا متعدّدين في الإجمالي ومش ممكن الزائر يوصلهم. المفاتيح التلاتة دي مش أقسام.

  history (١)  → hist   (التاريخ والحضارات)
  language (١٨) → lang   (اللغة واللغويات)
  poetry  (١)  → adab   (الأدب العربي)

بعد النقل: المفاتيح التلاتة بتختفي، وcounts.json بيتولد من الشاردات نفسها.
السكربت idempotent: لو المفاتيح مش موجودة بيقول كده وبيخرج بصفر.
"""
import glob
import json
import os
import sys

MAP = {'history': 'hist', 'language': 'lang', 'poetry': 'adab'}
EXPECTED = {'history': 1, 'language': 18, 'poetry': 1}

def main():
    root = sys.argv[1] if len(sys.argv) > 1 else 'out'
    meta = os.path.join(root, 'data', 'meta')
    files = sorted(glob.glob(os.path.join(meta, '*.json')))
    if not files:
        sys.exit('FAIL: مفيش شاردات في ' + meta)

    moved = {k: 0 for k in MAP}
    total = 0
    for f in files:
        with open(f, encoding='utf-8') as fh:
            d = json.load(fh)
        changed = False
        items = d.values() if isinstance(d, dict) else d
        for v in items:
            if not isinstance(v, list) or len(v) < 4:
                continue
            total += 1
            cat = v[3]
            if cat in MAP:
                v[3] = MAP[cat]
                moved[cat] += 1
                changed = True
        if changed:
            with open(f, 'w', encoding='utf-8') as fh:
                json.dump(d, fh, ensure_ascii=False, separators=(',', ':'))

    left = sum(moved.values())
    print('سجلات: %d · اتنقل: %d %s' % (total, left, moved))
    if left and moved != EXPECTED:
        sys.exit('FAIL: أعداد غير المتوقع — المتوقع %s واللي اتنقل %s' % (EXPECTED, moved))
    if not left:
        print('مفيش مفاتيح يتيمة — السكربت اشتغل قبل كده')

    # counts.json: نفس الأرقام، المفاتيح التلاتة بس بتتدمج في أقسامها — من غير إعادة عدّ
    cpath = os.path.join(root, 'counts.json')
    if not os.path.exists(cpath):
        print('مفيش counts.json — مش هكتب أرقام')
        return
    with open(cpath, encoding='utf-8') as fh:
        counts = json.load(fh)
    cc = dict(counts.get('category_counts') or {})
    old_sum = sum(cc.values())
    old_len = len(cc)
    for src, dst in MAP.items():
        n = cc.pop(src, 0)
        if n:
            cc[dst] = cc.get(dst, 0) + n
    counts['category_counts'] = cc
    counts['categories'] = len(cc)
    with open(cpath, 'w', encoding='utf-8') as fh:
        json.dump(counts, fh, ensure_ascii=False, indent=1)
    print('أقسام: %d (كانت %d) · مجموع المواد: %d (كان %d)' % (len(cc), old_len, sum(cc.values()), old_sum))
    if sum(cc.values()) != old_sum:
        sys.exit('FAIL: مجموع المواد اتغير %d → %d' % (old_sum, sum(cc.values())))

    # رقم واحد على الرئيسية — من counts.json، في كل مكان
    idx = os.path.join(root, 'index.html')
    if os.path.exists(idx):
        import re
        with open(idx, encoding='utf-8') as fh:
            html = fh.read()
        ar = str(len(cc)).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))
        new_html, n = re.subn(r'<b>[٠-٩0-9]+</b><span>قسمًا</span>', '<b>%s</b><span>قسمًا</span>' % ar, html)
        if n:
            with open(idx, 'w', encoding='utf-8') as fh:
                fh.write(new_html)
        print('رقم الأقسام على الرئيسية: %s في %d موضع' % (ar, n))

if __name__ == '__main__':
    main()
