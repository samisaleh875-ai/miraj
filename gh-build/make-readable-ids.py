#!/usr/bin/env python3
"""بيبني قايمة المعرّفات اللي لها صفحة كتاب فعلًا — آخر البناء.

المصدر الوحيد: صفحات out/book الموجودة. اللي له صفحة = متاح، اللي ملهوش = مش متاح.
كده المجموعة مستحيل تنفصل عن الواقع، لأنها بتتحسب من الملفات نفسها كل بناء.

استثناء واحد: صفحات البيانات (قسم «كتب أجنبية معاصرة») فيها licbox ومفيهاش نص
يُقرأ عندنا — دي بتتسجّل كتاب في المكتبة، بس مش «متاح للقراءة».

الاستخدام: python3 gh-build/make-readable-ids.py out
"""
import glob, json, os, sys

out = sys.argv[1] if len(sys.argv) > 1 else 'out'
ids = set()
data_pages = 0
for p in glob.glob(os.path.join(out, 'book', '*')):
    base = os.path.basename(p)
    fp = None
    if os.path.isdir(p) and os.path.isfile(os.path.join(p, 'index.html')):
        fp = os.path.join(p, 'index.html')
    elif p.endswith('.html') and os.path.isfile(p):
        fp = p
        base = base[:-5]
    if not fp:
        continue
    try:
        with open(fp, encoding='utf-8', errors='ignore') as fh:
            body = fh.read()
    except Exception:
        body = ''
    if 'licbox' in body:
        data_pages += 1
        continue
    ids.add(base)
if not ids:
    sys.exit('FAIL: مفيش صفحات كتب في %s/book' % out)
data = sorted(ids)
dst = os.path.join(out, 'readable-ids.json')
json.dump(data, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('readable-ids.json: %d معرّف (%d بايت) · صفحات بيانات مستبعدة: %d'
      % (len(data), os.path.getsize(dst), data_pages))
