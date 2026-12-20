# VERIFY — قواعد النشر لمِعراج

**آخر تحديث: ٢٠ ديسمبر ٢٠٢٦، ٩:٣٥ م (القاهرة)**

## ناشر واحد فقط: push على `main`

- النشر على مِعراج = **push على فرع `main` في `samisaleh875-ai/miraj`**.
- الورك فلو: `.github/workflows/deploy.yml` — بيشتغل لما يتغيّر أي حاجة تحت `site/**` أو `scripts/gen_home_ssr.py`.
- الخطوات: `scripts/gen_home_ssr.py` ← استثناء `_routes.json` و`_worker.js` و`site/site` و`functions` ← `wrangler pages deploy site --project-name miraj --branch main`.
- **اسم المشروع `miraj` — الهوست `miraj-7ng.pages.dev` مش اسم مشروع.**

## الـpoller متوقف

- `deploy-miraj` في مستودع `miraj-deploy` **معطّل نهائيًا**. مفيش ناشر تاني بالتوازي.
- سبب الإيقاف: الـcron كان بيتأخر أو يسقط، فالشغل كان يفضل على الأرض ساعات من غير ما حد يعرف.

## قواعد ثابتة

- **ممنوع** دفع ملفات `_worker.js` أو `_routes.json` catch-all أو النسخة المتداخلة `site/site` للشجرة المنشورة.
- **ممنوع** تعطيل الورك فلو. أي تعارض في النشر يتبلّغ، والورك فلو يفضل شغال.
- أي تغيير في المستودع لازم يتنشر — لو الـrun فشل، الفشل بيبان في تبويب Actions.
