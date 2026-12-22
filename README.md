# مِعراج — كود موقع مكتبة الكتب

**الموقع الحيّ:** https://miraj-7ng.pages.dev
**الاستضافة:** Cloudflare Pages — اسم المشروع **`miraj`** (والهوست `miraj-7ng.pages.dev` هو الـsubdomain بتاعه)
**المستودع ده هو المصدر:** أي تعديل يبدأ من هنا، والنشر من هنا.

## ⚠️ اسم مشروع Cloudflare (متحقَّق من الـAPI في ٢٢ ديسمبر ٢٠٢٦)

**اسم المشروع `miraj` بالظبط، والهوست `miraj-7ng.pages.dev` هو الـsubdomain بتاعه** — الاتنين حاجة واحدة، مش مشروعين.
- `GET /pages/projects/miraj` → `subdomain: miraj-7ng.pages.dev` · `domains: ["miraj-7ng.pages.dev"]`.
- المشروع اللي اسمه `miraj-7ng` **مش موجود** في الحساب؛ الأمر `--project-name miraj-7ng` بيفشل بـ`Project not found`.
- `https://miraj.pages.dev/` مشروع في **حساب تاني** («$5000 CASH GIVEAWAY»)، مالهوش علاقة بينا وممنوع نلمسه.

## ⚠️ المستودع ≠ الموقع الحيّ

شجرة `site/` هنا هي **النسخة القديمة** (١٩٬٣٣٢ ملف، صفحات ثابتة `/book/*.html`). الموقع الحيّ بيتقدّم من deployment تاني: **٢٬٦١٤ ملف** + **Pages Functions** (منها `/book/<id>`)، وشجرته مش في المستودع.
**متبنيش نشر إنتاج من `site/` قبل ما تتأكد إن الشجرة مطابقة للحي** — النشر منها بيرجّع الموقع لتصميم قديم ويقطع صفحات الكتب.

## ⚠️ `_worker.js` — متضيفهوش

`site/_worker.js` القديم **اتشال من الموقع الحيّ** لأنه كان catch-all: كل طلب على الموقع كان بيعدّي على Function، والموقع خسر ~٨٥ ألف استدعاء Function في يوم واحد من كوتة Cloudflare المجانية.

- الكود محفوظ في `_worker.js.disabled` في جذر المستودع **للمرجع بس** — مش جزء من الشجرة اللي بتتنشر.
- **متضيفش `_worker.js` ولا `_worker.js` بأي اسم تاني جوه `site/`.** أي catch-all Function هترجّع نزيف الكوتة من أول يوم.
- لو احتجت Function فعلًا، حطها على مسار محدد: `functions/api/<name>.js` — بتتحاسب بس على المسارات اللي بتروح لها.

## إيه اللي جوه

```
site/     مجلد النشر بالظبط (هو اللي بيتدفع لـCloudflare Pages)
  index.html app.js style.css books.json i18n/ meta/ pdfjs/ ...
backend/  كود الـAPI مقسّم لوحدات (worker + api/apk + api/report + api/stats) + README — للمرجع
scripts/  أدوات التحقق + سكربت حماية النشر
_worker.js.disabled   نسخة معطّلة من الـworker القديم (مرجع فقط، مش بتتنشر)
SNAPSHOT.sha256   بصمة كل ملف (sha256 + الحجم + المسار) وقت آخر مزامنة
README.md / SITE.md / .github/   إداري — مش جزء من الموقع
```

## النشر

```bash
export CLOUDFLARE_API_TOKEN=<توكن Pages>
export CLOUDFLARE_ACCOUNT_ID=b78b62cb0dfd886b0eea19e52f3c6f06
npx wrangler pages deploy ./site --project-name miraj --branch main
```

محتاج توكن Cloudflare بصلاحية **Cloudflare Pages: Edit**. التوكن في خزنة سامي، ومش موجود في المستودع.
اللينك `https://miraj-7ng.pages.dev` بيفضل زي ما هو لأنه مربوط باسم المشروع.
**مفيش نشر تلقائي مع كل push.**

## إعدادات في لوحة Cloudflare (مش في المستودع)

| النوع | الاسم | القيمة |
|---|---|---|
| KV (إنتاج) | `COUNTER` | `8d059917fe1948a399073cc4a3f60b75` |
| KV (preview) | `COUNTERS` | `8d059917fe1948a399073cc4a3f60b75` |
| KV (preview) | `REPORTS` | `8722810005864d57b69e767c8bf37e46` |
| متغير سري | `STATS_KEY` | في لوحة Cloudflare والخزنة — **ممنوع يتكتب هنا** |
| متغير سري (preview) | `SITE_PASSWORD` | نفس الكلام |

## قواعد

1. **ممنوع أي توصيل Git بـCloudflare.** النشر بـ`wrangler pages deploy` بس.
2. **ممنوع `_worker.js`** (شوف فوق).
3. **ممنوع أي مفتاح أو سر في المستودع.**
4. **غيّر `BUILD`/`V` في `sw.js` مع كل نشر** — وإلا الكاش القديم يفضل عند الزوار.
5. متلمسش مشاريع Cloudflare التانية.

## التحقق إن الشجرة سليمة

`SNAPSHOT.sha256` فيه بصمة كل ملف اتزامن من الحيّ. أي ملف اتغيّر على الموقع لازم يظهر هنا بعد المزامنة الجاية.
