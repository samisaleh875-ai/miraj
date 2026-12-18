# -*- coding: utf-8 -*-
"""درايفر بناء مِعراج — يلفّ مولّدات وكيل مِعراج ويطبّق قواعد RULES.md (قرار ١٨ ديسمبر النهائي)."""
import json, re, html, collections, sys, os, urllib.parse

ROOT = '/tmp/mb3'
SITE = ROOT + '/data'
TPL  = ROOT + '/tpl'
OUT  = ROOT + '/out/site'

B   = json.load(open(SITE + '/books.json', encoding='utf-8'))
IDX = json.load(open(SITE + '/books-index.json', encoding='utf-8'))
HID = set(json.load(open(SITE + '/hidden.json', encoding='utf-8')))

BYID = {x['id']: x for x in B}
VIS  = [x for x in B if x['id'] not in HID]                 # سجلات ظاهرة (books.json)
VISI = [x for x in IDX if x[0] not in HID]                  # صفوف ظاهرة (books-index)
AR   = [x for x in VISI if (x[4] or 'ar') == 'ar']          # العربي فقط (لقوايم الأقسام)

DIG = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
def arn(n): return '{:,}'.format(int(n)).translate(DIG).replace(',', '\u066c')
def ar(n):  return str(n).translate(DIG)
def E(s):   return html.escape(str(s or ''))
def tlist(t):
    import re as _r
    return _r.sub(r'\s*\[[^\]]*\]', '', str(t or '')).strip()
def Eq(s):  return html.escape(str(s or ''), quote=True)

LANG = {'ar':'العربية','en':'الإنجليزية','fr':'الفرنسية','de':'الألمانية','es':'الإسبانية','it':'الإيطالية','pt':'البرتغالية'}
LBL  = {'en':'EN','fr':'FR','de':'DE','es':'ES','it':'IT','pt':'PT'}
UNKNOWN = ('', 'مؤلف غير معروف')

def slugq(name):
    return urllib.parse.quote(slug(name), safe='')

def slug(name):
    s = re.sub(r'\s*/\s*', '--', str(name or '').strip())
    s = re.sub(r'\s+', '-', s)
    return s

def arabize(s):
    num = re.compile(r'(?<![A-Za-z0-9/._-])(\d{1,4})(?![A-Za-z0-9/._-])')
    def fix(m):
        t = m.group(1)
        if '{' in t or '}' in t or '"' in t or 'http' in t or '/book/' in t:
            return m.group(0)
        return '>' + num.sub(lambda n: n.group(1).translate(DIG), t) + '<'
    return re.sub(r'>([^<]{1,4000})<', fix, s)

FOOTER = ('<p class="sami-sites" style="max-width:900px;margin:26px auto 10px;text-align:center;font-size:13px;line-height:2;color:#4d5f6b"><a href="https://sami-links.pages.dev/?lang=ar">كل روابطي</a></p>\n'
 '<p class="netlinks" style="max-width:900px;margin:14px auto 4px;text-align:center;font-size:14px;line-height:2;color:#3d4f57">مواقع سامي: <a href="https://jannat-alquran.github.io/" style="color:inherit">جنة القرءان</a> · <a href="https://jannat-alquran.github.io/shuyukh/" style="color:inherit">موسوعة الشيوخ</a> · <a href="https://mawso3at-alshatranj.pages.dev/" style="color:inherit">موسوعة الشطرنج</a> · <a href="https://sami-links.pages.dev/?lang=ar" style="color:inherit">كل روابطي</a></p>'
 '<p class="fcopy" style="max-width:900px;margin:22px auto 6px;text-align:center;font-size:13px;line-height:2;color:#4d5f6b">© ٢٠٢٦ سامي صالح — جميع الحقوق محفوظة</p>'
 '<p class="legal" style="max-width:900px;margin:0 auto 30px;text-align:center;font-size:13px;line-height:2;color:#4d5f6b"><a href="/privacy" style="color:inherit">الخصوصية</a> · <a href="/terms" style="color:inherit">شروط الاستخدام</a> · <a href="/contact" style="color:inherit">اتصل بنا</a></p>')

