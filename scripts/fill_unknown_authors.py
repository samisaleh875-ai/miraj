#!/usr/bin/env python3
"""يكتب «غير منسوب» كمؤلف للسجلات اللي هيتولّد صفحاتها ومؤلفها فاضي.

قسم فاضي أسوأ من قسم فيه كتب مؤلفها مش معروف. مش بنخترع أسماء — بنقول الحقيقة.
الاستخدام: python3 scripts/fill_unknown_authors.py out /tmp/cat-ids.json.noauth
"""
import glob, json, os, sys

UNKNOWN = 'غير منسوب'

def main():
    out = sys.argv[1] if len(sys.argv) > 1 else 'out'
    ids_file = sys.argv[2] if len(sys.argv) > 2 else '/tmp/cat-ids.json.noauth'
    if not os.path.exists(ids_file):
        print('مفيش قايمة سجلات بلا مؤلف — تمام')
        return
    ids = set(json.load(open(ids_file, encoding='utf-8')))
    if not ids:
        print('القايمة فاضية')
        return
    n = 0
    for f in sorted(glob.glob(os.path.join(out, 'data', 'meta', '*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        changed = False
        for rid, row in (d.items() if isinstance(d, dict) else enumerate(d)):
            if rid in ids and isinstance(row, list) and len(row) > 2 and not (row[2] or '').strip():
                row[2] = UNKNOWN; changed = True; n += 1
        if changed:
            json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('اتكتب «%s» لـ%d سجل' % (UNKNOWN, n))

if __name__ == '__main__':
    main()
