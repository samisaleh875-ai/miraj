/* مِعراج — رفّ «من المكتبة بأغلفتها» على الرئيسية
   بيقرا covers.json اللي البناء بيولّده من books-index.json (كتب archive.org بأغلفة حقيقية).
   مفيش لون ثابت هنا: كل الألوان من رموز المنظومة. */
(function () {
  'use strict';
  if (window.__samiCoversBooted) return;
  window.__samiCoversBooted = 1;

  function root() {
    var m = location.pathname.match(/^(\/[^\/]+\/)/);
    return m ? m[1] : '/';
  }

  function isHome() {
    var p = location.pathname.replace(/\/+$/, '');
    return /^(\/miraj)?$/.test(p) || /index\.html$/.test(p);
  }

  function catKey() {
    var m = location.pathname.match(/\/cat\/([^\/\.]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  }

  function card(b) {
    var a = document.createElement('a');
    a.className = 'cr-card';
    a.href = root() + 'book/' + encodeURIComponent(b.id) + '.html';

    var wrap = document.createElement('div');
    wrap.className = 'cr-cover';

    var img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = 'غلاف ' + (b.t || '');
    img.src = b.c;
    img.addEventListener('error', function () {
      wrap.classList.add('cr-nocover');
      img.remove();
    });
    wrap.appendChild(img);

    var t = document.createElement('b');
    t.textContent = b.t || '';
    var au = document.createElement('span');
    au.textContent = b.a || '';

    a.appendChild(wrap);
    a.appendChild(t);
    a.appendChild(au);
    return a;
  }

  function render(list) {
    if (!list || !list.length) return;
    if (document.querySelector('.covers-rail')) return;
    var main = document.querySelector('main') || document.body;
    var hero = main.querySelector('.hero');
    var anchor = main.querySelector('.sections');

    var sec = document.createElement('section');
    sec.className = 'covers-rail wrap';
    sec.setAttribute('aria-labelledby', 'cr-title');

    var h = document.createElement('h2');
    h.id = 'cr-title';
    h.className = 'cr-title';
    h.textContent = 'من المكتبة — بأغلفتها';

    var sub = document.createElement('p');
    sub.className = 'cr-sub';
    sub.textContent = 'كتب حقيقية بأغلفتها الأصلية، تفتح على صفحة الكتاب للقراءة أو التحميل.';

    var grid = document.createElement('div');
    grid.className = 'cr-grid';
    list.forEach(function (b) { grid.appendChild(card(b)); });

    sec.appendChild(h);
    sec.appendChild(sub);
    sec.appendChild(grid);

    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor);
    else if (hero && hero.parentNode) hero.parentNode.insertBefore(sec, hero.nextSibling);
    else main.insertBefore(sec, main.firstChild);
  }

  function renderCat(list) {
    if (!list || !list.length) return;
    if (document.querySelector('.covers-rail')) return;
    var main = document.querySelector('main') || document.body;
    var mdlist = main.querySelector('ul.mdlist, ol.mdlist');

    var sec = document.createElement('section');
    sec.className = 'covers-rail wrap covers-cat';
    var h = document.createElement('h2');
    h.className = 'cr-title';
    h.textContent = 'كتب القسم — بأغلفتها';
    var sub = document.createElement('p');
    sub.className = 'cr-sub';
    sub.textContent = 'أول ' + list.length + ' كتابًا بأغلفة حقيقية — الغلاف يفتح صفحة الكتاب للقراءة أو التحميل.';
    // الرقم القديم «N كتابًا من هذا القسم» بيكذّب الرفّ — بيتشال
    var stale = [].slice.call(main.querySelectorAll('p, div, span')).filter(function (e) {
      return e.children.length === 0 && /كتابًا من هذا القسم|كتاب من هذا القسم/.test(e.textContent || '');
    });
    stale.forEach(function (e) { e.style.display = 'none'; });
    var grid = document.createElement('div');
    grid.className = 'cr-grid';
    list.forEach(function (b) { grid.appendChild(card(b)); });

    var more = document.createElement('a');
    more.className = 'cr-more';
    more.href = root() + 'library';
    more.textContent = 'افتح القسم كامل في المكتبة ←';

    sec.appendChild(h); sec.appendChild(sub); sec.appendChild(grid); sec.appendChild(more);

    if (mdlist && mdlist.parentNode) mdlist.parentNode.insertBefore(sec, mdlist);
    else main.insertBefore(sec, main.firstChild);
  }

  function start() {
    var key = catKey();
    if (key) {
      fetch(root() + 'covers-by-cat.json?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (map) { if (map && map[key]) renderCat(map[key]); })
        .catch(function () {});
      return;
    }
    if (!isHome()) return;
    fetch(root() + 'covers.json?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (list) { if (list) render(list); })
      .catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