# ---------- صفحة كتاب ----------
author_books = collections.Counter(x.get('a') for x in VIS)
BYAUTHOR = collections.defaultdict(list)
BYCAT = collections.defaultdict(list)
for _x in VIS:
    BYAUTHOR[_x.get('a')].append(_x)
    BYCAT[_x.get('c')].append(_x)

def related(x):
    """RULES §4 (قرار ١٨ ديسمبر النهائي): البلوك يظهر دايمًا. لو المؤلف مالوش كتابين،
    نتخطى خطوة «نفس المؤلف» ونكمّل بخطوة «نفس القسم» — البلوك الفاضي مرفوض."""
    a = x.get('a') or ''
    seen = {x.get('t')}
    out = []
    if a not in UNKNOWN and author_books.get(a, 0) >= 2:
        for r in BYAUTHOR.get(a, ()):
            if r is x or r.get('a') != a: continue
            if r.get('t') in seen: continue
            seen.add(r.get('t')); out.append(r)
            if len(out) >= 5: break
    if len(out) < 5:
        for r in BYCAT.get(x.get('c'), ()):
            if r is x: continue
            if r.get('t') in seen: continue
            seen.add(r.get('t')); out.append(r)
            if len(out) >= 5: break
    return out

def book_page(x):
    tpl = open(TPL + '/sample_book.html', encoding='utf-8').read()
    t, a = x.get('t') or '', x.get('a') or ''
    y = x.get('y')
    yl = (' · سنة الطبعة: ' + ar(y)) if y else ''
    if x.get('pb'): yl += ' · ' + str(x['pb'])
    lang = LANG.get(x.get('l'), x.get('l') or 'العربية')
    INAPP = ('ia', 'hw')
    acts = []
    if x.get('s') in INAPP:
        acts.append('<a class="btn " href="/#/read/%s" rel="noopener">اقرأ هنا في مِعراج</a>' % E(x['id']))
    elif x.get('r'):
        acts.append('<a class="btn " href="%s" rel="noopener">اقرأ من المصدر</a>' % E(x['r']))
    d = x.get('d') or ''
    df = x.get('df') or ''
    if d.startswith('https://') and df and df != 'قراءة على الإنترنت':
        acts.append('<a class="btn alt" href="%s" rel="noopener">تحميل %s</a>' % (E(d), E(df)))
    if x.get('p'):
        acts.append('<a class="btn ghost" href="%s" rel="noopener">صفحة الكتاب في المصدر</a>' % E(x['p']))
    actshtml = ''.join(acts)
    if a in UNKNOWN or author_books.get(a, 0) < 2:
        author_html = E(a)
    else:
        author_html = ('المؤلف: <a href="/author/%s" rel="author">%s</a> · <a href="/author/%s">كل كتبه (%s)</a>'
                       % (E(slug(a)), E(a), E(slug(a)), ar(author_books[a])))
    rel = related(x)
    relblock = ''
    if rel:
        relhtml = ''.join('<li><a href="/book/%s">%s</a></li>' % (E(r['id']), E(r.get('t'))) for r in rel)
        relblock = ('<div class="sameauth"><h2 style="font-size:18px;margin:18px 0 6px">اقرأ كمان</h2>'
                    '<ul style="line-height:2;text-align:start">%s</ul></div>') % relhtml
    main = ('<main id="main" class="wrap"><article id="ssr" class="ssr-detail"><a href="/">المكتبة</a>'
            '<h1 dir="auto">%s</h1>'
            '<p dir="auto">%s</p>'
            '<p class="mut" dir="auto">%s%s</p>'
            '<div class="acts">%s</div>'
            '%s</article></main>') % (
        E(t), author_html, lang, yl,
        actshtml, relblock)
    out = re.sub(r'<main id="main".*?</main>', lambda m: main, tpl, count=1, flags=re.S)
    out = re.sub(r'<title>.*?</title>', '<title>%s — %s | مِعراج</title>' % (E(t), E(a)), out, count=1)
    out = re.sub(r'<meta name="description" content="[^"]*"',
                 '<meta name="description" content="«%s» — %s. اقرأ أو حمّل الكتاب مجانًا من مِعراج، مكتبة عربية للقراءة والتحميل."' % (E(t), E(a)), out, count=1)
    out = arabize(out)
    out = re.sub(r'<link rel="canonical" href="[^"]*"',
                 '<link rel="canonical" href="https://miraj-7ng.pages.dev/book/%s"' % E(x['id']), out, count=1)
    return out

