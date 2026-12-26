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

    # counts.json والرئيسية بيتولّدوا بعد كده في البناء من scripts/rebuild_index.py
    # (بيقرا نفس الشاردات ويكتب الأرقام في counts.json وHTML) — مفيش رقم مكتوب هنا.

if __name__ == '__main__':
    main()
