#!/usr/bin/env python3
"""يضيف رقم «متاح للقراءة الآن» لـcounts.json وللرئيسية، ويصلّح فخ السلاش في 404.

- readable = عدد صفحات الكتب اللي اتولّدت فعلًا في out/book، من غير صفحات البيانات
  (صفحات قسم «كتب أجنبية معاصرة» فيها licbox ومالهاش نص يُقرأ عندنا).
- الرئيسية: الرقم الكبير .bc-num + «· X متاح للقراءة الآن» + سطر التفصيل جوه .bc-grid
  لازم يتحدّثوا كلهم بنفس الرقم، وإلا بوابة الجودة بترفض النشر (اتساق الأرقام).
- 404: أي /miraj/book/<id>/ بيتحوّل لـ/miraj/book/<id>.

الاستخدام: python3 scripts/mark_readable.py out
"""
import glob, json, os, re, sys

AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')

def ar(n):
    return f'{int(n):,}'.replace(',', '٬').translate(AR)

def un_ar(s):
    t = (s or '').translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))
    t = re.sub(r'[^0-9]', '', t)
    return int(t) if t else None

def main():
    out = sys.argv[1] if len(sys.argv) > 1 else 'out'
    allp = [p for p in glob.glob(os.path.join(out, 'book', '*'))
            if os.path.isfile(os.path.join(p, 'index.html')) or (p.endswith('.html') and os.path.isfile(p))]
    # صفحات قسم «كتب أجنبية معاصرة» صفحة بيانات ورخصة بس — مالهاش نص يُقرأ على الموقع.
    def _body(p):
        fp = os.path.join(p, 'index.html') if os.path.isdir(p) else p
        try:
            with open(fp, encoding='utf-8', errors='ignore') as fh:
                return fh.read()
        except Exception:
            return ''
    pages = [p for p in allp if 'licbox' not in _body(p)]
    data_pages = len(allp) - len(pages)   # صفحات بيانات مستبعدة (كلها أجنبية)
    n = len(pages)
    if not n:
        print('مفيش صفحات كتب في %s/book — مش هكتب رقم' % out)
        return

    cpath = os.path.join(out, 'counts.json')
    if os.path.exists(cpath):
        c = json.load(open(cpath, encoding='utf-8'))
        c['readable'] = n
        # التفصيل لازم يطابق الإجمالي: نطرح صفحات البيانات من سطر «بلغات أخرى»
        if data_pages and isinstance(c.get('other_language_readable'), int):
            c['other_language_readable'] = max(c['other_language_readable'] - data_pages, 0)
            c['arabic_readable'] = max(n - c['other_language_readable'], 0)
        json.dump(c, open(cpath, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('counts.json readable =', n, '· صفحات بيانات مستبعدة =', data_pages)

    idx = os.path.join(out, 'index.html')
    if os.path.exists(idx):
        s = open(idx, encoding='utf-8').read()
        # ١) الرقم الكبير .bc-num
        s = re.sub(r'(<p class="bc-num"[^>]*>)[^<]*(</p>)', lambda m: m.group(1) + ar(n) + m.group(2), s, count=1)
        # ٢) سطر التفصيل .bc-grid: «بلغات أخرى» ينقص بمقدار صفحات البيانات
        if data_pages:
            def _li(m):
                b, lab = m.group(1), m.group(2)
                if 'بلغات' in lab or 'لغات أخرى' in lab:
                    v = un_ar(b)
                    if v is not None:
                        return '<li><b>%s</b><span>%s</span></li>' % (ar(max(v - data_pages, 0)), lab)
                return m.group(0)
            s = re.sub(r'<li>\s*<b>([^<]+)</b>\s*<span>([^<]+)</span>\s*</li>', _li, s)
        # ٣) «· X متاح للقراءة الآن»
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
