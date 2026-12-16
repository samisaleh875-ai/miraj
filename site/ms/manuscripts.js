/* قسم المخطوطات العربية — Gallica/BnF
   يعتمد على manuscripts.json فقط. لا مكتبات خارجية. */
(function () {
  'use strict';

  var IIIF = 'https://gallica.bnf.fr/iiif/ark:/12148/';
  var ARK = 'https://gallica.bnf.fr/ark:/12148/';
  var PAGE_SIZE = 60;

  var state = { all: [], filtered: [], shown: 0, current: null, page: 1 };

  var el = {
    q: document.getElementById('ms-q'),
    century: document.getElementById('ms-century'),
    sort: document.getElementById('ms-sort'),
    grid: document.getElementById('ms-grid'),
    count: document.getElementById('ms-count'),
    empty: document.getElementById('ms-empty'),
    more: document.getElementById('ms-more'),
    viewer: document.getElementById('ms-viewer'),
    img: document.getElementById('ms-img'),
    pageinfo: document.getElementById('ms-pageinfo')
  };

  var manifestCache = {};

  function arNum(n) { return Number(n).toLocaleString('ar-EG'); }

  /* العدد في العنوان يُحسب من الملف نفسه، ولا يُكتب يدويًا أبدًا */
  function setTotal(n) {
    var sub = document.getElementById('ms-sub');
    if (!sub) return;
    var head = n < 1000 ? arNum(n) + ' مخطوط عربي رقمي' : 'أكثر من ' + arNum(Math.floor(n / 100) * 100) + ' مخطوط عربي رقمي';
    sub.textContent = head + ' — المصدر: المكتبة الوطنية الفرنسية (BnF) عبر Gallica';
  }

  /* عدد الصفحات: lazy من IIIF manifest مع cache في الذاكرة وlocalStorage */
  function loadPages(item, cb) {
    if (item.pages) return cb(item.pages);
    if (manifestCache[item.ark]) return cb(manifestCache[item.ark]);
    var key = 'ms_pages_' + item.ark;
    try {
      var ls = localStorage.getItem(key);
      if (ls) { item.pages = parseInt(ls, 10); manifestCache[item.ark] = item.pages; return cb(item.pages); }
    } catch (e) {}
    fetch(IIIF + item.ark + '/manifest.json')
      .then(function (r) { return r.json(); })
      .then(function (m) {
        var n = 0;
        if (m && m.sequences && m.sequences[0] && m.sequences[0].canvases) n = m.sequences[0].canvases.length;
        else if (m && m.items) n = m.items.length;
        if (n) {
          item.pages = n;
          manifestCache[item.ark] = n;
          try { localStorage.setItem(key, String(n)); } catch (e) {}
        }
        cb(n || null);
      })
      .catch(function () { cb(null); });
  }

  function thumb(item, size) {
    return IIIF + item.ark + '/f1/full/' + (size || 400) + ',/0/native.jpg';
  }
  function pageImage(item, n, width) {
    return IIIF + item.ark + '/f' + n + '/full/' + (width || 1400) + ',/0/native.jpg';
  }
  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   // تشكيل وتطويل
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه');
  }

  function match(item, q) {
    if (!q) return true;
    var hay = norm([item.title_ar, item.title_lat, item.cote, item.creator, item.description].join(' '));
    return q.split(/\s+/).every(function (w) { return hay.indexOf(norm(w)) !== -1; });
  }

  function centuryOf(item) {
    if (!item.century) return 'unknown';
    return String(item.century);
  }

  function apply() {
    var q = el.q.value.trim();
    var c = el.century.value;
    var out = state.all.filter(function (it) {
      if (!match(it, q)) return false;
      if (c && centuryOf(it) !== c) return false;
      return true;
    });
    var s = el.sort.value;
    out.sort(function (a, b) {
      if (s === 'pages') return (b.pages || 0) - (a.pages || 0);
      if (s === 'cote') return String(a.cote || '').localeCompare(String(b.cote || ''), 'ar');
      return String(a.title_ar || a.title_lat || '').localeCompare(String(b.title_ar || b.title_lat || ''), 'ar');
    });
    state.filtered = out;
    state.shown = 0;
    el.grid.innerHTML = '';
    renderMore();
    el.count.textContent = out.length.toLocaleString('ar-EG') + ' مخطوط';
    el.empty.hidden = out.length !== 0;
  }

  /* كل معلومة تظهر مرة واحدة: عنوان، ثم سطر لاتيني (لو مختلف فعلًا)، ثم الكود، ثم التاريخ */
  function fields(item) {
    var t = (item.title_ar || '').trim();
    var lat = (item.title_lat || '').trim();
    var cote = (item.cote || '').trim();
    var generic = !t || t === 'مخطوط عربي' || t === 'مخطوط';
    var latIsCote = !!lat && (lat === cote || /^arabe\b/i.test(lat) || /^\d+$/.test(lat));
    var title = !generic ? t : (lat && !latIsCote ? lat : 'مخطوط عربي');
    var sub = (lat && lat !== title && !latIsCote) ? lat : '';
    /* لو السطر اللاتيني بينتهي بالكود نفسه، نشيل الكود منه ونسيبه في سطر الكود بس */
    if (sub && cote) {
      var escCote = cote.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      sub = sub.replace(new RegExp('\\s*[,\u2013\u2014/\u002D]?\\s*' + escCote + '\\s*$', 'i'), '').trim();
      sub = sub.replace(/[,\u2013\u2014/\u002D]\s*$/, '').trim();
    }
    /* شيل أي فاصلة أو نقطة سايبة في آخر السطر اللاتيني */
    if (sub) {
      sub = sub.replace(/[\s.,،;:]+$/, '').trim();
      if (!sub || sub === title) sub = '';
    }
    return { title: title, sub: sub, cote: cote, date: (item.date_display || 'تاريخ غير معروف') };
  }

  function card(item) {
    var f = fields(item);
    var fig = document.createElement('figure');
    fig.className = 'ms-card';
    fig.innerHTML =
      '<img class="ms-thumb" hidden loading="lazy" alt="" referrerpolicy="no-referrer">' +
      '<div class="ms-card-body">' +
        '<h3 class="ms-card-title"><button class="ms-card-open" type="button">' + esc(f.title) + '</button></h3>' +
        (f.sub ? '<p class="ms-card-sub">' + esc(f.sub) + '</p>' : '') +
        (f.cote ? '<span class="ms-card-cote">' + esc(f.cote) + '</span>' : '') +
        '<span class="ms-card-date">' + esc(f.date) + '</span>' +
        '<span class="ms-card-source">المصدر: المكتبة الوطنية الفرنسية (BnF)</span>' +
        '<bdi class="ms-card-ark">' + esc(item.ark) + '</bdi>' +
        '<a class="ms-card-source-link" target="_blank" rel="noopener">افتح المخطوط في Gallica</a>' +
      '</div>';
    var img = fig.querySelector('.ms-thumb');
    var link = fig.querySelector('.ms-card-source-link');
    link.href = ARK + item.ark;
    img.addEventListener('load', function () { img.hidden = false; });
    img.addEventListener('error', function () { img.hidden = true; });
    function loadThumb() { img.loading = 'eager'; img.src = thumb(item, 400); }
    if ('IntersectionObserver' in window) {
      var nearCard = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        nearCard.disconnect(); loadThumb();
      }, {rootMargin:'220px'});
      nearCard.observe(fig);
    } else { loadThumb(); }
    fig.addEventListener('click', function (e) { if (!e.target.closest('a')) openViewer(item); });
    return fig;
  }

  function renderMore() {
    var slice = state.filtered.slice(state.shown, state.shown + PAGE_SIZE);
    slice.forEach(function (it) { el.grid.appendChild(card(it)); });
    state.shown += slice.length;
    el.more.hidden = state.shown >= state.filtered.length;
  }

  function openViewer(item) {
    state.current = item;
    state.page = 1;
    var _f = fields(item);
    document.getElementById('ms-title').textContent = _f.title;
    document.getElementById('ms-titlesub').textContent = _f.sub;
    document.getElementById('ms-cote').textContent = item.cote || '—';
    document.getElementById('ms-date').textContent = item.date_display || 'تاريخ غير معروف';
    document.getElementById('ms-pages').textContent = item.pages ? arNum(item.pages) + ' صفحة' : '…';
    document.getElementById('ms-creator').textContent = item.creator || 'غير مذكور';
    document.getElementById('ms-desc').textContent = item.description || '—';
    document.getElementById('ms-rights').textContent = 'ملك عام (domaine public)';
    document.getElementById('ms-gallica').href = ARK + item.ark;
    var cat = document.getElementById('ms-cat');
    if (item.catalogue_url) { cat.href = item.catalogue_url; cat.hidden = false; } else { cat.hidden = true; }
    el.viewer.hidden = false;
    document.body.style.overflow = 'hidden';
    if (history.replaceState) history.replaceState(null, '', '#m=' + item.ark);
    showPage(1);
    if (!item.pages) {
      loadPages(item, function (n) {
        if (state.current !== item) return;
        document.getElementById('ms-pages').textContent = n ? arNum(n) + ' صفحة' : 'غير معروف';
        if (n) showPage(1);
      });
    }
  }

  function showPage(n) {
    var item = state.current;
    if (!item) return;
    var total = item.pages || 0;
    if (total && (n < 1 || n > total)) return;
    state.page = n;
    var fallback = document.getElementById('ms-image-fallback');
    fallback.href = ARK + item.ark;
    fallback.hidden = true;
    el.img.hidden = false;
    el.img.onload = function () { fallback.hidden = true; };
    el.img.onerror = function () { el.img.hidden = true; fallback.hidden = false; };
    el.img.src = pageImage(item, n, 1400);
    el.pageinfo.textContent = total
      ? 'صفحة ' + n.toLocaleString('ar-EG') + ' من ' + total.toLocaleString('ar-EG')
      : 'صفحة ' + n.toLocaleString('ar-EG');
  }

  function closeViewer() {
    el.viewer.hidden = true;
    document.body.style.overflow = '';
    state.current = null;
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  document.getElementById('ms-close').addEventListener('click', closeViewer);
  document.getElementById('ms-prev').addEventListener('click', function () { showPage(state.page - 1); });
  document.getElementById('ms-next').addEventListener('click', function () { showPage(state.page + 1); });
  el.viewer.addEventListener('click', function (e) { if (e.target === el.viewer) closeViewer(); });
  document.addEventListener('keydown', function (e) {
    if (el.viewer.hidden) return;
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') showPage(state.page + 1);
    if (e.key === 'ArrowRight') showPage(state.page - 1);
  });

  var t;
  el.q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(apply, 180); });
  el.century.addEventListener('change', apply);
  el.sort.addEventListener('change', apply);
  el.more.addEventListener('click', renderMore);

  fetch('/manuscripts.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      state.all = (data.items || []).filter(function (it) { return it && it.ark; });
      setTotal(state.all.length);
      apply();
      var m = (location.hash || '').match(/m=(btv\w+)/);
      if (m) {
        var hit = state.all.filter(function (x) { return x.ark === m[1]; })[0];
        if (hit) openViewer(hit);
      }
    })
    .catch(function () {
      el.count.textContent = '';
      el.empty.hidden = false;
      el.empty.textContent = 'تعذّر تحميل قائمة المخطوطات.';
    });
})();