# ---------- صفحة قسم ----------
PER = 400
_CN = json.load(open(SITE + '/catnames.json', encoding='utf-8'))
NAMES = {k: (v['h1'], v['lead']) for k, v in _CN.items()}
def era_bucket(y):
    if not y: return 'bx'
    if y < 1800: return 'b1'
    if y < 1900: return 'b2'
    if y < 1930: return 'b3'
    return 'b4'

def cat_page(cat, pageno=1):
    items = [x for x in AR if x[3] == cat][::-1]
    total = len(items)
    pages = max(1, -(-total // PER))
    chunk = items[(pageno - 1) * PER: pageno * PER]
    name, desc = NAMES.get(cat, (cat, ''))
    latest = ''.join('<li><a href="/book/%s">%s</a>%s</li>' % (E(x[0]), E(tlist(x[1])), (' <span class="mut">— ' + E(x[2]) + '</span>') if x[2] else '') for x in items[:15])
    eras = collections.Counter(era_bucket(x[5] if len(x) > 5 else None) for x in items)
    era_html = ('<a href="/cat/%s">الكل (%s)</a> · ' % (cat, arn(total)) +
                ' · '.join('<a href="/cat/%s/era/%s">%s (%s)</a>' % (cat, k, lbl, arn(eras.get(k, 0)))
                           for k, lbl in (('b1','قبل ١٨٠٠'),('b2','١٨٠٠–١٨٩٩'),('b3','١٩٠٠–١٩٢٩'),('b4','بعد ١٩٢٩'),('bx','سنة غير محددة'))))
    lis = ''.join('<li><a href="/book/%s">%s</a>%s</li>' % (E(x[0]), E(tlist(x[1])), (' <span class="mut">— ' + E(x[2]) + '</span>') if x[2] else '') for x in chunk)
    # قرار ١٨ ديسمبر: سطر «فيه N كتابًا آخر بلغات تانية»
    oth = sum(1 for x in VISI if x[3] == cat and (x[4] or 'ar') != 'ar')
    other_line = ''
    if oth:
        other_line = ('<p class="mut" style="margin:16px 0;line-height:2">فيه %s كتابًا آخر في هذا القسم بلغات تانية — '
                      '<a href="/#/other">اعرض كتب اللغات الأخرى</a>.</p>') % arn(oth)
    catpager = ''
    if pages > 1:
        catpager = ('<nav class="pager" style="margin:18px 0;text-align:center;line-height:2.2">صفحة %s من %s · '
                    '<a rel="next" href="/cat/%s/2">الصفحة التالية ←</a></nav>') % (arn(pageno), arn(pages), cat)
    tpl = open(TPL + '/sample_cat.html', encoding='utf-8').read()
    main = ('<main class="wrap" id="main">\n'
            '<p class="crumb"><a href="/">الرئيسية</a> › %s</p>\n'
            '<h1 class="rdt">%s</h1>\n<p class="mut">%s</p>\n'
            '<p class="mut">%s كتاب في القسم. <a href="/#/cat/%s">افتح القسم في المكتبة</a> للبحث والقراءة والتحميل.</p>\n'
            '<section class="latest" aria-labelledby="latest-h"><h2 id="latest-h" style="font-size:20px;margin:24px 0 6px;color:#0f2a2e">١٥ كتابًا من هذا القسم</h2><ul class="mdlist" style="text-align:start;line-height:2">%s</ul></section>\n'
            '%s\n'
            '<p class="eras" style="margin:14px 0;line-height:2.2">القرن: %s</p>\n'
            '<ul class="mdlist" style="text-align:start;line-height:2">%s</ul>\n%s\n</main>') % (
        E(name), E(name), E(desc), arn(total), cat, latest, catpager, era_html, lis, other_line)
    out = re.sub(r'<main class="wrap" id="main">.*?</main>', lambda m: main, tpl, count=1, flags=re.S)
    cn = _CN.get(cat, {})
    if cn.get('title'):
        out = re.sub(r'<title>.*?</title>', '<title>%s</title>' % E(cn['title']), out, count=1, flags=re.S)
    if cn.get('desc_meta'):
        out = re.sub(r'<meta name="description" content="[^"]*"',
                     '<meta name="description" content="%s"' % Eq(cn['desc_meta']), out, count=1)
    out = re.sub(r'<link rel="canonical" href="[^"]*"',
                 '<link rel="canonical" href="https://miraj-7ng.pages.dev/cat/%s"' % cat, out, count=1)
    if pages > 1:
        out = re.sub(r'<link rel="next" href="[^"]*"',
                     '<link rel="next" href="https://miraj-7ng.pages.dev/cat/%s/2"' % cat, out, count=1)
    else:
        out = re.sub(r'<link rel="next" href="[^"]*">\s*', '', out, count=1)
    return out

# ---------- صفحات الحقب ----------
ERALBL = {'b1':'قبل ١٨٠٠','b2':'١٨٠٠–١٨٩٩','b3':'١٩٠٠–١٩٢٩','b4':'بعد ١٩٢٩','bx':'سنة غير محددة'}
SECTIONS = ('<p class="note">أقسام المكتبة: <a href="/cat/heritage">تراث</a> · <a href="/cat/novel">روايات عربية</a> · <a href="/cat/tafsir">تفسير</a> · <a href="/cat/fiqh">فقه وحديث</a> · <a href="/cat/lang">لغة</a> · <a href="/cat/hist">تاريخ</a> · <a href="/cat/adab">أدب عربي</a> · <a href="/cat/lit">أدب عالمي</a> · <a href="/cat/phil">فلسفة</a> · <a href="/cat/qanun">قانون</a> · <a href="/cat/soc">علوم اجتماعية</a> · <a href="/cat/sci">علوم</a> · <a href="/cat/biz">اقتصاد وأعمال</a> · <a href="/cat/kids">أطفال</a> · <a href="/cat/rel">أديان ومقارنة</a> · <a href="/cat/dawriyat">دوريات وصحف</a> · <a href="/cat/makhtutat">مخطوطات</a> · <a href="/cat/lawhat">لوحات خط</a> · <a href="/qiraa">اقرأ أونلاين من غير تحميل</a> · <a href="/pdf">تحميل كتب pdf</a> · <a href="/novels">روايات عربية مشهورة</a> · <a href="/writers">كتّاب مسموح بتحميل كتبهم</a></p>')

def era_page(cat, bk, pageno=1):
    items = [x for x in AR if x[3] == cat][::-1]
    total_cat = len(items)
    items = [x for x in items if era_bucket(x[5] if len(x) > 5 else None) == bk]
    pages = max(1, -(-len(items) // PER))
    chunk = items[(pageno - 1) * PER: pageno * PER]
    name, desc = NAMES.get(cat, (cat, ''))
    def li(x):
        return '<li><a href="/book/%s">%s</a>%s</li>' % (E(x[0]), E(tlist(x[1])), (' <span class="mut">— ' + E(x[2]) + '</span>') if x[2] else '')
    latest = ''.join(li(x) for x in items[:15])
    pager = ''
    if pages > 1:
        pager = ('<nav class="pager" style="margin:18px 0;text-align:center;line-height:2.2">صفحة %s من %s · '
                 '<a rel="next" href="/cat/%s/era/%s/%d">الصفحة التالية ←</a></nav>') % (arn(pageno), arn(pages), cat, bk, pageno + 1)
    lis = '\n'.join(li(x) for x in chunk)
    tpl = open(TPL + '/sample_cat.html', encoding='utf-8').read()
    main = ('<main class="wrap" id="main">\n'
            '<p class="crumb"><a href="/">الرئيسية</a> › %s</p>\n'
            '<h1 class="rdt">%s</h1>\n<p class="mut">%s</p>\n'
            '<p class="mut">%s كتاب في القسم. <a href="/#/cat/%s">افتح القسم في المكتبة</a> للبحث والقراءة والتحميل.</p>\n'
            '%s'
            '<ul class="mdlist" style="text-align:start;line-height:2">\n%s\n</ul>\n%s\n%s\n%s</main>') % (
        E(name), E(name), E(desc), arn(len(items)), cat, pager, lis, SECTIONS, FOOTER, pager)
    out = re.sub(r'<main class="wrap" id="main">.*?</main>', lambda m: main, tpl, count=1, flags=re.S)
    cn = _CN.get(cat, {})
    if cn.get('title'):
        base = re.sub(r'\s*\|\s*مِعراج\s*$', '', cn['title'])
        out = re.sub(r'<title>.*?</title>', '<title>%s — %s | مِعراج</title>' % (E(base), E(ERALBL.get(bk, bk))), out, count=1, flags=re.S)
    if cn.get('desc_meta'):
        out = re.sub(r'<meta name="description" content="[^"]*"',
                     '<meta name="description" content="%s"' % Eq(cn['desc_meta']), out, count=1)
    out = re.sub(r'<link rel="canonical" href="[^"]*"',
                 '<link rel="canonical" href="https://miraj-7ng.pages.dev/cat/%s/era/%s"' % (cat, bk), out, count=1)
    if pages > 1 and pageno < pages:
        out = re.sub(r'<link rel="next" href="[^"]*"',
                     '<link rel="next" href="https://miraj-7ng.pages.dev/cat/%s/era/%s/%d"' % (cat, bk, pageno + 1), out, count=1)
    else:
        out = re.sub(r'<link rel="next" href="[^"]*">\s*', '', out, count=1)
    return out

# ---------- المؤلفون ----------
ALEF = {'أ':'ا','إ':'ا','آ':'ا'}
def bucket(name):
    s = (name or '').strip()
    if not s: return None
    if s[0] in '[(':
        s = re.sub(r'^[\[\(]+\s*', '', s)
        if not s: return None
    return ALEF.get(s[0], s[0])
_c = collections.Counter(x[2] for x in VISI if x[2] and x[2] != 'مؤلف غير معروف')
by_author = collections.defaultdict(list)
for x in VISI:
    a = x[2]
    if a and a != 'مؤلف غير معروف' and _c[a] >= 2: by_author[a].append(x)
AUTHORS = sorted(by_author)
def plural(n): return 'كتاب'
def letter_nav():
    ks = sorted({b for b in (bucket(a) for a in AUTHORS) if b})
    return '<p class="mut">%s</p>' % ' · '.join('<a href="/authors/%s">%s</a>' % (urllib.parse.quote(k, safe=''), E(k)) for k in ks)
def letter_page(ch):
    names = [a for a in AUTHORS if bucket(a) == ch]
    lis = ''.join('<li><a href="/author/%s">%s</a> <span class="mut">— %s %s</span></li>' % (slugq(a), E(a), arn(len(by_author[a])), plural(len(by_author[a]))) for a in names)
    main = ('<main class="wrap" id="main"><p class="crumb"><a href="/">الرئيسية</a> › <a href="/authors">فهرس المؤلفين</a></p>\n'
            '<h1 class="rdt">مؤلفون يبدأ اسمهم بـ«%s»</h1><p class="mut">كل مؤلفي المكتبة اللي اسمهم يبدأ بحرف %s مع عدد كتب كل واحد.</p>'
            '<p class="mut">%s مؤلف يبدأ بـ«%s»</p><ul class="alist">%s</ul>%s\n%s</main>') % (E(ch), E(ch), arn(len(names)), E(ch), lis, letter_nav(), FOOTER)
    tpl = open(TPL + '/live_letterA.html', encoding='utf-8').read()
    out = re.sub(r'<main class="wrap" id="main">.*?</main>', lambda m: main, tpl, count=1, flags=re.S)
    out = re.sub(r'<title>.*?</title>', '<title>مؤلفون يبدأ اسمهم بـ«%s» | مِعراج</title>' % E(ch), out, count=1, flags=re.S)
    out = re.sub(r'<meta name="description" content="[^"]*"',
                 '<meta name="description" content="كل مؤلفي المكتبة اللي اسمهم يبدأ بحرف %s مع عدد كتب كل واحد."' % Eq(ch), out, count=1)
    out = re.sub(r'<link rel="canonical" href="[^"]*"',
                 '<link rel="canonical" href="https://miraj-7ng.pages.dev/authors/%s"' % urllib.parse.quote(ch, safe=''), out, count=1)
    return out
def author_page(name):
    books = list(reversed(by_author[name]))
    lis = '\n'.join('<li><a href="/book/%s">%s</a></li>' % (E(x[0]), E(tlist(x[1]))) for x in books)
    q = urllib.parse.quote(name)
    main = ('<main class="wrap" id="main">\n<p class="crumb"><a href="/">الرئيسية</a> › %s</p>\n<h1 class="rdt">%s</h1>\n'
            '<p class="mut">كل كتب %s المتاحة للقراءة والتحميل مجانًا على مِعراج.</p>\n'
            '<p class="mut">%s %s. <a href="/#/cat/">ابحث عنه في المكتبة</a> للبحث والقراءة والتحميل.</p>\n\n'
            '<ul class="mdlist" style="text-align:start;line-height:2">\n%s\n</ul>\n'
            '<p class="note"><a href="/">الرئيسية</a> · <a href="/#/search/%s">ابحث عن %s في المكتبة</a></p>\n%s\n</main>') % (
        E(name), E(name), E(name), arn(len(books)), plural(len(books)), lis, q, E(name), FOOTER)
    tpl = open(TPL + '/live_author_abdul.html', encoding='utf-8').read()
    out = re.sub(r'<main class="wrap" id="main">.*?</main>', lambda m: main, tpl, count=1, flags=re.S)
    out = re.sub(r'<title>.*?</title>', '<title>%s — كل كتبه | مِعراج</title>' % E(name), out, count=1, flags=re.S)
    out = re.sub(r'<meta name="description" content="[^"]*"',
                 '<meta name="description" content="كل كتب %s المتاحة للقراءة والتحميل مجانًا على مِعراج."' % Eq(name), out, count=1)
    out = re.sub(r'<link rel="canonical" href="[^"]*"',
                 '<link rel="canonical" href="https://miraj-7ng.pages.dev/author/%s"' % slugq(name), out, count=1)
    return out

def w(path, html_text):
    p = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(html_text)

def full():
    import shutil
    if os.path.exists(OUT): shutil.rmtree(OUT)
    shutil.copytree('/tmp/mj/site', OUT)
    n = 0
    for x in VIS:
        w('book/%s/index.html' % x['id'], book_page(x)); n += 1
    for c in sorted({x[3] for x in VISI}):
        items = [y for y in AR if y[3] == c]
        pages = max(1, -(-len(items) // PER))
        for pg in range(1, pages + 1):
            w('cat/%s/%s' % (c, 'index.html' if pg == 1 else '%d/index.html' % pg), cat_page(c, pg)); n += 1
    for c in sorted({x[3] for x in VISI}):
        for bk in ('b1','b2','b3','b4','bx'):
            its = [y for y in AR if y[3] == c and era_bucket(y[5] if len(y) > 5 else None) == bk]
            if not its: continue
            pgs = max(1, -(-len(its) // PER))
            for pg in range(1, pgs + 1):
                w('cat/%s/era/%s/%s' % (c, bk, 'index.html' if pg == 1 else '%d/index.html' % pg), era_page(c, bk, pg)); n += 1
    for ch in sorted({b for b in (bucket(a) for a in AUTHORS) if b}):
        w('authors/%s/index.html' % urllib.parse.quote(ch, safe=''), letter_page(ch)); n += 1
    for a in AUTHORS:
        w('author/%s/index.html' % slugq(a), author_page(a)); n += 1
    print('generated', n)

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'sample'
    if mode == 'full':
        full()
    elif mode == 'sample':
        ids = [x[0] for x in VISI[:3]] + ['pg600', 'pg2554']
        for i in dict.fromkeys(ids):
            if i in BYID and i not in HID: w('book/%s/index.html' % i, book_page(BYID[i])); print('book', i)
        for c in ['lit', 'heritage']:
            w('cat/%s/index.html' % c, cat_page(c)); print('cat', c)
        for ch in ['A', 'ا']:
            w('authors/%s/index.html' % urllib.parse.quote(ch), letter_page(ch)); print('letter', ch)
        for a in AUTHORS[:2]:
            w('author/%s/index.html' % slug(a), author_page(a)); print('author', a)
    print('done', mode)
