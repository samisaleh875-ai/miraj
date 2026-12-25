#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""دمج كتب جديدة في شجرة مِعراج وقت البناء (على مجلد out بعد فك الشجرة).

الاستخدام:  python3 scripts/books_merge_build.py <out> <new_books_all.json>

- يقرا out/data/meta/*.json (٦٤ جزء) ويعرف الموجود
- يضيف السجلات الجديدة اللي معرّفها مش موجود
- يبني فهرس البحث من جديد مقسوم ١٦ جزء (books-index.json + books-index-2..16.json)
- يكتب counts.json و bc-num في index.html برقم واحد
- يفشل البناء (exit 1) لو rows != visible أو لو الشجرة مش بالشكل المتوقع
"""
import json, os, re, sys, io

PARTS = 16
AR = '٠١٢٣٤٥٦٧٨٩'

def ar_num(n):
    return '{:,}'.format(n).replace(',', '٬').translate(str.maketrans('0123456789', AR))

def shard_of(i):
    s = 0
    for ch in i:
        s = (s * 31 + ord(ch)) % 64
    return s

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

def fail(msg):
    sys.stderr.write('FAIL: %s\n' % msg)
    sys.exit(1)

def main():
    if len(sys.argv) < 3:
        fail('usage: books_merge_build.py <out> <new_books.json>')
    out, recs_path = sys.argv[1], sys.argv[2]
    data = os.path.join(out, 'data')
    meta_dir = os.path.join(data, 'meta')
    if not os.path.isdir(meta_dir):
        fail('مفيش %s — الشجرة مش بالشكل المتوقع' % meta_dir)

    shard_files = [os.path.join(meta_dir, '%d.json' % i) for i in range(64)]
    missing = [p for p in shard_files if not os.path.exists(p)]
    if missing:
        fail('أجزاء meta ناقصة: %d' % len(missing))
    meta = [load(p, {}) for p in shard_files]

    existing = set()
    for m in meta:
        existing.update(m.keys())
    before_total = len(existing)

    recs = load(recs_path, [])
    if not recs:
        fail('ملف السجلات فاضي')
    new, seen, dup = [], set(), 0
    for r in recs:
        if isinstance(r, dict):
            r = [r.get('id'), r.get('title'), r.get('author'), r.get('cat'), r.get('lang'),
                 r.get('src', ''), r.get('lic', '')]
        i = r[0]
        if not i or i in existing or i in seen:
            dup += 1
            continue
        if not (r[1] and r[3] and r[4]):
            dup += 1
            continue
        seen.add(i)
        new.append(r)
    print('سجلات جديدة: %d · مستبعدة (مكررة/ناقصة): %d' % (len(new), dup))

    for r in new:
        meta[shard_of(r[0])][r[0]] = [r[0], r[1], r[2] or '', r[3], r[4], r[5] if len(r) > 5 else '', r[6] if len(r) > 6 else '']

    if new:
        for i, m in enumerate(meta):
            dump(shard_files[i], m)

    hidden = load(os.path.join(out, 'hidden.json'), [])
    hidden_ids = set(hidden) if isinstance(hidden, list) else set(hidden.keys() if isinstance(hidden, dict) else [])

    # فهرس البحث من الشجرة كلها (مش من الفهرس القديم) — كل الكتب غير المخفية
    rows = []
    lang_count = {}
    cat_count = {}
    total = 0
    for m in meta:
        for k, v in m.items():
            total += 1
            if k in hidden_ids:
                continue
            rows.append(v)
            lg = v[4] if len(v) > 4 else ''
            lang_count[lg] = lang_count.get(lg, 0) + 1
            ct = v[3] if len(v) > 3 else ''
            cat_count[ct] = cat_count.get(ct, 0) + 1
    visible = len(rows)

    chunk = (visible + PARTS - 1) // PARTS
    chunks = [rows[i:i + chunk] for i in range(0, len(rows), chunk)] if rows else [[]]
    dump(os.path.join(out, 'books-index.json'), chunks[0])
    for n in range(2, PARTS + 1):
        p = os.path.join(out, 'books-index-%d.json' % n)
        if n <= len(chunks):
            dump(p, chunks[n - 1])
        elif os.path.exists(p):
            os.remove(p)
    dump(os.path.join(out, 'books-index-parts.json'), PARTS)

    counts = load(os.path.join(out, 'counts.json'), {}) or {}
    arabic = sum(1 for v in rows if (len(v) > 4 and v[4] == 'ar'))
    counts['records'] = total
    counts['hidden'] = len(hidden_ids)
    counts['visible'] = visible
    counts['arabic_visible'] = arabic
    counts['other_language_visible'] = visible - arabic
    counts['languages'] = dict(sorted(lang_count.items(), key=lambda kv: -kv[1]))
    counts['category_counts'] = dict(sorted(cat_count.items(), key=lambda kv: -kv[1]))
    dump(os.path.join(out, 'counts.json'), counts)

    idx = os.path.join(out, 'index.html')
    if os.path.exists(idx):
        with io.open(idx, encoding='utf-8') as f:
            html = f.read()
        html2, n = re.subn(r'(<p class="bc-num">)[^<]*(</p>)', r'\g<1>' + ar_num(visible) + r'\g<2>', html, count=1)
        if n:
            with io.open(idx, 'w', encoding='utf-8') as f:
                f.write(html2)

    # تحقق
    got = len(load(os.path.join(out, 'books-index.json'), []))
    for n in range(2, PARTS + 1):
        p = os.path.join(out, 'books-index-%d.json' % n)
        if os.path.exists(p):
            got += len(load(p, []))
    print('قبل: %d · بعد: %d · مخفي: %d · معروض: %d · عربي: %d' % (before_total, total, len(hidden_ids), visible, arabic))
    print('صفوف الفهرس: %d · أجزاء: %d · حجم أكبر جزء: %.1f MB' % (
        got, PARTS, max(os.path.getsize(os.path.join(out, 'books-index.json')),
                        max([os.path.getsize(os.path.join(out, 'books-index-%d.json' % n)) for n in range(2, PARTS + 1) if os.path.exists(os.path.join(out, 'books-index-%d.json' % n))] or [0])) / 1e6))
    if got != visible:
        fail('صفوف الفهرس (%d) != المعروض (%d)' % (got, visible))
    if visible != total - len(hidden_ids):
        fail('المعروض != الموجود - المخفي')
    print('OK: search rows == visible == %d' % visible)

main()
