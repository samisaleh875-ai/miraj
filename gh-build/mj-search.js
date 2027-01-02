(function(){
if(window.MJ_OWN_SEARCH) return;
var PARTS=1, IDX=[], LOADED={}, BOX=null, LAST='', BUSY={};
function url(n){ return n===1?'/miraj/books-index.json':'/miraj/books-index-'+n+'.json'; }
function get(n){
  if(BUSY[n]) return BUSY[n];
  BUSY[n]=fetch(url(n)).then(function(r){ if(!r.ok) throw new Error('http'); return r.json(); })
    .then(function(l){ LOADED[n]=l; IDX=IDX.concat(l); return l; })
    .catch(function(){ LOADED[n]=[]; return []; });
  return BUSY[n];
}
function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function norm(s){
  return String(s==null?'':s).toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
    .replace(/[ؤئ]/g,function(c){return c==='ؤ'?'و':'ي';})
    .replace(/[^\w\u0600-\u06FF]+/g,' ').replace(/\s+/g,' ').trim();
}
function box(){
  if(BOX && document.body.contains(BOX)) return BOX;
  BOX=document.getElementById('mj-sr');
  if(!BOX){ BOX=document.createElement('section'); BOX.id='mj-sr'; BOX.dir='rtl';
    BOX.style.cssText='padding:22px 16px;max-width:1100px;margin:18px auto;text-align:right;background:var(--bg,#0f172a);border:1px solid rgba(233,216,166,.18);border-radius:14px';
    var host=document.querySelector('main')||document.body; host.insertBefore(BOX, host.firstChild||null); }
  return BOX;
}
var READ=null;
try{fetch('/miraj/readable-ids.json').then(function(r){return r.json()}).then(function(a){if(a&&a.length){READ={};for(var i=0;i<a.length;i++)READ[a[i]]=1;if(LAST)run(LAST)}}).catch(function(){})}catch(e){}
function rOk(id){return !READ||READ[id]}
function match(q){
  return (IDX||[]).filter(function(b){ if(!rOk(b[0]))return false; return (b[1]&&norm(b[1]).indexOf(q)>-1)||(b[2]&&norm(b[2]).indexOf(q)>-1); });
}
function render(v,q){
  var all=match(q), hits=all.slice(0,40);
  var done=Object.keys(LOADED).length;
  var h='<h2 style="margin:8px 0 14px;font-size:20px">نتائج «'+esc(v)+'» — '+all.length+(done<PARTS?' (لسه بيبحث في باقي الفهرس…)':'')+'</h2>';
  if(!hits.length) h+='<p style="opacity:.75">مفيش نتائج. جرّب كلمة تانية.</p>';
  h+=hits.map(function(b){
    var id=encodeURIComponent(String(b[0]==null?'':b[0]));
    return '<a href="/miraj/book/'+id+'.html" style="display:block;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);color:#e9d8a6;text-decoration:none">'+esc(b[1])+' <span style="opacity:.6;font-size:13px">— '+esc(b[2]||'')+'</span></a>';
  }).join('');
  box().innerHTML=h;
}
function more(v,q,n){
  if(n>PARTS) return;
  if(LAST!==v) return;
  if(match(q).length>=40) return;
  get(n).then(function(l){ if(LAST!==v) return; if(!l||!l.length) return; render(v,q); more(v,q,n+1); });
}
function run(v){
  v=(v||'').trim(); if(v.length<2){ if(BOX) BOX.innerHTML=''; LAST=''; return; }
  LAST=v; var q=norm(v);
  if(LOADED[1]){ render(v,q); more(v,q,2); return; }
  get(1).then(function(){ if(LAST!==v) return; render(v,q); more(v,q,2); });
}
function bind(){
  var inputs=document.querySelectorAll('input[type=search],input[name=q],#q');
  Array.prototype.forEach.call(inputs,function(inp){
    if(inp.__mj) return; inp.__mj=1;
    var t=null;
    inp.addEventListener('input',function(){ clearTimeout(t); var v=inp.value; t=setTimeout(function(){ run(v); },220); });
  });
}
document.addEventListener('submit',function(e){ var f=e.target; if(!f||!f.querySelector) return;
  var q=f.querySelector('#q')||f.querySelector('input[name=q]')||f.querySelector('input[type=search]');
  if(!q) return; e.preventDefault(); e.stopPropagation(); run(q.value); },true);
document.addEventListener('DOMContentLoaded',bind); window.addEventListener('load',bind);
function fromUrl(){
  var q=null;
  try{ q=new URLSearchParams(location.search).get('q'); }
  catch(e){ var m=location.search.match(/[?&]q=([^&]*)/); if(m) q=decodeURIComponent(m[1].replace(/\+/g,' ')); }
  if(!q) return; q=String(q).replace(/^\s+|\s+$/g,''); if(q.length<2) return;
  var inp=document.querySelector('input[type=search],input[name=q],#q'); if(inp) inp.value=q;
  run(q);
}
document.addEventListener('DOMContentLoaded',fromUrl); window.addEventListener('load',fromUrl);
})();
