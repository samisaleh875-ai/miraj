#!/usr/bin/env python3
"""الصفحات المكررة: canonical + noindex بدل التحويل (GitHub Pages مش بيدعم 301).

فيه صفحات كتب قديمة بمعرّفات مش موجودة في الفهرس، ونفس الكتاب موجود بمعرّف تاني.
دي بتخلي محتوى مكرر منشور. الحل على GitHub Pages: canonical للصفحة الصح + noindex.

السكربت بيمشي على دفعات (--limit) عشان نتأكد من نتيجة أول ٥٠ قبل الباقي.
الاستخدام: python3 scripts/mark_duplicate_pages.py out --limit 50
"""
import argparse, glob, json, os, re, sys

def norm(s):
    s = (s or '').strip()
    s = re.sub(r'\s+', ' ', s)
    return s

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('--limit', type=int, default=50)
    ap.add_argument('--base-url', default='https://samisaleh875-ai.github.io/miraj')
    a = ap.parse_args()

    idx = {}
    known = set()
    for p in sorted(glob.glob(os.path.join(a.out, 'books-index*.json'))):
        try:
            d = json.load(open(p, encoding='utf-8'))
        except Exception as e:
            print('تخطّي %s — مش JSON صالح (%s)' % (os.path.basename(p), str(e)[:60]))
            continue
        if isinstance(d, dict):
            d = list(d.values())
        if not isinstance(d, list):
            print('تخطّي %s — نوع مش متوقع (%s)' % (os.path.basename(p), type(d).__name__))
            continue
        for r in d:
            if isinstance(r, list) and len(r) > 1:
                known.add(r[0])
                t = norm(r[1])
                if t: idx.setdefault(t, r[0])
    if not idx:
        sys.exit('FAIL: مفيش فهرس')

    done = 0
    for page in sorted(glob.glob(os.path.join(a.out, 'book', '*'))):
        if done >= a.limit: break
        pid = os.path.basename(page)
        if os.path.isfile(page):            # book/<id>.html
            html_path, pid = page, pid[:-5]
        else:
            html_path = os.path.join(page, 'index.html')
        if not os.path.isfile(html_path): continue
        if pid in known: continue
        s = open(html_path, encoding='utf-8').read()
        if 'data-dup-canonical' in s: continue
        m = re.search(r'<title>([^<|]+)', s)
        if not m: continue
        title = norm(m.group(1).split('—')[0])
        canon = idx.get(title)
        if not canon: continue
        url = '%s/book/%s' % (a.base_url.rstrip('/'), canon)
        inject = ('<link rel="canonical" href="%s" data-dup-canonical="1">'
                  '<meta name="robots" content="noindex,follow" data-dup-canonical="1">' % url)
        if '</head>' in s:
            s = s.replace('</head>', inject + '</head>', 1)
        else:
            s = inject + s
        open(html_path, 'w', encoding='utf-8').write(s)
        done += 1
    print('صفحات اتعلّمت canonical+noindex: %d' % done)

if __name__ == '__main__':
    main()
