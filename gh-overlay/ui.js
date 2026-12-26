window.MIRAJ_SRC2 = window.MIRAJ_SRC2 || {
  bhl: function (i) { return 'https://archive.org/details/' + i.replace(/^bhl_/, ''); }
};
/* عدّاد الزوار: طلب واحد لكل جلسة، والعدّاد نفسه يستبعد البوتات */
(function(){
  try{
    if (navigator.webdriver) return;
    if (sessionStorage.getItem('miraj-visit')) return;
    sessionStorage.setItem('miraj-visit','1');
    setTimeout(function(){
      /* العدّادات من ملف ثابت على Pages — لا طلبات خارجية */
    }, 1500);
  }catch(e){}
})();
/* توافق مع روابط الموقع القديم (#/cat/..) */
(function(){
  var h = location.hash || '';
  if (h.indexOf('#/') !== 0) return;
  var p = h.slice(2).split('?'), seg = p[0].split('/').filter(Boolean), q = p[1] ? '?' + p[1] : '';
  var map = {cat:'/cat/', book:'/book?id=', read:'/book?id=', author:'/author?name=',
             sections:'/sections', authors:'/authors', search:'/search', shelf:'/shelf',
             about:'/about', install:'/app', rights:'/terms', report:'/contact',
             discover:'/most-read', libraries:'/library', masriya:'/library', other:'/sections'};
  var to = map[seg[0]];
  if (!to) return;
  var dest = to;
  if (/^\/(cat\/|book\?id=|author\?name=)$/.test(to) && seg[1]) dest = to + encodeURIComponent(decodeURIComponent(seg[1]));
  if (to === '/search') dest = '/search' + (q || '');
  location.replace(dest);
})();
/* مِعراج — سكربت الموقع المشترك */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function num(n) {
    if (n === undefined || n === null || n === '') return '';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬').replace(/\d/g, function (d) { return AR[+d]; });
  }
  window.mirajNum = num;

  /* ---------- الثيم ---------- */
  var root = document.documentElement;
  function applyTheme(t) {
    root.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
      b.setAttribute('aria-label', t === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح');
      b.setAttribute('title', t === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح');
      var u = b.querySelector('use');
      if (u) u.setAttribute('href', t === 'light' ? '#i-moon' : '#i-sun');
    });
  }
  try { applyTheme(localStorage.getItem('miraj-theme') || 'dark'); } catch (e) { applyTheme('dark'); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-theme-toggle]');
    if (!t) return;
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('miraj-theme', next); } catch (err) {}
    applyTheme(next);
  });

  /* ---------- الدرج ---------- */
  var drawer = document.querySelector('.drawer');
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-drawer]')) {
      if (drawer) { drawer.setAttribute('data-open', '1'); var f = drawer.querySelector('a'); if (f) f.focus(); }
      return;
    }
    if (e.target.closest('[data-close-drawer]') || (drawer && e.target.classList && e.target.classList.contains('scrim'))) {
      if (drawer) drawer.setAttribute('data-open', '0');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.getAttribute('data-open') === '1') drawer.setAttribute('data-open', '0');
  });

  /* ---------- بحث الترويسة ---------- */
  document.querySelectorAll('form[data-goto-search]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = ((f.querySelector('input') || {}).value || '').trim();
      if (v) location.href = '/search?q=' + encodeURIComponent(v);
    });
  });


  /* ---------- ألوان الموقع ---------- */
  function applyColor(c) {
    document.documentElement.setAttribute('data-color', c);
    var bs = document.querySelectorAll('[data-color-pick]');
    for (var i = 0; i < bs.length; i++) {
      bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-color-pick') === c ? 'true' : 'false');
    }
  }
  var curColor = 'navy';
  try { curColor = localStorage.getItem('miraj-color') || 'navy'; } catch (e) {}
  applyColor(curColor);

  /* ---------- لغة الواجهة ---------- */
  var EN = {'nav:/': 'Home', 'nav:/library': 'Library', 'nav:/sections': 'Sections', 'nav:/authors': 'Authors',
    'nav:/series': 'Series', 'nav:/most-read': 'Most read', 'nav:/libraries': 'Libraries', 'foot:/about': 'About Miraj', 'foot:/library': 'Library',
    'foot:/sections': 'Sections', 'foot:/authors': 'Authors', 'foot:/series': 'Series', 'foot:/libraries': 'Libraries & sources', 'foot:/privacy': 'Privacy',
    'foot:/terms': 'Terms', 'foot:/contact': 'Contact', 'cnt:views': 'visits', 'cnt:installs': 'app downloads'};
  var AR_TXT = {};
  var i18nEls = document.querySelectorAll('[data-i18n]');
  for (var ii = 0; ii < i18nEls.length; ii++) { AR_TXT[i18nEls[ii].getAttribute('data-i18n')] = i18nEls[ii].textContent; }
  function applyLang(l) {
    document.documentElement.setAttribute('data-lang', l);
    document.documentElement.setAttribute('lang', l === 'en' ? 'en' : 'ar');
    for (var i = 0; i < i18nEls.length; i++) {
      var k = i18nEls[i].getAttribute('data-i18n');
      i18nEls[i].textContent = (l === 'en' && EN[k]) ? EN[k] : (AR_TXT[k] != null ? AR_TXT[k] : i18nEls[i].textContent);
    }
    var q = document.getElementById('hq');
    if (q) q.setAttribute('placeholder', l === 'en' ? 'Search Miraj…' : 'ابحث في مِعراج…');
    var ls = document.querySelectorAll('[data-lang-pick]');
    for (var j = 0; j < ls.length; j++) { ls[j].setAttribute('aria-pressed', ls[j].getAttribute('data-lang-pick') === l ? 'true' : 'false'); }
  }
  var curLang = 'ar';
  try { curLang = localStorage.getItem('miraj-lang') || 'ar'; } catch (e) {}
  applyLang(curLang);

  /* ---------- لوحات الألوان واللغة ---------- */
  function closeSheets() {
    var sh = document.querySelectorAll('.sheet[data-open="1"]');
    for (var i = 0; i < sh.length; i++) sh[i].setAttribute('data-open', '0');
  }
  document.addEventListener('click', function (e) {
    var op = e.target.closest ? e.target.closest('[data-open-sheet]') : null;
    if (op) {
      var n = op.getAttribute('data-open-sheet');
      var sheet = document.querySelector('[data-sheet="' + n + '"]');
      if (sheet) { sheet.setAttribute('data-open', '1'); var fb = sheet.querySelector('.sw, .lg'); if (fb) fb.focus(); }
      return;
    }
    if (e.target.closest && (e.target.closest('[data-close-sheet]') || e.target.classList.contains('scrim'))) { closeSheets(); return; }
    var cp = e.target.closest ? e.target.closest('[data-color-pick]') : null;
    if (cp) { var c = cp.getAttribute('data-color-pick'); applyColor(c); try { localStorage.setItem('miraj-color', c); } catch (er) {} closeSheets(); return; }
    var lp = e.target.closest ? e.target.closest('[data-lang-pick]') : null;
    if (lp) { var l = lp.getAttribute('data-lang-pick'); applyLang(l); try { localStorage.setItem('miraj-lang', l); } catch (er) {} closeSheets(); return; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheets(); });

  /* ---------- أرقام المكتبة (من ملفات الموقع نفسها، بدون أي عدّاد خارجي) ---------- */
  var libline = document.getElementById('libline');
  if (libline) {
    Promise.all([
      getJSON('/counts.json').catch(function () { return null; }),
      getJSON('/data/search-parts.json').catch(function () { return null; })
    ]).then(function (r) {
      var c = r[0] || {}, parts = r[1];
      var bits = [];
      if (c.records != null) bits.push(num(c.records) + ' سجلًا');
      if (c.visible != null) bits.push(num(c.visible) + ' ظاهرًا');
      if (c.arabic_visible != null) bits.push(num(c.arabic_visible) + ' بالعربية');
      if (parts != null) bits.push(num(parts) + ' جزء بحث');
      if (!bits.length) return;
      libline.textContent = bits.join(' · ');
      libline.hidden = false;
    });
  }

  /* ---------- أدوات ---------- */
  function nospace(s) { return norm(s).replace(/\s+/g, ''); }
  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/[^\w\u0600-\u06FF ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
  /* تحميل فهرس البحث كاملًا (أجزاء ≤٣ ميجا) */
  function loadSearchAll(cb, err, onGrow, onDone) {
    getJSONCached('/data/search.json').then(function (rows) {
      var all = rows.slice();
      cb(all);
      getJSON('/data/search-parts.json').then(function (n) {
        var left = n - 1;
        function settle() { left--; if (left <= 0 && onDone) onDone(all); }
        for (var i = 2; i <= n; i++) (function (idx) {
          getJSONCached('/data/search-' + idx + '.json').then(function (r) {
            for (var k = 0; k < r.length; k++) all.push(r[k]);
            if (onGrow) onGrow(all);
            settle();
          }).catch(settle);
        })(i);
      }).catch(function () { if (onDone) onDone(all); });
    }).catch(function () { if (err) err(); });
  }


  var CATS = window.MIRAJ_CATS || {}, LANGS = window.MIRAJ_LANGS || {}, LIC = window.MIRAJ_LIC || {};
  function catName(c) { return CATS[c] || c; }
  function langName(l) { return LANGS[l] || l; }
  function getJSON(u) {
    return fetch(u, { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  /* فهرس البحث: يُخزَّن في المتصفح مرة واحدة لكل بناء — الزائر العائد يقرأه من القرص */
  var IDX_BUILD = '2026-12-22a';
  var IDX_CACHE = 'idx-search-' + IDX_BUILD;
  function getJSONCached(u) {
    if (!('caches' in window)) return getJSON(u);
    return caches.open(IDX_CACHE).then(function (c) {
      return c.match(u).then(function (hit) {
        if (hit) return hit.json();
        return getJSON(u).then(function (j) {
          try { c.put(u, new Response(JSON.stringify(j), { headers: { 'content-type': 'application/json' } })); } catch (e) {}
          return j;
        });
      });
    }).catch(function () { return getJSON(u); });
  }
  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
  function esc(s) { return String(s == null ? '' : s).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }


  function shardOf(id) { var s = 0; for (var i = 0; i < id.length; i++) s = (s * 31 + id.charCodeAt(i)) % 64; return s; }
  function metaFor(ids) {
    var byShard = {};
    ids.forEach(function (id) { var s = shardOf(id); (byShard[s] = byShard[s] || []).push(id); });
    return Promise.all(Object.keys(byShard).map(function (s) {
      return getJSON('/data/meta/' + s + '.json').then(function (m) { return byShard[s].map(function (id) { return m[id]; }).filter(Boolean); });
    })).then(function (groups) { return [].concat.apply([], groups); });
  }

  var lastCatShown = null;
  function cleanAuthor(title, au) {
    var a = String(au || '').trim();
    if (!a) return '';
    var segs = a.split(/\s*[،,;·]\s*|\s+-\s+/).filter(Boolean);
    var seen = {}, uniq = [];
    for (var i = 0; i < segs.length; i++) { var k = segs[i].trim(); if (k && !seen[k]) { seen[k] = 1; uniq.push(k); } }
    a = uniq.join(' · ');
    if (title && norm(title).indexOf(norm(a)) > -1) return '';
    return a;
  }
  function bookRow(r, hideCat) {
    var li = document.createElement('li');
    li.className = 'book';
    var cn = catName(r[3]) || '', parts = [];
    if (!hideCat && cn && cn !== lastCatShown) parts.push(cn);
    lastCatShown = cn;
    if (r[4] && r[4] !== 'ar') parts.push(langName(r[4]));
    var meta = parts.join(' · ');
    var ttl0 = r[1] || '';
    li.innerHTML =
      '<span class="bc plain"><b></b></span>' +
      '<a href="/book?id=' + encodeURIComponent(r[0]) + '"><span class="tt"></span><span class="au"></span></a>' +
      '<span class="mt"></span>';
    li.querySelector('.bc b').textContent = esc(ttl0.slice(0, 40));
    (function (li, id) {
      covReady(function (m) {
        var c = m[id];
        if (!c || !c.u) return;
        var box = li.querySelector('.bc');
        if (!box) return;
        var im = document.createElement('img');
        im.className = 'bc-img'; im.loading = 'lazy'; im.decoding = 'async';
        im.width = 44; im.height = 60; im.alt = '';
        im.setAttribute('referrerpolicy', 'no-referrer');
        im.src = c.u;
        im.addEventListener('error', function () {
          if (im.parentNode) im.parentNode.removeChild(im);
          box.classList.add('plain');
          var sh = li.getAttribute('data-shelf');
          if (sh) { box.style.backgroundImage = "url('/img/cov/" + sh + ".webp')"; box.style.backgroundSize = 'cover'; box.style.backgroundPosition = 'center'; }
        });
        box.classList.remove('plain');
        box.appendChild(im);
      });
    })(li, r[0]);
    var ttl = r[1] || '';
    li.querySelector('.tt').textContent = esc(ttl);
    li.querySelector('.au').textContent = esc(cleanAuthor(ttl, r[2]));
    if (typeof r[5] === 'number') {
      var chip = document.createElement('span');
      chip.className = 'avail';
      chip.textContent = r[5] ? 'قراءة' : 'عرض على المصدر';
      li.querySelector('.mt').appendChild(chip);
      if (meta) li.querySelector('.mt').insertBefore(document.createTextNode(' · '), chip);
      if (!meta) li.querySelector('.mt').textContent = '';
      if (!meta) li.querySelector('.mt').appendChild(chip);
    } else {
      li.querySelector('.mt').textContent = meta;
    }
    return li;
  }

  /* ---------- رفوفي (محلي) ---------- */
  function shelfGet() { try { return JSON.parse(localStorage.getItem('miraj-shelf') || '[]'); } catch (e) { return []; } }
  function shelfSet(a) { try { localStorage.setItem('miraj-shelf', JSON.stringify(a)); } catch (e) {} }
  window.mirajShelf = { get: shelfGet, set: shelfSet };
  function shelfBtn(btn, id) {
    var has = shelfGet().indexOf(id) > -1;
    btn.setAttribute('aria-pressed', has ? 'true' : 'false');
    btn.textContent = has ? 'في رفوفي ✓' : 'أضف إلى رفوفي';
  }

  /* ---------- قوائم قابلة للترقيم ---------- */
  function Lister(opts) {
    var out = opts.out, info = opts.info, more = opts.more, rows = [], shown = 0, PAGE = opts.page || 30;
    function paint() {
      var frag = document.createDocumentFragment();
      rows.slice(shown, shown + PAGE).forEach(function (r) { frag.appendChild(opts.row(r)); });
      out.appendChild(frag);
      shown = Math.min(shown + PAGE, rows.length);
      if (more) {
        more.hidden = shown >= rows.length;
        more.textContent = 'اعرض المزيد (' + num(rows.length - shown) + ' متبقٍ)';
      }
      if (info) info.textContent = rows.length ? 'المعروض ' + num(shown) + ' من ' + num(rows.length) : '';
    }
    function set(list) { rows = list; shown = 0; out.innerHTML = ''; lastCatShown = null; paint(); }
    if (more) more.addEventListener('click', paint);
    return { set: set, all: function () { return rows; } };
  }

  /* ================= الرئيسية: لا شيء خاص ================= */

  /* ================= المكتبة / البحث ================= */
  var lib = document.querySelector('[data-page="library"]');
  if (lib) {
    var qEl = document.getElementById('q'), catEl = document.getElementById('fcat'), langEl = document.getElementById('flang'), dlEl = document.getElementById('fdl');
    var out = document.getElementById('results'), info = document.getElementById('info'), more = document.getElementById('more');
    var browse = lib.dataset.mode === 'browse';
    var data = null, lister = null, hits = [], idxComplete = false;
    lister = Lister({ out: out, info: info, more: more, row: bookRow, page: browse ? 40 : 30 });

    function run() {
      var q = norm(qEl.value), c = catEl.value, l = langEl.value, dl = dlEl ? dlEl.value : '';
      var qn = nospace(qEl.value);
      if (!browse && q.length < 2 && !c && !l) {
        lister.set([]);
        info.textContent = 'اكتب كلمتين على الأقل، أو اختر قسمًا أو لغة.';
        return;
      }
      hits = [];
      for (var i = 0; i < data.length; i++) {
        var r = data[i];
        if (c && r[3] !== c) continue;
        if (l && r[4] !== l) continue;
        if (dl && String(r[7]) !== dl) continue;
        var s = 1;
        if (q) {
          if (r[5] === q) s = 100;
          else if (r[5].indexOf(q) === 0) s = 80;
          else if (r[5].indexOf(q) > -1) s = 60;
          else if (r[6].indexOf(q) === 0) s = 40;
          else if (r[6].indexOf(q) > -1) s = 20;
          else if (qn && ((r[9] && r[9].indexOf(qn) > -1) || (r[10] && r[10].indexOf(qn) > -1))) s = 18;
          else continue;
        }
        hits.push([s, r]);
      }
      if (q) hits.sort(function (a, b) { return b[0] - a[0]; });
      var seen = {}, rows = [];
      for (var j = 0; j < hits.length; j++) {
        var idj = hits[j][1][0];
        if (seen[idj]) continue;
        seen[idj] = 1;
        rows.push(hits[j][1]);
      }
      lister.set(rows);
      if (!idxComplete) {
        info.textContent = rows.length
          ? 'جارٍ البحث في الفهرس الكامل… ظهرت ' + num(rows.length) + ' نتيجة حتى الآن'
          : 'جارٍ البحث في الفهرس الكامل…';
        return;
      }
      if (!rows.length) info.textContent = 'لا نتيجة مطابقة. جرّب كلمة أقصر أو بلا تشكيل.';
    }

    info.textContent = 'جارٍ تحميل فهرس المكتبة…';
    var _searchAll=[];
    function _searchAppend(rows){ _searchAll=_searchAll.concat(rows); }
    function buildData(rows) {
      return rows.map(function (r) {
        var t = norm(r[1]), a = norm(r[2]);
        return [r[0], r[1], r[2], r[3], r[4], t, a, r[5], r[6], nospace(r[2]), nospace(r[1])];
      });
    }
    var booted = false;
    function boot() {
      if (booted) return;
      booted = true;
      info.textContent = 'جارٍ تحميل فهرس المكتبة…';
      loadSearchAll(function (rows) {
        data = buildData(rows);
        run();
      }, function () { info.textContent = 'تعذّر تحميل الفهرس. أعد تحميل الصفحة.'; },
        function (all) { data = buildData(all); if (qEl.value || catEl.value) run(); },
        function () { idxComplete = true; if (qEl.value || catEl.value) run(); });
      qEl.addEventListener('input', debounce(run, 200));
      catEl.addEventListener('change', run);
      langEl.addEventListener('change', run);
      if (dlEl) dlEl.addEventListener('change', run);
    }
    var u0 = new URL(location.href).searchParams;
    if (u0.get('q')) qEl.value = u0.get('q');
    if (u0.get('cat')) catEl.value = u0.get('cat');
    if (dlEl && u0.get('dl')) dlEl.value = u0.get('dl');
    if (u0.get('lang')) langEl.value = u0.get('lang');
    if (u0.get('q') || u0.get('cat') || u0.get('lang') || browse) {
      boot();
    } else {
      info.textContent = 'اكتب كلمة للبحث في المكتبة.';
      qEl.addEventListener('input', debounce(function () { if (!booted && qEl.value.trim().length >= 2) boot(); }, 200));
    }
  }

  /* ================= صفحة قسم ================= */
  var catPage = document.querySelector('[data-page="cat"]');
  if (catPage) {
    var cid = catPage.dataset.cat;
    var listEl = document.getElementById('books'), statusEl = document.getElementById('status'), moreBtn = document.getElementById('more');
    var sortEl = document.getElementById('sort');
    var all = [], shown = 0, PAGE = 40;
    function renderCat() {
      var frag = document.createDocumentFragment();
      all.slice(shown, shown + PAGE).forEach(function (r) { frag.appendChild(bookRow(r, true)); });
      listEl.appendChild(frag);
      shown = Math.min(shown + PAGE, all.length);
      moreBtn.hidden = (shown >= all.length) && (partNo >= partTotal);
      moreBtn.textContent = 'اعرض المزيد (' + num(all.length - shown) + ' متبقٍ)';
      if (statusEl) statusEl.textContent = 'المعروض ' + num(shown) + ' من ' + num((window.MIRAJ_CATCOUNT && window.MIRAJ_CATCOUNT[cid]) || all.length) + ' في الفهرس';
    }
    var partNo = 1, partTotal = 1;
    function catMore() {
      if (shown < all.length) { renderCat(); return; }
      if (partNo >= partTotal) return;
      partNo++;
      getJSON('/data/cat/' + cid + '-' + partNo + '.json').then(function (rows) {
        all = all.concat(rows); renderCat();
      }).catch(function () {});
    }
    getJSON('/data/cat/parts.json').then(function (p) { if (p && p[cid]) partTotal = p[cid]; }).catch(function () {});
    getJSON('/data/cat/' + cid + '.json').then(function (rows) {
      all = rows;
      renderCat();
      if (sortEl) {
        sortEl.hidden = false;
        sortEl.addEventListener('change', function () {
          var v = sortEl.value;
          all.sort(function (a, b) {
            if (v === 'author') return String(a[2] || '').localeCompare(String(b[2] || ''), 'ar');
            if (v === 'title') return String(a[1] || '').localeCompare(String(b[1] || ''), 'ar');
            return 0;
          });
          listEl.innerHTML = ''; shown = 0; renderCat();
        });
      }
      moreBtn.addEventListener('click', catMore);
    }).catch(function () { if (statusEl) statusEl.textContent = 'تعذّر تحميل قائمة الكتب. أعد تحميل الصفحة.'; });
  }

  /* ================= المؤلفون ================= */
  var auPage = document.querySelector('[data-page="authors"]');
  if (auPage) {
    var qa = document.getElementById('qa'), outa = document.getElementById('authors'), infoa = document.getElementById('info');
    var morea = document.getElementById('more'), alla = [], listerA = null;
    listerA = Lister({
      out: outa, info: infoa, more: morea, page: 40,
      row: function (r) {
        var li = document.createElement('li');
        li.className = 'book';
        li.innerHTML = '<span class="ic"><svg class="i" aria-hidden="true"><use href="#i-user"/></svg></span>' +
          '<a href="/author/' + encodeURIComponent(r[3] || '') + '"><span class="tt"></span><span class="au">اضغط لعرض كتبه</span></a>' +
          '<span class="mt"></span>';
        li.querySelector('.tt').textContent = r[0];
        li.querySelector('.mt').textContent = num(r[1]) + ' كتابًا';
        return li;
      }
    });
    getJSON('/data/authors.json').then(function (rows) {
      alla = rows.map(function (r) { return [r[0], r[1], norm(r[0]), r[2], nospace(r[0])]; });
      listerA.set(alla);
      infoa.textContent = num(alla.length) + ' مؤلفًا وكاتبًا';
      qa.addEventListener('input', debounce(function () {
        var q = norm(qa.value);
        var qn2 = nospace(qa.value);
        var list = q ? alla.filter(function (r) { return r[2].indexOf(q) > -1 || (qn2 && r[4].indexOf(qn2) > -1); }) : alla;
        listerA.set(list);
        infoa.textContent = q ? num(list.length) + ' نتيجة' : num(alla.length) + ' مؤلفًا وكاتبًا';
      }, 180));
    }).catch(function () { infoa.textContent = 'تعذّر تحميل قائمة المؤلفين.'; });
  }

  /* ================= كتب مؤلف ================= */
  var auBooks = document.querySelector('[data-page="author"]');
  if (auBooks) {
    var name = new URL(location.href).searchParams.get('name') || '';
    document.querySelectorAll('[data-au=name]').forEach(function (e) { e.textContent = name; });
    document.title = name + ' — مِعراج';
    var outb = document.getElementById('books'), infob = document.getElementById('info'), moreb = document.getElementById('more');
    var listerB = Lister({ out: outb, info: infob, more: moreb, row: bookRow, page: 40 });
    var _searchAll=[];
    function _searchAppend(rows){ _searchAll=_searchAll.concat(rows); }
    loadSearchAll(function (rows) {
      var list = rows.filter(function (r) { return String(r[2] || '') === name; });
      listerB.set(list);
      infob.textContent = num(list.length) + ' كتابًا';
      if (!list.length) infob.textContent = 'لا كتب لهذا المؤلف في الفهرس.';
    }, function () { infob.textContent = 'تعذّر تحميل البيانات.'; });
  }

  /* ================= السلاسل ================= */
  var sePage = document.querySelector('[data-page="series"]');
  if (sePage) {
    var outs = document.getElementById('series'), infos = document.getElementById('info'), mores = document.getElementById('more');
    var listerS = Lister({
      out: outs, info: infos, more: mores, page: 40,
      row: function (r) {
        var li = document.createElement('li');
        li.className = 'book';
        li.innerHTML = '<span class="ic"><svg class="i" aria-hidden="true"><use href="#i-layers"/></svg></span>' +
          '<a href="/book?id=' + encodeURIComponent(r[2]) + '"><span class="tt"></span><span class="au"></span></a>' +
          '<span class="mt"></span>';
        li.querySelector('.tt').textContent = r[0];
        li.querySelector('.au').textContent = 'أول نسخة في المكتبة: ' + (r[3] || '');
        li.querySelector('.mt').textContent = num(r[1]) + ' نسخة';
        return li;
      }
    });
    getJSON('/data/series.json').then(function (rows) {
      listerS.set(rows);
      infos.textContent = num(rows.length) + ' عملًا له أكثر من نسخة';
    }).catch(function () { infos.textContent = 'تعذّر تحميل البيانات.'; });
  }

  /* ================= الأكثر قراءة ================= */
  var mrPage = document.querySelector('[data-page="most-read"]');
  if (mrPage) {
    var outm = document.getElementById('books'), infom = document.getElementById('info'), morem = document.getElementById('more');
    var local = null;
    try { local = JSON.parse(localStorage.getItem('miraj-reads') || '{}'); } catch (e) { local = {}; }
    var ids = Object.keys(local).sort(function (a, b) { return local[b] - local[a]; }).slice(0, 60);
    var listerM = Lister({ out: outm, info: infom, more: morem, row: bookRow, page: 30 });
    metaFor(ids).then(function (rows) {
      if (rows.length) {
        listerM.set(rows);
        infom.textContent = 'مرتّبة حسب ما فتحته على هذا الجهاز (' + num(rows.length) + ')';
      } else {
        infom.textContent = 'لم تُفتح أي كتب على هذا الجهاز بعد. افتح أي كتاب وسيظهر هنا.';
        document.getElementById('fallback').hidden = false;
        getJSON('/data/series.json').then(function (sr) {
          var fb = Lister({ out: document.getElementById('fb'), info: document.getElementById('fbinfo'), more: document.getElementById('fbmore'), row: function (r) {
            var li = document.createElement('li');
            li.className = 'book';
            li.innerHTML = '<span class="ic"><svg class="i" aria-hidden="true"><use href="#i-layers"/></svg></span>' +
              '<a href="/book?id=' + encodeURIComponent(r[2]) + '"><span class="tt"></span><span class="au"></span></a><span class="mt"></span>';
            li.querySelector('.tt').textContent = r[0];
            li.querySelector('.au').textContent = r[3] || '';
            li.querySelector('.mt').textContent = num(r[1]) + ' نسخة';
            return li;
          }, page: 20 });
          fb.set(sr.slice(0, 200));
          document.getElementById('fbinfo').textContent = num(sr.length) + ' عملًا متعدد النسخ';
        });
      }
    }).catch(function () { infom.textContent = 'تعذّر تحميل البيانات.'; });
  }

  /* ================= رفوفي ================= */
  var shPage = document.querySelector('[data-page="shelf"]');
  if (shPage) {
    var outs2 = document.getElementById('books'), infos2 = document.getElementById('info'), mores2 = document.getElementById('more');
    var listerSh = Lister({ out: outs2, info: infos2, more: mores2, row: bookRow, page: 30 });
    var ids2 = shelfGet();
    if (!ids2.length) {
      infos2.textContent = 'رفك فاضي. افتح أي كتاب واضغط «أضف إلى رفوفي».';
    } else {
      metaFor(ids2).then(function (rows) {
        listerSh.set(rows);
        infos2.textContent = num(ids2.length) + ' كتابًا في رفك (محفوظة على جهازك فقط)';
      }).catch(function () { infos2.textContent = 'تعذّر تحميل البيانات.'; });
    }
    var clear = document.getElementById('clear');
    if (clear) clear.addEventListener('click', function () { shelfSet([]); location.reload(); });
  }

  /* ================= صفحة الكتاب ================= */
  var bPage = document.querySelector('[data-page="book"]');
  if (bPage) {
    var id = new URL(location.href).searchParams.get('id') || '';
    if (!id) { var _pm = location.pathname.match(/^\/book\/(.+)$/); if (_pm) { id = decodeURIComponent(_pm[1]).replace(/\/+$/, ''); } }
    var setT = function (s) { document.querySelectorAll('[data-b=title]').forEach(function (e) { e.textContent = s; }); };
    var art = document.getElementById('rtext'), status = document.getElementById('rstatus');
    var chunks = [], page = 0;

    function bumpRead(bid) {
      try {
        var m = JSON.parse(localStorage.getItem('miraj-reads') || '{}');
        m[bid] = (m[bid] || 0) + 1;
        localStorage.setItem('miraj-reads', JSON.stringify(m));
      } catch (e) {}
    }
    function splitText(t) {
      t = t.replace(/\r/g, '');
      var paras = t.split(/\n{2,}/), out = [], cur = '';
      paras.forEach(function (p) {
        p = p.trim();
        if (!p) return;
        if ((cur + '\n\n' + p).length > 9000 && cur) { out.push(cur); cur = p; }
        else cur = cur ? cur + '\n\n' + p : p;
      });
      if (cur) out.push(cur);
      return out;
    }
    function paintChunk() {
      if (!chunks.length) return;
      art.textContent = chunks[page];
      art.scrollTop = 0;
      document.getElementById('pinfo').textContent = 'صفحة ' + num(page + 1) + ' من ' + num(chunks.length);
      document.getElementById('prev').disabled = page === 0;
      document.getElementById('next').disabled = page >= chunks.length - 1;
    }
    function showSourceNote(msg, url) {
      status.hidden = false;
      status.textContent = msg;
      var a = document.createElement('a');
      a.href = url || (document.getElementById('bsrc') || {}).href || '#';
      a.className = 'btn'; a.rel = 'noopener nofollow'; a.target = '_blank';
      a.textContent = 'عرض على المصدر ↗';
      status.appendChild(document.createElement('br'));
      status.appendChild(a);
    }
    function paintText(t) {
      chunks = splitText(t);
      if (chunks.length > 1 && chunks[0].length < 600) { chunks[1] = chunks[0] + String.fromCharCode(10, 10) + chunks[1]; chunks.shift(); }

      page = 0;
      status.hidden = true;
      document.getElementById('rwrap').hidden = false;
      paintChunk();
    }
    function loadStatic(bid) {
      if (typeof DecompressionStream === 'undefined') return Promise.resolve(null);
      return fetch('/data/text/' + encodeURIComponent(bid) + '.txt.gz', { cache: 'force-cache' })
        .then(function (r) {
          if (!r.ok) throw new Error('miss');
          return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text();
        })
        .then(function (t) { return (t && t.length > 200) ? t : null; })
        .catch(function () { return null; });
    }
    function loadArchive(bid) {
      var m = /^(ia_|aco_|cm_)(.+)$/.exec(bid || '');
      if (!m) return Promise.resolve(null);
      var key = m[2];
      return fetch('https://archive.org/download/' + encodeURIComponent(key) + '/' + encodeURIComponent(key) + '_djvu.txt', { cache: 'force-cache' })
        .then(function (r) { return r.ok ? r.text() : null; })
        .then(function (t) { return (t && t.length > 1500) ? t : null; })
        .catch(function () { return null; });
    }
    function wikiParse(host, title) {
      var api = host + '/w/api.php?format=json&formatversion=2&action=parse&prop=text'
        + '&redirects=1&disableeditsection=1&origin=*&page=' + encodeURIComponent(title);
      return fetch(api, { cache: 'force-cache' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || j.error) return null;
          var html = (j.parse && j.parse.text) || '';
          if (!html) return null;
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var drop = doc.querySelectorAll('style,script,table,.mw-editsection,.navbox,.headertemplate,#headertemplate,.noprint,.ws-noexport,.mw-empty-elt,.toc,#toc,.mw-jump-link,.mw-editsection-bracket');
          for (var i = 0; i < drop.length; i++) { drop[i].remove(); }
          var root = doc.querySelector('.mw-parser-output') || doc.body;
          var t = (root.textContent || '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
          t = t.split('\n').filter(function (line) {
            return !/^\s*\]{1,2}\s*$/.test(line) && line.indexOf('نزل نسخة مطبوعة') === -1;
          }).join('\n').trim();
          return t.length > 2500 ? t : null;
        })
        .catch(function () { return null; });
    }
    function loadWiki(title, lang) {
      if (!title) return Promise.resolve(null);
      /* تطبيع عنوان ويكي مصدر: شيل لاحقة (قصيدة)/(شعر) وحوّل الأرقام العربية-الهندية */
      var _rawTitle = String(title);
      var _normTitle = _rawTitle.replace(/\s*\((?:قصيدة|شعر|قصيدة شعرية)\)\s*$/, '')
        .replace(/[\u0660-\u0669]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }).trim();
      if (_normTitle) title = _normTitle;
      var host = 'https://' + (/^[a-z]{2,3}$/.test(lang || '') ? lang : 'ar') + '.wikisource.org';
      return wikiParse(host, title).then(function (t) {
        if (t) return t;
        var q = host + '/w/api.php?format=json&formatversion=2&action=query&list=search&srlimit=1&origin=*&srsearch=' + encodeURIComponent(title);
        return fetch(q, { cache: 'force-cache' })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            var hits = (j && j.query && j.query.search) || [];
            var hit = hits[0] && hits[0].title;
            if (!hit || hit === title) return null;
            var norm = function (x) { return String(x).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').replace(/[\(\)\[\]«»"'،:؛.\-]/g, ' ').replace(/\s+/g, ' ').trim(); };
            var a = norm(title), b = norm(hit), key = a.slice(0, 12);
            if (!key || (b.indexOf(key) === -1 && a.indexOf(b) === -1)) return null;
            return wikiParse(host, hit);
          })
          .catch(function () { return null; });
      });
    }
    function loadText(bid, title, lang) {
      status.textContent = 'جارٍ جلب نص الكتاب…';
      (/^pg\d+$/.test(bid) ? loadStatic(bid) : Promise.resolve(null)).then(function (t) {
        if (t) { paintText(t); return; }
        var wiki = /^ws_/.test(bid) ? loadWiki(title, lang) : Promise.resolve(null);
        wiki.then(function (w) {
          if (w) { paintText(w); return; }
          loadArchive(bid).then(function (a) {
            if (a) { paintText(a); return; }
            showSourceNote('هذا العمل متاح للعرض على صفحة المصدر، وليس نصًّا كاملًا داخل مِعراج.');
          });
        });
      });
    }

    if (!/^[A-Za-z0-9_.:\-]{2,90}$/.test(id)) {
      setT('كتاب غير معروف');
      status.textContent = 'رابط الكتاب غير صحيح.';
    } else {
      var shard = 0;
      for (var k = 0; k < id.length; k++) shard = (shard * 31 + id.charCodeAt(k)) % 64;
      getJSON('/data/meta/' + shard + '.json').then(function (m) {
        var r = m[id];
        if (!r) { setT('كتاب غير موجود في الفهرس'); status.textContent = 'لم نجد هذا الكتاب في فهرس المكتبة.'; return; }
        setT(r[1]);
        document.title = r[1] + ' — مِعراج';
        document.getElementById('ba').textContent = r[2] || 'مؤلف غير معروف';
        var au = document.getElementById('ba');
        au.href = r[7] ? '/author/' + encodeURIComponent(r[7]) : '/authors';
        document.getElementById('bc').textContent = catName(r[3]);
        document.getElementById('bc').href = '/cat/' + r[3];
        document.getElementById('bl').textContent = langName(r[4]);
        document.getElementById('blic').textContent = LIC[r[6]] || 'ترخيص غير محدد — يُراجع على المصدر';
        var bnote = document.getElementById('bnote');
        if (bnote) { if (r[8]) { bnote.hidden = false; bnote.textContent = r[8]; } else { bnote.hidden = true; bnote.textContent = ''; } }
        var src = document.getElementById('bsrc');
        var builder = (window.MIRAJ_SRCURL || {})[r[5]] || (window.MIRAJ_SRC2 || {})[r[5]];
        var shardSrc = 0, ci;
        for (ci = 0; ci < id.length; ci++) shardSrc = (shardSrc * 31 + id.charCodeAt(ci)) % 64;
        var setSrc = function (u) {
          if (u) {
            src.href = u;
            src.hidden = false;
            src.textContent = (r[5] === 'lv') ? 'استمع — كتاب صوتي' : 'المصدر';
          } else {
            src.removeAttribute('href');
            src.hidden = true;
            if (bnote) { bnote.hidden = false; bnote.textContent = 'للقراءة في الموقع فقط — مفيش نسخة على مصدر خارجي'; }
          }
        };
        if (builder) { setSrc(builder(r[0])); }
        else {
          setSrc(null);
          try {
            fetch('/data/src/' + shardSrc + '.json', { cache: 'force-cache' }).then(function (x) { return x.json(); }).then(function (m) { if (m && m[id]) { setSrc(m[id]); } }).catch(function () {});
          } catch (e2) {}
        }
        var sb = document.getElementById('shelfbtn');
        if (sb) { shelfBtn(sb, id); sb.addEventListener('click', function () { var a = shelfGet(); var i = a.indexOf(id); if (i > -1) a.splice(i, 1); else a.push(id); shelfSet(a); shelfBtn(sb, id); }); }
        bumpRead(id);
        loadText(id, r[1], r[4]);
      }).catch(function () {
        setT('تعذّر تحميل بيانات الكتاب');
        status.textContent = 'أعد تحميل الصفحة.';
      });
    }
    document.getElementById('prev').addEventListener('click', function () { if (page > 0) { page--; paintChunk(); } });
    document.getElementById('next').addEventListener('click', function () { if (page < chunks.length - 1) { page++; paintChunk(); } });
    document.querySelectorAll('[data-fs]').forEach(function (b) {
      b.addEventListener('click', function () {
        art.classList.remove('sm', 'lg');
        if (b.dataset.fs === 'sm') art.classList.add('sm');
        if (b.dataset.fs === 'lg') art.classList.add('lg');
      });
    });
  }
})();


