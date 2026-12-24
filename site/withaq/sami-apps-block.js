/* بلوك «تطبيقاتي» المشترك — ملف واحد لكل مواقع سامي.
   الخط الأحمر: كوبرا · ندى · آية مش هنا ومش هيتضافوا.
   الترتيب والقايمة من كلام سامي نفسه (٢١ ديسمبر ٢٠٢٦). */
(function(){
  var APPS = [ { "n": "مِعراج", "v": "1.42", "s": "16 ك.ب", "d": "مكتبة كتب حرة — آلاف الكتب تقراها وتنزّلها", "u": "https://miraj-7ng.pages.dev/download/miraj.apk", "i": "https://miraj-7ng.pages.dev/img/favicon.svg" }, { "n": "موسوعة الشطرنج", "v": "1.28.1", "s": "3.8 م.ب", "d": "موسوعة الشطرنج — شطرنج عالمي وتدريبات وافتتاحيات", "u": "https://mawso3at-alshatranj.pages.dev/download/latest.apk", "i": "https://mawso3at-alshatranj.pages.dev/brand/shatranj-v1/apple-touch-icon.png?v=2" }, { "n": "روافد", "v": "1.1", "s": "16 ك.ب", "d": "فرص وأدوات وخدمات في مكان واحد", "u": "https://sami-apps.pages.dev/rawafed/app.apk", "i": "https://rawafed-dio.pages.dev/icon-192.png" }, { "n": "روابطي", "v": "1.1", "s": "16 ك.ب", "d": "كل روابطك ومواقعك في صفحة واحدة", "u": "https://sami-apps.pages.dev/rawabti/app.apk", "i": "https://rawabti.pages.dev/brand/rawabti-v1/icon-192.png?v=2" }, { "n": "سند", "v": "1.1", "s": "16 ك.ب", "d": "خدمات رقمية أصلية بضغطة", "u": "https://sami-apps.pages.dev/sanad/app.apk", "i": "https://sanad-c19.pages.dev/brand/sanad-v1/favicon.ico" }, { "n": "مشروعك", "v": "1.1", "s": "16 ك.ب", "d": "أفكار مشاريع جاهزة خطوة بخطوة", "u": "https://sami-apps.pages.dev/mashro3ak/app.apk", "i": "https://mashro3ak.pages.dev/icon-192.png" }, { "n": "وِثاق", "v": "1.2", "s": "16 ك.ب", "d": "منصة وثائقيات عربية", "u": "https://sami-apps.pages.dev/withaq/app.apk", "i": "https://withaq-ez4.pages.dev/brand/withaq-v1/icon-192.png?v=3" }, { "n": "بوصلة", "v": "1.1", "s": "16 ك.ب", "d": "دليل أدوات الذكاء الاصطناعي وأخبار التقنية", "u": "https://sami-apps.pages.dev/bawsala/app.apk", "i": "https://bawsala-tools.pages.dev/brand/bawsala-v1/favicon.ico" }, { "n": "اشتغال من البيت", "v": "1.5", "s": "16 ك.ب", "d": "فرص شغل من البيت محدّثة", "u": "https://sami-apps.pages.dev/eshtaghal/app.apk", "i": "https://eshtaghal-min-elbait.pages.dev/brand/eshtaghal-v1/favicon.ico" }, { "n": "جنة القرءان", "v": "1.8", "s": "16 ك.ب", "d": "المصحف والتفسير والحديث والسيرة في تطبيق واحد", "u": "https://sami-apps.pages.dev/jannat-quran/app.apk", "i": "https://samisaleh875-ai.github.io/brand/jannat-v1/icon-192.png" }, { "n": "القرءان والقبلة", "v": "1.3.33", "s": "1.3 م.ب", "d": "المصحف والقبلة والمواقيت ومواقيت الصلاة", "u": "https://samisaleh875-ai.github.io/app/quran-qibla-1.3.33-notif.apk", "i": "https://samisaleh875-ai.github.io/app/icons/icon-192.png" } ];

  function el(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;}

  function build(){
    if(document.getElementById('samiAppsBlock')) return;
    var wrap = el('section','sami-apps');
    wrap.id='samiAppsBlock';
    wrap.innerHTML = '<details open><summary><span class="sa-ic" aria-hidden="true">▦</span> تطبيقاتي <b>('+APPS.length+')</b></summary><div class="sa-grid"></div></details>';
    var grid = wrap.querySelector('.sa-grid');
    APPS.forEach(function(a){
      var card = el('a','sa-card');
      card.href = a.u; card.target='_blank'; card.rel='noopener';
      card.setAttribute('aria-label', a.n + (a.d ? ' — ' + a.d : ''));
      card.innerHTML = (a.i? '<img class="sa-ico" src="'+a.i+'" alt="" width="46" height="46">':'') +
        '<div class="sa-txt"><b class="sa-name">'+a.n+'</b>'+
        (a.d? '<span class="sa-desc">'+a.d+'</span>':'')+
        '<span class="sa-meta">إصدار '+a.v+(a.s? ' · '+a.s:'')+'</span></div>'+
        '<span class="sa-dl">تحميل</span>';
      grid.appendChild(card);
    });

    // جوّه الفوتر لو موجود — وإلا آخر الصفحة
    var f = document.querySelector('footer');
    if (f && !f.closest('#root,#app,[data-reactroot]')) f.appendChild(wrap);
    else document.body.appendChild(wrap);
  }

  // الفوتر في بعض المواقع بيتولّد بعد التحميل — نستنى شوية قبل ما نستسلم
  var tries = 0;
  function buildWhenFooter(){
    build();
    var b = document.getElementById('samiAppsBlock');
    var f = document.querySelector('footer');
    if (b && f && b.parentElement !== f && !f.closest('#root,#app,[data-reactroot]')) {
      f.appendChild(b);
    }
    if (tries++ < 40 && !f) setTimeout(buildWhenFooter, 150);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildWhenFooter);
  else buildWhenFooter();
  window.addEventListener('load', buildWhenFooter);

  // لو الموقع أعاد بناء الفوتر ومسح البلوك — نرجّعه
  try {
    new MutationObserver(function(){
      if (!document.getElementById('samiAppsBlock')) buildWhenFooter();
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
