/* سامي — زر اللغة الموحّد (ES5). نسخة 1.0 — ٢٠ ديسمبر ٢٠٢٦
   الاستخدام: <script src="/withaq/sami-lang.js" data-langs="ar:العربية:/,en:English:/en/" defer></script>
   بيبني زر 42×42 بنفس شكل زر «Aa»، فوقه على نفس الحافة، وبيودّي على مسار اللغة. */
(function () {
  'use strict';
  var me = document.currentScript || (function () {
    var s = document.getElementsByTagName('script');
    for (var i = s.length - 1; i >= 0; i--) { if (/sami-lang\.js/.test(s[i].src || '')) return s[i]; }
    return null;
  })();
  if (!me || me.getAttribute('data-built') === '1') return;
  me.setAttribute('data-built', '1');

  var raw = me.getAttribute('data-langs') || '';
  var list = [];
  var parts = raw.split(',');
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i].split(':');
    if (p.length >= 3 && p[0]) list.push({ code: p[0].replace(/\s/g, ''), name: p[1], href: p.slice(2).join(':') });
  }
  if (list.length < 2) return;

  var cur = (document.documentElement.getAttribute('lang') || 'ar').slice(0, 2).toLowerCase();
  var idx = 0;
  for (var j = 0; j < list.length; j++) { if (list[j].code === cur) { idx = j; break; } }
  var next = list[(idx + 1) % list.length];
  var label = cur === 'ar' ? 'EN' : 'ع';

  var host = document.createElement('sami-lang');
  host.setAttribute('dir', 'ltr');
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
  var st = document.createElement('style');
  st.textContent = ':host{all:initial;display:block;position:fixed;inset-block-end:calc(var(--sami-a11y-bottom,max(12px,env(safe-area-inset-bottom))) + 52px);inset-inline-start:var(--sami-a11y-edge,12px);z-index:2147483000}'
    + 'button{box-sizing:border-box;width:42px;height:42px;min-width:42px;min-height:42px;display:flex;align-items:center;justify-content:center;'
    + 'font:900 15px/1 system-ui,Tahoma,sans-serif;letter-spacing:-.3px;cursor:pointer;border-radius:12px;padding:0;'
    + 'color:var(--si-ink,#141414);background:var(--si-card,#fdf9ee);border:1px solid var(--si-line,rgba(0,0,0,.28));'
    + 'box-shadow:0 1px 5px rgba(0,0,0,.28)}'
    + 'button:focus-visible{outline:3px solid #0759c4;outline-offset:2px}';
  var b = document.createElement('button');
  b.type = 'button';
  b.id = 'sami-lang-btn';
  b.textContent = label;
  b.setAttribute('aria-label', next.name + ' — ' + next.code);
  b.setAttribute('title', next.name);
  b.onclick = function () { window.location.href = next.href; };
  /* توحيد الشكل مع زر «Aa»: ناخد نفس الخلفية والإطار والخط من الزر الفعلي */
  try {
    var ah = document.querySelector('sami-a11y');
    var at = ah && ah.shadowRoot ? ah.shadowRoot.querySelector('button') : null;
    if (at) {
      var c = window.getComputedStyle(at);
      b.style.background = c.backgroundColor;
      b.style.color = c.color;
      b.style.border = c.borderTopWidth + ' solid ' + c.borderTopColor;
      b.style.borderRadius = c.borderRadius;
      b.style.font = c.font;
      b.style.boxShadow = c.boxShadow;
      b.style.width = c.width; b.style.height = c.height;
      b.style.minWidth = c.width; b.style.minHeight = c.height;
    }
  } catch (e) {}
  root.appendChild(st);
  root.appendChild(b);
  (document.body || document.documentElement).appendChild(host);
  /* ٢٠ ديسمبر: ممنوع يغطي زر Aa — بنقيس مكانه الفعلي ونقف فوقه بمسافة ١٠px.
     ولما لوحة Aa تتفتح (الـhost بيطول) بنسيب الزرار مكانه بدل ما يطير لفوق. */
  var lastBottom = 0;
  function stackAbove(){
    try{
      var a = document.querySelector('sami-a11y');
      if(!a) return;
      var r = a.getBoundingClientRect();
      if(!r || !r.height) return;
      if(r.height > 70){ /* اللوحة مفتوحة */
        if(lastBottom) host.style.setProperty('inset-block-end', lastBottom + 'px', 'important');
        return;
      }
      lastBottom = Math.round((window.innerHeight || document.documentElement.clientHeight) - r.top) + 10;
      host.style.setProperty('inset-block-end', lastBottom + 'px', 'important');
    }catch(e){}
  }
  stackAbove();
  try{ window.addEventListener('resize', stackAbove); }catch(e){}
  setTimeout(stackAbove, 500); setTimeout(stackAbove, 1200); setTimeout(stackAbove, 2500);

  window.__samiLang = { current: cur, next: next.code, href: next.href, label: label };
})();
