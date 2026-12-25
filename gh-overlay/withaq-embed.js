/* قسم وِثاق جوّه الصفحة الرئيسية لمِعراج.
   بيقرأ نفس بيانات وِثاق (تصنيفات + أفلام) ويعرض: تصنيفات، بحث، وقايمة أفلام — كلها جوّه الرئيسية.
   ES5 عشان متصفح سامي القديم. */
(function () {
  var grid = document.getElementById('wqGrid');
  if (!grid) return;
  var catsBox = document.getElementById('wqCats');
  var stateEl = document.getElementById('wqState');
  var form = document.getElementById('wqForm');
  var input = document.getElementById('wqQ');
  var tagEl = document.getElementById('wqTag');
  var BASE = '/miraj/withaq/';
  var LIMIT = 12;
  var activeCat = '';
  var query = '';
  var started = false;
  var cats = [];
  var docs = [];
  var map = {};

  function ar(n) {
    try { return Number(n).toLocaleString('ar-EG'); } catch (e) { return String(n); }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (k) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[k];
    });
  }
  function dur(m) {
    m = parseInt(m, 10) || 0;
    if (m < 60) return ar(m) + ' دقيقة';
    var h = Math.floor(m / 60), r = m % 60;
    return ar(h) + ' ساعة' + (r ? ' و' + ar(r) + ' د' : '');
  }
  function buildMap() {
    map = {};
    for (var i = 0; i < cats.length; i++) map[cats[i].slug] = cats[i];
  }
  function matches(d) {
    if (activeCat && d.cat !== activeCat) return false;
    if (!query) return true;
    var q = query.toLowerCase();
    var c = map[d.cat] || {};
    var hay = (d.title || '') + ' ' + (d.desc || '') + ' ' + (d.src || '') + ' ' + (c.name || '');
    return hay.toLowerCase().indexOf(q) > -1;
  }

  function render() {
    var list = [], i, d;
    for (i = 0; i < docs.length; i++) if (matches(docs[i])) list.push(docs[i]);
    if (!activeCat && !query) {
      list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    }
    var shown = list.slice(0, LIMIT);
    var html = '';
    for (i = 0; i < shown.length; i++) {
      d = shown[i];
      var c = map[d.cat] || {};
      html += '<a class="wqcard" href="' + BASE + 'documentary.html?id=' + encodeURIComponent(d.id) + '">'
        + '<span class="wqt"><img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/' + esc(d.yt) + '/hqdefault.jpg" alt="' + esc(d.title) + '">'
        + '<span class="wqd">' + dur(d.mins) + '</span></span>'
        + '<span class="wqb"><span class="wqc">' + esc((c.icon || '') + ' ' + (c.name || '')) + '</span>'
        + '<span class="wqtt">' + esc(d.title) + '</span>'
        + '<span class="wqs">&#128250; ' + esc(d.src) + '</span></span></a>';
    }
    grid.innerHTML = html || '<p class="note">مفيش نتائج مطابقة. جرّب كلمة تانية أو تصنيف تاني.</p>';
    var msg;
    if (!query && !activeCat) msg = 'مختارات من <b>' + ar(docs.length) + '</b> وثائقي — اختار تصنيف أو ابحث';
    else {
      msg = 'لقينا <b>' + ar(list.length) + '</b> وثائقي';
      if (list.length > shown.length) msg += ' — بنعرض أول <b>' + ar(shown.length) + '</b>';
      if (query) msg += ' · <a href="' + BASE + 'search.html?q=' + encodeURIComponent(query) + '">شوف كل النتائج في وِثاق</a>';
      else if (activeCat) msg += ' · <a href="' + BASE + 'documentaries.html?cat=' + encodeURIComponent(activeCat) + '">شوف التصنيف كامل في وِثاق</a>';
    }
    stateEl.innerHTML = msg;
  }

  function renderChips() {
    var counts = {}, i, d;
    for (i = 0; i < docs.length; i++) { d = docs[i]; counts[d.cat] = (counts[d.cat] || 0) + 1; }
    var html = '<button type="button" class="wqchip" data-cat="" aria-pressed="true">الكل <span>' + ar(docs.length) + '</span></button>';
    for (i = 0; i < cats.length; i++) {
      var c = cats[i];
      html += '<button type="button" class="wqchip" data-cat="' + esc(c.slug) + '" aria-pressed="false">'
        + esc((c.icon || '') + ' ' + c.name) + ' <span>' + ar(counts[c.slug] || 0) + '</span></button>';
    }
    catsBox.innerHTML = html;
  }

  function pickChip(btn) {
    activeCat = btn.getAttribute('data-cat') || '';
    var chips = catsBox.getElementsByTagName('button');
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-pressed', chips[i] === btn ? 'true' : 'false');
    }
    render();
  }

  catsBox.addEventListener('click', function (e) {
    var b = e.target;
    while (b && b !== catsBox && ('' + b.className).indexOf('wqchip') < 0) b = b.parentNode;
    if (!b || b === catsBox) return;
    pickChip(b);
  });

  function resetChips() {
    activeCat = '';
    var chips = catsBox.getElementsByTagName('button');
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    }
  }
  function search() {
    if (!input) return;
    query = (input.value || '').replace(/^\s+|\s+$/g, '');
    if (query) resetChips();
    render();
  }
  var timer = null;
  function typed() {
    clearTimeout(timer);
    timer = setTimeout(search, 240);
  }
  if (input) input.addEventListener('input', typed);
  if (form) {
    form.addEventListener('submit', function (e) {
      if (!input) return;
      e.preventDefault();
      search();
    });
  }

  function addScript(src, cb) {
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = cb;
    s.onerror = cb;
    (document.head || document.documentElement).appendChild(s);
  }

  function start() {
    if (started) return;
    started = true;
    addScript(BASE + 'assets/data.js', function () {
      addScript(BASE + 'assets/data-docs.js', function () {
        cats = window.WITHAQ_CATS || [];
        docs = window.WITHAQ_DOCS || [];
        buildMap();
        if (!docs.length) {
          stateEl.innerHTML = 'مقدرناش نحمّل قايمة الوثائقيات دلوقتي — <a href="' + BASE + '">افتح وِثاق</a>';
          return;
        }
        if (tagEl) tagEl.innerHTML = 'وثائقيات · <b>' + ar(docs.length) + '</b> فيلمًا · <b>' + ar(cats.length) + '</b> تصنيفات · من غير إعلانات من عندنا';
        renderChips();
        render();
      });
    });
  }

  var sec = document.getElementById('withaq-sec');
  if (window.IntersectionObserver && sec) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) { io.disconnect(); start(); return; }
      }
    }, { rootMargin: '600px 0px' });
    io.observe(sec);
  }
  setTimeout(start, 2500);
})();