/* عامل الخدمة: تحديث فوري عند وجود نسخة جديدة + قراءة دون اتصال */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var had = !!navigator.serviceWorker.controller;
  var KEY = 'miraj-sw-reload';
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!had) { had = true; return; }
    var last = 0;
    try { last = parseInt(sessionStorage.getItem(KEY) || '0', 10) || 0; } catch (e) {}
    if (Date.now() - last < 15000) return;
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    location.reload();
  });
  navigator.serviceWorker.register('/sw.js', {updateViaCache: 'none'}).then(function (reg) {
    try { reg.update(); } catch (e) {}
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') { try { reg.update(); } catch (e) {} }
    });
  }).catch(function () {});
})();


/* لوحة التثبيت: تظهر فقط لو المتصفح يدعم التثبيت، وتختفي لو التطبيق متثبت */
(function () {
  var card = document.getElementById('instCard');
  if (!card) return;
  var btn = document.getElementById('instBtn');
  var guide = document.getElementById('instGuide');
  var standalone = false;
  try {
    standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  } catch (e) {}
  if (standalone) { card.hidden = true; return; }
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e; card.hidden = false;
  });
  window.addEventListener('appinstalled', function () { card.hidden = true; });
  if (guide) {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) {
      guide.innerHTML = '١) دوس زر المشاركة تحت. ٢) اختار «إضافة إلى الشاشة الرئيسية». ٣) دوس «إضافة».';
    } else if (/Android/.test(ua)) {
      guide.innerHTML = '١) افتح قائمة كروم فوق على اليمين. ٢) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». ٣) أكّد «إضافة».';
    }
  }
  if (!btn) return;
  btn.addEventListener('click', function () {
    if (deferred) {
      deferred.prompt();
      if (deferred.userChoice) deferred.userChoice.then(function () { deferred = null; });
      return;
    }
    var d = card.querySelector('details');
    if (d) d.open = true;
  });
})();


