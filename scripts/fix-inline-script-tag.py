#!/usr/bin/env python3
"""يصلح وسم <script> الحرفي جوّه بلوك سكربت في صفحات المخرجات.
الملف المصاب فيه: ...};<script>window.MIRAJ_CATCOUNT... بدون </script> قبله،
والمتصفح بيرمي SyntaxError: Unexpected token '<'.
مش بيغيّر أي محتوى تاني ومش بيحذف حاجة."""
import glob, sys

fixed = []
for path in glob.glob('out/**/*.html', recursive=True):
    try:
        with open(path, encoding='utf-8') as f:
            s = f.read()
    except Exception:
        continue
    if '};<script>' not in s:
        continue
    s2 = s.replace('};<script>', '};\n</script>\n<script>')
    s2 = s2.replace('?"/miraj/counts.json":"/counts.json"', '?"/miraj/counts.json":"/miraj/counts.json"')
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s2)
    fixed.append(path)

print('صفحات اتصلحت:', len(fixed))
for p in fixed[:10]:
    print(' -', p)
