#!/usr/bin/env python3
"""يضيف للفهرس الكتب اللي ليها صفحة فعلية ومش موجودة في books-index.

البند: ١٬٦٦٩ كتاب متاح للقراءة (١٬٦٦٨ منهم عربي) مالهمش سجل في الفهرس، يعني البحث
مش شايفهم خالص. السكربت بيقرا الصفحات الموجودة نفسها (مش قايمة يدوية) وبيضيف سجل
لكل معرّف ناقص: [id, title, author, cat, lang, source, license].

الاستخدام: python3 gh-build/add-unindexed.py out
"""
import json, os, re, sys, html

def load_shards(out):
    shards = []
    p = os.path.join(out, 'books-index.json')
    if os.path.exists(p):
        shards.append(p)
    for n in range(2, 200):
        q = os.path.join(out, 'books-index-%d.json' % n)
        if not os.path.exists(q):
            break
        shards.append(q)
    return shards

def page_path(out, bid):
    for cand in (os.path.join(out, 'book', bid + '.html'),
                 os.path.join(out, 'book', bid, 'index.html')):
        if os.path.exists(cand):
            return cand
    return None

TAG = re.compile(r'<[^>]+>')

def clean(s):
    return html.unescape(TAG.sub('', s or '')).strip()

def parse(path):
    with open(path, encoding='utf-8', errors='ignore') as f:
        t = f.read()
    lang = 'ar'
    m = re.search(r'<html[^>]*\blang="([^"]+)"', t)
    if m:
        lang = m.group(1).strip() or 'ar'
    title = ''
    m = re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S)
    if m:
        title = clean(m.group(1))
    author = ''
    m = re.search(r'<title>(.*?)</title>', t, re.S)
    if m:
        tt = clean(m.group(1))
        tt = re.sub(r'\s*\|\s*مِعراج\s*$', '', tt)
        if '—' in tt:
            author = tt.split('—', 1)[1].strip()
        if not title:
            title = tt.split('—', 1)[0].strip()
    cat = ''
    m = re.search(r'#/cat/([A-Za-z0-9_\-]+)', t) or re.search(r'/cat/([A-Za-z0-9_\-]+)', t)
    if m:
        cat = m.group(1)
    return title, author, cat, lang


def bump_counts(out, added):
    """بيزوّد أرقام counts.json باللي اتضاف، عشان الرقم اللي الزائر بيشوفه يبقى من نفس الفهرس.

    الفهرس وcounts.json بيتكتبوا من نفس المجموعة في scripts/rebuild_index.py، لكن خطوة
    الإضافة دي بتشتغل بعده (لأنها محتاجة صفحات الكتب). فبنزوّد الفرق بدل ما نعيد الحساب
    بتطبيع مختلف — إعادة الحساب كانت بتنزّل الرقم (جربتها: ٣١٠٬٤٢٢ بدل ٣١١٬٢١١).
    ملاحظة: ١٩٨ كتاب منهم صفحتهم مابتقولش قسم، فمجموع الأقسام بيقل عن works_visible بالعدد ده.
    """
    cp = os.path.join(out, 'counts.json')
    if not os.path.exists(cp) or not added:
        return None
    try:
        c = json.load(open(cp, encoding='utf-8'))
    except Exception:
        return None
    before = {k: c.get(k) for k in ('records', 'visible', 'works_visible', 'arabic_visible')}
    ar = sum(1 for r in added if len(r) > 4 and r[4] == 'ar')
    n = len(added)
    for k in ('records', 'visible', 'works_visible', 'arabic_visible'):
        if isinstance(c.get(k), int):
            c[k] += (ar if k == 'arabic_visible' else n)
    if isinstance(c.get('other_language_visible'), int):
        c['other_language_visible'] += (n - ar)
    cc = c.get('category_counts')
    if isinstance(cc, dict):
        for r in added:
            cat = r[3] if len(r) > 3 else ''
            if cat:
                cc[cat] = cc.get(cat, 0) + 1
        c['category_counts'] = dict(sorted(cc.items(), key=lambda kv: -kv[1]))
    with open(cp, 'w', encoding='utf-8') as f:
        json.dump(c, f, ensure_ascii=False, separators=(',', ':'))
    return {'before': before, 'after': {k: c.get(k) for k in ('records', 'visible', 'works_visible', 'arabic_visible')}}

def main():
    if len(sys.argv) < 2:
        print('usage: add-unindexed.py out'); return 1
    out = sys.argv[1]
    rid_path = os.path.join(out, 'readable-ids.json')
    if not os.path.exists(rid_path):
        print('::warning::readable-ids.json مش موجود — مفيش إضافة')
        return 0
    rid = json.load(open(rid_path, encoding='utf-8'))
    shards = load_shards(out)
    if not shards:
        print('::warning::مفيش شاردات فهرس — مفيش إضافة')
        return 0
    have = set()
    for s in shards:
        try:
            for r in json.load(open(s, encoding='utf-8')):
                if isinstance(r, list) and r:
                    have.add(r[0])
        except Exception as e:
            print('::warning::شارد فشل: %s (%s)' % (s, e))
    missing = [i for i in rid if i not in have]
    print('readable=%d indexed=%d missing=%d' % (len(rid), len(have), len(missing)))
    added, noPage, failed = [], 0, 0
    for bid in missing:
        p = page_path(out, bid)
        if not p:
            noPage += 1
            continue
        try:
            title, author, cat, lang = parse(p)
        except Exception:
            failed += 1
            continue
        if not title:
            failed += 1
            continue
        added.append([bid, title, author, cat, lang, '', ''])
    report = {'missing': len(missing), 'added': len(added), 'no_page': noPage, 'failed': failed}
    if added:
        # بنضيف على آخر شارد موجود بدل ما نعمل شارد جديد، عشان عدد الشاردات اللي الـJS
        # بيدوّر عليها (PARTS في mj-search.js وloadRestParts في app.js) يفضل زي ما هو.
        last = shards[-1]
        cur = json.load(open(last, encoding='utf-8'))
        cur.extend(added)
        with open(last, 'w', encoding='utf-8') as f:
            json.dump(cur, f, ensure_ascii=False, separators=(',', ':'))
        report['target'] = os.path.basename(last)
        report['target_records'] = len(cur)
        report['bytes'] = os.path.getsize(last)
    cnt = bump_counts(out, added)
    if cnt:
        report['counts'] = cnt
    print(json.dumps(report, ensure_ascii=False))
    return 0

if __name__ == '__main__':
    sys.exit(main())
