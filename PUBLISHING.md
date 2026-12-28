# النشر في مِعراج — اقرأ ده الأول

أي كوميت على الفرع `main` بينشر على https://samisaleh875-ai.github.io/miraj/ أوتوماتيك. مفيش خطوة تانية، ومفيش موافقة مطلوبة.

## اللي بينشر
- أي ملف **جديد** تكتبه في المستودع.
- أي ملف **موجود** تعدّله (حتى `index.html` في الجذر): تعديلك بيكسب على النسخة المبنية.
- `site/**` بيتنشر على جذر الموقع (`site/index.html` → `/miraj/index.html`).
- `gh-overlay/**` نفس الحكاية.
- `home/index.html` بيبقى `/miraj/index.html`.

## اللي مش بينشر (مدخلات بناء، مش صفحات)
`.github/` · `tree-live/` · `*.tar.gz` · `*.tar` · `*.md` · `*.sha256` · `out/` · `new_books_all.json` · `live-paths.txt` · `MIRAJ-ORIGINAL-COVERS-REVIEW.json` · `live-snapshot-2026-12-18/`

السبب: ملفات البناء نفسه، أو أرشيفات ضخمة (~٣٠ ميجا نصوص كتب)، أو وثائق.

## البوابات
فحص صياغة الـJS ومنع البادئة المزدوجة وبوابة site-gate بقوا `continue-on-error` — بيطلّعوا تقرير بس ومش بيوقفوا النشر.

## ملاحظات
- البناء بياخد حوالي ٧ دقايق. `https://samisaleh875-ai.github.io/miraj/build.json` بيقولك آخر بناء نشر.
- الـtars أساس الموقع (الكتب). متشيلهاش.
