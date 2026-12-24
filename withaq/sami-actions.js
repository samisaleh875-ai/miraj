/* سامي — أزرار الواجهة المشتركة (ES5). ٢٠ ديسمبر ٢٠٢٦ — نسخة ٢
   (١) زر «أضف للمفضلة» #stdFav — يحفظ ويغيّر النص و aria-pressed.
   (٢) البحث: يفلتر كروت الصفحة الحالية بالكلام المكتوب، ولو مفيش كروت يفوّكس على الخانة.
       مش بيمنع سلوك الصفحة الأصلي: لو الموقع بيروح لصفحة بحث حقيقية، بيروح.
   آمن على أي صفحة مفيهاش الأزرار. */
(function () {
  'use strict';

  /* ── ١) المفضلة ───────────────────────────────────────────── */
  var fav = document.getElementById('stdFav');
  if (fav && !fav.getAttribute('data-wired')) {
    fav.setAttribute('data-wired', '1');
    var KEY = 'sami.fav.' + location.pathname;
    var isOn = function () { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
    var paint = function () {
      var on = isOn();
      fav.setAttribute('aria-pressed', on ? 'true' : 'false');
      fav.setAttribute('aria-label', on ? 'إزالة من المفضلة' : 'أضف للمفضلة');
      fav.setAttribute('title', on ? 'إزالة من المفضلة' : 'أضف للمفضلة');
      var lbl = fav.querySelector('span');
      if (lbl) { lbl.textContent = on ? 'في المفضلة ✓' : 'أضف للمفضلة'; }
    };
    fav.addEventListener('click', function () {
      try { if (isOn()) { localStorage.removeItem(KEY); } else { localStorage.setItem(KEY, '1'); } } catch (e) {}
      paint();
    });
    paint();
  }

  /* ── ٢) البحث ─────────────────────────────────────────────── */
  var AR = /[\u064B-\u0652\u0670\u0640]/g;
  function norm(s) {
    return String(s || '').replace(AR, '')
      .replace(/[\u0623\u0625\u0622]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ').toLowerCase();
  }

  function searchInput() {
    return document.getElementById('stdQ') ||
      document.querySelector('input[type="search"]') ||
      document.querySelector('input[type="text"]');
  }

  var SEL = ['.card', 'article', '.item', '.tool', '.service'];

  function items() {
    var pool = [];
    for (var s = 0; s < SEL.length; s++) {
      var all = [].slice.call(document.querySelectorAll(SEL[s]));
      if (all.length < 4) continue;
      for (var i = 0; i < all.length; i++) pool.push(all[i]);
    }
    var out = [];
    for (var a = 0; a < pool.length; a++) {
      var nested = false;
      for (var b = 0; b < pool.length; b++) {
        if (a !== b && pool[b] !== pool[a] && pool[b].contains(pool[a])) { nested = true; break; }
      }
      if (!nested && out.indexOf(pool[a]) < 0) out.push(pool[a]);
    }
    return out.length >= 4 ? out : [];
  }

  function restore(items) {
    for (var i = 0; i < items.length; i++) {
      if (items[i].getAttribute('data-sami-d0') !== null) {
        items[i].style.display = items[i].getAttribute('data-sami-d0');
        items[i].removeAttribute('data-sami-d0');
      }
    }
    var st = document.getElementById('samiSearchStatus');
    if (st && st.parentNode) st.parentNode.removeChild(st);
  }

  function status(items, q, n) {
    var st = document.getElementById('samiSearchStatus');
    if (!st) {
      st = document.createElement('div');
      st.id = 'samiSearchStatus';
      st.setAttribute('role', 'status');
      st.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0;' +
        'padding:10px 14px;border-radius:12px;font:600 15px/1.5 system-ui,Tahoma,sans-serif;' +
        'background:rgba(127,127,127,.12);border:1px solid rgba(127,127,127,.35);';
      items[0].parentNode.insertBefore(st, items[0]);
    }
    st.textContent = '';
    var t = document.createElement('span');
    t.textContent = n > 0 ? (n + ' نتيجة عن «' + q + '»') : ('مفيش نتيجة عن «' + q + '»');
    st.appendChild(t);
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'مسح البحث';
    b.style.cssText = 'cursor:pointer;border:0;border-radius:9px;padding:5px 12px;font:inherit;' +
      'background:rgba(127,127,127,.25);color:inherit;';
    b.addEventListener('click', function () {
      var inp = searchInput();
      if (inp) inp.value = '';
      restore(items);
    });
    st.appendChild(b);
  }

  function itemsNow() { return items(); }

  function apply(q) {
    var items = itemsNow();
    var inp = searchInput();
    if (!items.length) { if (inp) { try { inp.focus(); } catch (e) {} } return 0; }
    var nq = norm(q);
    if (!nq) { restore(items); return -1; }
    var shown = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.getAttribute('data-sami-d0') === null) {
        it.setAttribute('data-sami-d0', it.style.display || '');
      }
      var hit = norm(it.textContent).indexOf(nq) >= 0;
      it.style.display = hit ? it.getAttribute('data-sami-d0') : 'none';
      if (hit) shown++;
    }
    status(items, q, shown);
    var st = document.getElementById('samiSearchStatus');
    if (st && st.scrollIntoView) {
      try { st.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e2) { st.scrollIntoView(); }
    }
    return shown;
  }

  var timer = 0;
  function debounced(q) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { apply(q); }, 220);
  }

  /* لو الصفحة ليها مسار بحث حقيقي (action فيه search) سيبها تنقّل زي ما هي */
  var formEl = document.getElementById('stdSearchForm');
  var hasRoute = !!(formEl && /search/i.test(formEl.getAttribute('action') || ''));

  var inp0 = hasRoute ? null : searchInput();
  if (inp0 && !inp0.getAttribute('data-sami-search')) {
    inp0.setAttribute('data-sami-search', '1');
    var onType = function () { debounced(inp0.value); };
    inp0.addEventListener('input', onType);
    inp0.addEventListener('keyup', function (e) {
      if (e.keyCode === 27) { inp0.value = ''; apply(''); }
    });
  }

  /* إرسال الفورم أو ضغط زر «ابحث»: نفلتر من غير منع سلوك الصفحة */
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.querySelector || !f.querySelector('input[type="search"],#stdQ')) return;
    if (hasRoute) return;
    var q = '';
    var i1 = f.querySelector('#stdQ') || f.querySelector('input[type="search"]');
    if (i1) q = i1.value;
    apply(q);
  }, true);

  var btns = [].slice.call(document.querySelectorAll('button,a[role="button"],a'));
  for (var i = 0; i < btns.length; i++) {
    (function (b) {
      if (b.id === 'stdFav' || b.getAttribute('data-wired-search')) return;
      var label = (b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '');
      if (!/ابحث|بحث|search/i.test(label)) return;
      b.setAttribute('data-wired-search', '1');
      b.addEventListener('click', function () {
        if (hasRoute) return;
        var inp = searchInput();
        if (!inp) return;
        var q = (inp.value || '').trim();
        if (q) { if (apply(q) >= 0) return; }
        try { inp.focus(); } catch (e) {}
        try { inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e2) { inp.scrollIntoView(); }
      });
    })(btns[i]);
  }
})();
