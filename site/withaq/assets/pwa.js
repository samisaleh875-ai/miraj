/* وِثاق — تثبيت الموقع كتطبيق + فتح من غير نت + تتبّع «آخر حاجة فتحتها» */
(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  /* آخر فيلم اتفتح: بيتسجّل من أي مكان في الموقع، وأدوات وِثاق بتقترح «كمّل من هنا» */
  var KEY = 'wq_last_v1';
  var RE = /(?:library\.html\?v=|youtube\.com\/watch\?v=|youtu\.be\/|youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})/;

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var m = href.match(RE);
    if (!m) return;
    var card = a.closest('.card, .lib-card, .pk-card, .pl-item, .mylist-item, .arch-card, .top-card');
    var t = '';
    if (card) {
      var h = card.querySelector('h3, h4, .pl-txt strong, .path-tt strong');
      if (h) t = h.textContent.trim();
    }
    if (!t) t = (a.getAttribute('title') || a.getAttribute('aria-label') || '').trim();
    try {
      localStorage.setItem(KEY, JSON.stringify({ yt: m[1], t: t.slice(0, 140), href: href, ts: Date.now() }));
    } catch (err) {}
  }, true);

  window.WQ_LAST = function () {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!v || !v.yt) return null;
      if (Date.now() - (v.ts || 0) > 30 * 24 * 3600 * 1000) return null;
      return v;
    } catch (e) { return null; }
  };
})();