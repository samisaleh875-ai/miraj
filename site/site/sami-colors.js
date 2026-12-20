/* © سامي صالح — زرار لون الموقع: أربعة ألوان يختارها الزائر وتُحفظ على جهازه.
   بيشتغل مع sami-themes.css (html[data-jqt="gold|emerald|bronze|sky"]).
   لو الصفحة مفيهاش sami-themes.css، السكربت بيحقن نفس المتغيّرات بنفسه. */
(function () {
  'use strict';
  var KEY = 'sami_colors';
  var THEMES = [
    { id: 'gold', name: 'ذهبي', dot: '#b3893f' },
    { id: 'emerald', name: 'زمردي', dot: '#0d6b52' },
    { id: 'bronze', name: 'برونزي', dot: '#a8763f' },
    { id: 'sky', name: 'سماوي', dot: '#1b6d8c' }
  ];
  var CSS = 'html[data-jqt="bronze"]{--t-accent:#8a5a30;--t-accent2:#a8763f;--si-bg:#f6f2e8;--si-hd1:#0a4f5c;--si-hd2:#12697a;--si-card:#fffdf8;--si-line:#e2dccb;--si-ink:#1d2a24;--si-muted:#5f6f67}'
    + 'html[data-jqt="gold"]{--t-accent:#7d5430;--t-accent2:#b3893f;--si-bg:#f7f2e6;--si-hd1:#5b3d1f;--si-hd2:#7d5430;--si-card:#fffdf7;--si-line:#e7dcc2;--si-ink:#2a2214;--si-muted:#6b5a41}'
    + 'html[data-jqt="emerald"]{--t-accent:#0b5a46;--t-accent2:#0d6b52;--si-bg:#f2f6f2;--si-hd1:#073f32;--si-hd2:#0b5a46;--si-card:#ffffff;--si-line:#d9e5dc;--si-ink:#16241e;--si-muted:#54655c}'
    + 'html[data-jqt="sky"]{--t-accent:#17607e;--t-accent2:#1b6d8c;--si-bg:#e6f4fd;--si-hd1:#0f4a63;--si-hd2:#17607e;--si-card:#ffffff;--si-line:#cfe3ec;--si-ink:#16242c;--si-muted:#4a6070}'
    + 'html[data-jqt]{background:var(--si-bg)!important}'
    + 'html[data-jqt] body{background-color:var(--si-bg)!important;color:var(--si-ink)!important}'
    + 'html[data-jqt] header,html[data-jqt] header.site,html[data-jqt] .site-header,html[data-jqt] .topbar,html[data-jqt] .navbar,html[data-jqt] .hin{background:linear-gradient(135deg,var(--si-hd1),var(--si-hd2))!important;color:#fff!important}'
    + 'html[data-jqt] header a,html[data-jqt] .site-header a{color:#fff!important}'
    + 'html[data-jqt] .card,html[data-jqt] article,html[data-jqt] .box,html[data-jqt] .panel,html[data-jqt] section{background-color:var(--si-card)}'
    + 'html[data-jqt] a{color:var(--t-accent)}'
    + 'html[data-jqt] .btn,html[data-jqt] button.primary,html[data-jqt] .cta{background:var(--t-accent)!important;color:#fff!important;border-color:var(--t-accent)!important}';
  var UI = '.sc-colorbtn{position:fixed;inset-inline-start:14px;bottom:88px;z-index:9997;width:44px;height:44px;border-radius:50%;border:2px solid rgba(0,0,0,.12);background:var(--t-accent2,#b3893f);color:#fff;font:700 20px/1 system-ui,Tahoma,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center;padding:0}'
    + '.sc-colorpanel{position:fixed;inset-inline-start:14px;bottom:140px;z-index:9998;background:#fff;color:#14213d;border-radius:14px;padding:10px;box-shadow:0 12px 34px rgba(0,0,0,.24);display:none;gap:8px;flex-direction:column;min-width:150px;font:600 14px/1.6 system-ui,Tahoma,sans-serif}'
    + '.sc-colorpanel.on{display:flex}'
    + '.sc-colorpanel .row{display:flex;align-items:center;gap:8px;cursor:pointer;padding:4px 6px;border-radius:9px;background:transparent;border:0;font:inherit;color:inherit;text-align:start;width:100%}'
    + '.sc-colorpanel .row:hover,.sc-colorpanel .row[aria-checked="true"]{background:#f1f4f9}'
    + '.sc-colorpanel .dot{width:18px;height:18px;border-radius:50%;flex:0 0 auto;border:1px solid rgba(0,0,0,.15)}'
    + '.sc-colorpanel .ttl{font-size:12px;opacity:.6;margin:0 0 2px}';
  function apply(id) {
    var html = document.documentElement;
    if (id) html.setAttribute('data-jqt', id); else html.removeAttribute('data-jqt');
    try { if (id) localStorage.setItem(KEY, id); else localStorage.removeItem(KEY); } catch (e) {}
  }
  function saved() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function style() {
    if (document.getElementById('sami-colors-css')) return;
    var st = document.createElement('style');
    st.id = 'sami-colors-css';
    st.textContent = CSS + UI;
    (document.head || document.documentElement).appendChild(st);
  }
  function build() {
    if (document.getElementById('sc-colorbtn')) return;
    style();
    var btn = document.createElement('button');
    btn.id = 'sc-colorbtn';
    btn.type = 'button';
    btn.className = 'sc-colorbtn';
    btn.setAttribute('aria-label', 'لون الموقع');
    btn.setAttribute('title', 'لون الموقع');
    btn.textContent = 'أ';
    var panel = document.createElement('div');
    panel.className = 'sc-colorpanel';
    panel.id = 'sc-colorpanel';
    panel.setAttribute('role', 'radiogroup');
    panel.setAttribute('aria-label', 'اختر لون الموقع');
    var t = document.createElement('p');
    t.className = 'ttl';
    t.textContent = 'لون الموقع';
    panel.appendChild(t);
    function row(id, name, dot, current) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'row';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(current === id));
      var d = document.createElement('span');
      d.className = 'dot';
      d.style.background = dot || 'linear-gradient(135deg,#e9eef5,#cfd8e3)';
      var s = document.createElement('span');
      s.textContent = name;
      b.appendChild(d); b.appendChild(s);
      b.addEventListener('click', function () {
        apply(id);
        panel.querySelectorAll('.row').forEach(function (x) { x.setAttribute('aria-checked', 'false'); });
        b.setAttribute('aria-checked', 'true');
        panel.classList.remove('on');
      });
      return b;
    }
    THEMES.forEach(function (th) { panel.appendChild(row(th.id, th.name, th.dot, saved())); });
    panel.appendChild(row('', 'الافتراضي', '', saved()));
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      panel.classList.toggle('on');
    });
    document.addEventListener('click', function (e) {
      if (!panel.classList.contains('on')) return;
      if (panel.contains(e.target) || e.target === btn) return;
      panel.classList.remove('on');
    });
    (document.body || document.documentElement).appendChild(btn);
    (document.body || document.documentElement).appendChild(panel);
  }
  var s = saved();
  if (s) apply(s);           // قبل الرسم: مفيش وميض
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  window.SamiColors = { apply: apply, themes: THEMES };
})();
