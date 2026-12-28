/* فحص نسخة الموقع عند التحميل — ٢٥ ديسمبر ٢٠٢٦
   GitHub Pages بيبعت cache-control: max-age=600 على HTML نفسه، فالمتصفح بيعرض نسخة قديمة ١٠ دقايق.
   السكربت بياخد مساره من مكانه هو (currentScript) فيشتغل في أي موقع من غير تعديل،
   ويقارن بصمة الصفحة بملف build.json المجاور (no-store) ويعمل reload مرة واحدة لو فيه أحدث. */
(function () {
  'use strict';
  var s = document.currentScript;
  var m = document.querySelector('meta[name="build"]');
  var cur = m && m.getAttribute('content');
  if (!cur || !s || !s.src) return;
  var url = s.src.replace(/fresh-check\.js(\?.*)?$/, 'build.json') + '?t=' + Date.now();
  fetch(url, { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j || !j.build || j.build === cur) return;
      var k = 'fresh.reloaded.' + j.build;
      try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) {}
      location.reload();
    })
    .catch(function () {});
})();

/* miraj-path-test: edit to an EXISTING file */
