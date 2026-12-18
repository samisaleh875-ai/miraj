# -*- coding: utf-8 -*-
"""صفحة الحرف (/authors/<حرف>) وصفحة المؤلف (/author/<slug>) — مطابقين لقالب اللايف."""
import json, re, html, collections, sys, urllib.parse
SITE='/workspace/miraj/site'
b=json.load(open(SITE+'/books-index.json',encoding='utf-8'))
hid=set(json.load(open(SITE+'/hidden.json',encoding='utf-8')))
vis=[x for x in b if x[0] not in hid]
DIG=str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩')
def arn(n): return '{:,}'.format(int(n)).translate(DIG).replace(',','\u066c')
def E(s): return html.escape(str(s or ''),quote=True)
ALEF={'أ':'ا','إ':'ا','آ':'ا'}
def bucket(name):
    s=(name or '').strip()
    if not s or s[0] in '[(': return None
    return ALEF.get(s[0], s[0])
_c=collections.Counter(x[2] for x in vis if x[2] and x[2]!='مؤلف غير معروف')
by_author=collections.defaultdict(list)
for x in vis:
    a=x[2]
    if a and a!='مؤلف غير معروف' and _c[a]>=2: by_author[a].append(x)
AUTHORS=sorted(by_author)            # ترتيب اللايف: أبجدي
def slug(name):
    s=re.sub(r'\s*/\s*','--',name.strip())   # «محمد / العدوي» ← «محمد--العدوي» زي اللايف
    s=re.sub(r'\s+','-',s)
    return urllib.parse.quote(s, safe='')
def plural(n):
    return 'كتاب'          # اللايف بيقول «٢ كتاب» و«٣ كتاب» — نفس الكلمة دائمًا
FOOTER=('<p class="sami-sites" style="max-width:900px;margin:26px auto 10px;text-align:center;font-size:13px;line-height:2;color:#4d5f6b"><a href="https://sami-links.pages.dev/?lang=ar">كل روابطي</a></p>\n'
 '<p class="netlinks" style="max-width:900px;margin:14px auto 4px;text-align:center;font-size:14px;line-height:2;color:#3d4f57">مواقع سامي: <a href="https://jannat-alquran.github.io/" style="color:inherit">جنة القرءان</a> · <a href="https://jannat-alquran.github.io/shuyukh/" style="color:inherit">موسوعة الشيوخ</a> · <a href="https://mawso3at-alshatranj.pages.dev/" style="color:inherit">موسوعة الشطرنج</a> · <a href="https://sami-links.pages.dev/?lang=ar" style="color:inherit">كل روابطي</a></p>'
 '<p class="fcopy" style="max-width:900px;margin:22px auto 6px;text-align:center;font-size:13px;line-height:2;color:#4d5f6b">© ٢٠٢٦ سامي صالح — جميع الحقوق محفوظة</p>'
 '<p class="legal" style="max-width:900px;margin:0 auto 30px;text-align:center;font-size:13px;line-height:2;color:#4d5f6b"><a href="/privacy" style="color:inherit">الخصوصية</a> · <a href="/terms" style="color:inherit">شروط الاستخدام</a> · <a href="/contact" style="color:inherit">اتصل بنا</a></p>')
def letter_nav():
    ks=sorted({b for b in (bucket(a) for a in AUTHORS) if b})
    return '<p class="mut">%s</p>'%' · '.join('<a href="/authors/%s">%s</a>'%(urllib.parse.quote(k,safe=''),E(k)) for k in ks)
def letter_page(ch):
    names=[a for a in AUTHORS if bucket(a)==ch]
    lis=''.join('<li><a href="/author/%s">%s</a> <span class="mut">— %s %s</span></li>'
                %(slug(a),E(a),arn(len(by_author[a])),plural(len(by_author[a]))) for a in names)
    main=('<main class="wrap" id="main"><p class="crumb"><a href="/">الرئيسية</a> › <a href="/authors">فهرس المؤلفين</a></p>\n'
          '<h1 class="rdt">مؤلفون يبدأ اسمهم بـ«%s»</h1><p class="mut">كل مؤلفي المكتبة اللي اسمهم يبدأ بحرف %s مع عدد كتب كل واحد.</p>'
          '<p class="mut">%s مؤلف يبدأ بـ«%s»</p><ul class="alist">%s</ul>%s\n%s</main>')%(E(ch),E(ch),arn(len(names)),E(ch),lis,letter_nav(),FOOTER)
    tpl=open('/tmp/live_letterA.html',encoding='utf-8').read()
    return re.sub(r'<main class="wrap" id="main">.*?</main>', lambda m: main, tpl, count=1, flags=re.S)
def author_page(name):
    books=list(reversed(by_author[name]))   # زي الأقسام: عكس ترتيب الملف
    lis='\n'.join('<li><a href="/book/%s">%s</a></li>'%(E(x[0]),E(x[1])) for x in books)
    q=urllib.parse.quote(name)
    main=('<main class="wrap" id="main">\n<p class="crumb"><a href="/">الرئيسية</a> › %s</p>\n<h1 class="rdt">%s</h1>\n'
          '<p class="mut">كل كتب %s المتاحة للقراءة والتحميل مجانًا على مِعراج.</p>\n'
          '<p class="mut">%s %s. <a href="/#/cat/">ابحث عنه في المكتبة</a> للبحث والقراءة والتحميل.</p>\n\n'
          '<ul class="mdlist" style="text-align:start;line-height:2">%s\n</ul>\n'
          '<p class="note"><a href="/">الرئيسية</a> · <a href="/#/search/%s">ابحث عن %s في المكتبة</a></p>\n%s</main>')%(
          E(name),E(name),E(name),arn(len(books)),plural(len(books)),lis,q,E(name),FOOTER)
    tpl=open('/tmp/live_author_abdul.html',encoding='utf-8').read()
    return re.sub(r'<main class="wrap" id="main">.*?</main>', lambda m: main, tpl, count=1, flags=re.S)
if __name__=='__main__':
    open('/tmp/gen_letterA.html','w',encoding='utf-8').write(letter_page('A'))
    open('/tmp/gen_author_abdul.html','w',encoding='utf-8').write(author_page('Abdul Ahad'))
    print('authors',len(AUTHORS))