/* الأغلفة الحقيقية: ملف واحد، لا بحث وقت العرض */
var COV = null, COV_WAIT = [];
function covReady(cb) { if (COV) { cb(COV); return; } COV_WAIT.push(cb); }
fetch('/data/covers.json?v=2', { cache: 'force-cache' })
  .then(function (r) { return r.json(); })
  .then(function (m) { COV = m || {}; COV_WAIT.splice(0).forEach(function (f) { try { f(COV); } catch (e) {} }); })
  .catch(function () { COV = {}; COV_WAIT.splice(0).forEach(function (f) { try { f(COV); } catch (e) {} }); });

/* رفوف الأقسام: ٣ أغلفة حقيقية من كتب القسم نفسه */
(function () {
  var cards = document.querySelectorAll('.catcard .cov .shelf[data-shelf]');
  if (!cards.length) return;
  fetch('/data/cat-samples.json', { cache: 'force-cache' })
    .then(function (r) { return r.json(); })
    .then(function (m) {
      covReady(function (covs) {
        for (var i = 0; i < cards.length; i++) {
          var el = cards[i], list = m[el.getAttribute('data-shelf')] || [];
          var usable = [];
          for (var q = 0; q < list.length; q++) {
            var c = covs[String(list[q][0])];
            if (c && c.u) usable.push(c.u);
            if (usable.length === 3) break;
          }
          if (!usable.length) {
            var cv = el.parentNode;
            cv.style.backgroundImage = "url('/img/cov/" + el.getAttribute('data-shelf') + ".webp')";
            cv.style.backgroundSize = 'cover';
            cv.style.backgroundPosition = 'center';
            cv.classList.add('nocov');
            continue;
          }
          var html = '';
          for (var j = 0; j < usable.length; j++) {
            html += '<i class="mini m' + j + '"><img loading="lazy" decoding="async" referrerpolicy="no-referrer" width="120" height="160" alt="" onerror="var p=this.parentNode;if(p)p.remove();" src="' + usable[j] + '"></i>';
          }
          el.innerHTML = html;
        }
      });
    })
    .catch(function () {});
})();


