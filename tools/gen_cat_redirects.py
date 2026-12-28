import subprocess, os, html

out = subprocess.run(['git','ls-tree','--name-only','origin/gh-pages','cat/'],
                     capture_output=True, text=True).stdout
slugs = set()
for line in out.splitlines():
    line = line.strip()
    if not line:
        continue
    name = line.split('cat/', 1)[1].rstrip('/')
    if '/' in name:
        slugs.add(name.split('/')[0])

tpl = """<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>قسم {t} — مِعراج</title>
<meta http-equiv="refresh" content="0; url=../../sections.html">
<link rel="canonical" href="../../sections.html">
<style>body{{margin:0;background:#0b1220;color:#e9e2cf;font-family:"Noto Naskh Arabic",Tahoma,sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px}}a{{color:#e9c46f}}</style>
</head><body><div><p>هذا القسم صار جزءًا من صفحة الأقسام في مِعراج.</p>
<p><a href="../../sections.html">الانتقال إلى الأقسام</a></p></div>
<script>location.replace('../../sections.html');</script></body></html>
"""

count = 0
for s in sorted(slugs):
    d = os.path.join('cat', s)
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(tpl.format(t=html.escape(s)))
    count += 1
print('slugs:', count, sorted(slugs)[:20])
