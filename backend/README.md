# مِعراج — كود الـAPI (Cloudflare Pages)

هذا المستودع يحفظ الكود الذي يخدم مسارات `/api/*` في موقع مِعراج
(`https://miraj-7ng.pages.dev`)، حتى لا يضيع عند أي نشر.

## ما الذي يعمل فعلًا

الموقع منشور على Cloudflare Pages بوضع **Advanced Mode**: ملف واحد هو
`worker/_worker.js` يخدم:

| المسار | السلوك |
|---|---|
| `GET /api/apk` | 302 → `/download/miraj-1.40.apk` |
| `POST /api/report` | يقبل JSON حتى 16KB، ويتطلب `reason` بطول لا يتجاوز 1000 حرف، ولا يرد بالنجاح إلا بعد حفظ البلاغ في R2؛ 503 عند غياب التخزين أو فشل الكتابة |
| `GET /api/stats?key=…` | 403 `{"error":"forbidden"}` من غير المفتاح الصحيح (المفتاح في `STATS_KEY`) |
| `/book/<id>` | صفحة كتاب مبنية على الخادم (SSR) |

`worker/_worker.js` هو **الملف المنشور نفسه**، منسوخ بايت ببايت من الإنتاج
(sha256: `ddd13fc0a4faa49fdc7006480cde0705c122511328a3ec5fc1c1ee7258c1c52a`).

مجلد `api/` فيه نفس المسارات الثلاثة مفصولة كملفات مستقلة للمراجعة فقط.

## تنبيه مهم: `functions/` لا تُستخدم

Cloudflare Pages **لا تخلط** مجلد `functions/` مع `_worker.js`: وجود `_worker.js`
يلغي `functions/` تمامًا. لذلك لا تنشر `api/*.js` كـPages Functions — لو عملت
كده هتفقد `/api` بالكامل. المنشور دائمًا هو `worker/_worker.js`.

(النسخة القديمة من هذه المسارات كـPages Functions محفوظة في مستودع الموقع
تحت `functions-retired/api/`، للتاريخ فقط.)

## كيف يُنشر

الموقع كله (١٧ ألف ملف) بينشر من شجرة كاملة، والـ`_worker.js` جزء منها:

```bash
# 1) شجرة نظيفة متزامنة مع الإنتاج الحالي
rsync -a --delete miraj/site/ /path/to/stage/site/
cp miraj/release/production.json /path/to/stage/base.json

# 2) معاينة أولًا
bash publish.sh ocr-preview /path/to/stage
python3 miraj_release.py attest-preview /path/to/stage --preview https://<hash>.miraj-7ng.pages.dev

# 3) ثم الإنتاج
bash publish.sh main /path/to/stage
```

`publish.sh` بيعمل `node --check` على `_worker.js` ويرفض أي نشر شجرته مش متزامنة
مع آخر نشر إنتاج ناجح.

## متغيرات البيئة

| المتغير | الاستخدام |
|---|---|
| `STATS_KEY` | مفتاح `/api/stats`. لو مش مضبوط، كل الطلبات تترفض 403. |
| `REPORTS` | ربط R2 إلزامي لقبول البلاغات؛ لو مش مربوط أو فشلت الكتابة، يرجع المسار 503 ولا يدّعي حفظ البلاغ. |

المفاتيح مش مكتوبة في الكود ولا في هذا المستودع.
