#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
بيبني counts.json من books-index.json + hidden.json (+ display-hidden.json لو موجود).

الفرق الوحيد عن البناء القديم: works_visible بتتحسب distinct على
(عنوان مطبّع + مؤلف مطبّع) بدل (visible − display_hidden).

    python3 mkcounts.py --live /path/to/site [--dry-run]
"""
import argparse
import io
import json
import os
import re
import sys
import unicodedata
from collections import Counter


def load(p, default=None):
    if not os.path.exists(p):
        return default
    with io.open(p, encoding='utf-8') as f:
        return json.load(f)


def dump(p, obj):
    tmp = p + '.tmp'
    with io.open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, p)


def norm(s):
    s = unicodedata.normalize('NFC', str(s or ''))
    s = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', s)
    s = s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
    s = re.sub(r'[^\w\u0600-\u06FF]+', ' ', s).strip().lower()
    return re.sub(r'\s+', ' ', s)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', required=True)
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()
    root = a.live

    index = load(os.path.join(root, 'books-index.json'))
    if index is None:
        sys.exit('مفيش books-index.json')
    hidden = set(load(os.path.join(root, 'hidden.json'), []))
    dh_path = os.path.join(root, 'display-hidden.json')
    display_hidden = set(load(dh_path, []))
    old = load(os.path.join(root, 'counts.json'), {})

    visible = [r for r in index if r[0] not in hidden]
    shown = [r for r in visible if r[0] not in display_hidden]

    langs = Counter()
    for r in shown:
        langs[r[4]] += 1

    works = {(norm(r[1]), norm(r[2])) for r in shown}
    works_ar = {(norm(r[1]), norm(r[2])) for r in shown if r[4] == 'ar'}
    titles = {norm(r[1]) for r in shown}
    dup_surplus = len(shown) - len(works)

    counts = dict(old)
    counts.update({
        'records': len(index),
        'hidden': sum(1 for r in index if r[0] in hidden),
        'hidden_ids_stale': sum(1 for x in hidden if x not in {r[0] for r in index}),
        'visible': len(visible),
        'arabic_visible': sum(1 for r in visible if r[4] == 'ar'),
        'other_language_visible': sum(1 for r in visible if r[4] != 'ar'),
        'display_hidden': sum(1 for r in visible if r[0] in display_hidden),
        'works_visible': len(works),
        'works_arabic_visible': len(works_ar),
        'titles_visible': len(titles),
        'duplicate_surplus': dup_surplus,
        'works': len(works),
        'languages': dict(langs.most_common()),
        'definitions': {
            'records': 'كل صف في الفهرس بمعرّف فريد (نسخة/طبعة على مصدر واحد)',
            'visible': 'records ناقص hidden',
            'display_hidden': 'سجلات مخفية من العرض (تكرار أو سجل بايظ)',
            'works_visible': 'أعمال فريدة = (عنوان مطبّع + مؤلف مطبّع) مختلفين بين المعروض',
            'titles_visible': 'عناوين مختلفة فقط (مش مقياس عمل)',
            'duplicate_surplus': 'سجلات معروضة زيادة عن عدد الأعمال الفريدة',
        },
    })
    print('records %d · hidden %d · visible %d · display_hidden %d · معروض %d' % (
        counts['records'], counts['hidden'], counts['visible'], counts['display_hidden'], len(shown)))
    print('works_visible (distinct) %d · arabic works %d · titles %d · surplus %d' % (
        counts['works_visible'], counts['works_arabic_visible'], counts['titles_visible'], dup_surplus))
    if a.dry_run:
        print('DRY RUN — مفيش كتابة')
    else:
        dump(os.path.join(root, 'counts.json'), counts)
        print('اتكتب counts.json')


if __name__ == '__main__':
    main()
