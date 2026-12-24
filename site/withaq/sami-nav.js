/* سامي — أزرار تنقل ثابتة: رجوع، تقدم، لأعلى، لأسفل. ملف واحد، بدون مكتبات. */
(function () {
  if (window.__samiNav) return; window.__samiNav = 1;
  var me = document.currentScript || document.querySelector('script[src*="sami-nav.js"]');
  var BG = (me && me.getAttribute('data-bg')) || '#fffdf8';
  var FG = (me && me.getAttribute('data-fg')) || '#1f2a33';
  var BD = (me && me.getAttribute('data-bd')) || 'rgba(0,0,0,.16)';
  var BT = (me && me.getAttribute('data-btn')) || '#ffffff';
  var L = {
    ar: ['رجوع', 'تقدم', 'لأعلى', 'لأسفل', 'أزرار التنقل'],
    en: ['Back', 'Forward', 'Top', 'Bottom', 'Page navigation'],
    fr: ['Retour', 'Avancer', 'Haut', 'Bas', 'Navigation de page'],
    es: ['Atrás', 'Adelante', 'Arriba', 'Abajo', 'Navegación de página'],
    de: ['Zurück', 'Vorwärts', 'Oben', 'Unten', 'Seitennavigation'],
    tr: ['Geri', 'İleri', 'Yukarı', 'Aşağı', 'Sayfa gezinme'],
    ur: ['واپس', 'آگے', 'اوپر', 'نیچے', 'صفحہ نیویگیشن'],
    id: ['Kembali', 'Maju', 'Atas', 'Bawah', 'Navigasi halaman'],
    ru: ['Назад', 'Вперёд', 'Вверх', 'Вниз', 'Навигация по странице']
  };
  var lang = (document.documentElement.lang || 'ar').slice(0, 2);
  var t = L[lang] || L.ar;
  var S = function (d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';
  };
  var I = {
    back: S('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
    fwd: S('<path d="M9.5 5.5 16 12l-6.5 6.5"/>'),
    up: S('<path d="M12 19V6"/><path d="M6 11.5 12 5.5l6 6"/>'),
    down: S('<path d="M12 5v13"/><path d="M6 12.5 12 18.5l6-6"/>')
  };
  var CSS = '.saminav{position:fixed;inset-inline-end:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);'
    + 'z-index:2147482000;display:flex;flex-direction:row;gap:6px;padding:6px;border-radius:16px;'
    + 'background:' + BG + ';border:1px solid ' + BD + ';box-shadow:0 6px 20px rgba(0,0,0,.22);opacity:.97}'
    + '.saminav button{width:44px;height:44px;min-width:44px;display:flex;align-items:center;justify-content:center;'
    + 'border-radius:12px;border:1px solid ' + BD + ';background:' + BT + ';color:' + FG + ';cursor:pointer;padding:0}'
    + '.saminav button:disabled{opacity:.38;cursor:default}'
    + '.saminav svg{width:20px;height:20px}'
    + '.saminav.hide{opacity:0!important;pointer-events:none!important;transform:translateY(140%)}'
    + '.saminav{transition:opacity .22s ease,transform .22s ease}'
    + '@media(max-width:420px){.lib-filters{padding-left:16px;padding-right:16px}}'
    + '@media(max-width:380px){header.site-header .brand .logo-sub{display:none}header.site-header .withaq-brand-mark{width:38px;height:38px;flex:0 0 38px}header.site-header{padding-top:6px;padding-bottom:6px}}'
    + '.saminav .nb-handle{display:none}'
    + '@media(max-width:420px){'
    + '.saminav{flex-direction:column;padding:4px;gap:4px}'
    + '.saminav .nb-handle{display:flex}'
    + '.saminav:not(.open) button:not(.nb-handle){display:none}'
    + '}'
    + '@media print{.saminav{display:none}}';
  function build() {
    if (document.querySelector('.saminav')) return;
    var st = document.createElement('style');
    st.id = 'sami-nav-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
    var box = document.createElement('div');
    box.className = 'saminav';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', t[4]);
    box.innerHTML =
      '<button type="button" class="nb-back" aria-label="' + t[0] + '" title="' + t[0] + '">' + I.back + '</button>' +
      '<button type="button" class="nb-fwd" aria-label="' + t[1] + '" title="' + t[1] + '">' + I.fwd + '</button>' +
      '<button type="button" class="nb-up" aria-label="' + t[2] + '" title="' + t[2] + '">' + I.up + '</button>' +
      '<button type="button" class="nb-down" aria-label="' + t[3] + '" title="' + t[3] + '">' + I.down + '</button>';
    document.body.appendChild(box);
    var handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'nb-handle';
    handle.setAttribute('aria-label', t[4]);
    handle.setAttribute('aria-expanded', 'false');
    handle.innerHTML = S('<path d="M4 8h16"/><path d="M4 16h16"/>');
    box.insertBefore(handle, box.firstChild);
    handle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = box.classList.toggle('open');
      handle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) {
      if (box.classList.contains('open') && !box.contains(e.target)) { box.classList.remove('open'); handle.setAttribute('aria-expanded','false'); }
    });
    window.addEventListener('scroll', function () { if (box.classList.contains('open')) { box.classList.remove('open'); handle.setAttribute('aria-expanded','false'); } }, {passive:true});

    /* مش تغطّي مشغّل الفيديو: الشريط يختفي طول ما فيديو شغّال */
    function vhide(on){ if(on) box.classList.add('hide'); else box.classList.remove('hide'); }
    document.addEventListener('play', function(e){ if(e.target && e.target.tagName === 'VIDEO') vhide(true); }, true);
    document.addEventListener('pause', function(e){ if(e.target && e.target.tagName === 'VIDEO') vhide(false); }, true);
    document.addEventListener('ended', function(e){ if(e.target && e.target.tagName === 'VIDEO') vhide(false); }, true);

    /* وكمان: ما يبقاش عايم فوق مشغّل فيديو ظاهر على الشاشة */
    try {
      if ('IntersectionObserver' in window) {
        var visible = new Set();
        var io = new IntersectionObserver(function(entries){
          entries.forEach(function(en){ if(en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
          vhide(visible.size > 0);
        }, {threshold: 0.15});
        function watch(){ [].forEach.call(document.querySelectorAll('video'), function(v){ io.observe(v); }); }
        watch(); setTimeout(watch, 1200); setTimeout(watch, 3000);
      }
    } catch (e) {}
    var bBack = box.querySelector('.nb-back'), bFwd = box.querySelector('.nb-fwd'),
        bUp = box.querySelector('.nb-up'), bDown = box.querySelector('.nb-down'), wentBack = false;
    function refresh() {
      var canBack = (window.history && history.length > 1);
      bBack.disabled = !canBack;
      bFwd.disabled = !(canBack && wentBack);
    }
    bBack.addEventListener('click', function () {
      if (!(window.history && history.length > 1)) return;
      wentBack = true; refresh();
      try { history.back(); } catch (e) {}
    });
    bFwd.addEventListener('click', function () {
      if (!wentBack) return;
      wentBack = false; refresh();
      try { history.forward(); } catch (e) {}
    });
    bUp.addEventListener('click', function () {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    });
    bDown.addEventListener('click', function () {
      var h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      try { window.scrollTo({ top: h, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, h); }
    });
    window.addEventListener('popstate', function () { wentBack = false; refresh(); });
    function edgeState() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) - window.innerHeight;
      bUp.disabled = y <= 2;
      bDown.disabled = y >= h - 2;
    }
    window.addEventListener('scroll', edgeState, { passive: true });
    window.addEventListener('resize', edgeState);
    refresh(); edgeState();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  /* زر القائمة في الهيدر: صفحات زي /library مبتجيبش app.js اللي بيربطه، فالزر بيبقى ميت.
     بنربطه هنا بنفس سلوك باقي الصفحات (نفس الكلاس ونفس قاعدة العرض). */
  function menuCss() {
    if (document.getElementById('wq-menu-css')) return;
    var st = document.createElement('style');
    st.id = 'wq-menu-css';
    st.textContent = '@media(max-width:900px){.main-nav{display:none}.main-nav.open{display:flex;position:absolute;top:100%;right:0;left:0;background:#0b1d27;flex-direction:column;z-index:60;padding:8px;box-shadow:0 10px 30px rgba(0,0,0,.5)}}.site-header{position:relative}';
    document.head.appendChild(st);
  }
  function wireMenu() {
    /* القاعدة دي لازم تتطبق على كل الصفحات: من غيرها قائمة الهيدر بتفضل ظاهرة على الموبايل
       فتوسّع الصفحة لـ442px جوه شاشة 360. */
    menuCss();
    /* لو app.js موجود فهو بيربط الزر بنفسه — مانربطوش تاني عشان ما يتلغى الضغط (toggle مرتين). */
    if (document.querySelector('script[src*="app.js"]')) return;
    var tg = document.querySelector('.nav-toggle'), n = document.querySelector('.main-nav');
    if (!tg || !n || tg.__wqMenu) return;
    tg.__wqMenu = 1;
    tg.addEventListener('click', function () {
      var open = n.classList.toggle('open');
      tg.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireMenu);
  else wireMenu();


    /* ما يغطّيش المحتوى: يختفي مع السكرول لتحت، ومع أي حقل نموذج شغّال.
       ملاحظة: الشريط بيتبني في build() فمينفعش نقفل على المتغير هنا — بنجيب العنصر وقت الحدث. */
    function nbHide(on){ var b=document.querySelector('.saminav'); if(!b) return; if(on) b.classList.add('hide'); else b.classList.remove('hide'); }
    var _t=null,_last=window.pageYOffset||0;
    window.addEventListener('scroll', function(){
      if(_t) return;
      _t=setTimeout(function(){
        _t=null;
        var y=window.pageYOffset||0;
        if(y>_last+8 && y>200) nbHide(true); else if(y<_last-8) nbHide(false);
        _last=y;
      },120);
    }, {passive:true});
    document.addEventListener('focusin', function(e){
      var t=e.target;
      if(t && (t.tagName==='SELECT'||t.tagName==='INPUT'||t.tagName==='TEXTAREA')) nbHide(true);
    });
    document.addEventListener('focusout', function(){ setTimeout(function(){ nbHide(false); }, 400); });
    document.addEventListener('change', function(e){
      var t=e.target;
      if(t && t.tagName==='SELECT'){ nbHide(true); setTimeout(function(){ nbHide(false); }, 1200); }
    });
})();
