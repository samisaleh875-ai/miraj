import os

SLUGS = {
    'adab': 'الأدب', 'biz': 'الأعمال', 'dawriyat': 'الدوريات', 'fiqh': 'الفقه',
    'heritage': 'التراث', 'hist': 'التاريخ', 'kids': 'كتب الأطفال', 'lang': 'اللغات',
    'lawhat': 'اللوحات', 'lit': 'الأدب والروايات', 'makhtutat': 'المخطوطات',
    'novel': 'الروايات', 'phil': 'الفلسفة', 'qanun': 'القانون', 'rel': 'الأديان',
    'sci': 'العلوم', 'soc': 'المجتمع', 'tafsir': 'التفسير',
}

TPL = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{name} — مِعراج</title>
<meta name="description" content="قسم {name} في مكتبة مِعراج: الكتب والفهارس في مكان واحد.">
<link rel="canonical" href="../../sections.html">
<meta name="robots" content="noindex">
<link rel="icon" href="../../assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../../assets/css/app.css">
</head>
<body>
<header class="site-head"><div class="wrap head-in">
<a class="brand" href="../../index.html"><img class="brand-mark" src="../../assets/img/icon-192.png" alt="" width="38" height="38">
<span class="brand-txt"><span class="brand-name">مِعراج</span><span class="brand-sub">مكتبة المعرفة الرقمية</span></span></a>
</div></header>
<main id="main" class="wrap" style="padding:48px 16px;text-align:center">
<h1 style="font-size:2rem;margin:0 0 12px">{name}</h1>
<p style="opacity:.8;margin:0 0 24px">هذا القسم صار جزءًا من صفحة الأقسام في مِعراج.</p>
<p><a class="btn" href="../../sections.html" style="display:inline-block;padding:12px 26px;border-radius:12px;background:#e9c46f;color:#0b1220;text-decoration:none;font-weight:700">الانتقال إلى الأقسام</a></p>
<p style="margin-top:20px"><a href="../../index.html" style="color:#e9c46f">الصفحة الرئيسية</a></p>
</main>
</body></html>
"""

for slug, name in SLUGS.items():
    d = os.path.join('cat', slug)
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(TPL.format(name=name))
print('pages:', len(SLUGS))
