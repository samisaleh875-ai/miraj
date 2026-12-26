#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
دمج سجلات كتب جديدة في شجرة مِعراج الحيّة (المجلد اللي فيه index.html و /data).
الاستخدام:
    python3 merge_miraj.py --live /workspace/miraj-live --records records.json [--dry-run]
"""
import argparse, json, os, sys, io, re

AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
def ar_num(n):
    s = '{:,}'.format(n)
    return s.replace(',', '٬').translate(str.maketrans('0123456789', AR_DIGITS))

def shard_of(i):
    s = 0
    for ch in i:
        s = (s * 31 + ord(ch)) % 64
    return s

def load_json(p, default=None):
    if not os.path.exists(p):
        return default
    with io.open(p, encoding='utf-8') as f:
        return json.load(f)

def dump_json(p, obj):
    tmp = p + '.tmp'
    with io.open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, p)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--live', required=True, help='جذر الشجرة الحيّة (فيه index.html و data/)')
    ap.add_argument('--records', required=True, help='ملف السجلات الجديدة')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--touch-index', action='store_true', help='متستخدمهاش دلوقتي: الصفحة الرئيسية بيتولاها وكيل تاني')
    a = ap.parse_args()

    root = a.live
    data = os.path.join(root, 'data')
    if not os.path.isdir(data):
        sys.exit('مفيش مجلد data في %s' % root)

    rp = a.records
    if rp.endswith('.gz'):
        import gzip
        with gzip.open(rp, 'rt', encoding='utf-8') as f:
            recs = json.load(f)
    else:
        recs = load_json(rp, [])
    if recs and isinstance(recs[0], list):
        recs = [{'id': r[0], 'title': r[1], 'author': r[2], 'cat': r[3], 'lang': r[4],
                 'src': r[5] if len(r) > 5 else '', 'lic': r[6] if len(r) > 6 else ''} for r in recs]
    counts = load_json(os.path.join(root, 'counts.json'), {})
    if not recs:
        sys.exit('ملف السجلات فاضي')

    # 1) المعرفات الموجودة
    meta = {}
    for s in range(64):
        p = os.path.join(data, 'meta', '%d.json' % s)
        meta[s] = load_json(p, {})
    existing = set()
    for s in meta:
        existing.update(meta[s].keys())

    new, seen, dup = [], set(), 0
    for r in recs:
        i = r['id']
        if i in existing or i in seen:
            dup += 1
            continue
        if not (r.get('title') and r.get('cat') and r.get('lang')):
            dup += 1
            continue
        seen.add(i)
        new.append(r)
    if not new:
        print('مفيش سجلات جديدة (كلها مكررة)'); return
    print('سجلات جاهزة: %d · مكررة/ناقصة واستُبعدت: %d' % (len(new), dup))

    added_by_lang = {}
    added_by_cat = {}
    for r in new:
        added_by_lang[r['lang']] = added_by_lang.get(r['lang'], 0) + 1
        added_by_cat[r['cat']] = added_by_cat.get(r['cat'], 0) + 1

    before = dict(counts)
    # 2) meta
    for r in new:
        meta[shard_of(r['id'])][r['id']] = [r['id'], r['title'], r.get('author', ''), r['cat'], r['lang'], r.get('src', ''), r.get('lic', '')]
    # 3) cat
    parts = load_json(os.path.join(data, 'cat', 'parts.json'), {})
    for cid in sorted(set(r['cat'] for r in new)):
        rows = load_json(os.path.join(data, 'cat', cid + '.json'), [])
        n_parts = int(parts.get(cid, 1))
        for i in range(2, n_parts + 1):
            rows += load_json(os.path.join(data, 'cat', '%s-%d.json' % (cid, i)), [])
        have = set(x[0] for x in rows)
        for r in new:
            if r['cat'] == cid and r['id'] not in have:
                rows.append([r['id'], r['title'], r.get('author', ''), r['cat'], r['lang'], 0])
        chunks = [rows[i:i + 1500] for i in range(0, len(rows), 1500)]
        dump_json(os.path.join(data, 'cat', cid + '.json'), chunks[0])
        for i in range(1, len(chunks)):
            dump_json(os.path.join(data, 'cat', '%s-%d.json' % (cid, i + 1)), chunks[i])
        for i in range(len(chunks) + 1, max(n_parts, len(chunks)) + 1):
            p = os.path.join(data, 'cat', '%s-%d.json' % (cid, i))
            if os.path.exists(p):
                os.remove(p)
        parts[cid] = len(chunks)
    # 4) search
    srows = load_json(os.path.join(data, 'search.json'), [])
    n_old = int(load_json(os.path.join(data, 'search-parts.json'), 1))
    for i in range(2, n_old + 1):
        srows += load_json(os.path.join(data, 'search-%d.json' % i), [])
    have = set(x[0] for x in srows)
    _hidden = set(load_json(os.path.join(root, 'hidden.json'), []))
    srows = [x for x in srows if x[0] not in _hidden]
    for r in new:
        if r['id'] not in have:
            srows.append([r['id'], r['title'], r.get('author', ''), r['cat'], r['lang'], 1, 1])
    chunks, cur, size = [], [], 0
    for row in srows:
        w = len(json.dumps(row, ensure_ascii=False).encode('utf-8')) + 2
        if cur and size + w > 3000000:
            chunks.append(cur); cur, size = [], 0
        cur.append(row); size += w
    if cur:
        chunks.append(cur)
    dump_json(os.path.join(data, 'search.json'), chunks[0])
    for i in range(1, len(chunks)):
        dump_json(os.path.join(data, 'search-%d.json' % (i + 1)), chunks[i])
    for i in range(len(chunks) + 1, max(n_old, len(chunks)) + 1):
        p = os.path.join(data, 'search-%d.json' % i)
        if os.path.exists(p):
            os.remove(p)
    dump_json(os.path.join(data, 'search-parts.json'), len(chunks))

    # 5) counts — يُحسب من books-index.json ناقص hidden.json (نفس مصدر الموقع)
    n_new = len(new)
    ar = sum(1 for r in new if r['lang'] == 'ar')
    idxp = os.path.join(root, 'books-index.json')
    if os.path.exists(idxp):
        index = load_json(idxp, [])
        have_i = set(r[0] for r in index)
        added_i = 0
        for r in new:
            if r['id'] not in have_i:
                index.append([r['id'], r['title'], r.get('author', ''), r['cat'], r['lang'],
                              r.get('src', ''), r.get('lic', '')])
                added_i += 1
        if not a.dry_run:
            dump_json(idxp, index)
        hidden = set(load_json(os.path.join(root, 'hidden.json'), []))
        vis = [r for r in index if r[0] not in hidden]
        langs = {}
        for r in vis:
            langs[r[4]] = langs.get(r[4], 0) + 1
        counts['records'] = len(index)
        counts['hidden'] = sum(1 for r in index if r[0] in hidden)
        counts['hidden_ids_stale'] = sum(1 for x in hidden if x not in have_i)
        counts['visible'] = len(vis)
        counts['arabic_visible'] = sum(1 for r in vis if r[4] == 'ar')
        counts['other_language_visible'] = sum(1 for r in vis if r[4] != 'ar')
        counts['languages'] = dict(sorted(langs.items(), key=lambda kv: -kv[1]))
        print('books-index: +%d سجل (المطلوب %d)' % (added_i, n_new))
    else:
        counts['records'] = int(counts.get('records', 0)) + n_new
        counts['hidden'] = int(counts.get('hidden', 0))
        counts['visible'] = counts['records'] - counts['hidden']
        counts['arabic_visible'] = int(counts.get('arabic_visible', 0)) + ar
        counts['other_language_visible'] = int(counts.get('other_language_visible', 0)) + (n_new - ar)
        langs = counts.get('languages', {})
        for k, v in added_by_lang.items():
            langs[k] = int(langs.get(k, 0)) + v
        counts['languages'] = langs

    # 6) index.html fallback
    idx = os.path.join(root, 'index.html') if a.touch_index else None
    fixed = 0
    if idx and os.path.exists(idx):
        with io.open(idx, encoding='utf-8') as f:
            html = f.read()
        newn = ar_num(counts['visible'])
        html2, nsub = re.subn(r'(<p class="bc-num">)[^<]*(</p>)', r'\g<1>' + newn + r'\g<2>', html, count=1)
        if nsub:
            html = html2
            fixed = 1
            if not a.dry_run:
                with io.open(idx, 'w', encoding='utf-8') as f:
                    f.write(html)

    if a.dry_run:
        print('DRY RUN — مفيش أي كتابة على القرص')
    else:
        for s in range(64):
            dump_json(os.path.join(data, 'meta', '%d.json' % s), meta[s])
        dump_json(os.path.join(data, 'cat', 'parts.json'), parts)
        dump_json(os.path.join(root, 'counts.json'), counts)

    print('قبل: records=%s visible=%s arabic=%s' % (before.get('records'), before.get('visible'), before.get('arabic_visible')))
    print('بعد: records=%s visible=%s arabic=%s' % (counts['records'], counts['visible'], counts['arabic_visible']))
    print('أقسام:', ', '.join('%s+%d' % (k, v) for k, v in sorted(added_by_cat.items(), key=lambda x: -x[1])))
    print('لغات:', ', '.join('%s+%d' % (k, v) for k, v in sorted(added_by_lang.items(), key=lambda x: -x[1])[:10]))
    print('أجزاء البحث: %d · أجزاء الأقسام المحدثة: %d' % (len(chunks), len(set(r['cat'] for r in new))))
    print('index.html fallback متصلح: %s' % ('نعم' if fixed else 'لأ'))

main()
