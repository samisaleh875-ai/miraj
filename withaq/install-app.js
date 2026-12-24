/*! Sami install-as-app — v1
 * Adds "install on Android / install on computer" to any of Sami's sites.
 * Usage:
 *   <link rel="stylesheet" href="/withaq/install-app.css">
 *   <script>window.SAMI_INSTALL={name:'ندى',apk:'/download/latest.apk',manifest:'/web/manifest.webmanifest',sw:'/web/sw.js'}</script>
 *   <script src="/withaq/install-app.js"></script>
 *   <div id="install"></div><script>SamiInstall.mount('#install')</script>
 *   or SamiInstall.auto()  /  SamiInstall.open()
 */
(function (w, d) {
  'use strict';
  var cfg = w.SAMI_INSTALL || {};
  var NAME = cfg.name || 'التطبيق';
  var APK = cfg.apk || '';
  var MANIFEST = cfg.manifest || '';
  var SW = cfg.sw || '';
  var IOS = cfg.ios !== false;
  var WEB = cfg.web || '';
  var DARK = !!cfg.dark;

  var ua = navigator.userAgent || '';
  var isAndroid = /Android/i.test(ua);
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1);
  var installed = (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var deferred = null;
  var mounts = [];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function k(s) { return '<span class="si-k">' + esc(s) + '</span>'; }

  /* ---------- markup ---------- */
  function chromeSteps() {
    return '<div class="si-br"><h4>كروم على ويندوز ٧ <span class="si-k">Chrome 109</span></h4>' +
      '<div class="si-mocks">' +
      '<div class="si-mock"><div class="si-bar"><i></i><i></i><i class="on"></i></div>' +
      '<div class="si-menu"><span>New tab</span><span>History</span><span>Downloads</span><span class="on">More tools ›</span><span>Print</span></div></div>' +
      '<div class="si-mock"><div class="si-menu"><span>Save page as…</span><span class="on">Create shortcut…</span><span>Developer tools</span></div></div>' +
      '</div>' +
      '<ol class="si-steps">' +
      '<li>افتح الموقع في كروم</li>' +
      '<li>دوس على النقط التلاتة ' + k('⋮') + ' اللي فوق على اليمين</li>' +
      '<li>اختار ' + k('More tools') + ' وبعدين ' + k('Create shortcut') + '</li>' +
      '<li>علّم على ' + k('Open as window') + ' واضغط ' + k('Create') + '</li>' +
      '</ol>' +
      '<p class="si-foot">النتيجة: أيقونة على سطح المكتب، بتفتح في نافذة لوحدها زي أي برنامج — من غير أي ملف تنزيل.</p></div>';
  }
  function newChromeSteps() {
    return '<details class="si-br"><summary>كروم جديد؟ <span class="si-k">Chrome 119+</span></summary>' +
      '<div class="si-mock"><div class="si-bar"><i></i><i></i><i class="on"></i></div>' +
      '<div class="si-menu"><span>New tab</span><span>History</span><span class="on">Cast, save, and share ›</span><span>Print</span></div></div>' +
      '<ol class="si-steps">' +
      '<li>دوس على ' + k('⋮') + ' وبعدين ' + k('Cast, save, and share') + '</li>' +
      '<li>اختار ' + k('Install page as app') + ' واضغط ' + k('Install') + '</li>' +
      '</ol>' +
      '<p class="si-foot">بالعربي: «بث وحفظ ومشاركة» ← «تثبيت الصفحة كتطبيق».</p></details>';
  }
  function edgeSteps() {
    return '<details class="si-br"><summary>بتستخدم إيدج؟ <span class="si-k">Edge</span></summary>' +
      '<div class="si-mock"><div class="si-bar"><i></i><i></i><i class="on"></i></div>' +
      '<div class="si-menu"><span>Favorites</span><span class="on">Apps ›</span><span>Print</span><span>Settings</span></div></div>' +
      '<ol class="si-steps">' +
      '<li>افتح الموقع في إيدج</li>' +
      '<li>دوس على النقط التلاتة ' + k('⋯') + ' فوق على اليمين</li>' +
      '<li>اختار ' + k('Apps') + ' وبعدين ' + k('Install this site as an app') + '</li>' +
      '<li>اضغط ' + k('Install') + '</li>' +
      '</ol>' +
      '<p class="si-foot">بالعربي: «التطبيقات» ← «تثبيت هذا الموقع كتطبيق».</p></details>';
  }
  function androidBody() {
    var h = '';
    if (APK) {
      h += '<a class="si-btn" href="' + esc(APK) + '" download>حمّل تطبيق أندرويد</a>';
      h += '<p class="si-hint">لما تفتح الملف، لو ظهر تحذير اختار «السماح من هذا المصدر» وبعدين «تثبيت». التطبيق بعد كده بيفتح من أيقونته على طول.</p>';
    }
    h += '<p class="si-hint">على أندرويد تقدر كمان تثبّت الموقع نفسه من كروم: ' + k('⋮') + ' ← ' + k('Install app') + ' أو ' + k('Add to Home screen') + '.</p>';
    return h;
  }
  function desktopBody() {
    var h = '';
    if (installed) {
      h += '<p class="si-ok">✓ ' + esc(NAME) + ' متثبّت عندك على الجهاز — افتحه من أيقونته على سطح المكتب.</p>';
    } else {
      h += '<button class="si-btn" type="button" data-si-action>ثبّت ' + esc(NAME) + ' على الكمبيوتر</button>';
      h += '<p class="si-hint">' + (deferred
        ? 'هيتعمل أيقونة على سطح المكتب وفي قائمة ابدأ، وتفتح في نافذة لوحدها زي أي برنامج.'
        : 'دوس الزرار وهيفتحلك خطوات التثبيت من قائمة المتصفح — دقيقة واحدة، ومرة واحدة بس.') + '</p>';
    }
    if (WEB) h += '<a class="si-btn ghost" href="' + esc(WEB) + '">افتح ' + esc(NAME) + ' في المتصفح الأول</a>';
    h += '<p class="si-hint warn">الكمبيوتر مفيش ليه ملف تنزيل خالص — مش أبك ومش أي حاجة تتحمّل. بتثبّت الموقع نفسه كتطبيق من المتصفح، مرة واحدة بس: أيقونة على سطح المكتب وتفتح في نافذة لوحدها. بيشتغل على ويندوز ٧ و١٠ و١١ وماك.</p>';
    h += chromeSteps() + newChromeSteps() + edgeSteps();
    h += '<p class="si-foot">بعد التثبيت: الأيقونة على سطح المكتب، والنافذة من غير شريط عنوان، والتحديثات بتيجي لوحدها أول ما تفتح — مفيش تحديث تنزّله بإيدك.</p>';
    return h;
  }

  function iosBody() {
    return '<ol class="si-steps">' +
      '<li>افتح الموقع في ' + k('Safari') + '.</li>' +
      '<li>دوس على زر المشاركة (المربع اللي فيه سهم طالع).</li>' +
      '<li>اختار ' + k('Add to Home Screen') + ' ← ' + k('Add') + '.</li>' +
      '</ol><p class="si-foot">الأيقونة هتظهر على الشاشة الرئيسية وتفتح بشكل تطبيق.</p>';
  }

  function cardHTML() {
    var tabs = [['android', 'أندرويد'], ['desktop', 'كمبيوتر']];
    if (IOS) tabs.push(['ios', 'آيفون']);
    var t = tabs.map(function (x) { return '<button class="si-tab" type="button" role="tab" data-si-tab="' + x[0] + '" aria-selected="false">' + x[1] + '</button>'; }).join('');
    return '<div class="si-h"><span class="si-ic">⤓</span><div><b>ثبّت ' + esc(NAME) + ' على جهازك</b>' +
      '<small>نسخة للموبايل ونسخة للكمبيوتر</small></div></div>' +
      '<div class="si-tabs" role="tablist">' + t + '</div><div class="si-body" role="tabpanel"></div>';
  }

  function defaultTab() {
    if (installed) return 'desktop';
    if (isAndroid) return 'android';
    if (isIOS) return 'ios';
    return 'desktop';
  }

  function paint(card) {
    var tab = card.__siTab || defaultTab();
    var body = card.querySelector('.si-body');
    card.querySelectorAll('[data-si-tab]').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-si-tab') === tab ? 'true' : 'false');
    });
    body.innerHTML = tab === 'android' ? androidBody() : tab === 'ios' ? iosBody() : desktopBody();
    var p = body.querySelector('[data-si-prompt]');
    if (p) p.addEventListener('click', promptInstall);
    var act = body.querySelector('[data-si-action]');
    if (act) act.addEventListener('click', function () {
      if (deferred) promptInstall(); else revealSteps(card);
    });
  }

  function wire(card) {
    card.querySelectorAll('[data-si-tab]').forEach(function (b) {
      b.addEventListener('click', function () { card.__siTab = b.getAttribute('data-si-tab'); paint(card); });
    });
    paint(card);
  }

  function revealSteps(card) {
    if (!card) return;
    card.querySelectorAll('details.si-br').forEach(function (d) { d.open = true; });
    var first = card.querySelector('.si-br');
    if (!first) return;
    first.classList.add('si-flash');
    try { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { first.scrollIntoView(); }
    setTimeout(function () { first.classList.remove('si-flash'); }, 2000);
  }

  function promptInstall() {
    if (!deferred) return;
    var e = deferred;
    deferred = null;
    e.prompt();
    var done = function () { paintAll(); };
    if (e.userChoice && e.userChoice.then) e.userChoice.then(done, done); else done();
  }
  function paintAll() { mounts.forEach(function (c) { if (c.isConnected) paint(c); }); }

  /* ---------- public ---------- */
  function mount(target) {
    var host = typeof target === 'string' ? d.querySelector(target) : target;
    if (!host) return null;
    var card = d.createElement('div');
    card.className = 'si-card' + (DARK ? ' si-dark' : '');
    card.innerHTML = cardHTML();
    host.appendChild(card);
    mounts.push(card);
    wire(card);
    return card;
  }

  function open() {
    if (d.querySelector('.si-sheet')) return;
    var sheet = d.createElement('div');
    sheet.className = 'si-sheet' + (DARK ? ' si-dark' : '');
    sheet.innerHTML = '<div class="si-in"><button class="si-x" type="button" aria-label="إغلاق">✕</button><div class="si-card"></div></div>';
    d.body.appendChild(sheet);
    var card = sheet.querySelector('.si-card');
    card.innerHTML = cardHTML();
    mounts.push(card);
    wire(card);
    function close() { sheet.remove(); mounts = mounts.filter(function (c) { return c !== card; }); d.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('.si-x')) close(); });
    d.addEventListener('keydown', onKey);
  }

  function auto() {
    if (d.querySelector('.si-fab')) return;
    if (d.querySelector('.app-bar')) return; /* app-bar already has the install button: no floating button over content */
    var b = d.createElement('button');
    b.className = 'si-fab';
    b.type = 'button';
    b.innerHTML = '⤓ تثبيت التطبيق';
    b.style.cssText = 'position:fixed;inset-inline-start:14px;bottom:14px;z-index:9998;border:0;border-radius:999px;padding:12px 18px;font:inherit;font-size:16px;font-weight:700;color:#fff;background:linear-gradient(135deg,#4c2c92,#7a55d6);box-shadow:0 6px 18px rgba(58,38,110,.35);cursor:pointer';
    b.addEventListener('click', open);
    d.body.appendChild(b);
  }

  /* ---------- manifest + service worker ---------- */
  function ensureManifest() {
    if (!MANIFEST) return;
    var l = d.querySelector('link[rel="manifest"]');
    if (l) return;
    l = d.createElement('link'); l.rel = 'manifest'; l.href = MANIFEST; d.head.appendChild(l);
  }
  function ensureSW() {
    if (!SW || !('serviceWorker' in navigator)) return;
    w.addEventListener('load', function () {
      navigator.serviceWorker.register(SW).catch(function () {});
    });
  }

  w.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; paintAll(); });
  w.addEventListener('appinstalled', function () { deferred = null; installed = true; paintAll(); });

  ensureManifest(); ensureSW();
  function bindOpeners() {
    d.querySelectorAll('[data-si-open]').forEach(function (b) {
      if (b.__siBound) return;
      b.__siBound = true;
      b.addEventListener('click', function (e) { e.preventDefault(); open(); });
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', bindOpeners); else bindOpeners();

  w.SamiInstall = { version: '4', mount: mount, open: open, auto: auto, isInstalled: function () { return installed; }, canPrompt: function () { return !!deferred; } };
})(window, document);