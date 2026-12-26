/* © سامي صالح — مظهر مِعراج: فاتح / غامق / تلقائي.
   بسيط وآمن: مفيش !important، ومفيش لمس لأي لون جوه الصفحة —
   بيكتب data-mode على <html> والرموز في colors.css هي اللي بتتصرّف.
   الاختيار بيتحفظ على جهاز الزائر في sami.mode. */
(function () {
  'use strict';
  /* الصفحات بتحمّل sami-colors.js أكتر من مرة — نشتغل مرة واحدة بس */
  if (window.__samiColorsBooted) return;
  window.__samiColorsBooted = 1;

  var KEY = 'sami.mode';
  /* ٢٦ ديسمبر ٢٠٢٦ — باليتة مِعراج: ٥ ألوان من نفس منظومة سامي، متغيّرات --s-* بتاعة مِعراج بس. */
  var PAL_KEY = 'sami.palette';
  var PAL_VARS = ['--s-bg','--s-surface','--s-surface-2','--s-border','--s-text','--s-text-muted','--s-brand','--s-brand-2','--s-accent','--s-hdr','--s-glow'];
  var PALETTES = {
    sky:     {'--s-bg':'#0b2230','--s-surface':'#123243','--s-surface-2':'#173d52','--s-border':'rgba(150,215,235,.24)','--s-text':'#f2fbff','--s-text-muted':'#bfd8e4','--s-brand':'#1b6d8c','--s-brand-2':'#7fc4dd','--s-accent':'#9ee0f2','--s-hdr':'rgba(11,34,48,.86)','--s-glow':'rgba(27,109,140,.55)'},
    navy:    {'--s-bg':'#0f1f38','--s-surface':'#182b4d','--s-surface-2':'#1e3459','--s-border':'rgba(140,180,230,.24)','--s-text':'#f9fbff','--s-text-muted':'#c9d6e8','--s-brand':'#3a6ea5','--s-brand-2':'#8fb8e0','--s-accent':'#9ec6ee','--s-hdr':'rgba(15,31,56,.86)','--s-glow':'rgba(58,110,165,.55)'},
    gold:    {'--s-bg':'#1a1508','--s-surface':'#241d0d','--s-surface-2':'#2c2411','--s-border':'rgba(228,192,121,.26)','--s-text':'#fdf9ee','--s-text-muted':'#d8cbaa','--s-brand':'#c9a227','--s-brand-2':'#f4e6c2','--s-accent':'#f0d98a','--s-hdr':'rgba(26,21,8,.86)','--s-glow':'rgba(201,162,39,.45)'},
    emerald: {'--s-bg':'#07231c','--s-surface':'#0b2f26','--s-surface-2':'#0f3a2f','--s-border':'rgba(127,214,187,.24)','--s-text':'#f2fbf7','--s-text-muted':'#bfe0d4','--s-brand':'#0d6b52','--s-brand-2':'#7fd6bb','--s-accent':'#9fe8d3','--s-hdr':'rgba(7,35,28,.86)','--s-glow':'rgba(13,107,82,.55)'},
    bronze:  {'--s-bg':'#1c1409','--s-surface':'#251b0f','--s-surface-2':'#2d2113','--s-border':'rgba(200,160,110,.26)','--s-text':'#fdf8ef','--s-text-muted':'#dcc9b2','--s-brand':'#a8763f','--s-brand-2':'#e6c9a0','--s-accent':'#f0d9b5','--s-hdr':'rgba(28,20,9,.86)','--s-glow':'rgba(168,118,63,.5)'}
  };
  function readPalette() {
    var v = null; try { v = localStorage.getItem(PAL_KEY); } catch (e) {}
    return (v && PALETTES[v]) ? v : '';
  }
  function applyPalette(id, save) {
    var root = document.documentElement;
    for (var i = 0; i < PAL_VARS.length; i++) root.style.removeProperty(PAL_VARS[i]);
    if (id && PALETTES[id]) {
      var t = PALETTES[id];
      for (var k in t) if (t.hasOwnProperty(k)) root.style.setProperty(k, t[k]);
      root.setAttribute('data-jqt', id);
    } else {
      root.removeAttribute('data-jqt'); id = '';
    }
    var heroes = document.querySelectorAll('.hero');
    for (var h = 0; h < heroes.length; h++) {
      if (id) heroes[h].style.setProperty('background-color', PALETTES[id]['--s-bg'], 'important');
      else heroes[h].style.removeProperty('background-color');
    }
    try { if (save !== false) { if (id) localStorage.setItem(PAL_KEY, id); else localStorage.removeItem(PAL_KEY); } } catch (e2) {}
    var sw = document.querySelectorAll('.sc-pal');
    for (var j = 0; j < sw.length; j++) sw[j].setAttribute('aria-pressed', sw[j].getAttribute('data-pal') === id ? 'true' : 'false');
  }
  var root = document.documentElement;
  var mq = null;
  try { if (window.matchMedia) mq = window.matchMedia('(prefers-color-scheme: light)'); } catch (e0) {}

  function readMode() {
    var v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    if (v === 'light' || v === 'dark' || v === 'auto') return v;
    return 'dark';
  }

  function resolve(m) {
    if (m === 'auto') return (mq && mq.matches) ? 'light' : 'dark';
    return (m === 'light') ? 'light' : 'dark';
  }

  function syncButtons(m) {
    var btns = document.querySelectorAll('.sc-mode');
    for (var i = 0; i < btns.length; i++) {
      var on = (btns[i].getAttribute('data-set') === m);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function paint(m) {
    var shown = resolve(m);
    root.setAttribute('data-mode', shown);
    root.setAttribute('data-mode-choice', m);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', shown === 'light' ? '#f4f1ea' : '#0f1f38');
    syncButtons(m);
  }

  function setMode(m) {
    try { localStorage.setItem(KEY, m); } catch (e) {}
    paint(m);
  }

  /* الوضع الافتراضي قبل ما أي حاجة ترسم: بيحقن في الـhead وقت البناء،
     وده احتياط لو الصفحة اتفتحت من غير الحقن. */
  if (!root.getAttribute('data-mode')) paint(readMode());

  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () { if (readMode() === 'auto') paint('auto'); });
  } else if (mq && mq.addListener) {
    mq.addListener(function () { if (readMode() === 'auto') paint('auto'); });
  }

  var ICONS = {
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="4.2" width="18.4" height="12.4" rx="2.2"/><path d="M9 20.4h6M12 16.6v3.8"/></svg>'
  };

  function mount() {
    var host = document.querySelector('header .tools');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sc-colorbtn';
    btn.setAttribute('aria-label', 'مظهر الموقع');
    btn.setAttribute('title', 'مظهر الموقع');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-haspopup', 'dialog');

    if (host) {
      var burger = host.querySelector('.burger');
      if (burger) host.insertBefore(btn, burger); else host.appendChild(btn);
    } else {
      host = document.querySelector('header .bar') || document.querySelector('header');
      if (host) host.appendChild(btn); else document.body.appendChild(btn);
    }

    var panel = document.createElement('div');
    panel.className = 'sc-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'مظهر الموقع');
    panel.innerHTML =
      '<div class="sc-head"><b>مظهر الموقع</b>' +
      '<button class="sc-x" type="button" aria-label="إغلاق">✕</button></div>' +
      '<div class="sc-modes">' +
      '<button class="sc-mode" type="button" data-set="light" aria-pressed="false">' + ICONS.light + 'فاتح</button>' +
      '<button class="sc-mode" type="button" data-set="dark" aria-pressed="false">' + ICONS.dark + 'غامق</button>' +
      '<button class="sc-mode" type="button" data-set="auto" aria-pressed="false">' + ICONS.auto + 'تلقائي</button>' +
      '</div>' +
      '<div class="sc-pals" role="group" aria-label="لون الموقع">' +
      '<button class="sc-pal" type="button" data-pal="sky" title="سماوي" aria-pressed="false" style="--d:#1b6d8c"></button>' +
      '<button class="sc-pal" type="button" data-pal="navy" title="أزرق" aria-pressed="false" style="--d:#3a6ea5"></button>' +
      '<button class="sc-pal" type="button" data-pal="gold" title="ذهبي" aria-pressed="false" style="--d:#c9a227"></button>' +
      '<button class="sc-pal" type="button" data-pal="emerald" title="زمردي" aria-pressed="false" style="--d:#0d6b52"></button>' +
      '<button class="sc-pal" type="button" data-pal="bronze" title="برونزي" aria-pressed="false" style="--d:#a8763f"></button>' +
      '<button class="sc-pal sc-pal-reset" type="button" data-pal="" title="الافتراضي" aria-pressed="false">افتراضي</button>' +
      '</div>' +
      '<p class="sc-note">تلقائي معناها إن الموقع يتبع إعداد الجهاز نفسه.</p>';
    document.body.appendChild(panel);

    try { if (mq && mq.addEventListener) mq.addEventListener('change', function () { paint(readMode()); }); } catch (e1) {}
    function open() {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      syncButtons(readMode());
      var first = panel.querySelector('.sc-mode[aria-pressed="true"]') || panel.querySelector('.sc-mode');
      if (first && first.focus) first.focus();
    }
    function close(back) {
      if (panel.hidden) return;
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (back && btn.focus) btn.focus();
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (panel.hidden) open(); else close(false);
    });

    panel.addEventListener('click', function (e) {
      var t = e.target;
      var x = t && t.closest ? t.closest('.sc-x') : null;
      if (x) { close(true); return; }
      var pal = t && t.closest ? t.closest('.sc-pal') : null;
      if (pal) { applyPalette(pal.getAttribute('data-pal') || ''); return; }
      var m = t && t.closest ? t.closest('.sc-mode') : null;
      if (m) setMode(m.getAttribute('data-set'));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) close(true);
    });

    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      var t = e.target;
      if (panel.contains(t) || btn.contains(t)) return;
      close(false);
    });

    function paintBtn() {
      var m = readMode();
      btn.innerHTML = ICONS[m] || ICONS.auto;
    }
    var _setMode = setMode;
    setMode = function (m) { _setMode(m); paintBtn(); };
    paintBtn();
    paint(readMode());
    applyPalette(readPalette(), false);
    if (!document.getElementById('sc-pal-css')) {
      var st = document.createElement('style'); st.id = 'sc-pal-css';
      st.textContent = '.sc-pals{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0 4px}' + '.sc-pal{width:30px;height:30px;min-width:30px;border-radius:50%;border:2px solid rgba(0,0,0,.18);background:var(--d,#888);cursor:pointer;padding:0}' + '.sc-pal[aria-pressed="true"]{box-shadow:0 0 0 3px rgba(0,0,0,.28)}' + '.sc-pal-reset{width:auto;min-width:0;border-radius:10px;padding:0 10px;height:30px;font:700 12px/1 inherit;background:transparent;color:inherit;border:1px solid rgba(0,0,0,.25)}' + 'html[data-jqt] .hero{background-color:var(--s-bg)!important}' + 'html[data-jqt] body{background-image:radial-gradient(1200px 600px at 50% -10%,var(--s-glow) 0%,transparent 70%)!important}';
      document.head.appendChild(st);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();

/* لوحة الأدوات (حجم الخط والتباين والألوان): زرار في صف أدوات الهيدر (.tools)،
   واللوحة بتتركّب على السلوت — مش عايمة ومش جوه أي عنصر فيه backdrop-filter. */
(function () {
  function mountA11y() {
    var host = document.querySelector('header .tools') || document.querySelector('.tools');
    if (!host) return false;
    var slot = document.getElementById('accessibility-slot');
    if (!slot) {
      slot = document.createElement('span');
      slot.id = 'accessibility-slot';
      slot.className = 'a11y-slot';
    }
    if (slot.parentElement !== host && !host.contains(slot) && !slot.contains(host)) host.appendChild(slot);
    if (document.querySelector('script[data-a11y]')) return true;
    var s = document.createElement('script');
    s.src = '/miraj/sami-a11y.js?v=20261226a11y';
    s.defer = true;
    s.setAttribute('data-mount', 'accessibility-slot');
    s.setAttribute('data-a11y', '1');
    (document.body || document.head).appendChild(s);
    return true;
  }
  if (!mountA11y()) {
    var n = 0;
    var t = setInterval(function () {
      n++;
      if (mountA11y() || n > 40) clearInterval(t);
    }, 150);
  }
})();
