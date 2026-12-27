/* التحديث يظهر على طول: service worker (نسخة جديدة + updateViaCache none) + فحص نسخة + أرقام من JSON */
(function () {
  'use strict';
  var s = document.currentScript;
  var src = s && s.src ? s.src : '';
  var m = src.match(/^(https?:\/\/[^\/]+)(\/[^?]*\/)/);
  var base = m ? m[2] : '/';

  /* ١) مفيش service worker — اتشال بقرار ٢٥ ديسمبر: التحديث يظهر على طول */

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
      /* ٢٦ ديسمبر ٢٠٢٦ — الرقم الكبير = اللي الزائر يقدر يفتحه فعلًا (readable)، مش كل سجل عندنا.
         وكل الأرقام دي بتتحسب في scripts/rebuild_index.py --counts-only من الفهرس + readable-ids. */
      var num = document.querySelector('.bc-num');
      if (num && typeof c.readable === 'number') num.textContent = ar(c.readable);
      /* ٢٧ ديسمبر ٢٠٢٦: كل رقم جنبه وحدة تعريفه — «كتاب تقرأه دلوقتي» مش «كتاب». */
      var lbl = document.querySelector('.bc-label');
      if (lbl) lbl.textContent = 'كتاب تقرأه دلوقتي';
      var worksEl = document.getElementById('bcWorks'), dupEl = document.getElementById('bcDup');
      var allEl = document.getElementById('bcAll');
      if (worksEl && typeof c.works_visible === 'number') worksEl.textContent = ar(c.works_visible);
      if (dupEl && typeof c.duplicate_surplus === 'number') dupEl.textContent = ar(c.duplicate_surplus);
      else if (dupEl && typeof c.visible === 'number' && typeof c.works_visible === 'number') dupEl.textContent = ar(c.visible - c.works_visible);
      if (allEl && typeof c.visible === 'number') allEl.textContent = ar(c.visible);
      /* الرقم الكبير بقى هو نفسه «متاح للقراءة»، فالسطر المكرر بيتشال */
      var rd = document.querySelector('.bc-read');
      if (rd) rd.style.display = 'none';
      var cells = document.querySelectorAll('.bc-grid b');
      /* «أقسام» = عدد كروت الأقسام المعروضة على الصفحة نفسها، مش مفتاح في الملف */
      var shownCats = document.querySelectorAll('.catcard').length;
      var catsN = shownCats || null;
      var vals = [c.arabic_readable, c.other_language_readable, catsN];
      for (var i = 0; i < cells.length && i < vals.length; i++) {
        if (typeof vals[i] === 'number') cells[i].textContent = ar(vals[i]);
      }
      /* شريط الفوتر = أرقام المكتبة بالسجل — مش نفس أرقام «تقرأه دلوقتي» مكررة */
      var sb = document.querySelectorAll('.statbar b');
      var svals = [c.arabic_visible, c.other_language_visible, catsN];
      for (var s1 = 0; s1 < sb.length && s1 < svals.length; s1++) {
        if (typeof svals[s1] === 'number') sb[s1].textContent = ar(svals[s1]);
      }
      var w = document.querySelectorAll('[data-count="works"]');
      for (var a = 0; a < w.length; a++) if (typeof c.works === 'number') w[a].textContent = ar(c.works);
      var g = document.querySelectorAll('[data-count="categories"]');
      for (var b2 = 0; b2 < g.length; b2++) if (catsN) g[b2].textContent = ar(catsN);

      /* أرقام الأقسام: كلها من category_counts في counts.json — مفيش رقم قسم مكتوب في الكود */
      var cc = c.category_counts || null;
      if (cc) {
        window.MIRAJ_CATCOUNT = cc;
        var cards = document.querySelectorAll('.catcard[href*="/cat/"]');
        for (var k = 0; k < cards.length; k++) {
          var mm = (cards[k].getAttribute('href') || '').match(/\/cat\/([A-Za-z0-9_\-]+)/);
          if (!mm) continue;
          var cnt = cc[mm[1]];
          if (typeof cnt !== 'number') continue;
          var el = cards[k].querySelector('.n');
          if (el) el.textContent = ar(cnt) + ' كتابًا';
        }
      }
    })
    .catch(function () {});

  /* ٤) وِثاق بس (٢٥ ديسمبر): شريط التمرير الجانبي stdBar كان بيدخل على حافة الهيدر.
     هنا بنقيس ارتفاع الهيدر ونخلي الشريط يبدأ تحته — مش بيأثر على أي صفحة تانية
     لأن الشرط وجود stdHeader و stdBar مع بعض. */
  (function () {
    var h = document.getElementById('stdHeader');
    var bar = document.getElementById('stdBar');
    if (!h || !bar) return;
    var st = document.createElement('style');
    st.id = 'mj-stdbar-fix';
    st.textContent = '#stdBar{top:var(--stdhdr-h,56px)!important}';
    (document.head || document.documentElement).appendChild(st);
    function set() {
      var v = Math.round(h.getBoundingClientRect().height);
      if (v > 0) document.documentElement.style.setProperty('--stdhdr-h', v + 'px');
    }
    set();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', set);
    addEventListener('load', set);
    addEventListener('resize', set);
    setTimeout(set, 600);
    setTimeout(set, 1800);
  })();
})();
