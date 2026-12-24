/* وِثاق — «أشوف إيه النهاردة؟»: اختيار سريع لفيلم على مقاس الوقت والمزاج، مع سبب الاختيار. */
(function () {
  'use strict';

  var timeEl = document.getElementById('pk-time');
  var moodEl = document.getElementById('pk-mood');
  var depthEl = document.getElementById('pk-depth');
  var goEl = document.getElementById('pk-go');
  var outEl = document.getElementById('pk-out');
  if (!timeEl || !goEl || !outEl) return;

  var DOCS = (window.WITHAQ_DOCS || []).slice();
  var CATS = window.WITHAQ_CATS || [];
  var L = window.WITHAQ_LANG || {};
  var code = L.code || 'ar';
  var LAST = 'wq_last_pick';

  var T = {
    ar: {
      any: 'مش فارقة', m30: 'نص ساعة', m60: 'ساعة', m120: 'ساعتين أو أكتر',
      light: 'خفيف', deep: 'عميق',
      time: 'عندك قد إيه وقت؟', mood: 'مزاجك إيه؟', depth: 'خفيف ولا عميق؟',
      watch: 'شاهد الفيلم', again: 'حاجة تانية', yt: 'افتح على يوتيوب',
      why: 'ليه الفيلم ده؟', pick: 'اختار لي فيلم',
      reason: 'لأنه {cat} في {dur} من {src}',
      none: 'مفيش فيلم مطابق للاختيارات دي. جرّب وقت أطول أو مزاج تاني.'
    },
    en: {
      any: 'Any', m30: 'Half an hour', m60: 'An hour', m120: 'Two hours +',
      light: 'Light', deep: 'Deep',
      time: 'How much time do you have?', mood: 'What is your mood?', depth: 'Light or deep?',
      watch: 'Watch the film', again: 'Another one', yt: 'Open on YouTube',
      why: 'Why this film?', pick: 'Pick a film for me',
      reason: 'Because it is {cat}, {dur} long, from {src}',
      none: 'Nothing matches these choices. Try a longer time or another mood.'
    }
  }[code];
  if (!T) T = {
    any: 'مش فارقة', m30: 'نص ساعة', m60: 'ساعة', m120: 'ساعتين أو أكتر',
    light: 'خفيف', deep: 'عميق',
    time: 'عندك قد إيه وقت؟', mood: 'مزاجك إيه؟', depth: 'خفيف ولا عميق؟',
    watch: 'شاهد الفيلم', again: 'حاجة تانية', yt: 'افتح على يوتيوب',
    why: 'ليه الفيلم ده؟', pick: 'اختار لي فيلم',
    reason: 'لأنه {cat} في {dur} من {src}',
    none: 'مفيش فيلم مطابق للاختيارات دي.'
  };

  var S = { time: 'any', mood: 'any', depth: 'any' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dur(m) {
    m = m || 0;
    if (code === 'en') return m >= 60 ? (Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + 'm' : '')) : m + ' min';
    if (m >= 60) return Math.floor(m / 60) + ' ساعة' + (m % 60 ? ' و' + (m % 60) + ' د' : '');
    return m + ' دقيقة';
  }
  /* صفحة الأدوات بتحمّل data.js بس: الأسماء والأيقونات من WITHAQ_CATS ومن ملف اللغة */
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
  function link(it) { return 'documentary.html?id=' + encodeURIComponent(it.id); }
  function thumb(it) { return window.WITHAQ_THUMB ? window.WITHAQ_THUMB(it) : ('https://i.ytimg.com/vi/' + it.yt + '/hqdefault.jpg'); }

  function chips(el, items, key) {
    el.innerHTML = items.map(function (o) {
      return '<button class="chip' + (S[key] === o[0] ? ' active' : '') + '" type="button" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>';
    }).join('');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      S[key] = b.getAttribute('data-v');
      [].forEach.call(el.querySelectorAll('.chip'), function (c) { c.classList.toggle('active', c === b); });
    });
  }

  chips(timeEl, [['any', T.any], ['30', T.m30], ['60', T.m60], ['120', T.m120]], 'time');
  var moods = [['any', T.any]].concat(CATS.map(function (c) { return [c.slug, c.icon + ' ' + catName(c.slug)]; }));
  chips(moodEl, moods, 'mood');
  chips(depthEl, [['any', T.any], ['light', T.light], ['deep', T.deep]], 'depth');

  function pool() {
    return DOCS.filter(function (d) {
      if (!d.mins) return false;
      if (S.time === '30' && !(d.mins <= 30)) return false;
      if (S.time === '60' && !(d.mins > 30 && d.mins <= 60)) return false;
      if (S.time === '120' && !(d.mins > 60)) return false;
      if (S.mood !== 'any' && d.cat !== S.mood) return false;
      return true;
    });
  }

  var openItem = null;
  var modal = document.getElementById('tool-modal');
  var tmPlayer = document.getElementById('tm-player');
  var tmTitle = document.getElementById('tm-title');
  var tmMeta = document.getElementById('tm-meta');
  var tmYt = document.getElementById('tm-yt');

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.classList.remove('wq-lock');
    if (tmPlayer) tmPlayer.innerHTML = '';
  }
  function openModal(it) {
    if (!modal) { location.href = link(it); return; }
    openItem = it;
    tmPlayer.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + it.yt + '?autoplay=1&rel=0" title="' + esc(it.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    tmTitle.textContent = it.title;
    tmMeta.textContent = catName(it.cat) + ' · ' + dur(it.mins) + ' · ' + it.src;
    tmYt.href = 'https://www.youtube.com/watch?v=' + it.yt;
    modal.classList.add('open');
    document.body.classList.add('wq-lock');
  }
  if (modal) {
    var closeBtn = document.getElementById('tm-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }

  function render(it) {
    if (!it) { outEl.innerHTML = '<div class="pk-empty">' + esc(T.none) + '</div>'; return; }
    outEl.innerHTML = '<div class="pk-card">'
      + '<button class="pk-thumb" type="button" data-open="1"><img loading="lazy" src="' + esc(thumb(it)) + '" alt="' + esc(it.title) + '">'
      + '<span class="dur">' + esc(dur(it.mins)) + '</span><span class="play"><span>▶</span></span></button>'
      + '<div class="pk-body"><span class="pk-cat">' + catIcon(it.cat) + ' ' + esc(catName(it.cat)) + '</span>'
      + '<h3>' + esc(it.title) + '</h3>'
      + '<div class="pk-why">' + esc(T.why) + ' ' + esc(T.reason.replace('{cat}', catName(it.cat)).replace('{dur}', dur(it.mins)).replace('{src}', it.src)) + '</div>'
      + '<p class="pk-desc">' + esc(it.desc || '') + '</p>'
      + '<div class="pk-actions"><a class="btn btn-gold" href="' + esc(link(it)) + '">' + esc(T.watch) + '</a>'
      + '<button class="btn btn-ghost" type="button" data-again="1">' + esc(T.again) + '</button>'
      + '<a class="btn btn-ghost" href="https://www.youtube.com/watch?v=' + esc(it.yt) + '" target="_blank" rel="noopener">' + esc(T.yt) + ' ↗</a></div>'
      + '<span class="pk-src">' + esc(it.src) + '</span></div></div>';
    openItem = it;
    var th = outEl.querySelector('.pk-thumb');
    if (th) th.addEventListener('click', function () { openModal(openItem); });
    var ag = outEl.querySelector('[data-again]');
    if (ag) ag.addEventListener('click', pick);
  }

  function pick() {
    var list = pool();
    if (!list.length) { render(null); return; }
    list.sort(function (a, b) { return a.mins - b.mins; });
    if (S.depth === 'light') list = list.slice(0, Math.max(1, Math.ceil(list.length / 2)));
    else if (S.depth === 'deep') list = list.slice(Math.floor(list.length / 2));
    var last = '';
    try { last = sessionStorage.getItem(LAST) || ''; } catch (e) {}
    var pickIt = null;
    for (var i = 0; i < 20 && list.length; i++) {
      var c = list[Math.floor(Math.random() * list.length)];
      if (c.id !== last) { pickIt = c; break; }
    }
    pickIt = pickIt || list[0];
    try { sessionStorage.setItem(LAST, pickIt.id); } catch (e) {}
    render(pickIt);
  }

  goEl.addEventListener('click', pick);
  goEl.textContent = T.pick;
})();