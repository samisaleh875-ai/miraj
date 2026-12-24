/* وثاق — عامل خدمة: يجعل التطبيق قابلاً للتثبيت ويفتحه بدون إنترنت.
   «الشبكة أولاً» دائماً: عند الاتصال تُحمَّل أحدث نسخة فوراً، والنسخة المحفوظة تُستخدم فقط عند انقطاع الإنترنت.
   لا يتعامل أبداً مع طلبات قاعدة البيانات (نطاقات أخرى) ولا ملف الإعداد. */
var CACHE = "mq-app-17";
self.addEventListener("install", function () { self.skipWaiting() });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("mq-app-") === 0 && k !== CACHE }).map(function (k) { return caches.delete(k) })) })
    .then(function () { return self.clients.claim() }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== self.location.origin) return;
  if (/(^|\/)(config|nexus-config|hub-config|withaq-config)\.js$/.test(u.pathname)) return;   // الإعداد يُقرأ من الشبكة دائماً
  var key = r.mode === "navigate" ? new Request(u.origin + u.pathname) : r;    // صفحة واحدة بغض النظر عن ?t=
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok && res.type === "basic") { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(key, cp) }) }
    return res;
  }).catch(function () {
    return caches.match(key).then(function (hit) {
      if (hit) return hit;
      if (r.mode !== "navigate") return Response.error();
      return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>وثاق</title>' +
        '<body style="font:16px system-ui;display:grid;place-items:center;min-height:90vh;text-align:center;color:#333" dir="rtl"><div><h2>لا يوجد اتصال بالإنترنت</h2><p>تحقق من الاتصال ثم أعد المحاولة.</p>' +
        '<button onclick="location.reload()" style="font:inherit;padding:10px 20px;border-radius:10px;border:1px solid #ccc;background:#fff">إعادة المحاولة</button></div>',
        { headers: { "Content-Type": "text/html; charset=utf-8" } });
    });
  }));
});

