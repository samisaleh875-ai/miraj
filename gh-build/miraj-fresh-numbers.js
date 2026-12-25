/* التحديث يظهر على طول: service worker (نسخة جديدة + updateViaCache none) + فحص نسخة + أرقام من JSON */
(function () {
  'use strict';
  var s = document.currentScript;
  var src = s && s.src ? s.src : '';
  var m = src.match(/^(https?:\/\/[^\/]+)(\/[^?]*\/)/);
  var base = m ? m[2] : '/';

  /* ١) service worker: نسخة جديدة باسم مختلف عشان تحل محل أي نسخة قديمة مثبّتة على جهاز الزائر */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      var opts = { scope: base, updateViaCache: 'none' };
      navigator.serviceWorker.register(base + 'sw-v2.js', opts).then(function (r) {
        try { r.update(); } catch (e) {}
      }).catch(function () {
        navigator.serviceWorker.register(base + 'sw.js', opts).catch(function () {});
      });
    });
  }

  /* ٢) فحص نسخة: لو الـbuild اتغير، reload مرة واحدة */
  function checkVersion() {
    fetch(base + 'version.json?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (v) {
        if (!v || !v.build) return;
        var k = 'bld:' + base, seen = null;
        try { seen = sessionStorage.getItem(k); sessionStorage.setItem(k, v.build); } catch (e) { return; }
        if (seen && seen !== v.build) { try { location.reload(); } catch (e) {} }
      })
      .catch(function () {});
  }
  checkVersion();

  /* ٣) الأرقام كلها من مصدر واحد */
  function ar(n) { try { return Number(n || 0).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  fetch(base + 'counts.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (c) {
      if (!c) return;
      var num = document.querySelector('.bc-num');
      if (num && typeof c.visible === 'number') num.textContent = ar(c.visible);
      var cells = document.querySelectorAll('.bc-grid b');
      var vals = [c.arabic_visible, c.other_language_visible, c.works, c.categories];
      for (var i = 0; i < cells.length && i < vals.length; i++) {
        if (typeof vals[i] === 'number') cells[i].textContent = ar(vals[i]);
      }
      var w = document.querySelectorAll('[data-count="works"]');
      for (var a = 0; a < w.length; a++) if (typeof c.works === 'number') w[a].textContent = ar(c.works);
      var g = document.querySelectorAll('[data-count="categories"]');
      for (var b2 = 0; b2 < g.length; b2++) if (typeof c.categories === 'number') g[b2].textContent = ar(c.categories);
    })
    .catch(function () {});
})();
