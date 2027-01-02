#!/usr/bin/env python3
"""يحقن about-counts.js في صفحات «عن المكتبة» بعد فك المرآة.
الملف مش موجود أو مكرر → يعدي بهدوء. مش بيحذف أي محتوى."""
import os, sys

TAG = '<script src="/miraj/assets/js/about-counts.js?v=1" defer></script>'
for path in sys.argv[1:]:
    if not os.path.isfile(path):
        print('مش موجود:', path)
        continue
    with open(path, encoding='utf-8') as f:
        s = f.read()
    if 'about-counts.js' in s:
        print('محقون بالفعل:', path)
        continue
    if '</body>' in s:
        s = s.replace('</body>', TAG + '\n</body>', 1)
    else:
        s = s + TAG
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s)
    print('حُقن:', path)
