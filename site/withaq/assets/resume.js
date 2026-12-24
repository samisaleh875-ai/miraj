/* وِثاق — «كمّل اللي بدأت» + سجل المشاهدة.
   ملف مستقل: بيشتغل لوحده على صفحة الفيلم وصفحة «قائمتي».
   كل حاجة محفوظة على جهاز الزائر وحده (localStorage)، ومفيش أي طلب خارجي. */
(function () {
  'use strict';
  var HKEY = 'wq_hist_v1', MAX = 60, SAVE_EVERY = 5000;
  var lang = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
  var T = {
    ar: { recent: 'شاهدت مؤخرًا', resume: 'كمّل من', fromStart: 'ابدأ من الأول', watched: 'شاهدت', of: 'من', empty: '', clear: 'امسح السجل', mark: 'علّم إنك خلصت' },
    en: { recent: 'Recently watched', resume: 'Resume from', fromStart: 'Start over', watched: 'Watched', of: 'of', empty: '', clear: 'Clear history', mark: 'Mark as finished' },
    fr: { recent: 'Vus récemment', resume: 'Reprendre à', fromStart: 'Recommencer', watched: 'Vu', of: 'sur', empty: '', clear: "Effacer l'historique", mark: 'Marquer comme terminé' },
    es: { recent: 'Vistos recientemente', resume: 'Continuar desde', fromStart: 'Empezar de nuevo', watched: 'Visto', of: 'de', empty: '', clear: 'Borrar historial', mark: 'Marcar como visto' },
    de: { recent: 'Zuletzt gesehen', resume: 'Weiter ab', fromStart: 'Von vorne', watched: 'Gesehen', of: 'von', empty: '', clear: 'Verlauf löschen', mark: 'Als gesehen markieren' },
    tr: { recent: 'Son izlenenler', resume: 'Devam et', fromStart: 'Baştan başla', watched: 'İzlendi', of: '/', empty: '', clear: 'Geçmişi sil', mark: 'Bitti olarak işaretle' },
    ur: { recent: 'حال ہی میں دیکھی گئیں', resume: 'جاری رکھیں', fromStart: 'شروع سے', watched: 'دیکھا', of: 'میں سے', empty: '', clear: 'تاریخ صاف کریں', mark: 'مکمل نشان زد کریں' },
    id: { recent: 'Baru ditonton', resume: 'Lanjutkan dari', fromStart: 'Mulai dari awal', watched: 'Ditonton', of: 'dari', empty: '', clear: 'Hapus riwayat', mark: 'Tandai selesai' },
    ru: { recent: 'Недавно просмотренные', resume: 'Продолжить с', fromStart: 'Сначала', watched: 'Просмотрено', of: 'из', empty: '', clear: 'Очистить историю', mark: 'Отметить как просмотренное' }
  };
  var t = T[lang] || T.ar;

  function read() {
    try { var v = JSON.parse(localStorage.getItem(HKEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function write(a) { try { localStorage.setItem(HKEY, JSON.stringify(a.slice(0, MAX))); } catch (e) {} }
  function docs() { var d = window.WITHAQ_DOCS || []; return d.length ? d : (window.WQ_ALL || []); }
  function archList() { return window.WITHAQ_ARCHIVE || []; }
  function archBySlug(slug) { var a = archList(), i; for (i = 0; i < a.length; i++) if (a[i] && a[i].slug === slug) return a[i]; return null; }
  function isArch(id) { return String(id).indexOf('arch:') === 0; }
  function byId(id) { var a = docs(), i; for (i = 0; i < a.length; i++) if (a[i] && a[i].id === id) return a[i]; var b = window.WQ_ALL || []; for (i = 0; i < b.length; i++) if (b[i] && b[i].id === id) return b[i]; return null; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function mmss(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return h ? (h + ':' + p(m) + ':' + p(s)) : (m + ':' + p(s));
  }

  /* ---- السجل ---- */
  function touch(id, pos, dur, done) {
    if (!id) return;
    var a = read(), i, e = null;
    for (i = 0; i < a.length; i++) if (a[i].id === id) { e = a[i]; break; }
    if (!e) { e = { id: id, t: 0, d: 0, at: 0, done: false }; a.unshift(e); }
    if (pos && pos > (e.t || 0)) e.t = Math.round(pos);
    if (dur && dur > 0) e.d = Math.round(dur);
    if (done) { e.done = true; e.t = e.d || e.t; }
    e.at = Date.now();
    a.sort(function (x, y) { return (y.at || 0) - (x.at || 0); });
    write(a);
  }

  function card(e) {
    if (isArch(e.id)) {
      var x = archBySlug(e.id.slice(5));
      if (!x) return '';
      var pctA = (e.d && e.t) ? Math.min(100, Math.round(e.t / e.d * 100)) : 0;
      var en = (document.documentElement.lang || 'ar').slice(0, 2) !== 'ar';
      var hrefA = (en ? '/en/film/' : '/film/') + x.slug;
      return '<a class="card wq-rec" href="' + hrefA + '">'
        + '<div class="thumb"><img loading="lazy" src="' + esc(x.poster) + '" alt="' + esc(en ? (x.tEn || x.t) : x.t) + '">'
        + '<span class="dur">' + (e.d ? mmss(e.d) : '') + '</span><span class="play"><span>▶</span></span>'
        + (pctA ? '<span class="wq-bar"><i style="width:' + pctA + '%"></i></span>' : '')
        + '</div><div class="body"><span class="cat">' + esc((en ? 'Free Archive' : 'الأرشيف الحر')) + '</span>'
        + '<h3>' + esc(en ? (x.tEn || x.t) : x.t) + '</h3>'
        + '<span class="src">' + (e.done ? '✓ ' + esc(t.watched) : (e.t ? esc(t.watched) + ' ' + mmss(e.t) + (e.d ? ' ' + esc(t.of) + ' ' + mmss(e.d) : '') : '')) + '</span></div></a>';
    }
    var d = byId(e.id);
    if (!d) return '';
    var c = window.WITHAQ_CAT ? window.WITHAQ_CAT(d.cat) : null;
    var TR = (window.WITHAQ_LANG && window.WITHAQ_LANG.docs && window.WITHAQ_LANG.docs[d.id]) || {};
    var title = TR.t || d.title;
    var thumb = ''; try { thumb = (window.WQ_THUMB ? window.WQ_THUMB(d) : window.WITHAQ_THUMB(d)) || ''; } catch (e) { thumb = ''; }
    var href = d.lib ? ('library.html?v=' + encodeURIComponent(d.yt)) : ('documentary.html?id=' + encodeURIComponent(d.id));
    var pct = (e.d && e.t) ? Math.min(100, Math.round(e.t / e.d * 100)) : 0;
    return '<a class="card wq-rec" href="' + href + '">'
      + '<div class="thumb"><img loading="lazy" src="' + thumb + '" alt="' + esc(title) + '">'
      + '<span class="dur">' + (e.d ? mmss(e.d) : '') + '</span><span class="play"><span>▶</span></span>'
      + (pct ? '<span class="wq-bar"><i style="width:' + pct + '%"></i></span>' : '')
      + '</div>'
      + '<div class="body"><span class="cat">' + (c ? c.icon + ' ' + esc(c.name) : '') + '</span>'
      + '<h3>' + esc(title) + '</h3>'
      + '<span class="src">' + (e.done ? '✓ ' + esc(t.watched) : (e.t ? esc(t.watched) + ' ' + mmss(e.t) + (e.d ? ' ' + esc(t.of) + ' ' + mmss(e.d) : '') : '')) + '</span></div></a>';
  }

  function style() {
    if (document.getElementById('wq-rec-css')) return;
    var s = document.createElement('style');
    s.id = 'wq-rec-css';
    s.textContent = '.wq-bar{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.25)}'
      + '.wq-bar i{display:block;height:100%;background:#e0b463}'
      + '.wq-recent-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:34px 0 14px;flex-wrap:wrap}'
      + '.wq-recent-head h2{margin:0;font-size:24px}'
      + '.wq-resume{margin:14px 0 0;padding:14px 16px;border:1px solid rgba(224,180,99,.45);border-radius:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}'
      + '.wq-resume p{margin:0;font-size:16px;opacity:.9}';
    document.head.appendChild(s);
  }

  /* ---- صفحة الفيلم ---- */
  function initDoc() {
    var id = new URLSearchParams(location.search).get('id');
    if (!id) return;
    style();
    /* الصفحة بتتبني بالجافاسكريبت، فبنستنى المشغّل يظهر */
    var tries = 0;
    var iv = setInterval(function () {
      if (document.querySelector('.player-box iframe')) { clearInterval(iv); wire(id); }
      else if (++tries > 60) clearInterval(iv);
    }, 200);
    if (document.querySelector('.player-box iframe')) { clearInterval(iv); wire(id); }
  }

  function wire(id) {
    var fr = document.querySelector('.player-box iframe');
    if (!fr || fr.getAttribute('data-wq-wired')) return;
    fr.setAttribute('data-wq-wired', '1');
    /* مبنلمسش src — الصفحة بتحط enablejsapi من الأصل، وتغييره بعد التحميل بيعيد تحميل المشغل */
    var origin = 'https://www.youtube-nocookie.com';
    function post(m) { try { fr.contentWindow.postMessage(JSON.stringify(m), origin); } catch (e) {} }
    function listen() { post({ event: 'listening', id: 1, channel: 'widget' }); }
    fr.addEventListener('load', listen);
    listen(); setTimeout(listen, 800); setTimeout(listen, 2000); setTimeout(listen, 4000);

    var last = 0, lastSave = 0, gotMsg = false, api = null, upgTried = false;
    function saveFrom(c, dur) {
      if (typeof c !== 'number' || c <= 3) return;
      last = c;
      var now = Date.now();
      if (now - lastSave > SAVE_EVERY) { lastSave = now; touch(id, c, dur || 0); }
    }
    window.addEventListener('message', function (ev) {
      if (ev.origin !== origin) return;
      var d;
      try { d = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data; } catch (err) { return; }
      if (!d || (d.event !== 'infoDelivery' && d.event !== 'initialDelivery') || !d.info) return;
      gotMsg = true;
      saveFrom(d.info.currentTime, typeof d.info.duration === 'number' ? d.info.duration : 0);
    });
    window.addEventListener('pagehide', function () { if (last > 3) touch(id, last, 0); });
    /* مسار احتياطي ١: نسأل المشغل الوقت كل ٥ ثواني (نفس قناة الـpostMessage) */
    setInterval(function () { post({ event: 'command', func: 'getCurrentTime', args: [], id: 1, channel: 'widget' }); }, 5000);

    /* مسار احتياطي ٢: لو المشغل مردّش خالص على postMessage، نربطه بـYouTube IFrame API
       ونقرأ الوقت من الـAPI نفسه. مش بنعمل ده غير لما المسار الأول يفشل، عشان مبنعملش
       إعادة تحميل للمشغل من غير داعي. */
    function poll() {
      if (!api || typeof api.getCurrentTime !== 'function') return;
      try { saveFrom(api.getCurrentTime(), api.getDuration()); } catch (e) {}
    }
    function attach() {
      if (api || !window.YT || !window.YT.Player) return;
      var el = document.querySelector('.player-box iframe');
      if (!el) return;
      var m = /\/embed\/([A-Za-z0-9_-]{6,15})/.exec(el.getAttribute('src') || '');
      if (!m) return;
      /* لازم مشغل جديد بإيد الـAPI: الإطار القديم اتعمل عليه listening خلاص، فالـAPI
         بيرد عليه alreadyInitialized ومبيقدرش يقرا منه الوقت. فبنستبدل الإطار بواحد
         الـAPI بيملكه، وبناخد نفس المقاس والخصائص. */
      var box = el.getBoundingClientRect();
      var holder = document.createElement('div');
      holder.className = 'wq-yt-holder';
      var hh = Math.round(box.height || 0);
      holder.style.cssText = 'width:100%;' + (hh >= 120 ? 'height:' + hh + 'px;' : 'aspect-ratio:16/9;') + 'background:#000';
      el.parentNode.replaceChild(holder, el);
      try {
        api = new window.YT.Player(holder, {
          videoId: m[1],
          playerVars: { rel: 0, origin: location.origin, playsinline: 1 },
          events: { onReady: poll, onStateChange: poll }
        });
        window.__wqYT = api;
      } catch (e) { api = null; return; }
      var iv = setInterval(function () {
        var f = document.querySelector('.wq-yt-holder iframe');
        if (f) {
          clearInterval(iv);
          f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
          f.setAttribute('allowfullscreen', '');
          f.style.width = '100%';
          f.style.height = '100%';
          f.style.border = '0';
        }
      }, 300);
      setInterval(poll, 4000);
    }
    function upgrade() {
      if (upgTried) return;
      upgTried = true;
      if (window.YT && window.YT.Player) { attach(); return; }
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prev === 'function') { try { prev(); } catch (e) {} }
        attach();
      };
      var s = document.querySelector('script[data-wq-ytapi]');
      if (!s) {
        s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.setAttribute('data-wq-ytapi', '1');
        document.head.appendChild(s);
      }
    }
    /* بنرفع المشغل على الـAPI على طول: مسار postMessage مش بيرجّع الوقت، فالسجل ما بيكملش. */
    upgrade();

    /* زر «كمّل من …» + زر «ابدأ من الأول» */
    var box = document.querySelector('.doc-actions');
    if (!box) return;
    var mine = null, a = read(), i;
    for (i = 0; i < a.length; i++) if (a[i].id === id) { mine = a[i]; break; }
    if (!mine || !mine.t || mine.t < 30) return;
    if (mine.d && mine.t > mine.d - 60) return;
    var wrap = document.createElement('div');
    wrap.className = 'wq-resume';
    wrap.innerHTML = '<p>' + esc(t.watched) + ' ' + mmss(mine.t) + (mine.d ? ' ' + esc(t.of) + ' ' + mmss(mine.d) : '') + '</p>'
      + '<button type="button" class="btn btn-gold" data-wq="resume">▶ ' + esc(t.resume) + ' ' + mmss(mine.t) + '</button>'
      + '<button type="button" class="btn btn-ghost" data-wq="restart">' + esc(t.fromStart) + '</button>';
    box.parentNode.insertBefore(wrap, box.nextSibling);
    wrap.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-wq]');
      if (!b) return;
      var start = Math.floor(b.getAttribute('data-wq') === 'resume' ? Math.max(0, mine.t - 5) : 0);
      var usedApi = false;
      if (api && typeof api.seekTo === 'function') {
        try { api.seekTo(start, true); api.playVideo(); usedApi = true; } catch (e) { usedApi = false; }
      }
      if (!usedApi) {
        post({ event: 'command', func: 'seekTo', args: [start, true], id: 1, channel: 'widget' });
        post({ event: 'command', func: 'playVideo', args: [], id: 1, channel: 'widget' });
      } else {
        /* المشغل ساعات بيبلع playVideo لو جت قبل ما يخلص القفزة، فبنعيد المحاولة مرتين */
        [700, 2000].forEach(function (ms) {
          setTimeout(function () {
            try { if (api.getPlayerState() !== 1) api.playVideo(); } catch (e) {}
          }, ms);
        });
      }
      wrap.style.display = 'none';
      listen();
    });
  }

  /* ---- صفحة «قائمتي» ---- */
  function initRecent() {
    var grid = document.getElementById('mylist-grid');
    if (!grid || !grid.parentNode) return;
    style();
    /* الداتا بتوصل متأخرة على الصفحة دي، فبنستنى لحد ما تبقى موجودة قبل الرسم */
    if (!docs().length) {
      var tries = 0;
      var iv = setInterval(function () {
        if (docs().length) { clearInterval(iv); initRecent(); }
        else if (++tries > 40) clearInterval(iv);
      }, 300);
      return;
    }
    var oldHead = document.querySelector('.wq-recent-head');
    if (oldHead) oldHead.remove();
    var oldGrid = document.getElementById('wq-recent');
    if (oldGrid) oldGrid.remove();
    var items = read(), html = [], i;
    for (i = 0; i < items.length && html.length < 12; i++) { var c = card(items[i]); if (c) html.push(c); }
    var head = document.createElement('div');
    head.className = 'wq-recent-head';
    head.innerHTML = '<h2>' + esc(t.recent) + '</h2>' + (html.length ? '<button type="button" class="btn btn-ghost" id="wq-hist-clear">' + esc(t.clear) + '</button>' : '');
    var g = document.createElement('div');
    g.className = 'grid';
    g.id = 'wq-recent';
    g.innerHTML = html.join('');
    grid.parentNode.insertBefore(head, grid.nextSibling);
    grid.parentNode.insertBefore(g, head.nextSibling);
    var cb = document.getElementById('wq-hist-clear');
    if (cb) cb.addEventListener('click', function () { write([]); head.remove(); g.remove(); });
  }

  /* ---- صفحة فيلم الأرشيف (<video>) ---- */
  function initArchFilm() {
    var slug = (location.pathname.match(/\/film\/([^\/?#]+)/) || [])[1];
    if (!slug) return;
    var id = 'arch:' + slug;
    style();
    var v = null, tries = 0;
    var iv = setInterval(function () {
      v = document.querySelector('video');
      if (v) { clearInterval(iv); wireVideo(id, v); }
      else if (++tries > 60) clearInterval(iv);
    }, 200);
  }

  function wireVideo(id, v) {
    var lastSave = 0;
    function save(force) {
      var now = Date.now();
      if (!force && now - lastSave < SAVE_EVERY) return;
      lastSave = now;
      var ct = v.currentTime || 0, dur = v.duration || 0;
      if (ct > 3) touch(id, ct, dur > 0 ? dur : 0);
    }
    v.addEventListener('timeupdate', function () { save(false); });
    v.addEventListener('pause', function () { save(true); });
    window.addEventListener('pagehide', function () { save(true); });
    v.addEventListener('loadedmetadata', function () {
      var a = read(), mine = null, i;
      for (i = 0; i < a.length; i++) if (a[i].id === id) { mine = a[i]; break; }
      if (!mine || !mine.t || mine.t < 30) return;
      if (mine.d && mine.t > mine.d - 60) return;
      var wrap = document.createElement('div');
      wrap.className = 'wq-resume';
      wrap.innerHTML = '<p>' + esc(t.watched) + ' ' + mmss(mine.t) + (mine.d ? ' ' + esc(t.of) + ' ' + mmss(mine.d) : '') + '</p>'
        + '<button type="button" class="btn btn-gold" data-wq="resume">▶ ' + esc(t.resume) + ' ' + mmss(mine.t) + '</button>'
        + '<button type="button" class="btn btn-ghost" data-wq="restart">' + esc(t.fromStart) + '</button>';
      var host = v.closest('.player-box') || v.parentNode;
      host.parentNode.insertBefore(wrap, host.nextSibling);
      wrap.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-wq]');
        if (!b) return;
        v.currentTime = b.getAttribute('data-wq') === 'resume' ? Math.max(0, mine.t - 5) : 0;
        try { v.play(); } catch (e) {}
        wrap.style.display = 'none';
      });
    });
  }

  function boot() {
    var page = document.body.getAttribute('data-page');
    if (page === 'docs') initDoc();
    else if (page === 'mylist') initRecent();
    else if (page === 'archive-film' || /\/film\//.test(location.pathname)) initArchFilm();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.WQ_RESUME = { history: read, touch: touch, renderRecent: initRecent };
  if (window.__withaqReinit) { var _r = window.__withaqReinit; window.__withaqReinit = function(){ try{ _r(); }catch(e){} initRecent(); }; }
  else { window.__withaqReinit = function(){ initRecent(); }; }
})();
