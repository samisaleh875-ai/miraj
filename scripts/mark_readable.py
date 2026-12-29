#!/usr/bin/env python3
"""يضيف رقم «متاح للقراءة الآن» لـcounts.json وللرئيسية، ويصلّح فخ السلاش في 404.

- readable = عدد صفحات الكتب اللي اتولّدت فعلًا في out/book.
- الرئيسية: تحت الرقم الكبير، جنب «منها … عملًا فريدًا»، بيتكتب «· X متاح للقراءة الآن».
- 404: أي /miraj/book/<id>/ بيتحوّل لـ/miraj/book/<id>.

الاستخدام: python3 scripts/mark_readable.py out
"""
import glob, json, os, re, sys

AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')

def ar(n):
    return f'{int(n):,}'.replace(',', '٬').translate(AR)

def main():
    out = sys.argv[1] if len(sys.argv) > 1 else 'out'
    pages = [p for p in glob.glob(os.path.join(out, 'book', '*'))
             if os.path.isfile(os.path.join(p, 'index.html')) or (p.endswith('.html') and os.path.isfile(p))]
    # صفحات قسم «كتب أجنبية معاصرة» صفحة بيانات ورخصة بس — مالهاش نص يُقرأ على الموقع.
    def _has_text(p):
        fp = os.path.join(p, 'index.html') if os.path.isdir(p) else p
        try:
            with open(fp, encoding='utf-8', errors='ignore') as fh:
                return 'licbox' not in fh.read()
        except Exception:
            return True
    pages = [p for p in pages if _has_text(p)]
    n = len(pages)
    if not n:
        print('مفيش صفحات كتب في %s/book — مش هكتب رقم' % out)
        return

    cpath = os.path.join(out, 'counts.json')
    if os.path.exists(cpath):
        c = json.load(open(cpath, encoding='utf-8'))
        c['readable'] = n
        json.dump(c, open(cpath, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('counts.json readable =', n)

    idx = os.path.join(out, 'index.html')
    if os.path.exists(idx):
        s = open(idx, encoding='utf-8').read()
        tag = '<!--readable-->'
        s = re.sub(r'<!--readable-->.*?<!--/readable-->', '', s, flags=re.S)
        piece = '%s<span class="bc-read">· %s متاح للقراءة الآن</span><!--/readable-->' % (tag, ar(n))
        # بعد جملة «منها … عملًا فريدًا …» جوه bc-note
        m = re.search(r'(<p class="bc-note"[^>]*>.*?</p>)', s, flags=re.S)
        if m:
            s = s[:m.end()] + piece + s[m.end():]
            open(idx, 'w', encoding='utf-8').write(s)
            print('الرئيسية: اتكتب «%s متاح للقراءة الآن»' % ar(n))
        else:
            print('تحذير: مفيش bc-note في الرئيسية')

    f404 = os.path.join(out, '404.html')
    if os.path.exists(f404):
        s = open(f404, encoding='utf-8').read()
        snip = ('<script>/*سلاش زايد في صفحات الكتب*/'
                '(function(){var m=location.pathname.match(/^\\/miraj\\/book\\/([^\\/]+)\\/$/);'
                'if(m){location.replace("/miraj/book/"+m[1]);}})();</script>')
        if 'سلاش زايد في صفحات الكتب' not in s:
            if '</head>' in s:
                s = s.replace('</head>', snip + '</head>', 1)
            else:
                s = snip + s
            open(f404, 'w', encoding='utf-8').write(s)
            print('404.html: اتحقن تحويل السلاش')

if __name__ == '__main__':
    main()
