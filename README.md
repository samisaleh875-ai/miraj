# مِعراج — المصدر الكامل لموقع مكتبة الكتب

**الموقع الحي:** https://miraj-7ng.pages.dev
**المستودع ده:** نسخة كاملة من الشجرة اللي منشورة فعلاً على Cloudflare Pages.

## إيه اللي جوه

```
site/     مجلد النشر بالظبط (هو اللي بيتدفع لـCloudflare Pages)
  _worker.js   كود السيرفر (Pages Functions, Advanced Mode):
               /book/<id>  صفحات الكتب (SSR)
               /api/apk    تحويل لآخر APK
               /api/report استقبال بلاغات الكتب (POST)
               /api/stats  إحصاءات محمية بـSTATS_KEY
  index.html app.js style.css books.json i18n/ meta/ ...
backend/  كود الـAPI مقسّم لوحدات (worker + api/apk + api/report + api/stats) + README
scripts/  أدوات التحقق + سكربت حماية النشر
MANIFEST.sha256   بصمة كل ملف (المسار + الحجم + sha256)
```

## النشر

```bash
export CLOUDFLARE_API_TOKEN=<توكن Pages>
export CLOUDFLARE_ACCOUNT_ID=b78b62cb0dfd886b0eea19e52f3c6f06
npx wrangler pages deploy ./site --project-name miraj --branch main
```

**مشروع Cloudflare:** `miraj` · **حساب:** b78b62cb0dfd886b0eea19e52f3c6f06

## إعدادات لازم تتظبط في Cloudflare (مش في المستودع)

| النوع | الاسم | القيمة |
|---|---|---|
| KV (إنتاج) | `COUNTER` | `8d059917fe1948a399073cc4a3f60b75` |
| KV (preview) | `COUNTERS` | `8d059917fe1948a399073cc4a3f60b75` |
| KV (preview) | `REPORTS` | `8722810005864d57b69e767c8bf37e46` |
| متغير سري | `STATS_KEY` | في لوحة Cloudflare وفي الخزنة — **ممنوع يتكتب هنا** |
| متغير سري (preview) | `SITE_PASSWORD` | نفس الكلام |

## قواعد ممنوع تتكسر

1. **ممنوع أي توصيل Git بـCloudflare.** كل المشاريع Direct Upload، والنشر بـ`wrangler pages deploy` بس.
2. **ممنوع تنشر شجرة مفيهاش `site/_worker.js`.** النشر بيمسح كل `/api/*` وصفحات `/book/<id>` نهائيًا، والرجوع محتاج rollback من لوحة Cloudflare.
3. **ممنوع أي مفتاح أو سر في المستودع.** `STATS_KEY` و`SITE_PASSWORD` في لوحة Cloudflare والخزنة بس.
4. **غيّر `BUILD`/`V` في `sw.js` مع كل نشر** — وإلا الكاش القديم يفضل عند الزوار.
5. متلمسش مشاريع Cloudflare التانية.

## التحقق إن الشجرة سليمة

- `MANIFEST.sha256`: كل ملف ببصمته. أي ملف اتغيّر لازم يظهر هنا.
- `scripts/worker_check.mjs`: بيشغّل `_worker.js` على ملفات الشجرة نفسها (من غير نت) ويقارن ناتج صفحات الكتب بالإنتاج بايت ببايت.

## من فين الشجرة دي

اتنقلت من نشرة الإنتاج المثبّتة `4fe7c705` (2026-12-16) واتطابقت ملف بملف بالـsha256. التفاصيل في `HANDOVER.md`.
