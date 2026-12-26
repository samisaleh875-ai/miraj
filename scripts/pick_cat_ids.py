#!/usr/bin/env python3
"""يختار معرّفات لتوليد صفحاتها في الأقسام اللي لسه فاضية (أو قليلة) في الموقع.

السبب: ١٦ قسم من ٣٤ بيقولوا «لسه بيتبني — مفيش كتب منشورة»، مع إن الكتب موجودة في الفهرس.
السكربت بيبص على اللي له صفحة فعلًا في out/book، وبياخد لكل قسم ناقص أول N معرّف مالوش صفحة.

الاستخدام: python3 scripts/pick_cat_ids.py out --per 100 --out /tmp/cat-ids.json
"""
import argparse, glob, json, os, sys

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--per', type=int, default=100)
    ap.add_argument('--min-per-cat', type=int, default=100, help='الحد الأدنى المطلوب لكل قسم')
    ap.add_argument('--ids-out', default='/tmp/cat-ids.json')
    a = ap.parse_args()

    meta = os.path.join(a.out, 'data', 'meta')
    files = sorted(glob.glob(os.path.join(meta, '*.json')))
    if not files:
        sys.exit('FAIL: مفيش شاردات في ' + meta)

    have = set()
    for p in glob.glob(os.path.join(a.out, 'book', '*')):
        if os.path.isfile(os.path.join(p, 'index.html')) or os.path.isfile(p + '.html'):
            have.add(os.path.basename(p)[:-5] if p.endswith('.html') else os.path.basename(p))
    hidden = set()
    hp = os.path.join(a.out, 'hidden.json')
    if os.path.exists(hp):
        try: hidden = set(json.load(open(hp, encoding='utf-8')))
        except Exception: hidden = set()

    per_cat = {}
    picked = []
    for f in files:
        d = json.load(open(f, encoding='utf-8'))
        for rid, row in (d.items() if isinstance(d, dict) else enumerate(d)):
            if not isinstance(row, list) or len(row) < 4: continue
            if rid in hidden or rid in have: continue
            if not (row[1] or '').strip() or not (row[2] or '').strip(): continue
            cat = row[3]
            n = per_cat.get(cat, 0)
            if n >= a.per: continue
            per_cat[cat] = n + 1
            picked.append(rid)

    thin = {c: n for c, n in per_cat.items() if n}
    json.dump(picked, open(a.ids_out, 'w', encoding='utf-8'), ensure_ascii=False)
    print('صفحات موجودة: %d · مخفي: %d · هيتولّد: %d' % (len(have), len(hidden), len(picked)))
    print('أقسام هتاخد صفحات: %d → %s' % (len(thin), ', '.join('%s:%d' % (k, v) for k, v in sorted(thin.items()))[:300]))

if __name__ == '__main__':
    main()