/* تثبيت التطبيق من المتصفح (PWA) — بدون عدّاد تحميل، التثبيت له مسار آخر */
(function () {
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    var m = document.getElementById('instmsg');
    if (m) m.textContent = 'المتصفح جاهز للتثبيت. اضغط الزر واختر «تثبيت».';
  });
  window.addEventListener('appinstalled', function () {
    var m = document.getElementById('instmsg');
    if (m) m.textContent = 'تم تثبيت مِعراج على جهازك.';
  });
  var btn = document.querySelector('[data-install-app]');
  if (btn) btn.addEventListener('click', function () {
    var m = document.getElementById('instmsg');
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function (r) {
        if (r && r.outcome === 'accepted') { if (m) m.textContent = 'تم التثبيت. مِعراج بقى على شاشتك.'; }
        else if (m) m.textContent = 'لم يتم التثبيت. تقدر تجرب تاني من قائمة المتصفح.';
        deferred = null;
      }).catch(function () {});
    } else if (window.matchMedia('(display-mode: standalone)').matches) {
      if (m) m.textContent = 'مِعراج مثبَّت بالفعل وتفتحه من شاشتك.';
    } else if (m) {
      m.textContent = 'متصفحك مش بيسمح بالتثبيت من الزر ده. من كروم: القائمة ⋮ ثم «تثبيت التطبيق». على الآيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».';
    }
  });
})();

/* --- تصليح روابط ACO ---
   الكتب اللي معرّفها <جهة>_aco<رقم> موجودة على موقع ACO نفسه،
   وأرشيف الإنترنت شال المجموعة. الباقي بيفضل على السلوك القديم. */
(function () {
  try {
    var old = window.MIRAJ_SRCURL && window.MIRAJ_SRCURL.aco;
    if (typeof old !== 'function') return;
    window.MIRAJ_SRCURL.aco = function (i) {
      var m = /^(?:aco_)?([a-z]+_aco\d+)$/.exec(i || '');
      if (m) return 'https://aco.dlib.nyu.edu/book/' + m[1] + '/1';
      return old(i);
    };
  } catch (e) {}
})();
