/* مِعراج — عدّاد الزوار وتحميلات التطبيق + لوحة اللغة
   القراءة من خدمة العدّادات (site=miraj)، والكتابة مرة لكل جلسة + عند ضغط التحميل. */
(function () {
  'use strict';
  var SVC = 'https://sami-counters.samisaleh875.workers.dev';
  var SITE = 'miraj';
  var SS = 'mj_seen_v1', VIDK = 'mj_vid_v1';

  function vid() {
    try {
      var v = localStorage.getItem(VIDK);
      if (!v) { v = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem(VIDK, v); }
      return v;
    } catch (e) { return ''; }
  }
  function post(type) {
    var url = SVC + '/api/count?site=' + SITE + '&type=' + type + '&n=1&vid=' + encodeURIComponent(vid());
    try { fetch(url, { method: 'POST', keepalive: true, mode: 'cors' }).catch(function () {}); } catch (e) {}
  }

  // زيارة واحدة في الجلسة
  try {
    if (!sessionStorage.getItem(SS)) { sessionStorage.setItem(SS, '1'); post('view'); }
  } catch (e) { post('view'); }

  // ضغطة تحميل التطبيق
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[data-apk-download], a[href$=".apk"]') : null;
    if (a) post('download');
  }, true);

  // الأرقام
  function fmt(n) { try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function paint(d) {
    if (!d) return;
    var v = d.visits != null ? d.visits : d.views;
    var dl = d.dlTotal != null ? d.dlTotal : d.downloads;
    var a = document.querySelector('[data-counter="visits"]');
    var b = document.querySelector('[data-counter="downloads"]');
    if (a && v != null) a.textContent = fmt(v);
    if (b && dl != null) b.textContent = fmt(dl);
  }
  try {
    fetch(SVC + '/api/stats?site=' + SITE, { cache: 'no-store' })
      .then(function (r) { return r.json(); }).then(paint).catch(function () {});
  } catch (e) {}

  // لوحة اللغة
  var btn = document.getElementById('langBtn');
  var panel = document.getElementById('langPanel');
  if (btn && panel) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !panel.hasAttribute('hidden');
      if (open) { panel.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', 'false'); }
      else { panel.removeAttribute('hidden'); btn.setAttribute('aria-expanded', 'true'); }
    });
    document.addEventListener('click', function (ev) {
      if (!panel.hasAttribute('hidden') && !panel.contains(ev.target) && ev.target !== btn && !btn.contains(ev.target)) {
        panel.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();
