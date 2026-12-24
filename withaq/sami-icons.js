/* © سامي صالح — طقم الأيقونات الموحّد v1. ملف واحد لكل المواقع. لا طلبات شبكة. */
(function () {
  'use strict';
  if (window.__samiIcons) return; window.__samiIcons = 1;

  var ROOT = document.documentElement;
  var CSS = 'si', CLS = 'si-btn';
  var P = {
    back:     'M15 5l-7 7 7 7',
    forward:  'M9 5l7 7-7 7',
    up:       'M12 19.5V5.5M6 11.5l6-6 6 6',
    down:     'M12 4.5v14M6 12.5l6 6 6-6',
    share:    'M12 15.5V4M8 8l4-4 4 4M5 13.5v5a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-5',
    install:  'M12 4v9.5M8 10l4 4 4-4M4.5 19.5h15',
    lang:     'M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8ZM3.6 12h16.8M12 3.6c2.9 3.4 2.9 13.4 0 16.8M12 3.6c-2.9 3.4-2.9 13.4 0 16.8',
    stats:    'M2.6 12S6.2 5.8 12 5.8 21.4 12 21.4 12 17.8 18.2 12 18.2 2.6 12 2.6 12Z',
    menu:     'M4 7h16M4 12h16M4 17h16',
    search:   'M10.6 4.2a6.4 6.4 0 1 0 0 12.8 6.4 6.4 0 0 0 0-12.8ZM15.4 15.4 20.6 20.6',
    settings: 'M4 7h6M14 7h6M4 12h11M19 12h1M4 17h3M11 17h9',
    dots:     'M7.2 12h.01M12 12h.01M16.8 12h.01'
  };
  var KNOBS = { settings: [[13,7],[17,12],[8,17]] };

  function svg(name, extra) {
    if (name === 'a11y') return '<svg class="' + CSS + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="5.9" r="2.2" fill="currentColor" stroke="none"/>' +
      '<path d="M12 9.2v5.4"/><path d="M7.4 11c3 1.2 6.2 1.2 9.2 0"/>' +
      '<path d="M12 14.6 9.4 20.4"/><path d="M12 14.6 14.6 20.4"/></svg>';
    var d = P[name] || '';
    var body = '<path d="' + d + '"/>';
    if (KNOBS[name]) body += KNOBS[name].map(function (c) {
      return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="1.7" fill="currentColor" stroke="none"/>';
    }).join('');
    if (name === 'stats') body += '<circle cx="12" cy="12" r="2.9"/>';
    return '<svg class="' + CSS + (name === 'back' || name === 'forward' ? ' si-dir' : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"' + (extra || '') + '>' + body + '</svg>';
  }

  /* الأربع ألوان: بتتقري من theme.css نفسها (CSSOM)، وأي رقم مكتوب هنا احتياطي بس */
  var FALLBACK = { gold: ['#7d5430', '#b3893f'], emerald: ['#0b5a46', '#0d6b52'], bronze: ['#8a5a30', '#a8763f'], sky: ['#17607e', '#1b6d8c'] };
  var NAMES = { gold: 'ذهبي', emerald: 'زمردي', bronze: 'برونزي', sky: 'سماوي' };
  var ORDER = ['bronze', 'gold', 'emerald', 'sky'];
  function palettes() {
    var out = {}, k;
    try {
      for (var i = 0; i < document.styleSheets.length; i++) {
        var rules; try { rules = document.styleSheets[i].cssRules; } catch (e) { continue; }
        if (!rules) continue;
        for (var j = 0; j < rules.length; j++) {
          var r = rules[j], sel = r.selectorText || '';
          var m = sel.match(/data-jqt\s*=\s*["']?([a-z]+)/i);
          if (m && r.style && r.style.getPropertyValue('--t-accent2')) {
            out[m[1].toLowerCase()] = [r.style.getPropertyValue('--t-accent').trim(), r.style.getPropertyValue('--t-accent2').trim()];
          }
        }
      }
    } catch (e) {}
    for (k in FALLBACK) if (!out[k] || !out[k][1]) out[k] = FALLBACK[k];
    return out;
  }
  function themeIcon() {
    var _src = (function () {
      try {
        var m = document.querySelector('img[src*="/brand/"][src*="header.webp"]');
        if (m) return m.getAttribute('src');
        var l = document.querySelector('link[rel="apple-touch-icon"]') || document.querySelector('link[rel~="icon"]');
        var h = l && (l.getAttribute('href') || '');
        return (h && !/^data:/i.test(h)) ? h : null;
      } catch (e) { return null; }
    })();
    if (_src) return '<img class="' + CSS + ' si-site-ico" src="' + _src + '" alt="" width="26" height="26" decoding="async" style="width:26px;height:26px;border-radius:7px;object-fit:cover;display:block">';
    var pal = palettes(), seq = ORDER.filter(function (k) { return pal[k]; }).slice(0, 4);
    var c = 12, r = 10.4, q = '';
    for (var i = 0; i < seq.length; i++) {
      var a0 = (i * 90 - 90) * Math.PI / 180, a1 = ((i + 1) * 90 - 90) * Math.PI / 180;
      var x0 = (c + r * Math.cos(a0)).toFixed(2), y0 = (c + r * Math.sin(a0)).toFixed(2);
      var x1 = (c + r * Math.cos(a1)).toFixed(2), y1 = (c + r * Math.sin(a1)).toFixed(2);
      q += '<path d="M' + c + ' ' + c + ' L' + x0 + ' ' + y0 + ' A' + r + ' ' + r + ' 0 0 1 ' + x1 + ' ' + y1 + ' Z" fill="' + pal[seq[i]][1] + '" stroke="none"/>';
    }
    q += '<path d="M' + c + ' ' + (c - r) + 'V' + (c + r) + 'M' + (c - r) + ' ' + c + 'H' + (c + r) + '" stroke="currentColor" stroke-opacity=".45" stroke-width="1" fill="none"/>';
    q += '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1"/>';
    return '<svg class="' + CSS + ' si-theme" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + q + '</svg>';
  }

  function store() {
    try { return JSON.parse(localStorage.getItem('sami.a11y.v2')) || {}; } catch (e) { return {}; }
  }
  function setPalette(key) {
    var s = store(); s.palette = key;
    try { localStorage.setItem('sami.a11y.v2', JSON.stringify(s)); } catch (e) {}
    ROOT.setAttribute('data-jqt', key);
  }
  function curPalette() {
    return ROOT.getAttribute('data-jqt') || store().palette || 'bronze';
  }

  function btn(name, label, cls, tag) {
    var el = document.createElement(tag || 'button');
    if (!tag) el.type = 'button';
    el.className = CLS + (cls ? ' ' + cls : '');
    el.setAttribute('aria-label', label);
    el.setAttribute('title', label);
    el.innerHTML = svg(name);
    return el;
  }
  function pop(anchor) {
    closePop();
    var el = document.createElement('div');
    el.className = 'si-theme-pop'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'ألوان الموقع');
    var pal = palettes(), cur = curPalette();
    ORDER.forEach(function (k) {
      if (!pal[k]) return;
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-pressed', String(k === cur));
      b.innerHTML = '<i style="background:' + pal[k][1] + '"></i><span>' + (NAMES[k] || k) + '</span>';
      b.addEventListener('click', function () { setPalette(k); closePop(); });
      el.appendChild(b);
    });
    document.body.appendChild(el);
    var r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    var left = Math.min(Math.max(8, r.left - w / 2 + r.width / 2), innerWidth - w - 8);
    var top = r.top - h - 10; if (top < 8) top = Math.min(r.bottom + 10, innerHeight - h - 8);
    el.style.left = left + 'px'; el.style.top = top + 'px';
    document.addEventListener('keydown', esc, true);
    setTimeout(function () { document.addEventListener('click', closePop, true); }, 0);
    el._anchor = anchor;
  }
  function esc(e) { if (e.key === 'Escape') closePop(); }
  function closePop() {
    var p = document.querySelector('.si-theme-pop');
    if (p) p.remove();
    document.removeEventListener('click', closePop, true);
    document.removeEventListener('keydown', esc, true);
  }

  function bar() {
    var vis = function (el) { return !!el && el.getClientRects().length > 0 && getComputedStyle(el).display !== 'none'; };
    var head = document.querySelector('.sami-headbar');
    var th = btn('theme', 'ألوان الموقع', 'si-theme-btn');
    th.innerHTML = themeIcon();
    th.addEventListener('click', function (e) { e.stopPropagation(); pop(th); });
    var st = btn('settings', 'الإعدادات', 'si-settings-btn');
    st.addEventListener('click', function (e) { e.stopPropagation(); settings(st); });
    if (head) {
      /* الهيدر ظهر: نشيل أي كبسولة عايمة اتعملت قبل كده (مفيش عنصر fixed فوق المحتوى) */
      var olds = document.querySelectorAll('.si-fab, .si-bar');
      for (var oi = 0; oi < olds.length; oi++) { try { olds[oi].remove(); } catch (e) {} }
      var straySt = document.querySelector('.si-settings-btn');
      if (straySt && !head.contains(straySt)) { try { straySt.remove(); } catch (e) {} }
      if (!head.querySelector('.si-theme-btn')) {
        var apk = head.querySelector('.sami-headbar-apk');
        if (apk) head.insertBefore(th, apk); else head.appendChild(th);
      }
      /* الإعدادات جوّه نافذة الألوان، مش أيقونة خامسة في الهيدر */
      return head;
    }
    var pill = document.querySelector('.kitpill'), nav = document.querySelector('.saminav, .sami-nav, #samiNav, [data-sami-nav]');
    var host = vis(nav) ? nav : (vis(pill) ? pill : null);
    if (host) {
      if (!host.querySelector('.si-theme-btn')) host.appendChild(th);
      if (!host.querySelector('.si-settings-btn')) host.appendChild(st);
      return host;
    }
    if (document.querySelector('.si-fab')) return null;
    var b = document.createElement('div');
    b.className = 'si-fab';
    [th, st].forEach(function (x) { b.appendChild(x); });
    document.body.appendChild(b);
    return b;
  }
  function motion() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }

  function settings(anchor) {
    closePop();
    var el = document.createElement('div');
    el.className = 'si-theme-pop'; el.style.gridTemplateColumns = '1fr'; el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'الإعدادات');
    var pal = palettes(), cur = curPalette();
    var row1 = document.createElement('div');
    row1.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px';
    ORDER.forEach(function (k) {
      if (!pal[k]) return;
      var b = document.createElement('button'); b.type = 'button';
      b.setAttribute('aria-pressed', String(k === cur));
      b.innerHTML = '<i style="background:' + pal[k][1] + '"></i><span>' + (NAMES[k] || k) + '</span>';
      b.addEventListener('click', function () { setPalette(k); });
      row1.appendChild(b);
    });
    el.appendChild(row1);
    var fs = document.createElement('div');
    fs.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:15px';
    fs.innerHTML = '<span>حجم الخط</span>';
    var minus = document.createElement('button'), plus = document.createElement('button'), mid = document.createElement('button');
    minus.type = plus.type = mid.type = 'button';
    minus.textContent = 'أ−'; mid.textContent = 'عادي'; plus.textContent = 'أ+';
    [minus, mid, plus].forEach(function (b) { b.style.cssText = 'min-height:44px;min-width:52px;border-radius:12px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;cursor:pointer'; });
    var a11y = document.querySelector('sami-a11y, [data-existing-a11y]');
    function clickText(t) {
      if (!a11y) return false;
      var bs = a11y.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) if ((bs[i].textContent || '').trim() === t) { bs[i].click(); return true; }
      return false;
    }
    minus.addEventListener('click', function () { if (!clickText('−')) clickText('－'); });
    plus.addEventListener('click', function () { if (!clickText('+')) clickText('＋'); });
    mid.addEventListener('click', function () { try { localStorage.removeItem('sami.a11y.v2'); } catch (e) {} location.reload(); });
    fs.appendChild(minus); fs.appendChild(mid); fs.appendChild(plus);
    if (a11y) el.appendChild(fs);

    var langs = document.querySelectorAll('link[rel="alternate"][hreflang]');
    if (langs.length) {
      var sel = document.createElement('select');
      sel.style.cssText = 'min-height:44px;border-radius:12px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;padding:0 .5rem';
      var o0 = document.createElement('option'); o0.textContent = 'اللغة'; o0.value = ''; sel.appendChild(o0);
      for (var i = 0; i < langs.length; i++) {
        var o = document.createElement('option'); o.value = langs[i].href; o.textContent = langs[i].getAttribute('hreflang'); sel.appendChild(o);
      }
      sel.addEventListener('change', function () { if (sel.value) location.href = sel.value; });
      el.appendChild(sel);
    }
    var clr = document.createElement('button'); clr.type = 'button';
    clr.textContent = 'مسح البيانات وإعادة الضبط';
    clr.style.cssText = 'min-height:44px;border-radius:12px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;cursor:pointer';
    clr.addEventListener('click', function () {
      try { Object.keys(localStorage).filter(function (k) { return /^sami\./i.test(k); }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
      location.reload();
    });
    el.appendChild(clr);
    document.body.appendChild(el);
    var r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.min(Math.max(8, r.left - w + r.width), innerWidth - w - 8) + 'px';
    var top = r.top - h - 10; if (top < 8) top = Math.max(8, innerHeight - h - 8);
    el.style.top = top + 'px';
    document.addEventListener('keydown', esc, true);
    setTimeout(function () { document.addEventListener('click', closePop, true); }, 0);
  }

  /* ترقية الأزرار الموجودة في مكانها — بالمطابقة على aria-label/title بس، مش على نص الصفحة */
  var UP = [
    [/^رجوع|^back$/i, 'back'], [/^تقدم|^forward$/i, 'forward'],
    [/لأعلى|^أعلى|صعود|^فوق|to ?top/i, 'up'], [/لأسفل|^أسفل|نزول|^تحت|to ?bottom/i, 'down'],
    [/مشاركة|شارك|share/i, 'share'], [/ثبّت|تثبيت|تحميل التطبيق|install/i, 'install'],
    [/اللغات|اللغة|language|lang/i, 'lang'], [/القائمة|فتح القائمة|^menu$/i, 'menu'],
    [/بحث|search/i, 'search'], [/الإعدادات|^settings$/i, 'settings'], [/العدادات|زوار|stats|visitors/i, 'stats'],
    [/حجم الخط والتباين|Text, contrast|accessibility|إتاحة/i, 'a11y']
  ];
  function upgrade() {
    var els = document.querySelectorAll('[aria-label],[title]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('.si-theme-pop') || el.closest('.si-bar')) continue;
      if (el.tagName !== 'BUTTON' && el.tagName !== 'A') continue;
      if (el.querySelector('svg.' + CSS)) continue;
      var lab = (el.getAttribute('aria-label') || el.getAttribute('title') || '').trim();
      if (!lab || lab.length > 40) continue;
      for (var j = 0; j < UP.length; j++) {
        if (UP[j][0].test(lab)) {
          var name = UP[j][1], iconOnly = (el.textContent || '').trim().length <= 2;
          el.classList.add('si-host');
          if (iconOnly) el.innerHTML = svg(name);
          else el.insertAdjacentHTML('afterbegin', svg(name) + ' ');
          break;
        }
      }
    }
  }

  /* زر أداة الإتاحة (أ) جوه عنصر مخصّص: بنحاول نوحّد شكله من غير ما نلمس وظيفته */
  function a11yTrigger() {
    var host = document.querySelector('sami-a11y, [data-existing-a11y]');
    if (!host) return;
    var root = host.shadowRoot || host;
    var b = root.querySelector('button[aria-controls], button[aria-expanded]');
    if (!b || b.querySelector('svg.' + CSS) || b.querySelector('img[src*="brand/"]')) return;
    var lab = b.getAttribute('aria-label') || '';
    b.innerHTML = svg('a11y');
    var g = b.querySelector('svg');
    if (g) { /* جوه shadow DOM مفيش CSS بتاعنا — كل حاجة inline */
      g.setAttribute('width', '22'); g.setAttribute('height', '22');
      g.style.cssText = 'width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round';
      var head = g.querySelector('circle'); if (head) head.style.fill = 'currentColor';
    }
    b.classList.add('si-host');
    b.style.background = 'transparent';
    b.style.borderColor = 'transparent';
    b.style.color = 'inherit';
    if (!b.getAttribute('title')) b.setAttribute('title', lab);
  }

  function run() {
    if (!document.body) return;
    try { upgrade(); } catch (e) {}
    try { a11yTrigger(); } catch (e) {}
    try { bar(); } catch (e) {}
    if (!ROOT.getAttribute('data-jqt') && store().palette) ROOT.setAttribute('data-jqt', store().palette);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  /* بعض المواقع بتبني شريط أدواتها بالجافاسكربت بعدنا — بنعيد المحاولة ونشيل شريطنا لو ظهر شريط الموقع */
  [300, 900, 1800, 3000].forEach(function (t) {
    setTimeout(function () {
      try { upgrade(); } catch (e) {}
      try { a11yTrigger(); } catch (e) {}
      try {
        var hb = document.querySelector('.sami-headbar');
        if (hb) {
          var thb = document.querySelector('.si-theme-btn');
          if (thb && !hb.contains(thb)) {
            var apk2 = hb.querySelector('.sami-headbar-apk');
            if (apk2) hb.insertBefore(thb, apk2); else hb.appendChild(thb);
          }
          var stb = document.querySelector('.si-settings-btn');
          if (stb && !hb.contains(stb)) { try { stb.remove(); } catch (e) {} }
          var fabs = document.querySelectorAll('.si-fab, .si-bar');
          for (var fi = 0; fi < fabs.length; fi++) { try { fabs[fi].remove(); } catch (e) {} }
        }
        var nav = document.querySelector('.saminav'), pill = document.querySelector('.kitpill');
        var target = nav || (vis(pill) ? pill : null);
        if (!target) return;
        var th = document.querySelector('.si-theme-btn'), st = document.querySelector('.si-settings-btn');
        if (th && !target.contains(th)) target.appendChild(th);
        if (st && !target.contains(st)) target.appendChild(st);
        var own = document.querySelector('.si-bar');
        if (own) own.remove();
      } catch (e) {}
    }, t);
  });
  window.SamiIcons = { svg: svg, themeIcon: themeIcon, palettes: palettes, mount: run, setPalette: setPalette };
})();
/* sami-lang-kit v1 — التسميات الإنجليزية لأدوات الصفحة لما لغة الصفحة مش عربي. لا طلبات شبكة. */
(function () {
  if (window.__samiLangKit) return; window.__samiLangKit = 1;
  if (/^ar/i.test(document.documentElement.lang || 'ar')) return;
  var M = {
    'حجم الخط':'Text size','شكل الخلفية':'Background','لون الموقع':'Site colour','اللون':'Colour',
    'تباين عالي:':'High contrast:','رجوع للحجم العادي':'Back to normal size','قفل':'Lock',
    'أحمر':'Red','أخضر':'Green','أزرق':'Blue','افتراضي':'Default','الافتراضي':'Default',
    'برتقالي':'Orange','بنفسجي':'Purple','تركواز':'Teal','تغيير لون الموقع':'Change site colour',
    'حجم الخط والتباين':'Text size and contrast','داكن':'Dark','ذهبي':'Gold','رملي':'Sand',
    'شغال':'On','متوقف':'Off','فاتح':'Light','أدوات الصفحة':'Page tools','رجوع':'Back',
    'تقدم':'Forward','لأعلى':'To top','لأسفل':'To bottom','القائمة':'Menu','الإعدادات':'Settings',
    'اللغة':'Language','ألوان الموقع':'Site colours','عادي':'Normal','برونزي':'Bronze',
    'زمردي':'Emerald','سماوي':'Sky','مسح البيانات وإعادة الضبط':'Clear data and reset',
    'ثبّت':'Install','تحميل التطبيق':'Download the app','العدادات':'Statistics',
    'زوار الموقع':'Visitors','تحميلات التطبيق':'App downloads','اليوم':'Today'
  };
  var SEL = ['.st-tools','.st-pop','.si-bar','.si-theme-pop','sami-a11y','[data-existing-a11y]'];
  function swapText(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var t = (n.nodeValue || '').trim();
      if (t && M[t]) n.nodeValue = n.nodeValue.replace(t, M[t]);
    }
    var els = root.querySelectorAll ? root.querySelectorAll('[title],[aria-label]') : [];
    for (var i = 0; i < els.length; i++) {
      ['title','aria-label'].forEach(function (a) {
        var v = els[i].getAttribute(a);
        if (v && M[v.trim()]) els[i].setAttribute(a, M[v.trim()]);
      });
    }
  }
  function run() {
    for (var i = 0; i < SEL.length; i++) {
      var list = document.querySelectorAll(SEL[i]);
      for (var j = 0; j < list.length; j++) swapText(list[j]);
    }
  }
  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(run, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon);
  else soon();
  setTimeout(run, 600); setTimeout(run, 1600); setTimeout(run, 3000);
  try { new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
