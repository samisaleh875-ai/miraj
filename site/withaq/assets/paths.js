/* وِثاق — مسارات المشاهدة: قوائم مرتّبة من مختارات وِثاق، والتقدّم بيتحفظ على الجهاز ده لوحده. */
(function () {
  'use strict';

  var box = document.getElementById('paths-list');
  if (!box) return;

  /* صفحة الأدوات بتحمّل data.js بس — مفيش alllib.js، فالمصدر هو مختارات وِثاق. */
  var DOCS = (window.WITHAQ_DOCS || []).slice();
  var CATS = window.WITHAQ_CATS || [];
  var L = window.WITHAQ_LANG || {};
  var code = L.code || 'ar';
  var KEY = 'wq_paths_v1';

  var T = {
    ar: {
      step: 'خطوة بخطوة', path: 'مسار', paths: 'مسار', film: 'فيلم', hour: 'ساعة',
      done: 'خلصت', next: 'اللي بعده', mark: 'علّم كمشاهَد', unmark: 'شيل العلامة',
      shortT: 'ابدأ بقصير', shortS: 'أقصر ٦ أفلام في المختارات — لو عايز تشوف حاجة كاملة في أقل وقت.',
      longT: 'رحلة طويلة', longS: 'أطول ٦ أفلام في المختارات — للمشاهدة على مهل.'
    },
    en: {
      step: 'Step by step', path: 'path', paths: 'paths', film: 'film', hour: 'hours',
      done: 'Done', next: 'Next up', mark: 'Mark as watched', unmark: 'Unmark',
      shortT: 'Start short', shortS: 'The six shortest films in the collection — a full film in the least time.',
      longT: 'The long journey', longS: 'The six longest films in the collection — for watching slowly.'
    }
  }[code];
  if (!T) T = {
    step: 'خطوة بخطوة', path: 'مسار', paths: 'مسار', film: 'فيلم', hour: 'ساعة',
    done: 'خلصت', next: 'اللي بعده', mark: 'علّم كمشاهَد', unmark: 'شيل العلامة',
    shortT: 'ابدأ بقصير', shortS: 'أقصر ٦ أفلام في المختارات.',
    longT: 'رحلة طويلة', longS: 'أطول ٦ أفلام في المختارات.'
  };

  function dur(m) {
    m = m || 0;
    if (code === 'en') return m >= 60 ? (Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + 'm' : '')) : m + ' min';
    if (m >= 60) return Math.floor(m / 60) + ' ساعة' + (m % 60 ? ' و' + (m % 60) + ' د' : '');
    return m + ' دقيقة';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function catName(slug) {
    var c = L.cats && L.cats[slug];
    if (c && c.name) return c.name;
    for (var i = 0; i < CATS.length; i++) if (CATS[i].slug === slug) return CATS[i].name;
    return slug;
  }
  function catIcon(slug) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].slug === slug) return CATS[i].icon;
    return '🎬';
  }
  function thumb(it) { return window.WITHAQ_THUMB ? window.WITHAQ_THUMB(it) : ('https://i.ytimg.com/vi/' + it.yt + '/hqdefault.jpg'); }
  function link(it) { return 'documentary.html?id=' + encodeURIComponent(it.id); }

  /* ---- بناء المسارات من الكتالوج نفسه ---- */
  var PATHS = [];
  CATS.forEach(function (c) {
    var list = DOCS.filter(function (it) { return it.cat === c.slug && it.mins; });
    if (list.length < 4) return;
    list.sort(function (a, b) { return (a.mins || 0) - (b.mins || 0); });
    PATHS.push({
      id: 'cat-' + c.slug, icon: c.icon, title: catName(c.slug) + ' — ' + T.step,
      sub: (L.cats && L.cats[c.slug] && L.cats[c.slug].blurb) || c.blurb || '',
      films: list.slice(0, 7)
    });
  });
  var withMins = DOCS.filter(function (it) { return it.mins; });
  PATHS.unshift({
    id: 'short', icon: '⏱️', title: T.shortT, sub: T.shortS,
    films: withMins.slice().sort(function (a, b) { return a.mins - b.mins; }).slice(0, 6)
  });
  PATHS.push({
    id: 'long', icon: '🎞️', title: T.longT, sub: T.longS,
    films: withMins.slice().sort(function (a, b) { return b.mins - a.mins; }).slice(0, 6)
  });
  PATHS = PATHS.slice(0, 12);

  /* ---- التقدّم ---- */
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function isDone(pid, id) { var s = read()[pid]; return !!(s && s[id]); }
  function toggle(pid, id) {
    var all = read(), s = all[pid] || (all[pid] = {});
    if (s[id]) delete s[id]; else s[id] = 1;
    write(all);
  }

  function sumText() {
    var seen = {}, mins = 0;
    PATHS.forEach(function (p) {
      p.films.forEach(function (f) { if (!seen[f.id]) { seen[f.id] = 1; mins += (f.mins || 0); } });
    });
    return PATHS.length + ' ' + T.paths + ' · ' + Object.keys(seen).length + ' ' + T.film + ' · ' + Math.round(mins / 60) + ' ' + T.hour;
  }

  function item(p, it, i) {
    var done = isDone(p.id, it.id);
    return '<li class="pl-item' + (done ? ' is-done' : '') + '" data-id="' + esc(it.id) + '">'
      + '<span class="pl-num">' + (i + 1) + '</span>'
      + '<button class="pl-check" type="button" aria-pressed="' + (done ? 'true' : 'false') + '" aria-label="' + esc(done ? T.unmark : T.mark) + '" title="' + esc(done ? T.unmark : T.mark) + '">' + (done ? '✓' : '') + '</button>'
      + '<a class="pl-thumb" href="' + esc(link(it)) + '"><img loading="lazy" decoding="async" src="' + esc(thumb(it)) + '" alt="' + esc(it.title) + '"><span class="pl-dur">' + esc(dur(it.mins)) + '</span></a>'
      + '<span class="pl-txt"><strong>' + esc(it.title) + '</strong><em>' + esc(it.src) + ' · ' + esc(catName(it.cat)) + '</em></span>'
      + '</li>';
  }

  function card(p) {
    var doneN = p.films.filter(function (f) { return isDone(p.id, f.id); }).length;
    var pct = p.films.length ? Math.round(doneN * 100 / p.films.length) : 0;
    var next = p.films.filter(function (f) { return !isDone(p.id, f.id); })[0];
    var mins = p.films.reduce(function (s, f) { return s + (f.mins || 0); }, 0);
    return '<div class="path-card" data-path="' + esc(p.id) + '">'
      + '<button class="path-head" type="button" aria-expanded="false">'
      + '<span class="path-ico" aria-hidden="true" style="font-size:19px">' + p.icon + '</span>'
      + '<span class="path-tt"><strong>' + esc(p.title) + '</strong><em>' + esc(p.sub) + '</em></span>'
      + '<span class="path-meta">' + p.films.length + ' ' + T.film + ' · ' + esc(dur(mins)) + '</span>'
      + '<span class="path-chev" aria-hidden="true">▾</span>'
      + '</button>'
      + '<div class="path-prog"><i style="width:' + pct + '%"></i></div>'
      + '<div class="path-foot"><span class="path-pct">' + doneN + '/' + p.films.length + '</span>'
      + (next ? '<span class="path-next">' + esc(T.next) + ': ' + esc(next.title) + '</span>' : '<span class="path-next">' + esc(T.done) + '</span>') + '</div>'
      + '<div class="path-body"><ul class="path-list">' + p.films.map(function (it, i) { return item(p, it, i); }).join('') + '</ul></div>'
      + '</div>';
  }

  function paint() {
    box.innerHTML = PATHS.map(card).join('');
    var sum = document.getElementById('paths-sum');
    if (sum) sum.textContent = sumText();
  }

  box.addEventListener('click', function (e) {
    var head = e.target.closest('.path-head');
    if (head) {
      var c = head.parentNode;
      var open = c.classList.toggle('open');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      return;
    }
    var chk = e.target.closest('.pl-check');
    if (chk) {
      var li = chk.closest('.pl-item');
      var pid = chk.closest('.path-card').getAttribute('data-path');
      toggle(pid, li.getAttribute('data-id'));
      paint();
      var reopened = box.querySelector('.path-card[data-path="' + pid + '"]');
      if (reopened) { reopened.classList.add('open'); reopened.querySelector('.path-head').setAttribute('aria-expanded', 'true'); }
    }
  });

  paint();
  window.WQ_PATHS = PATHS;
})();