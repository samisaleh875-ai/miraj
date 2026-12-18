# -*- coding: utf-8 -*-
"""فهرس المؤلفين — مطابق لقالب اللايف."""
import json, re, html, collections, sys
SITE='/workspace/miraj/site'
b=json.load(open(SITE+'/books-index.json',encoding='utf-8'))
hid=set(json.load(open(SITE+'/hidden.json',encoding='utf-8')))
vis=[x for x in b if x[0] not in hid]
DIG=str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩')
def arn(n): return '{:,}'.format(int(n)).translate(DIG).replace(',','\u066c')
def E(s): return html.escape(str(s or ''))
_c=collections.Counter(x[2] for x in vis if x[2] and x[2]!='مؤلف غير معروف')
authors={a for a,n in _c.items() if n>=2 and a.strip() and a.strip()[0] not in '[('}  # استبعاد أسماء مش أسماء   # المؤلفون اللي ليهم كتابين أو أكتر
buckets=collections.Counter()
_ALEF={'أ':'ا','إ':'ا','آ':'ا'}
for a in authors:
    ch=a.strip()[0] if a.strip() else '#'          # بدون توحيد حالة الأحرف
    ch=_ALEF.get(ch,ch)                            # أ إ آ ← ا
    buckets[ch]+=1
def page():
    import urllib.parse as _up
    lis=''.join('<li><a href="/authors/%s">%s</a> <span class="mut">— %s مؤلف</span></li>'%(_up.quote(k, safe=''),E(k),arn(v))
                for k,v in sorted(buckets.items()))
    main=('<main class="wrap" id="main"><p class="crumb"><a href="/">الرئيسية</a> › <a href="/authors">فهرس المؤلفين</a></p>\n'
          '<h1 class="rdt">فهرس المؤلفين</h1><p class="mut">فهرس مؤلفي المكتبة مرتّبًا بالحروف، مع عدد كتب كل مؤلف.</p>\n'
          '<ul class="alist">%s</ul></main>')%lis
    tpl=open('/tmp/live_authors.html',encoding='utf-8').read()
    return re.sub(r'<main class="wrap" id="main">.*?</main>', lambda m: main, tpl, count=1, flags=re.S)
if __name__=='__main__':
    open('/tmp/gen_authors.html','w',encoding='utf-8').write(page())
    print('buckets',len(buckets),'authors',len(authors))
