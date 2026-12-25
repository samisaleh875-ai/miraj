/* أرقام المكتبة من counts.json وقت فتح الصفحة — القيمة اللي في الـHTML احتياطي بس.
   ?v=Date.now() عشان الكاش ما يخليش الرقم قديم. */
(function () {
  'use strict';
  function ar(n) { try { return Number(n || 0).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function apply(c) {
    if (!c) return;
    var num = document.querySelector('.bc-num');
    if (num && typeof c.visible === 'number') num.textContent = ar(c.visible);
    var cells = document.querySelectorAll('.bc-grid b');
    if (cells[0] && typeof c.arabic_visible === 'number') cells[0].textContent = ar(c.arabic_visible);
    if (cells[1] && typeof c.other_language_visible === 'number') cells[1].textContent = ar(c.other_language_visible);
    var works = document.querySelectorAll('[data-count="works"]');
    for (var i = 0; i < works.length; i++) if (typeof c.works === 'number') works[i].textContent = ar(c.works);
    var cats = document.querySelectorAll('[data-count="categories"]');
    for (var j = 0; j < cats.length; j++) if (typeof c.categories === 'number') cats[j].textContent = ar(c.categories);
  }
  function run() {
    fetch('/miraj/counts.json?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(apply)
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
