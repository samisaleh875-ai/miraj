#!/usr/bin/env python3
"""بوابة: كل كارت في صفحات الأقسام لازم يشاور على صفحة كتاب موجودة.

لو أي كارت بيشاور على كتاب مش متولّد، البناء يفشل ويقول المعرّفات الناقصة.
الاستخدام: python3 gh-build/check-cat-cards.py out
"""
import glob, os, re, sys

out = sys.argv[1] if len(sys.argv) > 1 else 'out'
missing = {}
checked = 0
for page in glob.glob(os.path.join(out, 'cat', '*', 'index.html')) + glob.glob(os.path.join(out, 'cat', '*', '*', 'index.html')):
    try:
        html = open(page, encoding='utf-8').read()
    except Exception:
        continue
    for m in re.finditer(r'href="/miraj/book/([^"/]+)(?:\.html)?"', html):
        bid = m.group(1)
        if bid.endswith('.html'):
            bid = bid[:-5]
        checked += 1
        if not (os.path.isfile(os.path.join(out, 'book', bid, 'index.html')) or
                os.path.isfile(os.path.join(out, 'book', bid + '.html'))):
            missing.setdefault(page.replace(out + '/', ''), []).append(bid)
if missing:
    total = sum(len(v) for v in missing.values())
    print('FAIL: %d كارت بيشاور على كتاب مش موجود في %d صفحة' % (total, len(missing)))
    for page, ids in sorted(missing.items(), key=lambda kv: -len(kv[1]))[:10]:
        print('  %s → %d: %s' % (page, len(ids), ', '.join(ids[:8])))
    sys.exit(1)
print('كروت الأقسام: %d كارت، كلهم بيشاوروا على صفحات موجودة' % checked)
