/* مِعراج — لوحة ألوان مثبتة في الهيدر، بلا زر عائم. */
(function(){
 'use strict';
 var slot=document.getElementById('accessibility-slot');
 if(!slot||document.getElementById('mirajColorsBtn'))return;
 var key='miraj.color';
 var themes=[
  {id:'classic',name:'الهوية الأصلية',sw:'#0a4f5c',v:['#0a4f5c','#0e7490','#a9824c','#d9b877','#f6f2e8','#fffdf8','#e2dccb','#1d2a24','#5f6f67']},
  {id:'blue',name:'أزرق',sw:'#1767a0',v:['#12365a','#1767a0','#9b7a42','#d7bd80','#f2f6fb','#ffffff','#d9e2ec','#1c2c3c','#536779']},
  {id:'emerald',name:'زمردي',sw:'#0f766e',v:['#064e3b','#0f766e','#a9824c','#d9b877','#f1f7f3','#ffffff','#d7e5dc','#172b23','#52685c']},
  {id:'violet',name:'بنفسجي',sw:'#6750a4',v:['#31245b','#6750a4','#9d8151','#d7c18e','#f6f3fb','#ffffff','#e3dced','#282238','#665d72']},
  {id:'night',name:'ليلي',sw:'#16202c',v:['#0a1a26','#163449','#c9a24e','#e4c778','#0b1524','#16202c','#26333f','#e8f0f8','#9fb0c4']}
 ];
 var style=document.createElement('style');
 style.textContent='html[data-miraj-theme="classic"]{--deep:#0a4f5c;--deep2:#0e7490;--gold:#a9824c;--gold2:#d9b877;--bg:#f6f2e8;--card:#fffdf8;--line:#e2dccb;--ink:#1d2a24;--mut:#5f6f67}'+
 'html[data-miraj-theme="blue"]{--deep:#12365a;--deep2:#1767a0;--gold:#9b7a42;--gold2:#d7bd80;--bg:#f2f6fb;--card:#fff;--line:#d9e2ec;--ink:#1c2c3c;--mut:#536779}'+
 'html[data-miraj-theme="emerald"]{--deep:#064e3b;--deep2:#0f766e;--gold:#a9824c;--gold2:#d9b877;--bg:#f1f7f3;--card:#fff;--line:#d7e5dc;--ink:#172b23;--mut:#52685c}'+
 'html[data-miraj-theme="violet"]{--deep:#31245b;--deep2:#6750a4;--gold:#9d8151;--gold2:#d7c18e;--bg:#f6f3fb;--card:#fff;--line:#e3dced;--ink:#282238;--mut:#665d72}'+
 'html[data-miraj-theme="night"]{--deep:#0a1a26;--deep2:#163449;--gold:#c9a24e;--gold2:#e4c778;--bg:#0b1524;--card:#16202c;--line:#26333f;--ink:#e8f0f8;--mut:#9fb0c4}';
 document.head.appendChild(style);
 var saved='classic';try{saved=localStorage.getItem(key)||'classic';}catch(e){}
 function apply(id){var t=themes.filter(function(x){return x.id===id})[0]||themes[0];document.documentElement.setAttribute('data-miraj-theme',t.id);try{localStorage.setItem(key,t.id);}catch(e){};var bs=panel.querySelectorAll('button[data-theme]');for(var i=0;i<bs.length;i++)bs[i].setAttribute('aria-pressed',bs[i].getAttribute('data-theme')===t.id?'true':'false');}
 var btn=document.createElement('button');btn.type='button';btn.id='mirajColorsBtn';btn.className='miraj-color-button';btn.setAttribute('aria-label','ألوان مِعراج');btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');btn.title='ألوان مِعراج';btn.innerHTML='<img src="/brand/miraj-v1/header.webp" alt="" aria-hidden="true">';
 var panel=document.createElement('div');panel.className='miraj-color-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','اختيار ألوان مِعراج');
 var html='<strong>ألوان مِعراج</strong><div class="miraj-color-options">';themes.forEach(function(t){html+='<button type="button" data-theme="'+t.id+'" aria-pressed="false"><i style="background:'+t.sw+'"></i>'+t.name+'</button>';});html+='</div>';panel.innerHTML=html;
 slot.appendChild(btn);slot.appendChild(panel);
 function close(){panel.hidden=true;btn.setAttribute('aria-expanded','false');}
 function open(){panel.hidden=false;btn.setAttribute('aria-expanded','true');}
 btn.addEventListener('click',function(e){e.stopPropagation();if(panel.hidden)open();else close();});
 panel.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button[data-theme]'):null;if(b)apply(b.getAttribute('data-theme'));});
 document.addEventListener('pointerdown',function(e){if(!panel.hidden&&!slot.contains(e.target))close();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){close();btn.focus();}});
 apply(saved);
})();
