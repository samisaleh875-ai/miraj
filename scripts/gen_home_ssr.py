#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يولّد بلوك #ssr في site/index.html من site/books-head.json.

الأرقام والأقسام بتتحسب وقت البيلد، فمفيش رقم ثابت بيتقادم جوّه HTML.
التشغيل: python3 scripts/gen_home_ssr.py  (وبيشتغل تلقائيًا قبل النشر)
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
START = "<!--ssr:start-->"
END = "<!--ssr:end-->"

CATIDS = ["heritage", "novel", "tafsir", "fiqh", "lang", "hist", "adab", "lit",
          "phil", "qanun", "soc", "sci", "biz", "kids", "rel", "dawriyat",
          "makhtutat", "lawhat"]


def fmt(n):
    return "{:,}".format(int(n))


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def build_block():
    data = load(SITE / "books-head.json")
    st = data.get("stats") or {}
    cats = data.get("cat") or {}
    ar = load(SITE / "i18n" / "ar.json")

    copies = st.get("copies") or len(data.get("books") or [])
    works = st.get("works") or 0
    arabic = st.get("arabic") or 0

    hero = (
        '<section class="hero miraj-home-hero">'
        '<div class="mh-copy">'
        '<div class="mh-eyebrow"><i></i> مكتبة مِعراج الرقمية</div>'
        '<h1>عالمٌ من المعرفة، <span>بين يديك</span></h1>'
        '<p>اكتشف آلاف الكتب العربية والعالمية، واقرأ مباشرة أو انتقل إلى مصدر الكتاب. '
        'ابدأ بما تحب، واترك للمعرفة أن تقودك.</p>'
        '<form class="mh-search" id="hs" role="search">'
        '<input id="hq" type="search" maxlength="160" placeholder="ابحث باسم كتاب أو مؤلف أو موضوع…" '
        'aria-label="ابحث في المكتبة">'
        '<button type="submit">ابدأ البحث <span>←</span></button></form>'
        '<div class="mh-shortcuts"><a href="#/sections">تصفّح الأقسام</a>'
        '<a href="#/discover">اكتشف كتابًا</a><a href="#/shelf">رفوف المكتبة</a></div>'
        '<div class="mh-stats">'
        '<span><b>' + fmt(copies) + '</b> نسخة</span>'
        '<span><b>' + fmt(works) + '</b> عملًا</span>'
        '<span><b>' + fmt(arabic) + '</b> كتابًا بالعربية</span>'
        '</div></div>'
        '<div class="mh-art" aria-hidden="true"><div class="mh-arch"><div class="mh-sky"></div>'
        '<div class="mh-rays"></div><div class="mh-book"><i></i><i></i><b></b></div>'
        '<div class="mh-plinth"></div></div><div class="mh-orbit mh-orbit-a"></div>'
        '<div class="mh-orbit mh-orbit-b"></div>'
        '<span class="mh-art-caption">اقرأ · اكتشف · تعلّم</span></div></section>'
    )

    nb = ar.get("nb") or "{n} كتاب"
    chips = []
    for cid in CATIDS:
        name = ar.get("c_" + cid) or cid
        count = cats.get(cid) or 0
        label = nb.replace("{n}", fmt(count)) if count else "مصادر موثقة"
        chips.append('<a class="cat" href="#/cat/' + cid + '"><b>' + name + '</b>'
                     '<span>' + label + '</span></a>')
    sections = ('<h2 class="sec">أقسام المكتبة<a href="#/sections">'
                + (ar.get("all") or "عرض الكل ←") + '</a></h2>'
                '<div class="cats">' + "".join(chips) + '</div>'
                '<p class="note" style="max-width:900px;margin:10px auto 0;line-height:2;font-size:15px">'
                'الأقسام متداخلة — الكتاب ممكن يظهر في أكتر من قسم، فمجموعها أكبر من عدد كتب المكتبة.</p>')

    return '<div id="ssr">' + hero + sections + '</div>'


def main():
    page = SITE / "index.html"
    html = page.read_text(encoding="utf-8")
    if START not in html or END not in html:
        sys.exit("مفيش علامات ssr:start/ssr:end في site/index.html")
    i = html.index(START) + len(START)
    j = html.index(END)
    block = build_block()
    out = html[:i] + block + html[j:]
    if out != html:
        page.write_text(out, encoding="utf-8")
        print("تم تحديث #ssr — " + str(len(block)) + " حرف")
    else:
        print("#ssr مطابق للموجود، مفيش تغيير")


if __name__ == "__main__":
    main()
