/* وِثاق — وضع «سهرة» مريح للعين: تباين أهدى وألوان دافية. محفوظ على جهاز الزائر. */
(function () {
  'use strict';
  var K = 'wq_theme';
  var root = document.documentElement;
  var lang = (root.lang || 'ar').slice(0, 2);
  var T = {
    ar: ['وضع مريح للعين', 'رجّع الوضع الداكن'],
    en: ['Comfort mode', 'Back to dark'],
    fr: ['Mode confort', 'Retour au sombre'],
    es: ['Modo confort', 'Volver a oscuro'],
    de: ['Augenmodus', 'Zurück zu dunkel'],
    tr: ['Rahat mod', 'Koyu moda dön'],
    ur: ['آنکھوں کے لیے آرام دہ موڈ', 'ڈارک موڈ'],
    id: ['Mode nyaman', 'Kembali gelap'],
    ru: ['Щадящий режим', 'Тёмный режим']
  }[lang] || ['وضع مريح للعين', 'رجّع الوضع الداكن'];

  function saved() { try { return localStorage.getItem(K) || ''; } catch (e) { return ''; } }
  function set(t) {
    if (t === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    try { localStorage.setItem(K, t || ''); } catch (e) {}
    var mc = document.querySelector('meta[name="theme-color"]');
    if (mc) mc.setAttribute('content', t === 'dark' ? '#0b1d27' : '#fbf8f1');
    var b = document.getElementById('wq-theme-btn');
    if (b) {
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      b.title = t === 'dark' ? T[1] : T[0];
      b.querySelector('svg').style.opacity = t === 'dark' ? '.55' : '1';
    }
  }

  function inject() { /* removed: the site's own theme button is gone; the accessibility panel is the single control */ }

  if (saved() === 'night' || saved() === 'dark') root.setAttribute('data-theme', 'dark');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { inject(); set(saved()); });
  else { inject(); set(saved()); }
})();