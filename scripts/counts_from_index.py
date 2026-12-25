#!/usr/bin/env python3
"""counts.json بيتولد من الفهرس الحقيقي — مش رقم مكتوب بالإيد.

المصدر: out/data/meta/<0..63>.json (كل ملف قاموس id → [id, عنوان, مؤلف, قسم, لغة, مصدر, رخصة])
ناقص out/hidden.json (المخفي مش بيتحذف، بيخرج من العدّاد والواجهة بس).

الاستخدام: python3 scripts/counts_from_index.py out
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


def fix_html(text, counts, sections):
    catname = counts['category_counts']
    # ١) الرقم الكبير
    text = re.sub(r'(<p class="bc-num">)[^<]*(</p>)',
                  lambda m: m.group(1) + ar(counts['visible']) + m.group(2), text)
    # ٢) خلايا الشريط — كل خلية من حقلها
    fields = {'بالعربية': counts['arabic_visible'], 'بلغات أخرى': counts['other_language_visible'],
              'عملًا': counts['works'], 'قسمًا': sections}
    for label, val in fields.items():
        if val is None:
            continue
        text = re.sub(r'(<li><b>)[^<]*(</b><span>)' + re.escape(label) + r'(</span></li>)',
                      lambda m, v=val, lb=label: m.group(1) + ar(v) + m.group(2) + lb + m.group(3), text)
    # ٣) كروت الأقسام من category_counts
    def card(m):
        cid, inner = m.group(1), m.group(2)
        if cid not in catname:
            return m.group(0)
        newinner = re.sub(r'^\s*[٠-٩0-9٬,\.]*\s*', ar(catname[cid]) + ' ', inner).strip()
        if 'كتابًا' not in newinner:
            newinner = ar(catname[cid]) + ' كتابًا'
        return m.group(0)[:m.start(2) - m.start(0)] + newinner + m.group(0)[m.end(2) - m.start(0):]

    text = re.sub(r'<a class="catcard" href="/cat/([A-Za-z0-9_\-]+)">(?:(?!</a>).)*?<span class="n"[^>]*>([^<]*)</span>',
                  card, text, flags=re.S)
    return text


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else 'out'
    files = sorted(glob.glob(os.path.join(root, 'data', 'meta', '*.json')))
    if not files:
        sys.exit('FAIL: مفيش /data/meta — مش هكتب أرقام من غير الفهرس')

    rows = {}
    for f in files:
        d = load(f, {})
        if isinstance(d, dict):
            rows.update(d)

    hidden = set(load(os.path.join(root, 'hidden.json'), []))
    vis = {k: v for k, v in rows.items() if k not in hidden}

    langs = {}
    cats = {}
    arabic = 0
    for v in vis.values():
        lang = v[4] if len(v) > 4 else ''
        cat = v[3] if len(v) > 3 else ''
        langs[lang] = langs.get(lang, 0) + 1
        if cat:
            cats[cat] = cats.get(cat, 0) + 1
        if lang == 'ar':
            arabic += 1

    works = len({((v[1] or '').strip(), (v[2] or '').strip()) for v in vis.values()})

    out = {
        'records': len(rows),
        'hidden': len(hidden),
        'visible': len(vis),
        'arabic_visible': arabic,
        'other_language_visible': len(vis) - arabic,
        'works': works,
        'categories': len(cats),
        'category_counts': dict(sorted(cats.items(), key=lambda kv: -kv[1])),
        'languages': dict(sorted(langs.items(), key=lambda kv: -kv[1])),
        'shards': len(files),
    }
    assert sum(cats.values()) == len(vis), 'مجموع الأقسام لازم يساوي المعروض'
    json.dump(out, open(os.path.join(root, 'counts.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)

    # نفس الأرقام تتكتب في HTML وقت البناء — فاللي بيتقاس بـcurl هو اللي المستخدم شايفه
    changed = 0
    for f in glob.glob(os.path.join(root, '**', '*.html'), recursive=True):
        s = open(f, encoding='utf-8').read()
        cards = len(re.findall(r'<a class="catcard" href="/cat/', s))
        t = fix_html(s, out, cards or None)
        if t != s:
            open(f, 'w', encoding='utf-8').write(t)
            changed += 1
    print('صفحات اتصلّحت:', changed)
    print('سجلات %d · مخفي %d · معروض %d · عربي %d · لغات أخرى %d · أعمال %d · أقسام %d'
          % (out['records'], out['hidden'], out['visible'], out['arabic_visible'],
             out['other_language_visible'], out['works'], out['categories']))


if __name__ == '__main__':
    main()
