/* وِثاق — أدوات: قائمة المشاهدة + اختيار عشوائي. بدون مكتبات، وبدون أي طلب خارجي. */
(function () {
  'use strict';
  var KEY = 'wq_list_v1', LAST = 'wq_last_pick';
  var lang = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
  var T = {
    ar: { add: 'أضف إلى قائمتي', in: 'في قائمتي', remove: 'إزالة من القائمة', pick: 'اختر لي فيلمًا', pickHint: 'فيلم عشوائي من المكتبة', list: 'قائمتي', empty: 'قائمتك فاضية لحد الآن. افتح أي فيلم واضغط «أضف إلى قائمتي» وهتلاقيه هنا.', count: 'فيلم في قائمتك', clear: 'فضّي القائمة' },
    en: { add: 'Add to my list', in: 'In my list', remove: 'Remove from list', pick: 'Pick a film for me', pickHint: 'A random film from the library', list: 'My list', empty: 'Your list is empty. Open any film and press “Add to my list”.', count: 'films in your list', clear: 'Clear list' },
    fr: { add: 'Ajouter à ma liste', in: 'Dans ma liste', remove: 'Retirer de la liste', pick: 'Choisis un film pour moi', pickHint: 'Un film au hasard dans la bibliothèque', list: 'Ma liste', empty: 'Votre liste est vide. Ouvrez un film et appuyez sur « Ajouter à ma liste ».', count: 'films dans votre liste', clear: 'Vider la liste' },
    es: { add: 'Añadir a mi lista', in: 'En mi lista', remove: 'Quitar de la lista', pick: 'Elige una película por mí', pickHint: 'Una película al azar de la biblioteca', list: 'Mi lista', empty: 'Tu lista está vacía. Abre una película y pulsa «Añadir a mi lista».', count: 'películas en tu lista', clear: 'Vaciar la lista' },
    de: { add: 'Zu meiner Liste', in: 'In meiner Liste', remove: 'Aus der Liste entfernen', pick: 'Wähle einen Film für mich', pickHint: 'Ein zufälliger Film aus der Bibliothek', list: 'Meine Liste', empty: 'Deine Liste ist leer. Öffne einen Film und tippe auf „Zu meiner Liste“.', count: 'Filme in deiner Liste', clear: 'Liste leeren' },
    tr: { add: 'Listeme ekle', in: 'Listemde', remove: 'Listeden çıkar', pick: 'Benim için film seç', pickHint: 'Kütüphaneden rastgele bir film', list: 'Listem', empty: 'Listen boş. Bir film aç ve “Listeme ekle”ye bas.', count: 'film listenizde', clear: 'Listeyi boşalt' },
    ur: { add: 'میری فہرست میں شامل کریں', in: 'میری فہرست میں', remove: 'فہرست سے ہٹائیں', pick: 'میرے لیے فلم چنیں', pickHint: 'لائبریری سے کوئی بے ترتیب فلم', list: 'میری فہرست', empty: 'آپ کی فہرست خالی ہے۔ کوئی فلم کھولیں اور «میری فہرست میں شامل کریں» دبائیں۔', count: 'فلمیں آپ کی فہرست میں', clear: 'فہرست خالی کریں' },
    id: { add: 'Tambahkan ke daftar saya', in: 'Ada di daftar saya', remove: 'Hapus dari daftar', pick: 'Pilihkan film untuk saya', pickHint: 'Film acak dari perpustakaan', list: 'Daftar saya', empty: 'Daftar Anda kosong. Buka film lalu tekan “Tambahkan ke daftar saya”.', count: 'film di daftar Anda', clear: 'Kosongkan daftar' },
    ru: { add: 'В мой список', in: 'В моём списке', remove: 'Убрать из списка', pick: 'Выбери фильм за меня', pickHint: 'Случайный фильм из библиотеки', list: 'Мой список', empty: 'Список пуст. Откройте фильм и нажмите «В мой список».', count: 'фильмов в списке', clear: 'Очистить список' }
  };
  var t = T[lang] || T.ar;

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function write(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  function has(id) { return read().indexOf(id) >= 0; }
  function toggle(id) {
    var l = read(), i = l.indexOf(id);
    if (i >= 0) l.splice(i, 1); else l.unshift(id);
    write(l);
    return i < 0;
  }
  function docs() { return window.WQ_ALL || window.WITHAQ_DOCS || []; }
  function byId(id) { var a = docs(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }

  function card(d) {
    var c = window.WITHAQ_CAT ? window.WITHAQ_CAT(d.cat) : null;
    var TR = (window.WITHAQ_LANG && window.WITHAQ_LANG.docs && window.WITHAQ_LANG.docs[d.id]) || {};
    var title = TR.t || d.title, desc = TR.d || d.desc || '';
    var dur = window.WITHAQ_DUR ? window.WITHAQ_DUR(d) : (d.mins + ' د');
    var href = d.lib ? ('library.html?v=' + encodeURIComponent(d.yt)) : ('documentary.html?id=' + encodeURIComponent(d.id));
    var thumb = window.WQ_THUMB ? window.WQ_THUMB(d) : window.WITHAQ_THUMB(d);
    return '<div class="mylist-item">'
      + '<a class="card" href="' + href + '">'
      + '<div class="thumb"><img loading="lazy" src="' + thumb + '" alt="' + esc(title) + '">'
      + '<span class="dur">' + dur + '</span><span class="play"><span>▶</span></span></div>'
      + '<div class="body"><span class="cat">' + (c ? c.icon + ' ' + esc(c.name) : '') + '</span>'
      + '<h3>' + esc(title) + '</h3>' + (desc ? '<p class="desc">' + esc(desc) + '</p>' : '')
      + '<span class="src">📺 ' + esc(d.src) + '</span></div></a>'
      + '<button class="mylist-remove" type="button" data-id="' + esc(d.id) + '">' + t.remove + '</button>'
      + '</div>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---- زر «أضف إلى قائمتي» في صفحة الفيلم ---- */
  function detailButton() {
    var box = document.querySelector('.doc-actions');
    if (!box || box.querySelector('.wq-save')) return;
    var id = new URLSearchParams(location.search).get('id');
    if (!id || !byId(id)) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-ghost wq-save';
    var on = has(id);
    b.textContent = on ? '✓ ' + t.in : '+ ' + t.add;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.addEventListener('click', function () {
      var added = toggle(id);
      b.textContent = added ? '✓ ' + t.in : '+ ' + t.add;
      b.setAttribute('aria-pressed', added ? 'true' : 'false');
      b.classList.toggle('wq-saved', added);
      badge();
    });
    if (on) b.classList.add('wq-saved');
    box.appendChild(b);
  }

  /* ---- زر «اختر لي فيلمًا» في الرئيسية ---- */
  function pickButton() {
    var box = document.querySelector('.hero .actions');
    if (!box || box.querySelector('.wq-pick') || !docs().length) return;
    var b = document.createElement('a');
    b.className = 'btn btn-ghost wq-pick';
    b.href = '#';
    b.title = t.pickHint;
    b.innerHTML = '<svg class="wq-die" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
      + '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/>'
      + '<circle cx="8.5" cy="8.5" r="1.15"/><circle cx="15.5" cy="15.5" r="1.15"/>'
      + '<circle cx="12" cy="12" r="1.15"/><circle cx="15.5" cy="8.5" r="1.15"/><circle cx="8.5" cy="15.5" r="1.15"/>'
      + '</svg><span>' + t.pick + '</span>';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      if (!window.WQ_ALL) { location.href = 'library.html?pick=1'; return; }
      var a = docs(), last = sessionStorage.getItem(LAST) || '';
      var pick = null;
      for (var i = 0; i < 25; i++) {
        var c = a[Math.floor(Math.random() * a.length)];
        if (c && c.id !== last) { pick = c; break; }
      }
      pick = pick || a[Math.floor(Math.random() * a.length)];
      sessionStorage.setItem(LAST, pick.id);
      location.href = pick.lib ? ('library.html?v=' + encodeURIComponent(pick.yt)) : ('documentary.html?id=' + encodeURIComponent(pick.id));
    });
    box.appendChild(b);
  }

  /* ---- صفحة «قائمتي» ---- */
  function renderList() {
    var grid = document.getElementById('mylist-grid');
    if (!grid) return;
    var ids = read(), items = [], i;
    for (i = 0; i < ids.length; i++) { var d = byId(ids[i]); if (d) items.push(d); }
    var info = document.getElementById('mylist-info');
    var clearBtn = document.getElementById('mylist-clear');
    if (info) info.textContent = items.length ? (items.length + ' ' + t.count) : '';
    if (clearBtn) clearBtn.style.display = items.length ? '' : 'none';
    if (!items.length) {
      grid.innerHTML = '<div class="no-results"><span class="big">🎬</span>' + esc(t.empty) + '</div>';
      return;
    }
    grid.innerHTML = items.map(card).join('');
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.mylist-remove');
      if (!b) return;
      e.preventDefault();
      var id = b.getAttribute('data-id');
      var l = read(), k = l.indexOf(id);
      if (k >= 0) { l.splice(k, 1); write(l); }
      renderList();
      badge();
    });
  }

  /* ---- عدّاد صغير جانب رابط «قائمتي» في القائمة ---- */
  function badge() {
    var link = document.querySelector('.main-nav a[data-nav="mylist"]');
    if (!link) return;
    var n = read().length;
    var s = link.querySelector('.wq-badge');
    if (!n) { if (s) s.remove(); return; }
    if (!s) { s = document.createElement('span'); s.className = 'wq-badge'; link.appendChild(s); }
    s.textContent = n;
  }

  function boot() {
    var page = document.body.getAttribute('data-page');
    if (page === 'docs' && document.getElementById('doc-page')) {
      var tries = 0;
      var iv = setInterval(function () {
        detailButton();
        if (document.querySelector('.doc-actions') || ++tries > 40) clearInterval(iv);
      }, 150);
    }
    pickButton();
    renderList();
    badge();
    var cb = document.getElementById('mylist-clear');
    if (cb) cb.addEventListener('click', function () { write([]); renderList(); badge(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.WQ = { list: read, toggle: toggle, has: has };
})();