#!/usr/bin/env python3
"""يشيل من صفحات الأقسام أي كارت بيشاور على كتاب مش موجود، ويطبع اللي شاله.

مش بيفشّل البناء: الصفحة تتنشر بالكروت اللي بتوصل بس. لو القسم فضل من غير ولا كارت،
الصفحة ترجع لحالة «لسه بيتبني» الصادقة بدل ما تطلع فاضية.

الاستخدام: python3 gh-build/prune-dead-cards.py out
"""
import glob, os, re, sys

out = sys.argv[1] if len(sys.argv) > 1 else 'out'
CARD = re.compile(r'<a class="card" href="/miraj/book/([^"/]+?)(?:\.html)?"[^>]*>.*?</a>', re.S)
dropped = {}
pruned = 0
for page in sorted(glob.glob(os.path.join(out, 'cat', '**', 'index.html'), recursive=True)):
    try:
        html = open(page, encoding='utf-8').read()
    except Exception:
        continue
    rel = page.replace(out + '/', '')
    def keep(m):
        global pruned
        bid = m.group(1)
        if os.path.isfile(os.path.join(out, 'book', bid, 'index.html')) or \
           os.path.isfile(os.path.join(out, 'book', bid + '.html')):
            return m.group(0)
        pruned += 1
        dropped.setdefault(rel, []).append(bid)
        return ''
    new = CARD.sub(keep, html)
    if new != html:
        open(page, 'w', encoding='utf-8').write(new)

if dropped:
    total = sum(len(v) for v in dropped.values())
    print('كروت مش موجودة: %d في %d صفحة — اتشالت من الصفحات' % (total, len(dropped)))
    for rel, ids in sorted(dropped.items(), key=lambda kv: -len(kv[1])):
        print('  %s → %d: %s' % (rel, len(ids), ', '.join(ids[:10])))
else:
    print('كروت الأقسام: مفيش كارت بيشاور على كتاب مش موجود')
