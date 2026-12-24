/* عدّاد الزوار والتحميلات — موسوعة الشطرنج
   الفكرة: الرقم بيترسم فورًا من نسخة ستاتيك مدمجة في الملف ده (مفيش أي طلب شبكة)،
   وبعدين نبضة واحدة بس في اليوم لكل زائر بتروح للعامل المشترك sami-counters (Durable Object)
   فترجّع الأرقام الحقيقية وتتخزن في المتصفح لبقية اليوم. يعني:
     - أول زيارة في اليوم: طلب واحد للزوار + طلب واحد لعدّاد التحميلات.
     - أي زيارة تانية في نفس اليوم: صفر طلبات.
     - كل ضغطة تحميل حقيقية (APK/كتاب): طلب واحد.
   ولو العامل وقع أو الحصة خلصت، الأرقام الستاتيك تفضل ظاهرة — العدّاد ما يختفيش أبدًا.
   مفيش أي سكربت أو خدمة طرف تالت. */
(function () {
  'use strict';

  var SITE = 'withaq';
  var BASE = 'https://sami-counters.samisaleh875.workers.dev/api/count';
  var VURL = BASE + '?site=' + SITE;
  var DURL = BASE + '?site=' + SITE + '-dl';
  var DEF = { v: null, t: null, dl: null };  /* مفيش أرقام احتياطية: الشريط مايظهرش غير لما يوصل رقم حقيقي */
  var LS = 'sc_counts_v1';
  var KEY = 'sc_internal';

  function day() {
    try { return new Date().toLocaleDateString('en-CA'); } catch (e) { return ''; }
  }
  function num(n) {
    var v = Number(n || 0) || 0;
    var s;
    try { s = v.toLocaleString('en-US'); } catch (e) { s = String(v); }
    try { if (lang() !== 'en') s = s.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); } catch (e2) {}
    return s;
  }
  function lang() {
    var l = '';
    try { l = (location.search.match(/[?&]lang=([a-zA-Z-]{2,5})/) || [])[1] || ''; } catch (e) {}
    if (!l) { try { l = localStorage.getItem('sc_lang') || ''; } catch (e) {} }
    if (!l) { try { l = document.documentElement.getAttribute('lang') || ''; } catch (e) {} }
    return String(l).slice(0, 2).toLowerCase() === 'en' ? 'en' : 'ar';
  }
  function hasFlag() {
    try { if (localStorage.getItem(KEY) === '1') return true; } catch (e) {}
    return document.cookie.indexOf('sc_internal=1') >= 0;
  }
  function setFlag(on) {
    try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {}
    try { document.cookie = KEY + '=' + (on ? '1' : '') + ';path=/;max-age=' + (on ? 31536000 : 0) + ';SameSite=Lax'; } catch (e) {}
  }
  (function () {
    var p = location.pathname.replace(/\/+$/, '') || '/';
    var q = location.search;
    if (/[?&](internal|owner|me)=1\b/.test(q) || p === '/admin' || p === '/vip-admin') setFlag(true);
    else if (/[?&](internal|owner|me)=0\b/.test(q)) setFlag(false);
  })();

  var BOT = /bot|crawl|spider|headless|puppeteer|playwright|selenium|phantom|lighthouse|pagespeed|pingdom|uptime|curl|wget|python|axios|node-fetch|go-http|okhttp|preview|facebookexternalhit|slackbot|telegrambot/i;

  var T = {
    ar: { v: 'زوار الموقع', t: 'اليوم', dl: 'تحميلات التطبيق' },
    en: { v: 'Site visitors', t: 'Today', dl: 'App downloads' }
  };

  var host = null;
  function box() {
    if (host && document.body.contains(host)) return host;
    var ex = document.getElementById('sami-counter');
    if (ex) { host = ex; try { host.classList.add('sami-counts'); } catch (e) {} return host; }
    var foot = document.querySelector('footer.site .wrap') || document.querySelector('footer .wrap') || document.querySelector('footer');
    if (!foot) return null;
    host = document.createElement('p');
    host.className = 'small muted sami-counts';
    host.style.display = 'none';
    host.setAttribute('dir', 'rtl');
    var st = document.createElement('style');
    st.textContent = '.sami-counts{font-size:14.5px;line-height:2;margin:10px 0 4px;opacity:1;letter-spacing:0}'
      + '.sami-counts b{font-weight:700;color:var(--gold,#e0b552);font-size:15px}'
      + '.sami-counts .sep{opacity:.4;margin:0 6px}'
      + '.sami-counts .lab{opacity:.92}';
    if (!document.getElementById('sami-counts-css')) {
      st.id = 'sami-counts-css';
      (document.head || document.documentElement).appendChild(st);
    }
    var note = foot.querySelector('.mt-note');
    if (note && note.parentNode === foot) foot.insertBefore(host, note.nextSibling);
    else foot.appendChild(host);
    return host;
  }

  function paint(d) {
    var el = box();
    if (!el) return;
    var L = T[lang()];
    var v = (d && typeof d.v === 'number') ? d.v : state.v; var t = (d && typeof d.t === 'number') ? d.t : state.t; var dl = (d && typeof d.dl === 'number') ? d.dl : state.dl; if (typeof v !== 'number' || typeof t !== 'number') { el.style.display = 'none'; return; }
    el.style.display = '';
    el.innerHTML = '';
    function part(label, val, first) {
      if (!first) {
        var s = document.createElement('span'); s.className = 'sep'; s.textContent = '·';
        el.appendChild(s);
      }
      var l = document.createElement('span'); l.className = 'lab'; l.textContent = label + ' ';
      var b = document.createElement('b'); b.textContent = num(val);
      el.appendChild(l); el.appendChild(b);
    }
    part(L.v, v, true);
    part(L.t, t, false);
    if (typeof dl === 'number') part(L.dl, dl, false);
    el.setAttribute('dir', lang() === 'en' ? 'ltr' : 'rtl');
  }

  var state = { v: DEF.v, t: DEF.t, dl: DEF.dl };

  function cacheGet() {
    try {
      var raw = localStorage.getItem(LS);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || o.d !== day()) return null;
      return o;
    } catch (e) { return null; }
  }
  function cacheSet() {
    try { localStorage.setItem(LS, JSON.stringify({ d: day(), v: state.v, t: state.t, dl: state.dl })); } catch (e) {}
  }

  function getJSON(url) {
    return fetch(url, { mode: 'cors', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function applyVisits(d) {
    if (!d || d.error) return;
    var real = (typeof d.real === 'number') ? d.real : (typeof d.views === 'number') ? d.views : null;
    if (real !== null) state.v = real;
    if (typeof d.today === 'number') state.t = d.today;
  }

  var TRY = 'sc_try_v1';
  function recentTry() {
    try { var t = Number(localStorage.getItem(TRY) || 0); return (Date.now() - t) < 300000; } catch (e) { return false; }
  }
  function markTry() { try { localStorage.setItem(TRY, String(Date.now())); } catch (e) {} }

  function run() {
    paint(state);
    var c = cacheGet();
    if (c) { state = { v: c.v, t: c.t, dl: c.dl }; paint(state); return; }
    var ua = navigator.userAgent || '';
    if (!ua || ua.length < 20 || navigator.webdriver || BOT.test(ua)) return;
    if (recentTry()) return;
    markTry();

    var internal = hasFlag();
    var vq = internal ? VURL + '&internal=1' : VURL + '&hit=1';
    var pending = 2;
    function done() {
      pending--;
      if (pending <= 0) { paint(state); cacheSet(); }
    }
    getJSON(vq).then(function (d) { applyVisits(d); done(); }, done);
    getJSON(DURL + (internal ? '&internal=1' : '')).then(function (d) {
      if (d && !d.error) {
        var n = (typeof d.downloads === 'number') ? d.downloads : (typeof d.total === 'number' ? d.total : null);
        if (n !== null) state.dl = n;
      }
      done();
    }, done);
  }

  /* عدّاد التحميلات: بيتحسب على ضغطة التحميل الحقيقية (ملف)، مش على فتح صفحة التحميل */
  var FILE_RE = /\.(apk|pdf|epub|mobi|zip|rar|exe|dmg|msi)(\?|#|$)/i;
  function countDownload(a) {
    var h = a.getAttribute('href') || a.getAttribute('data-href') || '';
    if (!FILE_RE.test(h)) return;
    var f = h.split('?')[0].split('#')[0].split('/').pop() || 'file';
    f = f.toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40);
    try { if (sessionStorage.getItem('sc_dl_' + f) === '1') return; sessionStorage.setItem('sc_dl_' + f, '1'); } catch (e) {}
    state.dl = (Number(state.dl) || 0) + 1;
    paint(state);
    try {
      var q = DURL + '&hit=1&type=download&f=' + encodeURIComponent(f);
      if (navigator.sendBeacon) navigator.sendBeacon(q); else fetch(q, { mode: 'cors', cache: 'no-store', keepalive: true });
    } catch (e) {}
    cacheSet();
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href],a[data-href]') : null;
    if (!a) return;
    if (a.hasAttribute('data-count-download') || a.hasAttribute('download') || FILE_RE.test(a.getAttribute('href') || '')) countDownload(a);
  }, true);

  function start() {
    try { run(); } catch (e) { try { paint(state); } catch (e2) {} }
  }
  var _tries = 0;
  function retry() {
    if (box()) { try { paint(state); } catch (e) {} return; }
    if (++_tries > 25) return;
    setTimeout(retry, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { start(); retry(); });
  else { start(); retry(); }
  window.addEventListener('load', function () { try { paint(state); } catch (e) {} });
  try {
    new MutationObserver(function () { try { paint(state); } catch (e) {} })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
})();

try{setInterval(function(){try{localStorage.removeItem(LS)}catch(e){}run();},600000);}catch(e){}