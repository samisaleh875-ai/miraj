/* وِثاق — أزرار تنقل ثابتة: رجوع، تقدم، لفوق، لتحت. بتشتغل في كل الصفحات. */
(function () {
  'use strict';
  if (window.__wqNavBtns) return;
  window.__wqNavBtns = true;

  var L = (document.documentElement.getAttribute('lang') || 'ar').slice(0, 2);
  var T = {
    ar: ['رجوع', 'تقدم', 'لفوق', 'لتحت'],
    en: ['Back', 'Forward', 'Top', 'Bottom'],
    fr: ['Retour', 'Avancer', 'Haut', 'Bas'],
    es: ['Atrás', 'Adelante', 'Arriba', 'Abajo'],
    de: ['Zurück', 'Vor', 'Nach oben', 'Nach unten'],
    tr: ['Geri', 'İleri', 'Yukarı', 'Aşağı'],
    ur: ['واپس', 'آگے', 'اوپر', 'نیچے'],
    id: ['Kembali', 'Maju', 'Atas', 'Bawah'],
    ru: ['Назад', 'Вперёд', 'Вверх', 'Вниз']
  }[L] || ['رجوع', 'تقدم', 'لفوق', 'لتحت'];

  var ICON = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 14l6-6 6 6"/><path d="M12 8v11"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 10l6 6 6-6"/><path d="M12 16V5"/></svg>',
    toggle: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4v16M4 12h16"/></svg>'
  };

  function mk(kind, label){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'wq-navbtn wq-navbtn-' + kind;
    b.setAttribute('aria-label', label);
    b.title = label;
    b.innerHTML = ICON[kind];
    return b;
  }


  var CSS = '.wq-navbtns{position:fixed;inset-inline-end:12px;bottom:12px;z-index:90;display:grid;gap:6px;grid-template-columns:44px;direction:ltr;transition:transform .25s ease,opacity .25s ease}'
    + '.wq-navbtns.hide{transform:translateY(150%);opacity:0;pointer-events:none}'
    + '.wq-navbtns .wq-navbtn{width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border-radius:12px;border:1px solid rgba(224, 184, 74,.45);background:rgba(10,15,26,.86);color:#f0d68a;cursor:pointer;display:grid;place-items:center;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 6px 18px rgba(0,0,0,.35);transition:background .16s,border-color .16s,color .16s,opacity .16s}'
    + '.wq-navbtns .wq-navbtn svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '.wq-navbtns .wq-navbtn:hover:not(:disabled),.wq-navbtns .wq-navbtn:focus-visible:not(:disabled){background:rgba(224, 184, 74,.24);border-color:#f0d68a;color:#fdf3e0;outline:none}'
    + '.wq-navbtns .wq-navbtn:disabled{opacity:.3;cursor:default}'
    + 'html[data-theme="night"] .wq-navbtns .wq-navbtn{background:rgba(26,23,18,.9);border-color:rgba(224, 184, 74,.5);color:#f0d68a}'
    + '.wq-navbtns .wq-navbtn-toggle{display:none}'
    + '@media(max-width:760px){'
    + '.wq-navbtns{grid-template-columns:44px!important}'
    + '.wq-navbtns .wq-navbtn{display:none!important}'
    + '.wq-navbtns .wq-navbtn-toggle{display:grid!important}'
    + '.wq-navbtns.open{grid-template-columns:repeat(2,44px)!important}'
    + '.wq-navbtns.open .wq-navbtn{display:grid!important}'
    + '.wq-navbtns{inset-inline-end:10px;bottom:10px;gap:6px}'
    + '.wq-navbtns .wq-navbtn-toggle{display:grid;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border-radius:12px;border:1px solid rgba(224, 184, 74,.45);background:rgba(10,15,26,.86);color:#f0d68a;cursor:pointer;place-items:center;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 6px 18px rgba(0,0,0,.35)}'
    + '.wq-navbtns .wq-navbtn-toggle svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '.wq-navbtns .wq-navbtn{display:none}'
    + '.wq-navbtns.open{grid-template-columns:repeat(2,44px)}'
    + '.wq-navbtns.open .wq-navbtn{display:grid}'
    + '.wq-navbtns .wq-navbtn-toggle{display:grid}'
    + '}';

  function injectCss(){
    if (document.getElementById('wq-navbtn-css')) return;
    var st = document.createElement('style');
    st.id = 'wq-navbtn-css';
    st.appendChild(document.createTextNode(CSS));
    (document.head || document.documentElement).appendChild(st);
  }

  function init(){
    injectCss();
    var box = document.createElement('div');
    box.className = 'wq-navbtns';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', L === 'ar' ? 'تنقل سريع' : 'Quick navigation');

    var back = mk('back', T[0]);
    var fwd = mk('fwd', T[1]);
    var up = mk('up', T[2]);
    var down = mk('down', T[3]);
    var toggle = mk('toggle', L === 'ar' ? 'أزرار التنقل' : 'Navigation buttons');
    toggle.classList.add('wq-navbtn-toggle');
    toggle.setAttribute('aria-expanded', 'false');
    box.appendChild(toggle);
    box.appendChild(back); box.appendChild(fwd); box.appendChild(up); box.appendChild(down);
    document.body.appendChild(box);

    function closeBox(){ box.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    toggle.addEventListener('click', function(){
      var open = box.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    [back, fwd, up, down].forEach(function(b){ b.addEventListener('click', closeBox); });

    var wentBack = false;
    try { wentBack = sessionStorage.getItem('wq_fwd_ok') === '1'; } catch (e) {}

    function sync(){
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var max = Math.max(0, (document.documentElement.scrollHeight || 0) - window.innerHeight);
      up.disabled = y < 40;
      down.disabled = y > max - 40;
      var fwdOk = false;
      try { fwdOk = sessionStorage.getItem('wq_fwd_ok') === '1'; } catch (e) { fwdOk = wentBack; }
      var canBack = (window.history.length > 1) || fwdOk;
      back.disabled = !canBack;
      fwd.disabled = !fwdOk;
    }

    back.addEventListener('click', function(){
      wentBack = true;
      try { sessionStorage.setItem('wq_fwd_ok', '1'); } catch (e) {}
      try { window.history.back(); } catch (e) {}
      sync();
    });
    fwd.addEventListener('click', function(){
      try { sessionStorage.removeItem('wq_fwd_ok'); } catch (e) {}
      try { window.history.forward(); } catch (e) {}
      sync();
    });
    up.addEventListener('click', function(){
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    });
    down.addEventListener('click', function(){
      var max = Math.max(0, (document.documentElement.scrollHeight || 0) - window.innerHeight);
      try { window.scrollTo({ top: max, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, max); }
    });

    var t = null, lastY = window.pageYOffset || 0, idle = null;
    function onScroll(){
      if (t) return;
      t = setTimeout(function(){
        t = null;
        var y = window.pageYOffset || 0;
        var max = Math.max(0, (document.documentElement.scrollHeight || 0) - window.innerHeight);
        if (y > lastY + 8 && y > 260 && y < max - 120) box.classList.add('hide');
        if (box.classList.contains('hide')) closeBox();
        else if (y < lastY - 8 || y <= 260 || y >= max - 120) box.classList.remove('hide');
        lastY = y;
        sync();
      }, 120);
      if (idle) clearTimeout(idle);
      idle = setTimeout(function(){ box.classList.remove('hide'); }, 900);
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    /* لا تغطّي مشغّل الفيديو: الشريط يختفي طول ما فيديو شغّال */
    function vhide(on){ if(on) box.classList.add('hide'); else box.classList.remove('hide'); }
    document.addEventListener('play', function(e){ if(e.target && e.target.tagName === 'VIDEO') vhide(true); }, true);
    document.addEventListener('pause', function(e){ if(e.target && e.target.tagName === 'VIDEO') vhide(false); }, true);
    document.addEventListener('ended', function(e){ if(e.target && e.target.tagName === 'VIDEO') vhide(false); }, true);
    document.addEventListener('touchstart', function(e){ if(e.target && (e.target.tagName === 'VIDEO' || (e.target.closest && e.target.closest('video')))) vhide(true); }, {passive:true, capture:true});
    window.addEventListener('resize', sync);
    window.addEventListener('pageshow', sync);
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();


  /* صفحات أفلام الأرشيف: تحميل سكربت «كمّل من» */
  try {
    if (/\/film\//.test(location.pathname) && !document.querySelector('script[src*="resume.js"]')) {
      var rs = document.createElement('script');
      rs.src = '/assets/resume.js'; rs.defer = true;
      (document.body || document.documentElement).appendChild(rs);
    }
  } catch (e) {}
})();
