# -*- coding: utf-8 -*-
"""Category page generator matching the live Miraj template, with one consistent number source."""
import json, re, html, collections, sys

SITE = '/workspace/miraj/site'
b = json.load(open(SITE + '/books-index.json', encoding='utf-8'))
hid = set(json.load(open(SITE + '/hidden.json', encoding='utf-8')))
vis = [x for x in b if x[0] not in hid]
ar = [x for x in vis if (x[4] or 'ar') == 'ar']          # الصفحات بتعرض العربي بس
DIG = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
def arn(n): return '{:,}'.format(int(n)).translate(DIG).replace(',', '\u066c')
def E(s): return html.escape(str(s or ''))
PER = 400
NAMES = {'heritage': ('تراث', 'كتب التراث العربي والإسلامي')}
def era_bucket(y):
    if not y: return 'bx'
    if y < 1800: return 'b1'
    if y < 1900: return 'b2'
    if y < 1930: return 'b3'
    return 'b4'

def page(cat, pageno=1):
    items = [x for x in ar if x[3] == cat][::-1]   # الأحدث أولًا = عكس ترتيب الملف (ملف تراكمي)
    total = len(items)
    pages = max(1, -(-total // PER))
    chunk = items[(pageno - 1) * PER: pageno * PER]
    name, desc = NAMES.get(cat, (cat, ''))
    latest = ''.join('<li><a href="/book/%s">%s</a>%s</li>' % (
        E(x[0]), E(x[1]), (' <span class="mut">— ' + E(x[2]) + '</span>') if x[2] else '') for x in items[:15])
    eras = collections.Counter(era_bucket(x[5] if len(x) > 5 else None) for x in items)
    era_html = ('<a href="/cat/%s">الكل (%s)</a> · ' % (cat, arn(total)) +
                ' · '.join('<a href="/cat/%s/era/%s">%s (%s)</a>' % (cat, k, lbl, arn(eras.get(k, 0)))
                           for k, lbl in (('b1', 'قبل ١٨٠٠'), ('b2', '١٨٠٠–١٨٩٩'), ('b3', '١٩٠٠–١٩٢٩'), ('b4', 'بعد ١٩٢٩'), ('bx', 'سنة غير محددة'))))
    lis = ''.join('<li><a href="/book/%s">%s</a>%s</li>' % (
        E(x[0]), E(x[1]), (' <span class="mut">— ' + E(x[2]) + '</span>') if x[2] else '') for x in chunk)
    tpl = open('/workspace/miraj/sample_cat.html', encoding='utf-8').read()
    main = ('<main class="wrap" id="main">\n'
            '<p class="crumb"><a href="/">الرئيسية</a> › %s</p>\n'
            '<h1 class="rdt">%s</h1>\n<p class="mut">%s</p>\n'
            '<p class="mut">%s كتاب في القسم. <a href="/#/cat/%s">افتح القسم في المكتبة</a> للبحث والقراءة والتحميل.</p>\n'
            '<section class="latest" aria-labelledby="latest-h"><h2 id="latest-h" style="font-size:20px;margin:24px 0 6px;color:#0f2a2e">١٥ كتابًا من هذا القسم</h2><ul class="mdlist" style="text-align:start;line-height:2">%s</ul></section>\n'
            '<nav class="pager" style="margin:18px 0;text-align:center;line-height:2.2">صفحة %s من %s · <a rel="next" href="/cat/%s/2">الصفحة التالية ←</a></nav>\n'
            '<p class="eras" style="margin:14px 0;line-height:2.2">القرن: %s</p>\n'
            '<ul class="mdlist" style="text-align:start;line-height:2">%s</ul>\n</main>') % (
        E(name), E(name), E(desc), arn(total), cat, latest, arn(pageno), arn(pages), cat, era_html, lis)
    out = re.sub(r'<main class="wrap" id="main">.*?</main>', lambda m: main, tpl, count=1, flags=re.S)
    return out

if __name__ == '__main__':
    cat = sys.argv[1] if len(sys.argv) > 1 else 'heritage'
    open('/tmp/gen_cat_%s.html' % cat, 'w', encoding='utf-8').write(page(cat))
    print('generated /tmp/gen_cat_%s.html' % cat)
