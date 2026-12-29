/* مِعراج — بحث فوري داخل أقسام الصفحة الرئيسية */
(function(){
  'use strict';
  function init(){
    var input=document.getElementById('miraj-category-filter');
    var grid=document.getElementById('miraj-category-grid');
    var status=document.getElementById('miraj-category-status');
    if(!input||!grid||!status)return;
    var cards=Array.prototype.slice.call(grid.querySelectorAll('.catcard'));
    var normalize=function(s){
      return String(s||'').toLowerCase()
        .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
        .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
        .replace(/[^\w\u0600-\u06FF]+/g,' ').trim();
    };
    var total=cards.length;
    function apply(){
      var q=normalize(input.value),shown=0;
      cards.forEach(function(card){
        var title=card.querySelector('.tt');
        var match=!q||normalize(title?title.textContent:card.textContent).indexOf(q)!==-1;
        card.hidden=!match;
        if(match)shown++;
      });
      if(!q)status.textContent='تصفّح '+total+' قسمًا أو اكتب اسم القسم للوصول إليه بسرعة.';
      else if(shown)status.textContent='ظهرت '+shown+' نتيجة من '+total+' قسم.';
      else status.textContent='لا توجد أقسام بهذا الاسم. جرّب كلمة أقصر أو مرادفًا.';
    }
    input.addEventListener('input',apply);
    input.addEventListener('keydown',function(e){
      if(e.key==='Escape'){input.value='';apply();input.blur();}
    });
    apply();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();