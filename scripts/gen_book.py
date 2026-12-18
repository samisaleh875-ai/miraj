# -*- coding: utf-8 -*-
"""Minimal book-page generator reproducing the live Miraj template."""
import json, re, sys, html, collections

SITE = '/workspace/miraj/site'
b = json.load(open(SITE + '/books.json', encoding='utf-8'))
hid = set(json.load(open(SITE + '/hidden.json', encoding='utf-8')))
BYID = {x['id']: x for x in b}
vis = [x for x in b if x['id'] not in hid]

DIG = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
def ar(n): return str(n).translate(DIG)
def E(s): return html.escape(str(s or ''))
def slug(a): return re.sub(r'\s+', '-', str(a or '').strip()).replace('/', '')

author_books = collections.Counter(x.get('a') for x in vis)
LANG = {'ar': 'العربية', 'en': 'الإنجليزية'}

def arabize(s):
    import re as _re
    DIG = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
    num = _re.compile(r'(?<![A-Za-z0-9/._-])(\d{1,4})(?![A-Za-z0-9/._-])')
    def fix(m):
        t = m.group(1)
        if '{' in t or '}' in t or '"' in t or 'http' in t or '/book/' in t:
            return m.group(0)
        return '>' + num.sub(lambda n: n.group(1).translate(DIG), t) + '<'
    return _re.sub(r'>([^<]{1,4000})<', fix, s)

def page(x):
    tpl = open('/workspace/miraj/sample_book.html', encoding='utf-8').read()
    t, a = x.get('t') or '', x.get('a') or ''
    y = x.get('y')
    yl = (' · سنة الطبعة: ' + ar(y)) if y else ''
    lang = LANG.get(x.get('l'), x.get('l') or 'العربية')
    ident = x['id'][3:] if x['id'].startswith('ia_') else x['id']
    pdf = 'https://archive.org/download/%s/%s.pdf' % (ident, ident)
    src = 'https://archive.org/details/%s' % ident
    # related: same author, other records
    rel = [r for r in vis if r.get('a') == a and r['id'] != x['id']][:5]
    relhtml = ''.join('<li><a href="/book/%s">%s</a></li>' % (E(r['id']), E(r.get('t'))) for r in rel)
    main = ('<main id="main" class="wrap"><article id="ssr" class="ssr-detail"><a href="/">المكتبة</a>'
            '<h1 dir="auto">%s</h1>'
            '<p dir="auto">المؤلف: <a href="/author/%s" rel="author">%s</a> · <a href="/author/%s">كل كتبه (%s)</a></p>'
            '<p class="mut" dir="auto">%s%s</p>'
            '<div class="acts"><a class="btn " href="/#/read/%s" rel="noopener">اقرأ هنا في مِعراج</a>'
            '<a class="btn alt" href="%s" rel="noopener">تحميل PDF</a>'
            '<a class="btn ghost" href="%s" rel="noopener">صفحة الكتاب في المصدر</a></div>'
            '<div class="sameauth"><h2 style="font-size:18px;margin:18px 0 6px">اقرأ كمان</h2>'
            '<ul style="line-height:2;text-align:start">%s</ul></div></article></main>') % (
        E(t), E(slug(a)), E(a), E(slug(a)), ar(author_books[a]), lang, yl,
        E(x['id']), E(pdf), E(src), relhtml)
    out = re.sub(r'<main id="main".*?</main>', lambda m: main, tpl, count=1, flags=re.S)
    out = re.sub(r'<title>.*?</title>', '<title>%s — %s | مِعراج</title>' % (E(t), E(a)), out, count=1)
    out = re.sub(r'<meta name="description" content="[^"]*"',
                 '<meta name="description" content="«%s» — %s. اقرأ أو حمّل الكتاب مجانًا من مِعراج، مكتبة عربية للقراءة والتحميل."' % (E(t), E(a)),
                 out, count=1)
    out = arabize(out)
    out = re.sub(r'<link rel="canonical" href="[^"]*"',
                 '<link rel="canonical" href="https://miraj-7ng.pages.dev/book/%s"' % E(x['id']), out, count=1)
    return out

if __name__ == '__main__':
    bid = sys.argv[1]
    open('/tmp/gen_%s.html' % bid, 'w', encoding='utf-8').write(page(BYID[bid]))
    print('generated /tmp/gen_%s.html' % bid)
