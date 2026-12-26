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
