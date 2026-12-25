/* التحديث يظهر على طول: service worker + فحص نسخة + أرقام من JSON.
   القيمة المكتوبة في الـHTML احتياطي لو الفيتش فشل. */
(function () {
  'use strict';
  var s = document.currentScript;
  var src = s && s.src ? s.src : '';
  var m = src.match(/^(https?:\/\/[^\/]+)(\/[^?]*\/)/);
  var base = m ? m[2] : '/';

  /* ١) service worker: طلبات التنقّل network-first جوه الملف */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {});
    });
  }

  /* ٢) فحص نسخة: لو الـbuild اتغير في نفس التاب، reload مرة واحدة */
  fetch(base + 'version.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (v) {
      if (!v || !v.build) return;
      var k = 'bld:' + base, seen = null;
      try { seen = sessionStorage.getItem(k); sessionStorage.setItem(k, v.build); } catch (e) { return; }
      if (seen && seen !== v.build) { try { location.reload(); } catch (e) {} }
    })
    .catch(function () {});

  /* ٣) الأرقام اللي بتتغير مع البناء */
  function ar(n) { try { return Number(n || 0).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  fetch(base + 'counts.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (c) {
      if (!c) return;
      var num = document.querySelector('.bc-num');
      if (num && typeof c.visible === 'number') num.textContent = ar(c.visible);
      var cells = document.querySelectorAll('.bc-grid b');
      if (cells[0] && typeof c.arabic_visible === 'number') cells[0].textContent = ar(c.arabic_visible);
      if (cells[1] && typeof c.other_language_visible === 'number') cells[1].textContent = ar(c.other_language_visible);
      var w = document.querySelectorAll('[data-count="works"]');
      for (var i = 0; i < w.length; i++) if (typeof c.works === 'number') w[i].textContent = ar(c.works);
      var g = document.querySelectorAll('[data-count="categories"]');
      for (var j = 0; j < g.length; j++) if (typeof c.categories === 'number') g[j].textContent = ar(c.categories);
    })
    .catch(function () {});
})();
