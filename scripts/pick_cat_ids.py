#!/usr/bin/env python3
"""يختار معرّفات لتوليد صفحاتها في الأقسام اللي لسه مفيهاش كتب معروضة.

الفكرة: ١٦ قسم من ٣٤ بيقولوا «لسه بيتبني — مفيش كتب منشورة»، مع إن الكتب موجودة في الفهرس.
السكربت بيبص على اللي له صفحة فعلًا في out/book، وبيعدّها لكل قسم (من out/books-index*.json)،
وبياخد للأقسام الناقصة بس أول N معرّف مالوش صفحة. الأقسام اللي عدّت الحد مش بتتلمس.

الاستخدام: python3 scripts/pick_cat_ids.py out --per 100 --ids-out /tmp/cat-ids.json
"""
import argparse, glob, json, os, sys

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--per', type=int, default=100, help='كام معرّف نضيفه للقسم الناقص')
    ap.add_argument('--min-per-cat', type=int, default=100, help='أقل عدد مقبول لكل قسم')
    ap.add_argument('--ids-out', default='/tmp/cat-ids.json')
    a = ap.parse_args()

    # ١) خريطة id → قسم من فهرس الموقع
    cat_of, author_of = {}, {}
    for p in glob.glob(os.path.join(a.out, 'books-index*.json')):
        try: d = json.load(open(p, encoding='utf-8'))
        except Exception: continue
        if isinstance(d, dict): d = list(d.values())
        if not isinstance(d, list): continue
        for r in d:
            if isinstance(r, list) and len(r) > 3:
                cat_of[r[0]] = r[3]
                author_of[r[0]] = r[2] if len(r) > 2 else ''
    if not cat_of:
        sys.exit('FAIL: مفيش books-index في ' + a.out)

    # ٢) اللي له صفحة فعلًا
    have = set()
    for p in glob.glob(os.path.join(a.out, 'book', '*')):
        base = os.path.basename(p)
        if os.path.isdir(p) and os.path.isfile(os.path.join(p, 'index.html')): have.add(base)
        elif p.endswith('.html'): have.add(base[:-5])

    # ٣) عدّ الصفحات لكل قسم
    per = {}
    for rid in have:
        c = cat_of.get(rid)
        if c: per[c] = per.get(c, 0) + 1

    # ٤) اختيار للأقسام الناقصة
    picked, added, noauth = [], {}, []
    for rid, c in cat_of.items():
        if rid in have: continue
        if per.get(c, 0) + added.get(c, 0) >= a.min_per_cat: continue
        if added.get(c, 0) >= a.per: continue
        picked.append(rid); added[c] = added.get(c, 0) + 1
        if not (author_of.get(rid) or '').strip(): noauth.append(rid)

    json.dump(picked, open(a.ids_out, 'w', encoding='utf-8'), ensure_ascii=False)
    if noauth:
        json.dump(noauth, open(a.ids_out + '.noauth', 'w', encoding='utf-8'), ensure_ascii=False)
    print('مؤلفهم مش معروف: %d (هيتكتب «غير منسوب»)' % len(noauth))
    print('صفحات موجودة: %d · أقسام: %d · ناقصة: %d · هيتولّد: %d' %
          (len(have), len(per), len(added), len(picked)))
    print('التوزيع: ' + ', '.join('%s:%d' % (k, v) for k, v in sorted(added.items())))

if __name__ == '__main__':
    main()
