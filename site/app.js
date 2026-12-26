/* MIRAJ APP RELEASE: 20261220-obsidian1 | paired with index/style/sw shell */
(function(){
'use strict';
var CATIDS=['heritage','novel','tafsir','fiqh','lang','hist','adab','lit','phil','qanun','soc','sci','biz','kids','rel','dawriyat','makhtutat','lawhat'];
var HUE={heritage:'#0a4f5c',tafsir:'#0e7490',fiqh:'#155e75',lang:'#0f766e',hist:'#7c5a2a',adab:'#a9824c',lit:'#8a6a3a',phil:'#115e59',sci:'#0e7490',kids:'#a9824c',novel:'#0b5563',dawriyat:'#134e4a',makhtutat:'#6b5426',soc:'#3f6212',biz:'#7c5a2a',qanun:'#155e75',rel:'#0a4f5c'};
var BOOKS=[],BYID={},TRMAP={},HIDDEN={},COV=null,HEAD=[],HS=null,HCAT={},PAGE=40,main=document.getElementById('main'),q=document.getElementById('q');
var ORIGIN='https://miraj-7ng.pages.dev/';
var CNT='https://sami-counters.samisaleh875.workers.dev';
var LOCALAPP=(location.protocol==='file:'||location.hostname==='miraj.local');
var NATIVE=(LOCALAPP||/[?&]native=1/.test(location.search)),API=LOCALAPP?'https://miraj-7ng.pages.dev':'';
(function(){try{var m=location.pathname.match(/^\/(book|author)\/(.+)$/);if(m&&!location.hash){history.replaceState(null,'',location.pathname+location.search+'#/'+m[1]+'/'+m[2])}}catch(e){}})();
var LANGS=[],LANG='ar',DICT={},EN={},LOC='ar-EG';
function normT(x){x=(x||'').toString().toLowerCase();x=x.replace(/[\u064B-\u0652\u0640]/g,'');x=x.replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/[\u0624\u0626]/g,'\u0621');x=x.replace(/[^\w\u0600-\u06FF]+/g,' ');return x.replace(/\s+/g,' ').trim()}
function uniqT(list){var s={},n=0;for(var i=0;i<list.length;i++){var k=normT(list[i].t);if(!k)continue;if(!s[k]){s[k]=1;n++}}return n}
/* ---------- i18n ---------- */
function tr(k,p){var s=DICT[k];if(s==null)s=EN[k];if(s==null)s=k;if(p)for(var x in p)s=s.split('{'+x+'}').join(p[x]);return s}
function tl(k){return DICT[k]!=null?DICT[k]:null}
try{window.MIRAJ_TR=tr}catch(e){}
function fmt(n){try{return new Intl.NumberFormat('en-US').format(n)}catch(e){return String(n)}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim()}
function recentList(){var o=shGet(),a=[];for(var k in o){var e=o[k]||{};if(e.read||e.page)a.push({id:k,ts:e.ts||0})}a.sort(function(x,y){return y.ts-x.ts});return a.slice(0,8)}
function fmtDate(ts){try{var d=new Date(ts||0);var n=new Date();var same=d.toDateString()===n.toDateString();var y=new Date(n.getTime()-86400000).toDateString()===d.toDateString();if(same)return 'النهارده';if(y)return 'امبارح';var p=function(x){return (x<10?'0':'')+x};return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()}catch(e){return ''}}
function markRecent(id){var o=shGet(),e=o[id];if(!e)return;e.ts=Date.now();o[id]=e;shSet(o)}
function progGet(id){var o=shGet(),e=o[id]||{};return e.page?parseInt(e.page,10)||0:0}
function progSet(id,p){var o=shGet(),e=o[id]||{};e.page=p;e.ts=Date.now();if(!e.read&&!e.done)e.read=true;o[id]=e;shSet(o)}
function txGet(id){try{var v=localStorage.getItem('tx_'+id);return v==null?null:v==='1'}catch(e){return null}}
function txSet(id,v){try{localStorage.setItem('tx_'+id,v?'1':'0')}catch(e){}}
function txBadge(id){var t=txGet(id);if(t===null)return '';return '<span class="tag tx'+(t?'':' im')+'">'+esc(t?tr('tx_text'):tr('tx_img'))+'</span>'}
function tParts(t){var i=String(t||'').indexOf('\n');if(i<0)return [String(t||''),''];return [t.slice(0,i),t.slice(i+1)]}
function tHTML(t){var p=tParts(t);var o=p[1];if(o.length>46)o=o.slice(0,44).trim()+'\u2026';
 return esc(p[0])+(o?'<span class="cto">'+esc(o)+'</span>':'')}
function CN(id){return tr('c_'+id)}
function LN(l){if(l==='ar')return tr('lar');if(l==='en')return tr('len');try{return new Intl.DisplayNames([LANG],{type:'language'}).of(l)}catch(e){return l}}
function langInfo(c){for(var i=0;i<LANGS.length;i++)if(LANGS[i].code===c)return LANGS[i];return null}
function pickLang(){
  var u=new URLSearchParams(location.search).get('lang');if(u&&langInfo(u))return u;
  try{var s=localStorage.getItem('lang');if(s&&langInfo(s))return s}catch(e){}
  return 'ar';
}
function getJSON(path){
  return new Promise(function(res,rej){
    function viaXHR(){
      try{
        var x=new XMLHttpRequest();
        x.open('GET',path,true);
        x.onload=function(){
          if(x.status===200||x.status===0){try{res(JSON.parse(x.responseText))}catch(e){rej(e)}}
          else{rej(new Error('xhr '+x.status))}
        };
        x.onerror=function(){rej(new Error('xhr'))};
        x.send();
      }catch(e){rej(e)}
    }
    if(location.protocol==='file:'){viaXHR();return}
    fetch(path).then(function(r){return r.ok?r.json():Promise.reject(new Error('http '+r.status))}).then(res,viaXHR);
  });
}
function loadDict(c){return getJSON('i18n/'+c+'.json?v=5').catch(function(){return {}})}
function setLang(c,keep){
  var info=langInfo(c)||langInfo('ar');c=info.code;
  return Promise.all([loadDict(c),c==='en'?null:(EN.ttl?null:loadDict('en'))]).then(function(r){
    DICT=r[0];if(c==='en')EN=r[0];else if(r[1])EN=r[1];
    LANG=c;LOC=info.loc;
    try{localStorage.setItem('lang',c)}catch(e){}
    var u=new URL(location.href);u.searchParams.set('lang',c);history.replaceState(null,'',u.pathname+u.search+location.hash);
    applyChrome();if(BOOKS.length)render();
    try{window.dispatchEvent(new Event('miraj:lang'))}catch(e){}
  });
}
function applyChrome(){buildSites();
  var d=langInfo(LANG);var h=document.documentElement;h.lang=LANG;h.dir=d.dir;
  document.title=tr('ttl');
  var md=document.querySelector('meta[name=description]');if(md)md.content=tr('dsc');
  document.querySelector('.skip').textContent=tr('skip');
  var br=document.querySelector('.brand');br.setAttribute('aria-label',tr('baria'));document.querySelector('.bname').textContent=tr('bname');
  q.placeholder=tr('sph');q.setAttribute('aria-label',tr('sa'));
  var f=document.getElementById('fsz');if(f){f.setAttribute('aria-label',tr('fsa'));f.title=tr('fst');}
  document.getElementById('nav').setAttribute('aria-label',tr('navl'));
  var sel=document.getElementById('lsel');
  if(!sel.options.length){LANGS.forEach(function(l){var o=document.createElement('option');o.value=l.code;o.textContent=l.name;sel.appendChild(o)});}
  sel.value=LANG;sel.setAttribute('aria-label',tr('langl'));
  var ib=document.getElementById('instblk');
  if(ib){ib.hidden=false;ib.innerHTML='<h2 class="insth">'+esc(tr('instt'))+'</h2><p class="instp">'+esc(tr('instp'))+'</p><p class="instrow"><a class="rbtn rtxt" href="#/install">'+esc(tr('inst_steps'))+'</a> <a class="rbtn rtxt" href="'+API+'/download/latest.apk" rel="nofollow">'+esc(tr('fapk'))+'</a></p><p class="instp">'+esc(tr('apknote'))+'</p>'}
  document.getElementById('foot').innerHTML=
   '<p class="fbrand">'+esc(tr('ftag'))+'</p><p class="fl"><a href="#/rights">'+esc(tr('fr'))+'</a> · <a href="#/libraries">'+esc(tr('fl'))+'</a> · <a href="#/about">'+esc(tr('fa'))+'</a> · <a href="#/authors">'+esc(tr('auts'))+'</a> · <a href="/sources">'+esc(tr('fsrc'))+'</a> · <a href="/khaled-mohamed-khaled">خالد محمد خالد</a> · <a href="#/report">'+esc(tr('frp'))+'</a></p>'+
   '<p class="fs">'+esc(tr('fsrc'))+' <a href="https://www.gutenberg.org/" rel="noopener" target="_blank">Project Gutenberg</a> · <a href="https://archive.org/" rel="noopener" target="_blank">Internet Archive</a> '+esc(tr('fsrc2'))+' · <a href="https://ar.wikisource.org/" rel="noopener" target="_blank">Wikisource</a></p>'+

   '<p class="fs fico-wrap"><a class="fico" href="https://rawabti.pages.dev/?lang=ar" target="_blank" rel="noopener" aria-label="'+esc(tr('fhub'))+'" title="'+esc(tr('fhub'))+'"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/></svg><span class="flbl">'+esc(tr('flinks'))+'</span></a></p>'+'<p class="fs">'+esc(tr('fver'))+'</p><p class="fs fcnt" id="cntline"></p>';
  // hreflang + canonical
  document.querySelectorAll('link[data-hl]').forEach(function(n){n.remove()});
  LANGS.forEach(function(l){var a=document.createElement('link');a.rel='alternate';a.hreflang=l.code;a.href=ORIGIN+'?lang='+l.code;a.setAttribute('data-hl','1');document.head.appendChild(a)});
  var x=document.createElement('link');x.rel='alternate';x.hreflang='x-default';x.href=ORIGIN;x.setAttribute('data-hl','1');document.head.appendChild(x);
}
/* ---------- views ---------- */
var COMMENT_RE=/^(شرح|حاشيه|حاشية|مختصر|تعليق|تهذيب|نظم|تحقيق|تلخيص)/;
function vis(){return BOOKS.filter(function(b){return !HIDDEN[b.id]})}
function isOther(b){return !!b.l&&b.l!=='ar'}
function visAr(){return vis().filter(function(b){return !isOther(b)})}
function nKey(s){return (s||'').toString().toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/[\u0624\u0626]/g,'\u0621').replace(/[^A-Za-z0-9_\u0600-\u06FF]+/g,' ').replace(/\s+/g,' ').trim()}
var GREP={},GCNT={},GSIB={};
function stripVol(s){return String(s||'').replace(/[\(\[]?\s*(ال)?(جزء|مجلد|ج)\s*[0-9\u0660-\u0669]+\s*[\)\]]?/gi,' ')}
function buildGroups(){GREP={};GCNT={};GSIB={};var m={};vis().forEach(function(b){var k=nKey(stripVol(b.t))+'|'+nKey(b.a||'');if(!m[k]){m[k]=b.id;GREP[b.id]=b.id;GSIB[b.id]=[b.id]}else{GREP[b.id]=m[k];GSIB[m[k]].push(b.id)}});Object.keys(GSIB).forEach(function(k){GCNT[k]=GSIB[k].length})}
function isRep(b){return !b||!GREP[b.id]||GREP[b.id]===b.id}
function dedupe(a){return Array.isArray(a)?a.filter(isRep):(a||[])}
function worksCount(list){var n=0,seen={};list.forEach(function(b){var k=nKey(b.t)+'|'+nKey(b.a||'');if(!seen[k]){seen[k]=1;n++}});return n}

function aSplit(raw){
  if(!raw)return{n:'',y:'',ar:false};
  var a=String(raw).replace(/[\u200e\u200f]/g,'').replace(/\s+/g,' ').trim();
  if(!a||a==='-')return{n:'',y:'',ar:false};
  var isAr=/[\u0600-\u06FF]/;
  if(a.indexOf(';')>=0)return{n:a.replace(/^[.,،\s]+/,''),y:'',ar:isAr.test(a)};
  var CENT='[0-9]+(?:st|nd|rd|th)\\s+century(?:\\s+B\\.?C\\.?)?';
  var lead=new RegExp('^((?:ت|d\\.|died|fl\\.|active|approximately|ca\\.|نحو)\\s*(?:'+CENT+'|[0-9]{2,4})(?:\\s*[-–]\\s*(?:approximately\\s*)?(?:'+CENT+'|[0-9]{2,4}))?(?:\\s*هـ)?)');
  var pure=new RegExp('^\\(?\\s*(?:approximately\\s*)?-?[0-9]{2,4}(?:\\s*(?:[–\\-]|or|\\/)\\s*(?:approximately\\s*)?[0-9]{2,4})*\\s*(?:هـ)?\\s*\\??\\)?$');
  var years='',segs=a.split(/[,،]\s*/),nameSegs=[];
  for(var i=0;i<segs.length;i++){
    var g=segs[i].trim();if(!g)continue;
    if(new RegExp('^(?:'+CENT+'|active\\s+'+CENT+')$','i').test(g)){if(!years)years=g;continue}
    var m=g.match(lead);
    if(m){if(!years)years=m[1];var rest=g.slice(m[1].length).replace(/^[\s,،]+/,'').trim();if(rest)nameSegs.push(rest);continue}
    var m2=g.match(new RegExp('^('+CENT+'|[0-9]{3,4}(?:\\s*[-–]\\s*[0-9]{3,4})?)\\s+(.+)$'));
    if(m2&&isAr.test(m2[2])){if(!years)years=m2[1];nameSegs.push(m2[2].trim());continue}
    if(pure.test(g)){if(!years)years=g.replace(/[()]/g,'').trim();continue}
    nameSegs.push(g);
  }
  if(!years&&nameSegs.length){
    var last=nameSegs[nameSegs.length-1];
    var p=last.match(/^(.*?)\s*\(([^()]{1,40})\)\s*$/);
    if(p&&/[0-9\u0660-\u0669]/.test(p[2])){years=p[2].trim();if(p[1].trim())nameSegs[nameSegs.length-1]=p[1].trim();else nameSegs.pop()}
  }
  var arSegs=nameSegs.filter(function(x){return isAr.test(x)});
  var latSegs=nameSegs.filter(function(x){return !isAr.test(x)});
  var arJoin=arSegs.join('، ').replace(/^[\s.,،]+|[\s,،]+$/g,'');
  var latJoin=latSegs.join(', ').replace(/^[\s.,،]+|[\s,،]+$/g,'');
  var arOK=arJoin&&!/(?:^|\s)(?:بن|ابن|بنت|عبد|أبو|ابو|ال|إبن)$/.test(arJoin)&&arJoin.replace(/[^\u0600-\u06FF]/g,'').length>=5;
  var name=(arOK||!latJoin)?arJoin:latJoin;
  if(!name)name=a.replace(/^[\s.,،]+/,'');
  if(isAr.test(name.charAt(0))){
    var cut=name.search(/[A-Za-z\u00C0-\u024F]/);
    if(cut>2&&name.slice(0,cut).trim().length>2)name=name.slice(0,cut).replace(/[\s,،]+$/,'');
  }
  return{n:name,y:years,ar:isAr.test(name)};
}
function arDigits(x){return String(x).replace(/[0-9]/g,function(d){return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]})}
function fmtYears(y,ar){
  y=String(y||'').replace(/\s+/g,' ').replace(/\s*[–-]\s*/g,'–').trim();
  if(!y)return '';
  var hij=/هـ/.test(y);
  y=y.replace(/هـ/g,'').replace(/م$/,'').trim();
  if(!ar){return y.replace(/approximately/gi,'c.').replace(/\bca\.\s*/gi,'c. ').replace(/؟/g,'?')+(hij?' AH':'')}
  y=y.replace(/\bapproximately\b/gi,'نحو').replace(/\bca\./gi,'نحو').replace(/\bactive\b/gi,'نشط').replace(/\bfl\./gi,'نشط').replace(/\bdied\b/gi,'ت');
  y=arDigits(y).replace(/\s+/g,' ').trim();
  return hij?y+'هـ':y+'م';
}
function aYrs(b){
  var s=aSplit(b.a),y=s.y?fmtYears(s.y,s.ar):'';
  return y?' <span class="ay" dir="ltr">('+esc(y)+')</span>':'';
}
function aHTML(b){var s=aSplit(b.a);if(!s.n)return '<span class="unauth">'+esc(tr('unauth'))+'</span>';return esc(s.n)+aYrs(b)}

function iaId(b){var m=String(b.r||b.p||b.d||'').match(/archive\.org\/(?:details|download)\/([^\/?#]+)/);return m?m[1]:''}
function cimgNext(im){var s=(im.getAttribute('data-s')||'').split('|'),c=im.getAttribute('src'),i=s.indexOf(c),n=(i>=0&&i+1<s.length)?s[i+1]:'';if(n){im.setAttribute('src',n);return}if(im.parentNode)im.parentNode.removeChild(im)}
function cover(b,link){
  var t=b.t.replace(/\s*[:—–].*$/,'');if(b.c==='lawhat'){t=b.t.replace(/^لوحة (?:خط|مصوّرة):\s*/,'').replace(/\s+—\s+خطّاط:.*$/,'')}if(t.length<2)t=b.t;
  var h='<span class="cc">'+esc(CN(b.c))+'</span><span class="ct">'+tHTML(t)+'</span><span class="ca">'+aHTML(b)+'</span>';
  var _s=[],_i=b.ia||iaId(b),_g=(/^pg(\d+)$/.exec(b.id)||[])[1];
  /* أغلفة هنداوي الأصلية: تُحمّل من نطاق الناشر نفسه دون نسخها أو تعديل بيانات الكتاب. */
  var _hw=(b.s==='hw'&&/^hw\d+$/.test(String(b.id||'')))?String(b.id).slice(2):'';
  if(_hw)_s.push('https://downloads.hindawi.org/covers/svg/270x360/'+encodeURIComponent(_hw)+'.svg?v=5');
  var _aco=(b.s==='aco'&&/^aco_/.test(String(b.id||'')))?String(b.id).slice(4):'';
  var _wc=b.wellcomeId||b.wc||((b.s==='wc'||b.s==='wellcome')?String(b.id||'').replace(/^(wc|wellcome)_/, ''):'');
  var _iiif=b.iiif_image_service||b.iiif||b.cover_iiif||'';
  /* لا نقيّد صور Archive.org بقائمة covers.json القديمة؛ وجود المعرّف يكفي لمحاولة الأصل. */
  if(_i)_s.push('https://archive.org/download/'+encodeURIComponent(_i)+'/page/n0_w1200.jpg');
  if(_g)_s.push('https://www.gutenberg.org/cache/epub/'+_g+'/pg'+_g+'.cover.medium.jpg');
  if(_aco){
    _s.push('https://sites.dlib.nyu.edu/viewer/api/image/books/'+encodeURIComponent(_aco)+'/1/full/1200,/0/default.jpg');
    _s.push('https://sites.dlib.nyu.edu/viewer/api/image/books/'+encodeURIComponent(_aco)+'/1/full/!800,800/0/default.jpg');
  }
  if(_wc)_s.push('https://iiif.wellcomecollection.org/image/'+encodeURIComponent(_wc)+'/full/!800,800/0/default.jpg');
  if(_iiif){
    _iiif=String(_iiif).replace(/\/$/,'').replace(/\/info\.json$/,'');
    _s.push(/\/full\//.test(_iiif)?_iiif:_iiif+'/full/!800,800/0/default.jpg');
  }
  if(_s.length)h='<img class="cimg" data-s="'+_s.join('|')+'" src="'+_s[0]+'" alt="" loading="lazy" decoding="async" onload="if(this.naturalWidth<200||this.naturalHeight<200||this.naturalWidth/Math.max(1,this.naturalHeight)>2.4){cimgNext(this)}else{this.removeAttribute(\'data-s\')}" onerror="cimgNext(this)">'+h;
  var st='style="--cv:'+(HUE[b.c]||'#a8763f')+'"';
  return link?'<a class="cover '+b.l+'" '+st+' href="#/book/'+b.id+'" aria-label="'+esc(b.t)+'">'+h+'</a>':'<div class="cover '+b.l+'" '+st+'>'+h+'</div>';
}
function card(b){
  if(!isRep(b))return '';
  return '<article class="card">'+cover(b,true)+'<div class="cinfo"><div class="tags"><span class="tag">'+esc(CN(b.c))+'</span><span class="tag">'+esc(LN(b.l))+'</span>'+(GCNT[b.id]>1?'<span class="tag copies">'+GCNT[b.id]+' نسخ</span>':'')+(function(){var f=(b.df||'');return (f==='PDF'||f==='EPUB')?'':'<span class="tag online">قراءة أونلاين</span>'})()+txBadge(b.id)+'</div>'+((hasCov(b))?(b.c==='lawhat'&&b.a&&String(b.t).indexOf(b.a)>=0?'':'<div class="a">'+aHTML(b)+'</div>'):'')+(b.tv?'<div class="a tv">'+esc(b.tv)+'</div>':'')+(b.v?'<div class="a">'+esc(tr('mvol'))+' '+esc(b.v)+'</div>':'')+
  '<div class="crow"><a class="r go" href="#/read/'+b.id+'">'+esc(tr('rdnow')||'اقرأ الآن')+'</a><a class="r" href="#/book/'+b.id+'">'+esc(tr('open'))+'</a><button class="rp" data-rep="'+b.id+'" aria-label="'+esc(tr('repa'))+'" title="'+esc(tr('repa'))+'">⚑</button></div></div></article>';
}
function srcLabel(s){var m={ia:'أرشيف الإنترنت',hw:'مؤسسة هنداوي',pg:'مشروع جوتنبرج',gal:'Gallica',sw:'StoryWeaver',gsa:'Global Storybooks',sf:'Standard Ebooks',ol:'Open Library',aco:'المجموعات الرقمية',wc:'Wellcome Collection',wellcome:'Wellcome Collection'};return m[s]||s||''}
function srcName(s){var m={ia:'أرشيف الإنترنت',hw:'مؤسسة هنداوي',pg:'مشروع جوتنبرج',gal:'Gallica',sw:'StoryWeaver',gsa:'Global Storybooks',sf:'Standard Ebooks',ol:'Open Library',aco:'المجموعات الرقمية'};return m[s]||s||''}
function botd(b){
  var tags='<div class="tags"><span class="tag">'+esc(CN(b.c))+'</span><span class="tag">'+esc(LN(b.l))+'</span>'+(b.y?'<span class="tag">'+esc(String(b.y))+'</span>':'')+'</div>';
  var meta=[];if(b.np)meta.push(fmt(b.np)+' صفحة');if(b.sz)meta.push(fmt(b.sz)+' '+esc(tr('mb')));if(b.df)meta.push(b.df);
  var line=['التصنيف: '+CN(b.c),'اللغة: '+LN(b.l)];if(b.y)line.push('سنة الطبعة: '+b.y);var sn=srcName(b.s);if(sn)line.push('المصدر: '+sn);
  var det='<p class="botddet">'+esc(line.join(' · '))+'</p>';
  var acts='<div class="botdacts"><a class="btn" href="#/read/'+b.id+'">'+esc(tr('rdnow')||'اقرأ الآن')+'</a>'+
    (b.d?'<a class="btn alt" href="'+esc(b.d)+'" target="_blank" rel="noopener">'+esc((b.df==='PDF'||b.df==='EPUB')?tr('dl',{f:b.df}):'قراءة أونلاين')+'</a>':'')+
    '<a class="btn ghost" href="#/book/'+b.id+'">'+esc(tr('open'))+'</a></div>';
  return '<div class="botd">'+cover(b,true)+'<div class="botdinfo"><h3>'+tHTML(b.t)+'</h3><p class="botda">'+aHTML(b)+'</p>'+tags+
    (meta.length?'<p class="botdmeta">'+meta.join(' · ')+'</p>':'')+det+acts+'</div></div>';
}
function hasCov(b){return !!(b.ia||/^pg\d+$/.test(b.id)||b.s==='hw'||b.s==='aco'||b.s==='wc'||b.s==='wellcome'||b.iiif||b.iiif_image_service||b.wellcomeId||b.wc)}
function cardC(b){return card(b).replace('<article class="card"','<article class="card" data-hc="1"')}
function mixByCat(list,seed){var by={},order=[],out=[],i;list.forEach(function(b){if(!by[b.c]){by[b.c]=[];order.push(b.c)}by[b.c].push(b)});
  order.forEach(function(c){by[c].sort(function(x,y){return (hasCov(y)?1:0)-(hasCov(x)?1:0)})});
  order.forEach(function(c){var a=by[c],k=(seed||0)%Math.max(1,a.length);by[c]=a.slice(k).concat(a.slice(0,k))});
  var more=true;while(more){more=false;for(i=0;i<order.length;i++){var a=by[order[i]];if(a&&a.length){out.push(a.shift());more=true}}}
  return out}
document.addEventListener('click',slowHint,true);
function slowHint(ev){
  var a=ev.target&&ev.target.closest?ev.target.closest('a[href]'):null;if(!a)return;
  var h=a.getAttribute('href')||'';
  if(!(a.hasAttribute('download')||/\.(apk|zip|pdf|epub)(\?|$)/i.test(h)||/\/download\//i.test(h)))return;
  setTimeout(function(){
    if(document.getElementById('slowdl'))return;
    var d=document.createElement('div');d.id='slowdl';
    d.style.cssText='position:fixed;inset-inline:12px;bottom:12px;z-index:9999;background:#8a5a30;color:#fff;border-radius:12px;padding:12px 14px;font-size:15px;line-height:1.8;box-shadow:0 4px 18px #0004';
    d.textContent='لو التحميل اتأخر: الملف بيتحمّل من الموقع الرسمي مباشرة، وسرعته بتعتمد عليهم. جرّب تاني أو افتح صفحة الكتاب في المصدر.';
    document.body.appendChild(d);setTimeout(function(){try{d.remove()}catch(e){}},9000);
  },6000);
}
function nav(cur){
  var h='<a href="#/" class="'+(cur==='home'?'on':'')+'">'+esc(tr('home'))+'</a>';
  CATIDS.forEach(function(c){h+='<a href="#/cat/'+c+'" class="'+(cur===c?'on':'')+'">'+esc(CN(c))+'</a>'});
  h+='<a href="#/shelf" class="'+(cur==='shelf'?'on':'')+'">'+esc(tr('shelf'))+'</a>';
  h+='<a href="#/sections" class="'+(cur==='secs'?'on':'')+'">الأقسام</a>';
  h+='<a href="#/libraries" class="'+(cur==='libs'?'on':'')+'">'+esc(tr('lt'))+'</a>';
  h+='<a href="/writers">كتّاب مسموح</a>';
  h+='<a href="/manuscripts">المخطوطات</a>';
  h+='<a href="/khaled-mohamed-khaled">خالد محمد خالد</a>';
  var nv=document.getElementById('nav');nv.innerHTML=h;
  try{nv.classList.remove('ovf');if(nv.scrollWidth>nv.clientWidth+2)nv.classList.add('ovf')}catch(e){}
  try{var on=nv.querySelector('a.on');if(on){var nr=nv.getBoundingClientRect(),or=on.getBoundingClientRect();nv.scrollLeft+=(or.left+or.width/2)-(nr.left+nr.width/2)}}catch(e){}
}
function setTitle(t){document.title=(t?t+' | ':'')+tr('bname')}
function counts(){var m={};visAr().forEach(function(b){if(!isRep(b))return;m[b.c]=(m[b.c]||0)+1});return m}
/* On small screens the site header scrolls away. Keep the fixed control off the books. */
(function(){
  var banner=document.querySelector('header.top'),tick=0;
  if(!banner)return;
  function update(){
    tick=0;
    var widget=document.querySelector('body > sami-a11y');
    var toggle=widget&&widget.shadowRoot&&widget.shadowRoot.querySelector('#toggle');
    var open=toggle&&toggle.getAttribute('aria-expanded')==='true';
    document.documentElement.toggleAttribute('data-a11y-past-banner',!open&&banner.getBoundingClientRect().bottom<66);
  }
  function queue(){if(!tick)tick=requestAnimationFrame(update)}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  window.addEventListener('pageshow',queue);
  queue();
})();
var HOME_BATCH=12;
function bindHomeMore(scope){
  var more=scope.querySelector('[data-home-more]');if(!more||more.dataset.bound)return;
  more.dataset.bound='1';
  more.addEventListener('click',function(){
    var batch=Array.from(scope.querySelectorAll('[data-home-grid] .card[hidden]')).slice(0,HOME_BATCH);
    batch.forEach(function(card){
      card.hidden=false;
      var img=card.querySelector('img[data-home-src]');
      if(img){img.src=img.getAttribute('data-home-src');img.removeAttribute('data-home-src')}
      var group=card.closest('[data-home-group]');if(group)group.hidden=false;
    });
    if(batch.length&&batch[0].querySelector('a'))batch[0].querySelector('a').focus({preventScroll:true});
    if(!scope.querySelector('[data-home-grid] .card[hidden]'))more.hidden=true;
    var status=scope.querySelector('[data-home-status]');if(status&&batch.length){
      var total=scope.querySelectorAll('[data-home-grid] .card:not([hidden])').length;
      status.textContent=document.documentElement.lang==='ar'?'ظاهر دلوقتي '+total+' كتاب':total+' books shown';
    }
  });
}
function home(){
  nav('home');setTitle('');var HM=!BOOKS.length&&HEAD.length>0;try{window._headHome=HM?1:0}catch(e){}var v=HM?HEAD.filter(function(b){return !isOther(b)}):visAr(),m=HM?null:counts();
  var S=HM?(HS||null):null;
  var _copies=HM?((S&&S.copies)||HEAD.length):vis().length,_works=HM?((S&&S.works)||worksCount(HEAD)):worksCount(vis()),_other=HM?((S&&S.other)||0):(vis().length-v.length),_cats=HM?((S&&S.cats)||0):Object.keys(m).length,_uniq=HM?((S&&S.uniqTitles)||0):uniqT(v),_arabic=HM?((S&&S.arabic)||v.length):v.length;
  var h='';
  /* MIRAJ COSMOS — immersive knowledge portal; no central dashboard panel */
  var _liveRecent=recentList().map(function(x){return BYID[x.id]}).filter(function(b){return b&&!HIDDEN[b.id]&&hasCov(b)});
  var _livePool=v.filter(function(b){return hasCov(b)&&!HIDDEN[b.id]});
  var _liveSeed=Math.floor(Date.now()/86400000)%Math.max(1,_livePool.length);
  var _liveBook=_liveRecent[0]||_livePool[_liveSeed]||v[0];
  var _deckCats=[['heritage','التراث','⌘'],['novel','الروايات','✦'],['hist','التاريخ','◈'],['tafsir','التفسير','۞'],['sci','العلوم','∿'],['phil','الفلسفة','◇'],['adab','الأدب','❖'],['kids','الأطفال','✧']];
  var _deckAvailable=v.filter(function(b){return hasCov(b)&&!HIDDEN[b.id]}).length;
  var _deckRecent=_liveRecent.length?_liveRecent[0]:null;
  h+='<section class="mx-deck mx-cosmos" aria-label="بوابة مِعراج الرقمية">'+
    '<div class="mx-cosmos-stars" aria-hidden="true"></div><div class="mx-cosmos-nebula" aria-hidden="true"></div>'+
    '<header class="mx-deck-head"><div class="mx-brandline"><span class="mx-emblem">م</span><div><span class="mx-overline">MIRAJ · DIGITAL KNOWLEDGE UNIVERSE</span><strong>مِعراج <i>مكتبة تتجاوز حدود الصفحات</i></strong></div></div>'+
    '<div class="mx-live-state"><span class="mx-live-dot"></span><span id="mxLiveLabel">الفهرس متصل وجاهز</span><b id="mxClock">--:--:--</b></div></header>'+
    '<div class="mx-cosmos-hero"><div class="mx-deck-intro"><span class="mx-kicker">مساحة معرفية حيّة · تجربة رقمية</span>'+
    '<h2>اكتشف عوالم<br><em>لا تنتهي.</em></h2><p>من التراث إلى العلوم، ومن الرواية إلى الفكر؛ بوابة واحدة تقرّب إليك آلاف العناوين وتفتح لك طريق القراءة.</p>'+
    '<form class="mx-command" id="mxCommand" role="search"><span class="mx-command-icon">⌕</span><input id="mxCommandInput" type="search" maxlength="160" placeholder="ابحث باسم كتاب أو مؤلف أو موضوع…" aria-label="ابحث في مكتبة معراج"><button type="submit">ابدأ الاكتشاف <b>↗</b></button></form>'+
    '<div class="mx-command-hint"><span>اضغط / للبحث السريع</span><span>بحث مباشر في فهرس مِعراج</span></div>'+
    '<div class="mx-quick-launch"><button type="button" data-mx-cat="heritage">رفوف التراث</button><button type="button" data-mx-cat="novel">عالم الروايات</button><button type="button" data-mx-cat="sci">نافذة العلوم</button><button type="button" data-mx-cat="tafsir">المكتبة الإسلامية</button></div>'+
    '<div class="mx-cosmos-metrics"><div><b>'+fmt(_copies)+'</b><span>نسخة في الفهرس</span></div><i></i><div><b>'+fmt(_works)+'</b><span>عمل معرفي</span></div><i></i><div><b>'+fmt(_arabic)+'</b><span>كتاب عربي</span></div><i></i><div><b>'+fmt(_deckAvailable)+'</b><span>مسار قراءة متاح</span></div></div></div>'+
    '<div class="mx-cosmos-art" aria-hidden="true"><div class="mx-cosmos-halo"></div><div class="mx-cosmos-orbit mx-orbit-a"></div><div class="mx-cosmos-orbit mx-orbit-b"></div><div class="mx-cosmos-orbit mx-orbit-c"></div><div class="mx-cosmos-sun"></div><div class="mx-cosmos-wordmark"><span>م</span><b>MIRAJ</b><small>KNOWLEDGE · BEYOND BOUNDARIES</small></div><span class="mx-cosmos-tag mx-tag-one">01 · EXPLORE</span><span class="mx-cosmos-tag mx-tag-two">02 · DISCOVER</span><span class="mx-cosmos-tag mx-tag-three">03 · READ</span><svg class="mx-constellation" viewBox="0 0 520 460" fill="none"><path d="M65 292L143 158L238 207L321 91L433 160L389 322L260 380L143 158M238 207L389 322M321 91L260 380" stroke="rgba(129,220,220,.48)" stroke-width="1.2" stroke-dasharray="3 8"/><g fill="#d9c18e"><circle cx="65" cy="292" r="3"/><circle cx="143" cy="158" r="4"/><circle cx="238" cy="207" r="3"/><circle cx="321" cy="91" r="4"/><circle cx="433" cy="160" r="3"/><circle cx="389" cy="322" r="4"/><circle cx="260" cy="380" r="3"/></g></svg></div></div>'+
    '<div class="mx-cosmos-bottom"><div class="mx-cosmos-section"><span>01 / اختَر وجهتك</span><b>استكشف المكتبة حسب المجال</b></div><div class="mx-cosmos-sectors">'+_deckCats.map(function(x){return '<button type="button" class="mx-sector" data-mx-cat="'+x[0]+'"><span class="mx-sector-symbol">'+x[2]+'</span><span><b>'+x[1]+'</b><small>اكتشف العناوين</small></span><i>↗</i></button>'}).join('')+'</div>'+
    '<div class="mx-cosmos-feature"><div class="mx-feature-heading"><span>02 / ترشيح مِعراج</span><b>إشارة إلى كتاب</b></div><div id="mxDiscoveryCard">'+(_liveBook?cardC(_liveBook):'<p class="mx-empty">لا توجد اقتراحات متاحة الآن.</p>')+'</div><button type="button" id="mxSurprise">اكتشف كتابًا آخر <b>↻</b></button></div>'+
    '<div class="mx-cosmos-journey"><span>YOUR READING JOURNEY</span><b>'+(_deckRecent?'رحلتك لم تنتهِ بعد':'ابدأ رحلتك الأولى')+'</b><small>'+(_deckRecent?'يمكنك العودة إلى آخر كتاب فتحته ومتابعة القراءة.':'اختر مجالًا واكتشف أول كتاب في رحلتك.')+'</small><a href="'+(_deckRecent?'#/read/'+esc(_deckRecent.id):'#/sections')+'">'+(_deckRecent?'تابع القراءة':'تصفّح المكتبة')+' ←</a></div></div>'+
    '<div class="mx-result" id="mxResult" hidden aria-live="polite"></div></section>';
  var _d=new Date(),_k=Math.floor(Date.UTC(_d.getFullYear(),_d.getMonth(),_d.getDate())/86400000);var mixed=mixByCat(v,_k),_bot=(function(){var a=v.slice();a.sort(function(x,y){return ((COV&&COV[y.id])?1:0)-((COV&&COV[x.id])?1:0)});return a.length?a[_k%Math.max(1,Math.min(a.length,800))]:null})();
  if(_bot){h+='<h2 class="sec">'+esc(tr('bot'))+'<a href="#/discover">'+esc(tr('disc'))+'</a></h2>'+botd(_bot);
    if(!_bot.d&&!_bot.r){ensureUrls(_bot.id,function(){var _b=BYID[_bot.id];if(_b&&_b.d){var _h=(location.hash||'').replace(/^#\/?/,'');if(_h==='')render()}})}}
  var rec=recentList().map(function(x){return BYID[x.id]}).filter(function(b){return b&&!HIDDEN[b.id]&&hasCov(b)});
  if(rec.length)h+='<section class="reading-journey"><div class="reading-journey-head"><div><span class="rj-kicker">رحلتك مع الكتب</span><h2 class="sec">'+esc(tr('cont'))+'</h2><p>كتب عدت إليها مؤخرًا — تابع من الموضع الذي وصلت إليه.</p></div><span class="rj-mark" aria-hidden="true">✦</span></div><div class="grid autofit">'+recentList().slice(0,4).map(function(x){var b=BYID[x.id];if(!b||HIDDEN[b.id]||!hasCov(b))return '';var p=progGet(b.id),total=parseInt(b.np,10)||0,percent=total>0&&p>0?Math.max(1,Math.min(100,Math.round(p/total*100))):0;var d=fmtDate(x.ts);return '<div class="rcc">'+cardC(b)+'<p class="rdnote">'+esc(tr('lastread',{d:d}))+(p>1?' · '+esc(tr('pgn',{n:fmt(p)})):'')+'</p>'+(percent?'<div class="rj-progress" role="progressbar" aria-label="تقدم القراءة" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><span style="width:'+percent+'%"></span></div><p class="rj-percent">أنجزت '+fmt(percent)+'٪ من الكتاب</p>':'')+'<a class="btn alt" href="#/read/'+esc(b.id)+'">'+esc(p>1?tr('contbtn',{n:fmt(p)}):tr('read'))+'</a></div>'}).join('')+'</div></section>';
  var catsHtml='<h2 class="sec">'+esc(tr('hcats'))+'</h2><div class="cats">';
  var _mAll={};if(HM){Object.keys(HCAT).forEach(function(c){_mAll[c]=HCAT[c]})}else{vis().forEach(function(b){_mAll[b.c]=(_mAll[b.c]||0)+1})}CATIDS.forEach(function(c){catsHtml+='<a class="cat" href="#/cat/'+c+'"><b>'+esc(CN(c))+'</b><span>'+esc(tr('nb',{n:fmt(_mAll[c]||0)}))+'</span></a>'});
  catsHtml+='</div>';
  function covFirst(list){var a=list.slice();a.sort(function(x,y){return ((COV&&COV[y.id])?1:0)-((COV&&COV[x.id])?1:0)});return a}
  function stride(a,n){if(a.length<=n)return a;var out=[],st=Math.max(1,Math.floor(a.length/n));for(var i=0;i<a.length&&out.length<n;i+=st)out.push(a[i]);return out}
  function pick(list,n){var a=covFirst(list),good=a.filter(function(b){return COV&&COV[b.id]});return good.length>=n?stride(good,n):a.slice(0,n)}
  var ar=pick(v.filter(function(b){return b.l==='ar'}),12),kids=pick(v.filter(function(b){return b.c==='kids'}),6),lit=pick(v.filter(function(b){return b.c==='lit'}),12),nov=pick(v.filter(function(b){return b.c==='novel'}),12);
  var homeRemaining=HOME_BATCH-rec.slice(0,4).filter(isRep).length;
  function row(t,l,a){var shown=0;
    var cards=a.map(function(b){var c=cardC(b);if(!c)return '';if(homeRemaining>0){homeRemaining--;shown++;return c}
      return c.replace('<article ','<article hidden ').replace(/(<img\b[^>]*?) src="/,'$1 data-home-src="');}).join('');
    return cards?'<section class="live-shelf" data-home-group'+(shown?'':' hidden')+'><div class="shelf-heading"><h2 class="sec">'+esc(t)+'<a href="'+l+'">'+esc(tr('all'))+'</a></h2><div class="shelf-controls"><button type="button" data-shelf-move="-1" aria-label="حرّك الرف للخلف">‹</button><button type="button" data-shelf-move="1" aria-label="حرّك الرف للأمام">›</button></div></div><div class="shelf-viewport"><div class="grid shelf-track" data-home-grid tabindex="0" aria-label="'+esc(t)+'">'+cards+'</div></div></section>':'';
  }
  var secH='';if(LANG==='ar'){secH='<h2 class="sec">الأقسام<a href="#/sections">'+esc(tr('all'))+'</a></h2><div class="cats">';[['books','كتب عربية',['adab','hist','sci','phil','soc','biz','lang']],['novels','روايات وترجمات',['novel','lit']],['magazines','مجلات قديمة',['dawriyat']],['heritage','تراث إسلامي',['heritage','tafsir','fiqh','rel','makhtutat','lawhat']],['kids','أطفال وتعليم',['kids']],['audio','صوتية',[]],['academic','أكاديمي',[]],['other','كتب بلغات أخرى',[]]].forEach(function(x){var oth=x[0]==='other';secH+='<a class="cat" href="'+(oth?'#/other':'#/sections')+'"'+(oth?'':' data-sec="'+x[0]+'"')+'><b>'+esc(x[1])+'</b><span>'+(oth?esc(tr('nb',{n:fmt(vis().filter(isOther).length)})):(x[2].length?esc(tr('nb',{n:fmt(secCount(x[2]))})):'مصادر موثقة'))+'</span></a>'});secH+='</div><p class="note" style="max-width:900px;margin:10px auto 0;line-height:2;font-size:15px">الأقسام متداخلة — الكتاب ممكن يظهر في أكتر من قسم، فمجموعها أكبر من عدد كتب المكتبة.</p>'}
  h+=secH+row(tr('rh_novel'),'#/cat/novel',nov)+row(tr('rh_her'),'#/cat/heritage',ar)+row(tr('rh_lit'),'#/cat/lit',lit)+row(tr('rh_kids'),'#/cat/kids',kids)+'<div class="home-more-row"><button class="btn ghost" type="button" data-home-more>'+esc(LANG==='ar'?'شوف المزيد':'Show more')+'</button><span class="home-more-status" data-home-status role="status" aria-live="polite"></span></div>'+catsHtml;
  if(LANG==='ar')h+='<h2 class="sec">صفحة مؤلف</h2><div class="cats"><a class="cat" href="/khaled-mohamed-khaled"><b>خالد محمد خالد</b><span>٣٠ عنوانًا وأماكن شرائها القانونية — الحقوق محفوظة</span></a></div>';
  main.innerHTML=h;
  var _mxForm=document.getElementById('mxCommand'),_mxInput=document.getElementById('mxCommandInput');
  if(_mxForm)_mxForm.onsubmit=function(e){e.preventDefault();var term=(_mxInput&&_mxInput.value||'').trim();if(term)go('#/search/'+encodeURIComponent(term))};
  main.querySelectorAll('[data-mx-cat]').forEach(function(btn){btn.onclick=function(){go('#/cat/'+btn.getAttribute('data-mx-cat'))}});
  var _mxPool=_livePool.length?_livePool:v,_mxCurrent=_liveBook,_mxFeature=document.getElementById('mxDiscoveryCard');
  var _mxSurprise=document.getElementById('mxSurprise');
  if(_mxSurprise)_mxSurprise.onclick=function(){if(!_mxPool.length)return;var choices=_mxPool.filter(function(b){return !_mxCurrent||b.id!==_mxCurrent.id});_mxCurrent=choices[Math.floor(Math.random()*Math.max(1,choices.length))]||_mxPool[0];if(_mxFeature)_mxFeature.innerHTML=cardC(_mxCurrent);var status=document.getElementById('mxLiveLabel');if(status)status.textContent='تم تحديث اقتراح الكتاب'};
  if(window.__mirajDeckTimer)clearInterval(window.__mirajDeckTimer);
  function mxTick(){var el=document.getElementById('mxClock');if(!el){clearInterval(window.__mirajDeckTimer);window.__mirajDeckTimer=null;return}el.textContent=new Date().toLocaleTimeString(LANG==='ar'?'ar-EG':'en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})}
  mxTick();window.__mirajDeckTimer=setInterval(mxTick,1000);
  if(!window.__mirajDeckKeys){window.__mirajDeckKeys=1;document.addEventListener('keydown',function(e){if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||'')){var x=document.getElementById('mxCommandInput');if(x){e.preventDefault();x.focus()}}})}
  var mb=main.querySelector('[data-home-more]');if(mb&&!main.querySelector('[data-home-grid] .card[hidden]'))mb.hidden=true;
  bindHomeMore(main);
  main.querySelectorAll('.live-shelf').forEach(function(shelf){
    var track=shelf.querySelector('.shelf-track');
    shelf.querySelectorAll('[data-shelf-move]').forEach(function(btn){btn.onclick=function(){
      if(!track)return;var dir=parseInt(btn.getAttribute('data-shelf-move'),10)||1;
      track.scrollBy({left:dir* Math.max(240,Math.round(track.clientWidth*.78)),behavior:'smooth'});
    }});
    function shelfState(){var controls=shelf.querySelector('.shelf-controls');if(controls&&track)controls.hidden=track.scrollWidth<=track.clientWidth+8}
    if(track){track.addEventListener('scroll',shelfState,{passive:true});if(window.ResizeObserver){var ro=new ResizeObserver(shelfState);ro.observe(track)}else window.addEventListener('resize',shelfState);shelfState()}
  });
  var _hs=document.getElementById('hs');
  if(_hs)_hs.onsubmit=function(e){e.preventDefault();var _q=document.getElementById('hq');if(_q)go('#/search/'+encodeURIComponent(_q.value))};
}
var listState={l:'',s:'',n:PAGE,key:''};
function langOpts(sel){var seen={},o='';vis().forEach(function(b){seen[b.l]=1});['ar','en'].concat(Object.keys(seen).filter(function(x){return x!=='ar'&&x!=='en'}).sort()).forEach(function(l){if(seen[l])o+='<option value="'+l+'"'+(sel===l?' selected':'')+'>'+esc(LN(l))+'</option>'});return o}
function list(items,title,cur){
  document.body.classList.toggle('miraj-category-page', String(listState.key||'').charAt(0)==='c');
  nav(cur);setTitle(title);
  var st=listState;var shown=Math.min(items.length,st.n);
  var h='<h1 style="margin:0 0 6px;font-size:1.5rem">'+esc(title)+'</h1><div class="tools"><span>'+esc(cur==='lawhat'?tr('nbl',{n:fmt(items.length)}):tr('nb',{n:fmt(items.length)}))+((function(){var na=items.filter(function(b){return !isOther(b)}).length;return (na<items.length)?' <span style="opacity:.75;font-size:.9em">('+fmt(na)+' عربي + '+fmt(items.length-na)+' بلغات أخرى)</span>':''})())+'</span>'+
   '<select id="fl" aria-label="'+esc(tr('langl'))+'"><option value="">'+esc(tr('alll'))+'</option>'+langOpts(st.l)+'</select>'+
   '<select id="so"><option value="">'+esc(tr('sdef'))+'</option><option value="t"'+(st.s==='t'?' selected':'')+'>'+esc(tr('st'))+'</option><option value="a"'+(st.s==='a'?' selected':'')+'>'+esc(tr('sao'))+'</option></select></div>';
  if(!items.length)h+='<div class="empty">'+esc(tr('emp'))+'</div>';
  else h+='<div class="grid">'+items.slice(0,shown).map(card).join('')+'</div>';
  if(shown<items.length)h+='<button class="btn more" id="more">'+esc(tr('more',{n:fmt(items.length-shown)}))+'</button>';
  main.innerHTML=h;
  document.getElementById('fl').onchange=function(){listState.l=this.value;listState.n=PAGE;render()};
  document.getElementById('so').onchange=function(){listState.s=this.value;listState.n=PAGE;render()};
  var mb=document.getElementById('more');if(mb)mb.onclick=function(){listState.n+=PAGE*2;var y=window.scrollY;render();window.scrollTo(0,y)};
}
function applyFS(items){
  var r=items.filter(function(b){return !listState.l||b.l===listState.l});
  if(listState.s==='t')r=r.slice().sort(function(a,b){return a.t.localeCompare(b.t,b.l)});
  if(listState.s==='a')r=r.slice().sort(function(a,b){return a.a.localeCompare(b.a,b.l)});
  return r;
}
function catView(id){if(CATIDS.indexOf(id)<0)return notFound();if(listState.key!=='c'+id)listState={l:'',s:'',n:PAGE,key:'c'+id};
  var d=tl('cd_'+id);list(applyFS(vis().filter(function(b){return b.c===id})),CN(id)+(d?' ('+d+')':''),id)}
function wpos(hay,w){if(!hay||!w)return -1;var ws=hay.split(' '),off=0;for(var k=0;k<ws.length;k++){var t=ws[k];if(t&&(t.indexOf(w)===0||t.indexOf('ال'+w)===0))return off+t.indexOf(w);off+=t.length+1}return -1}
function search(qs){
  if(listState.key!=='s'+qs)listState={l:'',s:'',n:PAGE,key:'s'+qs};
  var n=norm(qs),words=n.split(' ').filter(Boolean),res=[];
  if(words.length){vis().forEach(function(b){
    var hay=b._h||(b._h=norm(b.t+' '+b.a+' '+(b.ae||'')));var sc=0,ok=true;
    for(var i=0;i<words.length;i++){var w=words[i];var p=wpos(hay,w);if(p<0){ok=false;break}sc+=(wpos(norm(b.t),w)>=0?3:1)+(p===0?1:0)}
    if(ok){if(COMMENT_RE.test(norm(b.t)))sc-=2;res.push([sc,b]);}});
    res.sort(function(a,b){return b[0]-a[0]});}
  if(!res.length&&words.length>1){
    var need=Math.ceil(words.length/2);
    vis().forEach(function(b){
      var hay=b._h||(b._h=norm(b.t+' '+(b.a||'')+' '+(b.ae||'')));var m=0;
      for(var i=0;i<words.length;i++){if(wpos(hay,words[i])>=0)m++;}
      if(m>=need){var nt=norm(b.t),na=norm(b.a||''),ah=0;for(var i=0;i<words.length;i++){if(wpos(na,words[i])>=0)ah++;}var sc2=m*4+ah*4;if(wpos(nt,words[0])>=0)sc2+=2;res.push([sc2,b]);}
    });
    res.sort(function(a,b){return b[0]-a[0]});
  }
  list(applyFS(res.map(function(x){return x[1]})),tr('sres',{q:qs}),'');
  if(!res.length&&n.indexOf('خالد')>=0){var _kp=document.createElement('p');_kp.className='note';_kp.style.cssText='max-width:900px;margin:14px auto 0;line-height:2;font-size:15px';_kp.innerHTML='<a href="/khaled-mohamed-khaled">صفحة خالد محمد خالد — كتبه وأماكن شرائها</a>';main.appendChild(_kp)}
  if(q.value!==qs)q.value=qs;
}
var LICN={ 'nd':tr('licnd'), 'pd-us':tr('licpd'), 'hindawi':tr('lichw'), 'wikisource':tr('licws'), 'cc-by-nc-nd-4.0':'CC BY-NC-ND 4.0' };
var SRCLIC={ ia:'pd-us', pg:'pd-us', hw:'hindawi', ws:'wikisource', ext:'cc-by-nc-nd-4.0' };
window.RMAP={};try{fetch('/rights-map.json').then(function(r){return r.json()}).then(function(d){window.RMAP=d;try{if(/#\/book\//.test(location.hash))render()}catch(e){}}).catch(function(){})}catch(e){}
function hindawiRights(id){
  var ar=LANG==='ar';
  if(id==='hw80696186')return ar?'ترجمة عربية منشورة بإذن، بحسب صفحة الحقوق. الحقوق محفوظة، والقراءة والتحميل من موقع الناشر.':'The copyright page credits an authorized Arabic translation. Rights are reserved. Read or download from the publisher.';
  if(id==='hw82058093')return ar?'الناشر يتيح هذه الترجمة مجانًا على موقعه. حقوق النص الأصلي لمؤسسة أطلس وحقوق الترجمة لهنداوي.':'The publisher makes this translation free to read on its site. Atlas holds the original rights and Hindawi holds the Arabic translation rights.';
  return ar?'متاح من موقع الناشر. راجع صفحة الحقوق في النسخة الرسمية لمعرفة شروط الاستخدام وإعادة النشر.':'Available from the publisher. Check the official edition’s copyright page for terms of use and republication.';
}
function hindawiLic(id){
  var ar=LANG==='ar';
  if(id==='hw80696186')return ar?'ترجمة منشورة بإذن — الحقوق محفوظة':'Authorized translation — rights reserved';
  if(id==='hw82058093')return ar?'متاح مجانًا من الناشر — حقوق الترجمة لهنداوي':'Free from the publisher — translation rights reserved';
  return tr('lichw');
}
function splitTitle(t){
  var m=String(t||'').match(/^(.*?)\s*[\(（]([^\)）]*[A-Za-z][^\)）]*)[\)）]\s*$/);
  if(m&&m[1]&&/[\u0600-\u06FF]/.test(m[1]))return [m[1],m[2]];
  return null;
}
function titleHTML(t){var p=splitTitle(t);return p?tHTML(p[0])+'<span class="ltrsub" dir="ltr">'+esc(p[1])+'</span>':tHTML(t)}
var ALTS=null,ALTS_PEND=[];
function ensureAlts(cb){
  if(ALTS){cb();return}
  ALTS_PEND.push(cb);
  if(ALTS_PEND.length>1)return;
  var done=function(o){ALTS=o||{};var q=ALTS_PEND;ALTS_PEND=[];for(var i=0;i<q.length;i++){try{q[i]()}catch(e){}}};
  try{getJSON('alts.json?v=2').then(done,function(){done({})})}catch(e){done({})}
}
function altCopiesHTML(list){
  if(!list||!list.length)return '';
  var rows=list.map(function(a){
    var src=a[0]||'ia',ident=a[1]||'',sz=a[2],y=a[3],l=a[4],rd=a[5]||'',dl=a[6]||'';
    var bits=[];
    if(ident)bits.push(esc(tr('altid'))+': <span dir="ltr">'+esc(ident)+'</span>');
    if(sz)bits.push(esc(fmt(sz))+' '+esc(tr('altmb')));
    if(y)bits.push(esc(tr('altyear'))+': '+String(fmt(y)).replace(/[,٬ .]/g,''));
    if(l)bits.push(esc(LN(l)));
    var links='';
    if(rd)links+='<a class="btn ghost" href="'+esc(rd)+'" target="_blank" rel="noopener">'+esc(tr('altread'))+'</a>';
    if(dl&&dl!==rd)links+='<a class="btn ghost" href="'+esc(dl)+'" target="_blank" rel="noopener">'+esc(tr('altdl'))+'</a>';
    return '<li><b>'+esc(tr('s'+src))+'</b>'+(bits.length?'<div class="altmeta">'+bits.join(' · ')+'</div>':'')+'<div class="acts">'+links+'</div></li>';
  }).join('');
  return '<h2 class="sec">'+esc(tr('altcopies'))+'</h2><ul class="srclist altlist">'+rows+'</ul>';
}
var audioCatalog=null,stopBookAudio=null;
function verifiedAudioURL(raw){
  if(typeof raw!=='string'||!raw.trim())return '';
  try{var u=new URL(raw,location.origin);if(u.username||u.password)return '';if(u.protocol==='https:'||(raw[0]==='/'&&raw[1]!=='/'&&u.origin===location.origin))return u.href}catch(e){}
  return '';
}
function bookAudio(b,slot){
  if(!slot)return;
  if(!audioCatalog)audioCatalog=getJSON('/audiobooks.json?v='+BUILD).catch(function(){return {}});
  audioCatalog.then(function(c){
    if(!slot.isConnected||!c||!Object.prototype.hasOwnProperty.call(c,b.id))return;
    var e=c[b.id]||{},source=verifiedAudioURL(e.source),rights=typeof e.rights==='string'?e.rights.trim():'';
    if(!source||!rights||!Array.isArray(e.tracks))return;
    var tracks=e.tracks.map(function(t){return {title:t&&String(t.title||''),url:verifiedAudioURL(t&&t.url)}}).filter(function(t){return t.url});
    if(!tracks.length)return;
    var key='audiopos_'+b.id,saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(x){}
    var pos=tracks.findIndex(function(t){return t.url===saved.url});if(pos<0)pos=0;
    slot.innerHTML='<h2 class="sec">'+esc(tr('ab_head'))+'</h2><p class="absource"><a target="_blank" rel="noopener noreferrer" href="'+esc(source)+'">'+esc(tr('ab_source'))+'</a> · '+esc(rights)+'</p>'+(e.edition?'<p>'+esc(e.edition)+'</p>':'')+
    '<label for="ab-track">'+esc(tr('ab_track'))+'</label><select id="ab-track">'+tracks.map(function(t,i){return '<option value="'+i+'">'+esc(t.title||fmt(i+1))+'</option>'}).join('')+'</select>'+
    '<button type="button" class="btn" id="ab-open">'+esc(tr('ab_open'))+'</button><audio controls preload="none" aria-label="'+esc(tr('ab_head'))+'" hidden></audio><p class="abstatus" role="status"></p>';
    slot.hidden=false;
    var sel=slot.querySelector('select'),btn=slot.querySelector('button'),aud=slot.querySelector('audio'),status=slot.querySelector('.abstatus'),current='',lastSave=-1;
    sel.value=String(pos);
    function save(force){if(!current||aud.readyState<1||!Number.isFinite(aud.currentTime))return;var sec=Math.floor(aud.currentTime);if(!force&&Math.abs(sec-lastSave)<5)return;
      lastSave=sec;saved={url:current,sec:aud.ended?0:sec};try{localStorage.setItem(key,JSON.stringify(saved))}catch(x){}}
    function stop(){save(true);aud.pause()}
    btn.onclick=function(){
      var t=tracks[Number(sel.value)];if(!t)return;
      if(stopBookAudio)stopBookAudio();stopBookAudio=stop;
      current=t.url;lastSave=-1;status.textContent='';aud.hidden=false;aud.src=current;aud.load();btn.hidden=true;aud.focus();
    };
    sel.onchange=function(){stop();current='';aud.removeAttribute('src');aud.load();aud.hidden=true;btn.hidden=false;status.textContent=''};
    aud.onloadedmetadata=function(){var n=Number(saved.sec);if(current===saved.url&&n>0&&n<aud.duration)aud.currentTime=n;status.textContent=tr('ab_ready')};
    aud.onplaying=function(){status.textContent=''};
    aud.ontimeupdate=function(){save(false)};aud.onpause=function(){save(true)};aud.onseeked=function(){save(true)};aud.onended=function(){save(true)};
    aud.onerror=function(){if(!current)return;status.textContent=tr('ab_error');btn.hidden=false;aud.hidden=true};
  });
}
function book(id){
  var b=BYID[id];if(!b||HIDDEN[id])return notFound();nav(b.c);setTitle(b.t);
  var en=b.l!=='ar';
  var sk=b.s==='ws'?'ws':b.s==='pg'?'pg':b.s==='hw'?'hw':b.s==='aco'?'aco':b.s==='ext'?'ext':b.s==='gal'?'gal':'ia';
  var srcName=tr('s'+sk),rights=b.s==='hw'?hindawiRights(b.id):(b.lic==='nd'?tr('ria_nd'):tr('r'+sk));
  var df=b.s==='ws'?tr('dfon'):b.df;
  var ispdf=/\.pdf$/i.test(b.d||'')&&(b.s==='ia'||b.s==='hw');
  var insite=(b.s==='hw'||b.s==='ia');
  var readhref=insite?'#/read/'+b.id:(b.s==='aco'?b.d:b.r);
  var dlbtn=(b.s==='ws'||b.s==='ext'||b.c==='makhtutat'||b.c==='lawhat')?'':'<a class="btn alt" href="'+esc(b.d)+'" target="_blank" rel="noopener">'+esc(tr('dl',{f:b.df}))+(b.sz?' ('+fmt(b.sz)+' '+esc(tr('mb'))+')':'')+'</a>';
  var _rmr=(window.RMAP||{})[b.id];if(_rmr){rights='حالة الحقوق: '+_rmr[0];}else if(Object.keys(window.RMAP||{}).length){rights='حالة الحقوق: حقوق النسخة غير محددة بالأدلة المتاحة';}
  var h='<div class="crumb"><a href="#/">'+esc(tr('home'))+'</a> › <a href="#/cat/'+b.c+'">'+esc(CN(b.c))+'</a></div><div class="book detailbook"><div class="detailart">'+cover(b,false)+'</div><div class="detailtext">'+
  '<h1 class="'+(en?'en':'')+'">'+titleHTML(b.t)+'</h1>'+(b.tv?'<p class="tvnote">'+esc(b.tv)+'</p>':'')+'<div class="byl">'+((b.c==='lawhat'&&b.a&&String(b.t).indexOf(b.a)>=0)?'':(b.a&&b.a!=='-'?'<a href="#/author/'+encodeURIComponent(b.a)+'">'+esc(aSplit(b.a).n)+'</a>'+aYrs(b):'<span class="unauth">'+esc(tr('unauth'))+'</span>')+(b.ae&&b.l!=='ar'?' <span dir="ltr">('+esc(b.ae)+')</span>':'')+'')+'</div>'+
  (function(){var _p=progGet(b.id);return _p>1?('<p class="rdnote">'+esc(tr('contp',{n:fmt(_p)}))+'</p>'+'<p><a class="btn alt" href="'+esc('#/read/'+b.id)+'">'+esc(tr('contbtn',{n:fmt(_p)}))+'</a></p>'):''})()+'<div class="acts"><a class="btn" id="rdlink" href="'+esc(readhref)+'"'+(insite?'':' target="_blank" rel="noopener"')+'>'+esc(tr(insite?'read_here':'read'))+'</a>'+dlbtn+(b.p?'<a class="btn ghost" href="'+esc(b.p)+'" target="_blank" rel="noopener">'+esc(tr('srcp'))+'</a>':'')+'<a class="btn ghost" href="#/discover">'+esc(tr('disc'))+'</a>'+
  '<a class="btn ghost" href="https://www.goodreads.com/search?q='+encodeURIComponent(b.t+' '+(b.a||''))+'" target="_blank" rel="noopener">'+esc(tr('ext_gr'))+'</a>'+
  '<details class="moresrc"><summary>'+esc(tr('ext_more'))+'</summary><div class="acts">'+
    '<a class="btn ghost" href="https://www.storytel.com/eg/search/all?q='+encodeURIComponent(b.t+' '+(b.a||''))+'" target="_blank" rel="noopener">'+esc(tr('ext_st'))+'</a>'+
    '<a class="btn ghost" href="https://www.google.com/search?tbm=bks&q='+encodeURIComponent(b.t+' '+(b.a||''))+'" target="_blank" rel="noopener">جوجل بوكس</a>'+
    '<a class="btn ghost" href="https://openlibrary.org/search?q='+encodeURIComponent(b.t+' '+(b.a||''))+'" target="_blank" rel="noopener">Open Library</a>'+
  '</div></details>'+
  '<button class="btn ghost" data-rep="'+b.id+'">'+esc(tr('repb'))+'</button></div>'+shBox(b.id)+
  '<dl class="meta"><dt>'+esc(tr('mcat'))+'</dt><dd>'+esc(CN(b.c))+'</dd><dt>'+esc(tr('mlang'))+'</dt><dd>'+esc(LN(b.l))+esc(tr('mnote'))+'</dd>'+(b.y?'<dt>'+esc((b.c==='makhtutat'||b.c==='lawhat')?tr('myear_ap'):tr('myear'))+'</dt><dd>'+fmt(b.y).replace(/[,٬ .]/g,'')+'</dd>':'')+(b.v?'<dt>'+esc(tr('mvol'))+'</dt><dd>'+esc(b.v)+'</dd>':'')+(b.np?'<dt>'+esc(tr('mpages'))+'</dt><dd>'+fmt(b.np)+'</dd>':'')+(b.pb?'<dt>'+esc(tr('mpub'))+'</dt><dd>'+esc(b.pb)+'</dd>':'')+(TRMAP[b.id]?'<dt>'+esc(tr('mtr'))+'</dt><dd>'+esc(TRMAP[b.id])+'</dd>':'')+'<dt>'+esc(tr('mfmt'))+'</dt><dd>'+esc(df)+'</dd>'+(function(){var _rm=(window.RMAP||{})[b.id];var _UNK='حقوق النسخة غير محددة بالأدلة المتاحة';if(_rm)return '<dt>'+esc(tr('msrc_lic'))+'</dt><dd>'+esc(srcName)+' — '+esc(_rm[0])+' <a href="'+esc(_rm[1])+'" target="_blank" rel="noopener">'+esc(tr('rdet'))+'</a></dd>';if(Object.keys(window.RMAP||{}).length)return '<dt>'+esc(tr('msrc_lic'))+'</dt><dd>'+esc(srcName)+' — '+esc(_UNK)+' <a href="#/rights">'+esc(tr('rdet'))+'</a></dd>';var _l=b.lic||SRCLIC[b.s];if(!_l)return '';var _n=_l==='pd-us'?tr('licpd'):_l==='nd'?tr('licnd'):_l==='hindawi'?hindawiLic(b.id):_l==='wikisource'?tr('licws'):_l==='aco-pd'?tr('licaco'):_l;return '<dt>'+esc(tr('msrc_lic'))+'</dt><dd>'+esc(srcName)+' — '+esc(_n)+'</dd>'})()+'</dl>'+
  '<div class="src"><b>'+esc(tr('srcl'))+'</b> '+esc(srcName)+'<br><a href="'+esc(b.p)+'" target="_blank" rel="noopener">'+esc(tr('srcp'))+'</a><br><span class="rt">'+esc(rights)+' <a href="#/rights">'+esc(tr('rdet'))+'</a></span></div>'+
  '</div></div><section class="abplayer rdnote" id="ab-slot" hidden></section><div id="altbox"></div>';
  if(GSIB[b.id]&&GSIB[b.id].length>1){
    var _sibs=GSIB[b.id].map(function(x){return BYID[x]}).filter(Boolean);
    h+='<h2 class="sec">نسخ تانية من نفس الكتاب ('+fmt(_sibs.length)+')</h2><ul class="copies">'+_sibs.map(function(x){
      return '<li><a href="#/book/'+esc(x.id)+'">'+esc(srcLabel(x.s)||'مصدر')+(x.y?' · '+esc(String(x.y)):'')+(x.df?' · '+esc(x.df):'')+'</a></li>';
    }).join('')+'</ul>';
  }
  main.innerHTML=h;
  try{ocrUpgrade(b)}catch(e){}
  ensureAlts(function(){var _a=ALTS&&ALTS[b.id];if(_a&&_a.length){var _box=document.getElementById('altbox');if(_box)_box.innerHTML=altCopiesHTML(_a);}});
  var sim=vis().filter(function(x){return x.c===b.c&&x.id!==b.id}).slice(0,6);
  if(sim.length)main.innerHTML+='<h2 class="sec">'+esc(tr('sim'))+'</h2><div class="grid">'+sim.map(card).join('')+'</div>';
  bookAudio(b,document.getElementById('ab-slot'));
}
var LIBS=[
 ['مؤسسة هنداوي','https://www.safahat.org/books/','آلاف الكتب العربية في الأدب والفكر والعلوم، أغلبها معاصرة، مع ترجمات.','التحميل مجاني وقانوني لكل كتبها، والكتب التي اشترت المؤسسة حقوقها للاستخدام الشخصي فقط، ويُمنع بيعها أو إعادة نشرها.','العربية'],
 ['مشروع جوتنبرج','https://www.gutenberg.org/','عشرات الآلاف من كتب الأدب والفلسفة والعلوم القديمة بصيغ EPUB وHTML.','أغلب كتبه ملك عام في الولايات المتحدة، ولا نأخذ إلا مؤلفين توفوا منذ أكثر من 70 سنة.','الإنجليزية في الغالب ولغات أخرى'],
 ['أرشيف الإنترنت','https://archive.org/','مكتبة رقمية ضخمة، فيها نسخ ممسوحة من مكتبات جامعية لكتب عربية قديمة ومخطوطات.','الترخيص يختلف من كتاب لكتاب: نسخ المكتبات القديمة ملك عام، ورفع الأفراد غير مضمون، ولا نأخذ إلا النسخ المؤسسية الموثَّقة.','العربية وكل اللغات'],
 ['مكتبة عربية على الإنترنت (ACO)','https://aco.dlib.nyu.edu/','مكتبة رقمية عربية متاحة للعامة، أنشأتها جامعة نيويورك مع مكتبات جامعية، وكتبها ممسوحة من مطبوعات قديمة.','محتواها كله ملك عام حسب وصف المكتبة نفسها، ولا نأخذ إلا ما كان تاريخ نشره موثَّقًا في بياناتها.','العربية'],
 ['ويكي مصدر العربية','https://ar.wikisource.org/','مكتبة نصوص حرة يحررها متطوعون: دواوين شعر وكتب تراث وتاريخ.','نصوصها برخصة المشاع الإبداعي بالمثل CC BY-SA 4.0 مع نسبة الحق لأصحابها.','العربية'],
 ['المكتبة الرقمية العالمية (مكتبة الكونجرس)','https://www.loc.gov/collections/world-digital-library/about-this-collection/','وثائق وكتب وخرائط نادرة من مكتبات العالم، منها مواد عربية، وهي الآن في أرشيف مكتبة الكونجرس.','شروط الاستخدام تختلف لكل مادة وتظهر في صفحتها، ولا ننزّل منها ملفات.','متعددة اللغات'],
 ['الدرر السنية (قسم الكتب)','https://dorar.net/','مؤسسة نشر إسلامية: موسوعات ومكتبة كتب عقدية وحديثية وتاريخية.','لا توجد رخصة موحدة لكل كتبها، بعضها بإذن المؤلف أو الناشر وبعضها لا، ولا ننزّل منها ملفات.','العربية'],
 ['طريق الإسلام (ركن الكتب)','https://ar.islamway.net/books/categories','أرشيف كبير لكتب وكتيبات الدعوة والعقيدة والتراث.','لا يوجد بيان حقوق موحد لكل كتبه، ولا ننزّل منه ملفات؛ حالة الحقوق تُقرأ في صفحة الكتاب.','العربية'],
 ['مجمع الملك فهد لطباعة المصحف الشريف','https://qurancomplex.gov.sa/','إصدارات رسمية: المصحف برواياته، وكتب التفسير وعلوم القرآن وترجمات المعاني.','موقع المجمع ينص على أن الحقوق محفوظة له، فلا ننزّل منه ملفات ونحن نرشد إليه فقط.','العربية ولغات أخرى'],
 ['دار الكتب والوثائق القومية','https://www.darelkotob.gov.eg/','المكتبة الوطنية المصرية: مخطوطات ومطبوعات وإصدارات تراثية، وبعضها متاح رقميًا.','ما أتاحته الهيئة مجانًا للقراءة يخضع لشروطها المعلنة، ولا ننزّل منها ملفات.','العربية'],
 ['دليل الكتب على الإنترنت (جامعة بنسلفانيا)','https://onlinebooks.library.upenn.edu/','فهرس يقوده أمناء مكتبات، يجمع روابط ملايين الكتب المجانية ويحيلك إلى مصادرها الأصلية.','دليل روابط فقط، والرخصة تُحدَّد في الموقع الذي يحيل إليه، ولا نأخذ منه ملفات.','متعدد اللغات'],
 ['مكتبة جامعة أم القرى','https://uqu.edu.sa/lib','المكتبة الرقمية للجامعة، فيها أطروحات وأبحاث وكتب لأعضاء هيئة التدريس.','تختلف الرخصة من عمل لآخر، وهو دليل فقط، وأي كتاب يُراجَع منفردًا قبل أخذه.','العربية'],
 ['بوكبون (BookBoon)','https://bookboon.com/','كتب دراسية وتعليمية للتحميل.','مجانية بشرط إنشاء حساب وعرض إعلانات وليست برخصة مفتوحة، فلا نأخذ منها ملفات.','الإنجليزية ولغات أخرى'],
 ['ماني بوكس (ManyBooks)','https://www.manybooks.com/','كتب كلاسيكية وأدب عالمي بصيغ EPUB وPDF، أغلبها منقول من المشاع.','الكتب القديمة ملك عام، لكن الموقع ينشر كتبًا حديثة بإذن مؤلفيها، ونأخذ الكلاسيكيات من مصدرها الأصلي لا منه.','الإنجليزية ولغات أخرى'],
 ['كتب جوجل (العرض الكامل)','https://books.google.com/','فهرس ضخم للكتب. استخدم فلتر «عرض كامل» لقراءة الكتب الحرة.','لا رخصة موحدة: «عرض كامل» فقط مع التحقق من حالة الحقوق في صفحة كل كتاب، ولا ننزّل منه ملفات.','متعددة']
];
function libraries(){
  nav('libs');setTitle(tr('lt'));
  var useAr=LANG==='ar',enl=(EN.libs||[]);
  var h='<div class="page"><h1>'+esc(tr('lt'))+'</h1><p>'+esc(tr('li'))+'</p><div class="libs">';
  LIBS.forEach(function(l,i){
    var e=enl[i]||[l[0],l[2],l[3],l[4]];
    var name=useAr?l[0]:e[0],desc=useAr?l[2]:e[1],lic=useAr?l[3]:e[2],lg=useAr?l[4]:e[3];
    h+='<article class="lib" dir="'+(useAr?'rtl':'ltr')+'"><h2><a href="'+esc(l[1])+'" target="_blank" rel="noopener">'+esc(name)+'</a></h2><p>'+esc(desc)+'</p><dl class="meta"><dt>'+esc(tr('llic'))+'</dt><dd>'+esc(lic)+'</dd><dt>'+esc(tr('llang'))+'</dt><dd>'+esc(lg)+'</dd></dl></article>'});
  var d;try{d=new Date(2026,11,4).toLocaleDateString(LANG==='ar'?'ar-EG-u-nu-latn':'en-GB',{year:'numeric',month:'long',day:'numeric'})}catch(e){d='2026-12-04'}
  var cnt={};vis().forEach(function(b){cnt[b.s]=(cnt[b.s]||0)+1});
  var srcs=[['hw','rhw'],['pg','rpg'],['ia','ria'],['ws','rws']].filter(function(x){return cnt[x[0]]});
  h+='</div><h2 class="sec">'+esc(tr('srcs_t'))+'</h2><ul class="srclist">'+srcs.map(function(x){return '<li><b>'+esc(tr('s'+x[0]))+'</b> — '+esc(tr('nsrc',{n:fmt(cnt[x[0]])}))+'<br><span class="mut">'+esc(tr(x[1]))+'</span></li>'}).join('')+'</ul>'
   +'<p class="mut">'+esc(tr('lchk',{d:d}))+'</p></div>';
  main.innerHTML=h;
}
function legalDict(){var lg=LANG==='ar'?DICT:EN;return lg}
function rights(){
  nav('');setTitle(tr('rights_t'));var d=legalDict();
  main.innerHTML='<div class="page"'+(LANG==='ar'?'':' dir="ltr"')+'><h1>'+esc(tr('rights_t'))+'</h1>'+d.rights_html+'</div>';
}
function rdNorm(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim()}
function rdKey(w){return String(w||'').split('').sort().join('')}
function rdHit(o,qnorm){
  if(o.n.indexOf(qnorm)>-1)return o.n.indexOf(qnorm);
  var qs=qnorm.split(' ').filter(Boolean);if(!qs.length)return -1;
  var set={},ws=o.n.split(' ');
  for(var i=0;i<ws.length;i++){if(ws[i])set[rdKey(ws[i])]=1}
  for(var j=0;j<qs.length;j++){if(!set[rdKey(qs[j])])return -1}
  return 0;
}
function readerView(b){
  markRecent(b.id);setTitle(b.t);
  var isIA=(b.s==='ia');
  var PR={};try{PR=JSON.parse(localStorage.getItem('rdpref')||'{}')||{}}catch(e){PR={}}
  function prSave(){try{localStorage.setItem('rdpref',JSON.stringify({d:dark?1:0,p:document.documentElement.classList.contains('rdpaper')?1:0,z:zoom||0,c:crop?1:0,b:(+PR.b||100)}))}catch(e){}}
  var direct=isIA?'':(b.d||'');
  main.innerHTML='<div class="crumb"><a href="#/">'+esc(tr('home'))+'</a> › <a href="#/cat/'+b.c+'">'+esc(CN(b.c))+'</a> › <a href="#/book/'+b.id+'">'+esc(b.t)+'</a></div>'+
   '<h1 class="rdt">'+tHTML(b.t)+'</h1>'+
   '<div class="rdbar" role="toolbar">'+
     '<button class="rbtn" id="rprev" type="button" aria-label="'+esc(tr('rd_prev'))+'">›</button>'+
     '<span class="rpg"><input id="rpnum" type="number" min="1" inputmode="numeric" aria-label="'+esc(tr('rd_page'))+'"><span class="rtot" id="rtot"> / …</span></span>'+
     '<button class="rbtn" id="rnext" type="button" aria-label="'+esc(tr('rd_next'))+'">‹</button>'+
     '<button class="rbtn" id="rzin" type="button" aria-label="'+esc(tr('rd_zin'))+'">+</button>'+
     '<button class="rbtn" id="rzout" type="button" aria-label="'+esc(tr('rd_zout'))+'">−</button>'+
     '<button class="rbtn rtxt" id="rdark" type="button" aria-pressed="false">'+esc(tr('rd_dark'))+'</button>'+
     '<button class="rbtn rtxt" id="rtoc" type="button">'+esc(tr('rd_toc'))+'</button>'+
     '<button class="rbtn rtxt" id="rsearch" type="button">'+esc(tr('rd_search'))+'</button>'+
     '<button class="rbtn rtxt" id="rbm" type="button" aria-pressed="false">'+esc(tr('rd_bm'))+'</button>'+
     '<button class="rbtn rtxt" id="rnote" type="button">'+esc(tr('rd_note'))+'</button>'+
     '<button class="rbtn" id="rmore" type="button" aria-expanded="false" aria-label="'+esc(tr('rd_more2'))+'">⋯</button>'+
   '</div>'+
   '<div class="rdfind rdmorepanel" id="rdmore" hidden>'+
     '<div class="rdstat">'+esc(tr('rd_more2'))+'</div>'+
     '<div class="rdmrow">'+
       '<button class="rbtn rtxt" id="rfit" type="button">'+esc(tr('rd_fit'))+'</button>'+
       '<button class="rbtn rtxt" id="rpaper" type="button" aria-pressed="false">'+esc(tr('rd_paper'))+'</button>'+
       '<button class="rbtn rtxt" id="rhl" type="button" aria-pressed="false">'+esc(tr('rd_hl'))+'</button>'+
       '<button class="rbtn rtxt" id="rtts" type="button">'+esc(tr('rd_tts'))+'</button>'+
       '<button class="rbtn rtxt" id="rttsstop" type="button" hidden>'+esc(tr('rd_stop'))+'</button>'+
       '<button class="rbtn rtxt" id="rcrop" type="button" aria-pressed="false">'+esc(tr('rd_crop'))+'</button>'+
       '<button class="rbtn rtxt" id="rimm" type="button" aria-pressed="false">'+esc(tr('rd_full'))+'</button>'+
       '<a class="rbtn rtxt" href="'+esc(b.d)+'" target="_blank" rel="noopener">'+esc(tr('rd_direct'))+'</a>'+
     '</div>'+
     '<div class="rbr"><span>'+esc(tr('rd_bright'))+'</span><input id="rbright" type="range" min="60" max="140" step="5" value="100" aria-label="'+esc(tr('rd_bright'))+'"></div>'+
   '</div>'+
   '<div class="rdfind" id="rdfind" hidden>'+
     '<div class="rdfrow"><input id="rq" type="search" placeholder="'+esc(tr('rd_ph'))+'" aria-label="'+esc(tr('rd_ph'))+'"><button class="rbtn rtxt" id="rqgo" type="button">'+esc(tr('rd_find'))+'</button></div>'+
     '<div class="rdstat" id="rdstat"></div>'+
     '<ol class="rdres" id="rdres"></ol>'+
   '</div>'+
   '<div class="rdprogwrap" aria-hidden="true"><div class="rdprog" id="rdprog"></div></div>'+
   '<div class="rdfind" id="rdhls" hidden><div class="rdstat" id="rdhlstat"></div><ol class="rdres" id="rdhlhits"></ol></div>'+'<p class="rdnote" id="rdianote" hidden>'+esc(tr('rd_ia_note'))+'</p>'+'<div class="rdfind" id="rdtoc" hidden><div class="rdstat">'+esc(tr('rd_toc'))+'</div><ol class="rdres" id="rtochits"></ol></div>'+
   '<div class="rdfind" id="rdbms" hidden><div class="rdstat">'+esc(tr('rd_bmlist'))+'</div><ol class="rdres" id="rdbmhits"></ol></div>'+
   '<div class="rdstat" id="rttsmsg" hidden></div>'+'<div class="rdfind" id="rdnts" hidden>'+
     '<div class="rdstat" id="rdntstat"></div>'+
     '<textarea id="rdntta" rows="3" placeholder="'+esc(tr('rd_noteph'))+'"></textarea>'+
     '<div class="rdfrow"><button class="rbtn rtxt" id="rdntsave" type="button">'+esc(tr('rd_save'))+'</button><button class="rbtn rtxt" id="rdntexp" type="button">'+esc(tr('rd_ntexp'))+'</button><button class="rbtn rtxt" id="rdntq" type="button">'+esc(tr('rd_quote'))+'</button></div>'+
     '<ol class="rdres" id="rdntqhits" hidden></ol>'+
     '<ol class="rdres" id="rdnthits"></ol>'+
   '</div>'+
   '<div id="pdfv" class="pdfv"><p class="pdfmsg">'+esc(tr('rdload'))+'</p></div>'+
   '<div class="acts"><a class="btn alt" href="'+esc(b.d)+'" target="_blank" rel="noopener">'+esc(tr('dl',{f:b.df}))+(b.sz?' ('+fmt(b.sz)+' '+esc(tr('mb'))+')':'')+'</a>'+
   '<a class="btn ghost" href="'+esc(b.p)+'" target="_blank" rel="noopener">'+esc(tr('srcp'))+'</a></div>';
  var box=document.getElementById('pdfv'),pnum=document.getElementById('rpnum'),rtot=document.getElementById('rtot');
  var find=document.getElementById('rdfind'),rq=document.getElementById('rq'),stat=document.getElementById('rdstat'),res=document.getElementById('rdres');
  var tocBox=document.getElementById('rdtoc'),tocList=document.getElementById('rtochits');
  var bmBox=document.getElementById('rdbms'),bmList=document.getElementById('rdbmhits');
  var ntBox=document.getElementById('rdnts'),ntList=document.getElementById('rdnthits'),ntTa=document.getElementById('rdntta'),ntStat=document.getElementById('rdntstat');
  if(isIA){
    var _ident=(typeof iaId==='function')?iaId(b):'';
    if(_ident){
      box.innerHTML='<iframe class="rdf" src="https://archive.org/details/'+encodeURIComponent(_ident)+'?view=theater&ui=embed&wrapper=false" allow="fullscreen" loading="lazy" referrerpolicy="no-referrer"></iframe>';
    }else{
      box.innerHTML='<p class="pdfmsg">'+esc(tr('rdfail'))+'</p>';
    }
    ['rprev','rnext','rzin','rzout','rfit','rtoc','rbm','rnote','rsearch','rcrop','rtts','rdark','rpaper','rhl'].forEach(function(k){var e=document.getElementById(k);if(e)e.hidden=true});
    var _pg=document.querySelector('.rpg');if(_pg)_pg.hidden=true;
    var _pw=document.querySelector('.rdprogwrap');if(_pw)_pw.hidden=true;
    var _br=document.querySelector('.rbr');if(_br)_br.hidden=true;
    var _ian=document.getElementById('rdianote');if(_ian)_ian.hidden=false;
    return;
  }
  try{new MutationObserver(function(){var pv=document.querySelector('.nav4');if(pv)pv.style.visibility=ntBox.hidden?'':'hidden'}).observe(ntBox,{attributes:true,attributeFilter:['hidden']})}catch(e){}
  var ttsOn=false,ttsPaused=false,ttsMsg=document.getElementById('rttsmsg'),ttsBtn=document.getElementById('rtts'),ttsStopBtn=document.getElementById('rttsstop');
  try{ttsApply()}catch(e){}
  function ttsVoice(){try{var v=speechSynthesis.getVoices()||[];for(var i=0;i<v.length;i++){if(/^ar/i.test(v[i].lang))return v[i]}}catch(e){}return null}
  function ttsSay(n){
    if(!ttsOn)return;
    if(n>total){ttsStop();return}
    doc.getPage(n).then(function(p){return p.getTextContent()}).then(function(tc){
      var txt=(tc.items||[]).map(function(it){return it.str}).join(' ').replace(/\s+/g,' ').trim();
      if(txt.length<12){if(ttsOn&&n<total&&(n-cur)<60){go(n+1);ttsSay(n+1)}else if(ttsOn){ttsMsg.textContent=tr('rd_tts_nofirst');ttsStop()}return}
      ttsMsg.textContent=tr('rd_tts_pg',{p:fmt(n),t:fmt(total)});ttsMsg.hidden=false;
      var u=new SpeechSynthesisUtterance(txt.slice(0,3000));
      var v=ttsVoice();if(v){u.voice=v;u.lang=v.lang}else{u.lang='ar-EG'}
      u.rate=0.95;window.__ttsLast=txt.slice(0,160);
      u.onend=function(){if(ttsOn){go(n+1);ttsSay(n+1)}};
      u.onerror=function(){ttsStop()};
      try{speechSynthesis.speak(u)}catch(e){ttsStop()}
    }).catch(function(){if(ttsOn)setTimeout(function(){ttsSay(n+1)},500)});
  }
  function ttsStop(){ttsOn=false;ttsPaused=false;try{speechSynthesis.cancel()}catch(e){}ttsBtn.classList.remove('on');ttsBtn.textContent=tr('rd_tts');if(ttsStopBtn)ttsStopBtn.hidden=true;ttsMsg.hidden=true;ttsApply()}
  function ttsApply(){
    var t=txGet(b.id);
    if(t===null){ttsBtn.hidden=false;ttsMsg.hidden=true;return}
    if(t){ttsBtn.hidden=true;ttsMsg.hidden=true;try{speechSynthesis.cancel()}catch(e){}}
    else{ttsBtn.hidden=true;ttsMsg.textContent=tr('rd_tts_img');ttsMsg.hidden=false}
  }
  function txDetect(d){
    if(txGet(b.id)!==null){ttsApply();return}
    var tot=d.numPages||1,pts=[];
    [0.1,0.3,0.5,0.7,0.9].forEach(function(f){var n=Math.max(1,Math.min(tot,Math.round(tot*f)||1));if(pts.indexOf(n)<0)pts.push(n)});
    var rich=0,done=0;
    function fin(){done++;if(done<pts.length)return;txSet(b.id,rich>=2);ttsApply()}
    pts.forEach(function(n){
      d.getPage(n).then(function(p){return p.getTextContent()}).then(function(tc){
        var raw=(tc.items||[]).map(function(it){return it.str}).join(' ');
        var norm=raw;try{norm=raw.normalize('NFKC')}catch(e){}
        if((norm.match(/[\u0621-\u064A]/g)||[]).length>=200)rich++;
        fin();
      }).catch(fin);
    });
  }
  ttsBtn.onclick=function(){
    if(ttsOn&&ttsPaused){try{speechSynthesis.resume()}catch(e){}ttsPaused=false;ttsBtn.textContent=tr('rd_tts');ttsMsg.textContent=tr('rd_tts_on');ttsMsg.hidden=false;return}
    if(ttsOn){try{speechSynthesis.pause()}catch(e){}ttsPaused=true;ttsBtn.textContent=tr('rd_tts_resume');ttsMsg.textContent=tr('rd_tts_paused');ttsMsg.hidden=false;return}
    if(typeof speechSynthesis==='undefined'||typeof SpeechSynthesisUtterance==='undefined'){ttsMsg.textContent=tr('rd_tts_no');ttsMsg.hidden=false;return}
    if(!ttsVoice()){ttsMsg.textContent=tr('rd_tts_no');ttsMsg.hidden=false;return}
    ttsOn=true;ttsPaused=false;ttsBtn.classList.add('on');ttsBtn.textContent=tr('rd_tts_pause');if(ttsStopBtn)ttsStopBtn.hidden=false;ttsMsg.textContent=tr('rd_tts_on');ttsMsg.hidden=false;ttsSay(cur);
  };
  if(ttsStopBtn)ttsStopBtn.onclick=function(){ttsStop()};
  var doc=null,cur=1,total=0,busy=false,zoom=0,dark=false,crop=false,texts={},qnorm='',scanning=false,scanStop=false;
  var ocrN=null,ocrRaw=null,ocrState=0,ocrWait=null;
  if(PR.d){dark=true;document.documentElement.classList.add('rddark');var _dk=document.getElementById('rdark');if(_dk)_dk.setAttribute('aria-pressed','true')}
  if(PR.p){document.documentElement.classList.add('rdpaper');var _pp=document.getElementById('rpaper');if(_pp)_pp.setAttribute('aria-pressed','true')}
  if(PR.z&&PR.z>0)zoom=Math.max(.5,Math.min(3,+PR.z||0));
  if(PR.c){crop=true;var _cc=document.getElementById('rcrop');if(_cc)_cc.setAttribute('aria-pressed','true')}
  function getText(u){return fetch(u,{cache:'force-cache'}).then(function(r){return r.ok?r.text():''}).catch(function(){return ''})}
  function loadOcr(){
    if(ocrState===2)return Promise.resolve(ocrN);
    if(ocrState===1)return ocrWait;
    ocrState=1;
    ocrState=3;return Promise.resolve(null);
  }
  function fail(){box.innerHTML='<p class="pdfmsg">'+esc(tr('rdfail'))+'</p><p style="text-align:center"><a class="btn" target="_blank" rel="noopener" href="'+esc(b.d)+'">'+esc(tr('rdopen'))+'</a></p>'}
  var renderTask=null, queuePending=false;
  function paint(){
    if(!doc)return;
    if(renderTask){queuePending=true;return}
    doRender();
  }
  function doRender(){
    var pg=cur;
    pnum.value=cur;rtot.textContent=' / '+fmt(total);
    try{var pb=document.getElementById('rdprog');if(pb)pb.style.width=(total?Math.round(cur*100/total):0)+'%'}catch(e){}
    function again(){if(queuePending||cur!==pg){queuePending=false;paint()}}
    doc.getPage(pg).then(function(page){
      var base=page.getViewport({scale:1});
      var w=Math.min(box.clientWidth||340,900);
      var scale=zoom>0?zoom:(w/base.width);
      var dpr=Math.min(window.devicePixelRatio||1,2);
      var vp=page.getViewport({scale:scale*dpr});
      var c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
      c.style.display='block';c.className='rdcanvas';
      if(zoom>0){c.style.width=Math.round(vp.width/dpr)+'px';c.style.height='auto';}else{c.style.width='100%';c.style.height='auto';}
      var task=page.render({canvasContext:c.getContext('2d'),viewport:vp});
      renderTask=task;
      return task.promise.then(function(){
        renderTask=null;
        if(pg!==cur){again();return}
        if(qnorm)mark(c,vp,page);
        var out=crop?cropCanvas(c):c;
        box.innerHTML='';
        var _w=document.createElement('div');_w.className='rdpage';_w.id='rdpage';_w.appendChild(out);
        var _ov=document.createElement('div');_ov.className='rdov';_ov.id='rdov';_w.appendChild(_ov);
        box.appendChild(_w);drawHl();again();
      });
    }).catch(function(e){renderTask=null;try{window.__rdErr=String(e&&(e.name+': '+e.message)||e)}catch(_e){}again()});
  }
  function mark(c,vp,page){
    var t=texts[cur];if(!t||!t.items||!t.items.length)return;
    var ctx=c.getContext('2d'),any=false;
    ctx.save();ctx.fillStyle='rgba(255,214,10,.42)';
    for(var i=0;i<t.items.length;i++){
      var it=t.items[i];if(!it.s||rdNorm(it.s).indexOf(qnorm)<0)continue;
      var r=vp.convertToViewportRectangle([it.x,it.y,it.x+it.w,it.y+it.h]);
      var x1=Math.min(r[0],r[2]),y1=Math.min(r[1],r[3]),x2=Math.max(r[0],r[2]),y2=Math.max(r[1],r[3]);
      ctx.fillRect(x1,y1,Math.max(2,x2-x1),Math.max(2,y2-y1));any=true;
    }
    ctx.restore();
  }
  function cropCanvas(c){
    try{
      var W=c.width,H=c.height,data=c.getContext('2d').getImageData(0,0,W,H).data;
      var step=2,minX=W,minY=H,maxX=-1,maxY=-1,inkCount=0;
      for(var y=0;y<H;y+=step){var row=y*W*4;
        for(var x=0;x<W;x+=step){var i=row+x*4;
          if(data[i+3]<8)continue;
          var lum=data[i]*0.299+data[i+1]*0.587+data[i+2]*0.114;
          if(lum<232){inkCount++;if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y}
        }}
      if(maxX<0||maxY<0)return c;
      var sampled=Math.ceil(W/step)*Math.ceil(H/step);
      var ink=inkCount/sampled;
      if(ink<0.004||ink>0.75)return c;
      var pad=Math.round(W*0.015);
      minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(W-1,maxX+pad);maxY=Math.min(H-1,maxY+pad);
      var cw=maxX-minX+1,ch=maxY-minY+1;
      if(cw<W*0.55||ch<H*0.55)return c;
      if(cw>W*0.97&&ch>H*0.97)return c;
      var o=document.createElement('canvas');o.width=cw;o.height=ch;o.className='rdcanvas';
      o.style.width='100%';o.style.height='auto';o.style.display='block';
      o.getContext('2d').drawImage(c,minX,minY,cw,ch,0,0,cw,ch);
      return o;
    }catch(e){return c}
  }
  function pageText(n){
    if(texts[n])return Promise.resolve(texts[n]);
    return doc.getPage(n).then(function(p){return p.getTextContent()}).then(function(tc){
      var items=[],raw=[];
      for(var i=0;i<tc.items.length;i++){var it=tc.items[i];if(!it.str)continue;items.push({s:it.str,x:it.transform[4],y:it.transform[5],w:it.width,h:it.height});raw.push(it.str)}
      var o={items:items,n:rdNorm(raw.join(' ')),raw:raw.join(' ')};
      texts[n]=o;return o;
    });
  }
  function go(n){if(!doc)return;n=Math.max(1,Math.min(total,n));cur=n;progSet(b.id,n);paint();try{syncBmBtn()}catch(e){}window.scrollTo(0,0)}
  function addHit(page,snip){
    var li=document.createElement('li');
    var bt=document.createElement('button');bt.type='button';bt.className='rdhit';
    bt.innerHTML='<span class="rph">'+esc(tr('rd_page'))+' '+fmt(page)+'</span><span class="rsn">'+esc(snip)+'</span>';
    bt.onclick=function(){go(page);paint()};
    li.appendChild(bt);res.appendChild(li);
  }
  var ocrBusy=false;
  function scanOcr(q){
    if(ocrBusy)return;ocrBusy=true;
    res.innerHTML='';
    stat.textContent=tr('rd_scanning');
    loadOcr().then(function(pages){
      if(!pages){ocrBusy=false;stat.textContent=tr('rd_notext');return}
      var shown=0;
      for(var p=0;p<pages.length&&shown<200;p++){
        if(scanStop)break;
        var k=pages[p].indexOf(q);
        if(k>-1){shown++;addHit(p+1,(ocrRaw[p]||'').replace(/\s+/g,' ').slice(Math.max(0,k-45),k+75))}
      }
      stat.textContent=(shown?tr('rd_found',{n:fmt(shown)})+' — '+tr('rd_ocrnote'):tr('rd_none'));
      ocrBusy=false;
    });
  }
  function startScan(q){
    qnorm=rdNorm(q);scanStop=false;
    if(!qnorm||qnorm.length<2){stat.textContent=tr('rd_short');res.innerHTML='';return}
    if(!doc){stat.textContent=tr('rdload');return}
    scanning=true;res.innerHTML='';var n=1,shown=0,textChars=0;
    stat.textContent=tr('rd_scanning')+' 0 / '+fmt(total);
    pageText(1).then(function(o){
      if(!o.n||o.n.length<25){scanOcr(qnorm);return}
      step();
    }).catch(function(){scanOcr(qnorm)});
    function step(){
      if(scanStop||!doc||n>total||shown>=200){
        scanning=false;
        if(!shown&&textChars<Math.max(200,total*15)){scanOcr(qnorm);return}
        stat.textContent=(shown?tr('rd_found',{n:fmt(shown)}):tr('rd_none'));return}
      pageText(n).then(function(o){
        textChars+=o.n.length;
        var kk=rdHit(o,qnorm);
        if(kk>-1){
          shown++;
          var k=kk;
          var li=document.createElement('li');
          var bt=document.createElement('button');bt.type='button';bt.className='rdhit';
          bt.innerHTML='<span class="rph">'+esc(tr('rd_page'))+' '+fmt(n)+'</span><span class="rsn">'+esc(o.raw.slice(Math.max(0,k-45),k+75))+'</span>';
          bt.onclick=(function(pg){return function(){go(pg);paint()}})(n);
          li.appendChild(bt);res.appendChild(li);
        }
        n++;
        if(n%5===0)stat.textContent=tr('rd_scanning')+' '+fmt(Math.min(n-1,total))+' / '+fmt(total);
        step();
      }).catch(function(){n++;step()});
    }
    step();
  }
  function ntGet(){try{var o=JSON.parse(localStorage.getItem('nt_'+b.id)||'[]');return Array.isArray(o)?o:[]}catch(e){return []}}
  function ntSet(a){try{localStorage.setItem('nt_'+b.id,JSON.stringify(a))}catch(e){}}
  function ntDraw(){
    var a=ntGet();ntList.innerHTML='';
    ntStat.textContent=a.length?tr('rd_notes_n',{n:fmt(a.length)}):tr('rd_notes_none');
    a.slice().sort(function(x,y){return x.p-y.p}).forEach(function(it){
      var li=document.createElement('li');li.className='rdbmrow';
      var bt=document.createElement('button');bt.type='button';bt.className='rdhit';
      bt.innerHTML='<span class="rph">'+esc(tr('rd_page'))+' '+fmt(it.p)+'</span><span class="rsn">'+esc(it.t)+'</span>';
      bt.onclick=function(){go(it.p)};
      var del=document.createElement('button');del.type='button';del.className='rbtn rtxt rdel';del.textContent=tr('rd_bmdel');
      del.onclick=function(){ntSet(ntGet().filter(function(x){return !(x.p===it.p&&x.t===it.t)}));ntDraw()};
      var sh=document.createElement('button');sh.type='button';sh.className='rbtn rtxt';sh.textContent=tr('rd_share');
      sh.onclick=function(){var txt='\u00ab'+it.t+'\u00bb'+(it.p?' \u2014 '+tr('rd_page')+' '+fmt(it.p):'')+'\n'+b.t+(b.a?' \u2014 '+b.a:'')+'\n'+ORIGIN+'#/read/'+b.id;
        function feedback(ok){var m=document.getElementById('rdntstat');if(m)m.textContent=tr(ok?'rd_shared':'rd_share_failed')}
        function copy(){if(!navigator.clipboard){feedback(false);return}navigator.clipboard.writeText(txt).then(function(){feedback(true)},function(){feedback(false)})}
        try{if(navigator.share){navigator.share({text:txt,title:b.t}).catch(function(e){if(!e||e.name!=='AbortError')copy()});return}}catch(e){}
        copy();};
      li.appendChild(bt);li.appendChild(sh);li.appendChild(del);ntList.appendChild(li);
    });
  }
  document.getElementById('rnote').onclick=function(){
    var show=ntBox.hidden;ntBox.hidden=!show;bmBox.hidden=true;find.hidden=true;tocBox.hidden=true;
    if(show){ntDraw();ntTa.focus()}
  };
  document.getElementById('rdntexp').onclick=function(){
    var a=ntGet();if(!a.length){ntStat.textContent=tr('rd_ntnone');return}
    var lines=[b.t+(b.a?' — '+b.a:'')];
    a.forEach(function(n){lines.push('— '+(tr('rd_page')||'')+' '+n.p+': '+(n.t||''))});
    var txt=lines.join('\n');
    window.__ntExp=txt;
    try{navigator.clipboard.writeText(txt)}catch(e){}
    try{
      var bl=new Blob([txt],{type:'text/plain;charset=utf-8'});
      var ael=document.createElement('a');ael.href=URL.createObjectURL(bl);
      ael.download=(b.t||'notes').slice(0,40)+'-notes.txt';document.body.appendChild(ael);ael.click();ael.remove();
    }catch(e){}
    ntStat.textContent=tr('rd_ntcopied');
  };
  var _qBtn=document.getElementById('rdntq'),_qList=document.getElementById('rdntqhits');
  function _qSplit(t){
    var out=[],parts=String(t||'').split(/[.\u061f!\u2026]+|\n+/);
    for(var i=0;i<parts.length;i++){var s=parts[i].replace(/\s+/g,' ').trim();if(s.length>=25&&s.length<=320)out.push(s)}
    return out;
  }
  if(_qBtn)_qBtn.onclick=function(){
    if(!_qList)return;
    if(!_qList.hidden){_qList.hidden=true;return}
    if(!doc){_qList.innerHTML='<li class="mut">'+esc(tr('rdload'))+'</li>';_qList.hidden=false;return}
    _qList.innerHTML='<li class="mut">'+esc(tr('rd_qscan'))+'</li>';_qList.hidden=false;
    var quotePage=cur;
    try{pageText(quotePage).then(function(o){
      if(cur!==quotePage){_qList.hidden=true;return}
      var s=_qSplit(o&&o.raw||'');_qList.innerHTML='';
      if(!s.length){_qList.innerHTML='<li class="mut">'+esc(tr('rd_qnone'))+'</li>';return}
      s.slice(0,60).forEach(function(x){
        var li=document.createElement('li');li.className='rdbmrow';
        var bt=document.createElement('button');bt.type='button';bt.className='rdhit';
        bt.innerHTML='<span class="rsn">'+esc(x)+'</span>';
        bt.onclick=function(){if(cur!==quotePage){_qList.hidden=true;return}ntTa.value=(ntTa.value?ntTa.value+' ':'')+'\u00ab'+x+'\u00bb';ntTa.focus();_qList.hidden=true};
        li.appendChild(bt);_qList.appendChild(li);
      });
    }).catch(function(){_qList.innerHTML='<li class="mut">'+esc(tr('rd_qnone'))+'</li>'})}catch(e){_qList.innerHTML='<li class="mut">'+esc(tr('rd_qnone'))+'</li>'}
  };
  document.getElementById('rdntsave').onclick=function(){
    var t=(ntTa.value||'').trim();if(!t)return;
    var a=ntGet();a.push({p:cur,t:t.slice(0,600),ts:Date.now()});ntSet(a);ntTa.value='';ntDraw();
  };
  function bmGet(){try{var o=JSON.parse(localStorage.getItem('bm_'+b.id)||'[]');return Array.isArray(o)?o:[]}catch(e){return []}}
  function bmSet(a){try{localStorage.setItem('bm_'+b.id,JSON.stringify(a))}catch(e){}}
  function bmDraw(){
    var a=bmGet();bmList.innerHTML='';
    if(!a.length){bmList.innerHTML='<li class="mut">'+esc(tr('rd_bmnone'))+'</li>';return}
    a.sort(function(x,y){return x-y});
    for(var i=0;i<a.length;i++){(function(p){
      var li=document.createElement('li');li.className='rdbmrow';
      var bt=document.createElement('button');bt.type='button';bt.className='rdhit';
      bt.innerHTML='<span class="rph">'+esc(tr('rd_page'))+' '+fmt(p)+'</span>';
      bt.onclick=function(){go(p)};
      var del=document.createElement('button');del.type='button';del.className='rbtn rtxt rdel';del.textContent=tr('rd_bmdel');
      del.onclick=function(){var c=bmGet().filter(function(x){return x!==p});bmSet(c);bmDraw();syncBmBtn()};
      li.appendChild(bt);li.appendChild(del);bmList.appendChild(li);
    })(a[i])}
  }
  function syncBmBtn(){
    var on=bmGet().indexOf(cur)>-1;var el=document.getElementById('rbm');
    el.setAttribute('aria-pressed',on?'true':'false');el.classList.toggle('ron',on);
  }
  document.getElementById('rbm').onclick=function(){
    ntBox.hidden=true;
    var a=bmGet(),i=a.indexOf(cur);
    if(i>-1)a.splice(i,1);else a.push(cur);
    bmSet(a);syncBmBtn();bmBox.hidden=false;tocBox.hidden=true;find.hidden=true;bmDraw();
  };
  /* highlights: drag a box on the page */
  var hlOn=false;
  function hlGet(){try{var o=JSON.parse(localStorage.getItem('hl_'+b.id)||'[]');return Array.isArray(o)?o:[]}catch(e){return []}}
  function hlSet(a){try{localStorage.setItem('hl_'+b.id,JSON.stringify(a))}catch(e){}}
  function drawHl(){
    var ov=document.getElementById('rdov');if(!ov)return;ov.innerHTML='';
    var a=hlGet();for(var i=0;i<a.length;i++){var x=a[i];if(x.p!==cur)continue;
      var d=document.createElement('div');d.className='hlrect';
      d.style.left=(x.x*100)+'%';d.style.top=(x.y*100)+'%';d.style.width=(x.w*100)+'%';d.style.height=(x.h*100)+'%';
      ov.appendChild(d);}
  }
  function hlDraw(){
    var bx=document.getElementById('rdhls'),list=document.getElementById('rdhlhits'),stt=document.getElementById('rdhlstat');
    if(!bx||!list)return;var a=hlGet();list.innerHTML='';
    stt.textContent=a.length?tr('rd_hln',{n:fmt(a.length)}):tr('rd_hlnone');
    a.map(function(it,i){return {it:it,i:i}}).sort(function(x,y){return x.it.p-y.it.p||x.it.y-y.it.y}).forEach(function(row){
      var it=row.it;
      var li=document.createElement('li');li.className='rdbmrow';
      var bt=document.createElement('button');bt.type='button';bt.className='rdhit';
      bt.innerHTML='<span class="rph">'+esc(tr('rd_page'))+' '+fmt(it.p)+'</span>';
      bt.onclick=function(){go(it.p)};
      var del=document.createElement('button');del.type='button';del.className='rbtn rtxt rdel';del.textContent=tr('rd_bmdel');
      del.onclick=function(){var marks=hlGet();if(JSON.stringify(marks[row.i])===JSON.stringify(it)){marks.splice(row.i,1);hlSet(marks)}hlDraw();drawHl()};
      li.appendChild(bt);li.appendChild(del);list.appendChild(li);
    });
  }
  document.getElementById('rhl').onclick=function(){
    hlOn=!hlOn;this.setAttribute('aria-pressed',hlOn?'true':'false');this.classList.toggle('ron',hlOn);
    var pnl=document.getElementById('rdhls');if(pnl)pnl.hidden=!hlOn;
    if(hlOn){hlDraw();['rdnts','rdtoc','rdfind','rdbms'].forEach(function(k){var e=document.getElementById(k);if(e)e.hidden=true})}
    var pv=document.getElementById('pdfv');if(pv)pv.classList.toggle('hlmode',hlOn);
  };
  (function(){
    var stt=null,gh=null;
    function bounded(n){return Math.max(0,Math.min(1,n))}
    box.addEventListener('pointerdown',function(e){
      if(!hlOn||stt||!e.isPrimary||e.button!==0)return;var w=document.getElementById('rdpage');if(!w)return;
      var r=w.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
      var ov=document.getElementById('rdov');if(!ov||!r.width||!r.height)return;
      stt={p:cur,pointer:e.pointerId,x0:(e.clientX-r.left)/r.width,y0:(e.clientY-r.top)/r.height,l:r.left,t:r.top,w:r.width,h:r.height};
      try{box.setPointerCapture(e.pointerId)}catch(_e){}
      gh=document.createElement('div');gh.className='hlrect hlg';ov.appendChild(gh);
      try{e.preventDefault()}catch(_e){}
    });
    box.addEventListener('pointermove',function(e){
      if(!stt||!gh||e.pointerId!==stt.pointer)return;
      var x=bounded((e.clientX-stt.l)/stt.w),y=bounded((e.clientY-stt.t)/stt.h);
      gh.style.left=(Math.min(stt.x0,x)*100)+'%';gh.style.top=(Math.min(stt.y0,y)*100)+'%';
      gh.style.width=(Math.abs(x-stt.x0)*100)+'%';gh.style.height=(Math.abs(y-stt.y0)*100)+'%';
    });
    function finish(e){
      if(!stt||!gh||e.pointerId!==stt.pointer)return;
      var x=bounded((e.clientX-stt.l)/stt.w),y=bounded((e.clientY-stt.t)/stt.h);
      var hx=Math.min(stt.x0,x),hy=Math.min(stt.y0,y),hw=Math.abs(x-stt.x0),hh=Math.abs(y-stt.y0);
      var page=stt.p;stt=null;gh=null;
      if(!hlOn||page!==cur||hw<0.02||hh<0.008){drawHl();return}
      var a=hlGet();a.push({p:cur,x:hx,y:hy,w:hw,h:hh,ts:Date.now()});hlSet(a);drawHl();hlDraw();
    }
    box.addEventListener('pointerup',finish);
    box.addEventListener('pointercancel',function(){stt=null;gh=null;drawHl()});
  })();
  (function(){
    var mb=document.getElementById('rmore'),mp=document.getElementById('rdmore');
    if(!mb||!mp)return;
    mb.onclick=function(){var open=mp.hidden;mp.hidden=!open;mb.setAttribute('aria-expanded',open?'true':'false')};
  })();
  (function(){
    var br=document.getElementById('rbright');if(!br)return;
    var v=(+PR.b||100);br.value=v;document.documentElement.style.setProperty('--rdb',(v/100));
    br.oninput=function(){var n=+this.value||100;document.documentElement.style.setProperty('--rdb',(n/100));PR.b=n;prSave()};
  })();
  function tocThumbs(){
    tocList.className='rdres rdthumbs';tocList.innerHTML='';
    var n=1,step=12;
    function more(){
      var btn=document.getElementById('rdthmore');if(btn)btn.parentNode.removeChild(btn.parentNode);
      var end=Math.min(total,n+step-1);
      for(var p=n;p<=end;p++){(function(pg){
        var li=document.createElement('li');li.className='rdthumb';
        var b=document.createElement('button');b.type='button';b.className='rdthumbbtn';
        var cv=document.createElement('canvas');b.appendChild(cv);
        var lab=document.createElement('span');lab.textContent=fmt(pg);b.appendChild(lab);
        b.onclick=function(){go(pg);tocBox.hidden=true};
        li.appendChild(b);tocList.appendChild(li);
        doc.getPage(pg).then(function(p){
          var vp=p.getViewport({scale:0.26});cv.width=Math.max(1,Math.round(vp.width));cv.height=Math.max(1,Math.round(vp.height));
          return p.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
        }).catch(function(){});
      })(p)}
      n=end+1;
      if(n<=total){
        var li2=document.createElement('li');li2.className='rdthumb rdmoreli';
        var b2=document.createElement('button');b2.type='button';b2.id='rdthmore';b2.className='rdthumbbtn rdtmore';
        b2.textContent=tr('rd_more');b2.onclick=more;li2.appendChild(b2);tocList.appendChild(li2);
      }
    }
    more();
  }
  document.getElementById('rtoc').onclick=function(){
    var show=bmBox.hidden&&tocBox.hidden?false:true;
    bmBox.hidden=true;find.hidden=true;ntBox.hidden=true;tocBox.hidden=show;
    if(show)return;
    tocList.className='rdres';tocList.innerHTML='';
    if(!doc){tocList.innerHTML='<li class="mut">'+esc(tr('rdload'))+'</li>';return}
    doc.getOutline().then(function(ol){
      if(!ol||!ol.length){tocThumbs();return}
      var n=0;
      function walk(items,depth){
        for(var i=0;i<items.length&&n<200;i++){
          var it=items[i];n++;
          var li=document.createElement('li');li.style.paddingInlineStart=(depth*14)+'px';
          var bt=document.createElement('button');bt.type='button';bt.className='rdhit';
          bt.innerHTML='<span class="rsn">'+esc(it.title||'')+'</span>';
          bt.onclick=(function(it){return function(){
            var d=it.dest;
            if(typeof d==='string'){doc.getDestination(d).then(function(dd){jumpDest(dd)})}
            else jumpDest(d);
          }})(it);
          li.appendChild(bt);tocList.appendChild(li);
          if(it.items&&it.items.length)walk(it.items,depth+1);
        }
      }
      function jumpDest(d){
        if(!d)return;
        var ref=d[0];
        var pr=(typeof ref==='string')?doc.getPageIndex(ref):Promise.resolve(ref);
        pr.then(function(idx){go((idx||0)+1);tocBox.hidden=true}).catch(function(){});
      }
      walk(ol,0);
    }).catch(function(){tocList.innerHTML='<li class="mut">'+esc(tr('rd_notoc'))+'</li>'});
  };
  document.getElementById('rprev').onclick=function(){go(cur-1)};
  document.getElementById('rnext').onclick=function(){go(cur+1)};
  pnum.addEventListener('change',function(){var v=parseInt(this.value,10);if(v>0)go(v)});
  pnum.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();var v=parseInt(this.value,10);if(v>0)go(v);this.blur()}});
  document.getElementById('rzin').onclick=function(){zoom=Math.min(3,(zoom||1)*1.25);paint();prSave()};
  document.getElementById('rzout').onclick=function(){zoom=Math.max(.5,(zoom||1)*.8);paint();prSave()};
  document.getElementById('rfit').onclick=function(){zoom=0;paint();prSave()};
  document.getElementById('rpaper').onclick=function(){var on=document.documentElement.classList.toggle('rdpaper');this.setAttribute('aria-pressed',on?'true':'false');prSave()};
  (function(){var _cr=document.getElementById('rcrop');if(_cr)_cr.onclick=function(){crop=!crop;this.setAttribute('aria-pressed',crop?'true':'false');prSave();paint()}})();
  document.getElementById('rimm').onclick=function(){var on=document.documentElement.classList.toggle('rdfull');this.setAttribute('aria-pressed',on?'true':'false')};
  box.addEventListener('click',function(){if(document.documentElement.classList.contains('rdfull')){document.documentElement.classList.remove('rdfull');var _i=document.getElementById('rimm');if(_i)_i.setAttribute('aria-pressed','false')}});
  (function(){var sx=0,sy=0,st=0;box.addEventListener('touchstart',function(e){if(!e.touches.length)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now()},{passive:true});
    box.addEventListener('touchend',function(e){if(!e.changedTouches.length)return;var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy,dt=Date.now()-st;
      if(dt<900&&Math.abs(dx)>55&&Math.abs(dy)<70){if(dx<0)go(cur+1);else go(cur-1)}},{passive:true});})();
  document.getElementById('rdark').onclick=function(){dark=!dark;document.documentElement.classList.toggle('rddark',dark);this.setAttribute('aria-pressed',dark?'true':'false');prSave()};
  document.getElementById('rsearch').onclick=function(){ntBox.hidden=true;find.hidden=!find.hidden;if(!find.hidden){rq.focus()}else{scanStop=true;qnorm='';paint()}};
  document.getElementById('rqgo').onclick=function(){startScan(rq.value)};
  rq.addEventListener('keydown',function(e){if(e.key==='Enter'){startScan(this.value)}});
  pnum.addEventListener('change',function(){go(parseInt(this.value,10)||1)});
  document.addEventListener('keydown',function(e){
    if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
    if(e.key==='ArrowLeft')go(cur+1);else if(e.key==='ArrowRight')go(cur-1);
  });
  function start(){
    pdfjsLib.GlobalWorkerOptions.workerSrc='pdfjs/pdf.worker.min.js';
    var tries=0;
    function attempt(){
      tries++;
      pdfjsLib.getDocument({url:direct,disableRange:true,disableAutoFetch:false}).promise.then(function(d){
        doc=d;total=d.numPages;rtot.textContent=' / '+fmt(total);txDetect(d);
        var sp=progGet(b.id);
        if(sp>1&&sp<=total){cur=sp;paint()}
        else{cur=1;paint()}
      }).catch(function(e){window.__pdfErr=String(e&&e.message||e);window.__pdfTries=tries;if(tries<3){setTimeout(attempt,900*tries)}else{fail()}});
    }
    attempt();
  }
  function firstInk(d,cb){
    var n=1,lim=Math.min(d.numPages,10);
    function step(){
      if(n>lim){cb(1);return}
      d.getPage(n).then(function(p){
        var vp=p.getViewport({scale:0.5});
        var c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
        return p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){
          var hit=false;
          try{
            var dd=c.getContext('2d').getImageData(0,0,c.width,c.height).data,nw=0,tot=0;
            for(var i=0;i<dd.length;i+=52){tot++;if(dd[i]<240||dd[i+1]<240||dd[i+2]<240)nw++}
            if(tot&&nw/tot>0.08)hit=true;
          }catch(e){}
          if(hit){cb(n);return}
          n++;step();
        });
      }).catch(function(){n++;step()});
    }
    step();
  }
  if(window.pdfjsLib)start();
  else{var sc=document.createElement('script');sc.src='pdfjs/pdf.min.js';sc.onload=start;sc.onerror=function(){window.__pdfErr='script-load';fail()};document.head.appendChild(sc)}
}

function archiveView(b){
  markRecent(b.id);setTitle(b.t);
  var m=(b.r||'').match(/archive\.org\/(?:details|download)\/([^\/?#]+)/);
  var aid=m?m[1]:(b.id.indexOf('ia_')===0?b.id.slice(3):b.id);
  if(!aid)return notFound();
  var count=0,cur=progGet(b.id)>1?progGet(b.id)-1:0,first=true;
  function imgURL(n,w){return 'https://iiif.archive.org/iiif/'+encodeURIComponent(aid)+'$'+n+'/full/'+(w||800)+',/0/default.jpg'}
  function imgFallback(n){return 'https://archive.org/download/'+encodeURIComponent(aid)+'/page/n'+n+'_w800.jpg'}
  function ard(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.charAt(+d)})}
  function nf(n){return ard(fmt(n+1))}
  main.innerHTML='<style>'
   +'.arcstage{position:relative;width:100%;min-height:62vh;display:flex;align-items:center;justify-content:center;background:#0e1113;border-radius:12px;overflow:hidden}'
   +'.arcstage img{max-width:100%;height:auto;display:block;transition:opacity .18s}'
   +'.arcstage img.ld{opacity:.3}'
   +'.arcspin{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;text-align:center;padding:22px;z-index:2}'
   +'.arcspin .sp{width:42px;height:42px;border:4px solid rgba(255,255,255,.22);border-top-color:#d8c98f;border-radius:50%;animation:arcsp 1s linear infinite}'
   +'@keyframes arcsp{to{transform:rotate(360deg)}}'
   +'.arcspin p{margin:0;font-size:1.06rem;line-height:1.9}'
   +'.arcspin .hint{font-size:.94rem;opacity:.86;display:none;max-width:34em}'
   +'.arcspin.slow .hint{display:block}'
   +'.arcspin.err .sp{display:none}'
   +'.arcnav{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin:12px auto}'
   +'.arcnav button{min-width:48px;min-height:46px;border-radius:12px;border:1px solid #b9c6cc;background:#fff;font-size:16px;font-weight:700;padding:8px 16px}'
   +'.arcnav button:disabled{opacity:.45}'
   +'.arcnum{font-weight:700;min-width:130px;text-align:center}'
   +'</style>'
   +'<div class="crumb"><a href="#/">'+esc(tr('home'))+'</a> \u203a <a href="#/cat/'+b.c+'">'+esc(CN(b.c))+'</a> \u203a <a href="#/book/'+b.id+'">'+esc(b.t)+'</a></div>'
   +'<h1 class="rdt">'+tHTML(b.t)+'</h1>'
   +'<div class="acts">'
   +'<a class="btn ghost" href="https://archive.org/details/'+encodeURIComponent(aid)+'" target="_blank" rel="noopener">'+esc(tr('rdopen'))+'</a>'
   +'<button type="button" class="btn alt" id="arcfull">القارئ الكامل (زوم وبحث)</button>'
   +((b.d&&b.c!=='makhtutat'&&b.c!=='lawhat')?'<a class="btn" href="'+esc(b.d)+'" target="_blank" rel="noopener">'+esc(tr('dl',{f:b.df||'PDF'}))+(b.sz?' ('+fmt(b.sz)+' '+esc(tr('mb'))+')':'')+'</a>':'')
   +'<a class="btn ghost" href="'+esc(b.p||b.r)+'" target="_blank" rel="noopener">'+esc(tr('srcp'))+'</a>'
   +'</div>'
   +'<div class="arcbar" id="arcbar"><label for="arcpg">'+esc(tr('arc_goto'))+'</label> <input id="arcpg" type="number" min="1" inputmode="numeric" value="'+(cur+1)+'"> <button type="button" class="btn ghost" id="arcsave">'+esc(tr('arc_save'))+'</button> <span class="arcmsg" id="arcmsg" role="status"></span></div>'
   +'<div class="arcstage" id="arcstage">'
   +'<div class="arcspin" id="arcspin" role="status" aria-live="polite"><div class="sp" aria-hidden="true"></div><p id="arcspintxt">بنجهّز الكتاب…</p><p class="hint" id="arcspinhi">التحميل بياخد وقت على الشبكة البطيئة. الصفحة هتظهر أول ما تجهز، وتقدر تفتح الكتاب في تاب جديد من الزرار اللي فوق.</p></div>'
   +'<img id="arcimg" alt="" style="display:none">'
   +'</div>'
   +'<div class="arcnav"><button type="button" id="arcprev">\u2039 السابقة</button><span class="arcnum" id="arcnum">'+nf(cur)+'</span><button type="button" id="arcnext">التالية \u203a</button></div>'
   +'<p class="rdnote">'+esc(tr('arcnote'))+'</p>'
   +'<div id="arcembed"></div>';
  var img=document.getElementById('arcimg'),spin=document.getElementById('arcspin'),spinTxt=document.getElementById('arcspintxt'),
      numEl=document.getElementById('arcnum'),prev=document.getElementById('arcprev'),next=document.getElementById('arcnext'),
      pgIn=document.getElementById('arcpg');
  var slowT=setTimeout(function(){if(spin)spin.classList.add('slow')},6000);
  function drawNum(){
    if(numEl)numEl.textContent=(count?nf(cur)+' / '+ard(fmt(count)):nf(cur));
    if(prev)prev.disabled=(cur<=0);
    if(next)next.disabled=!!(count&&cur>=count-1);
  }
  function show(n){
    if(n<0)return;
    cur=n;drawNum();
    if(pgIn)pgIn.value=cur+1;
    var pageNo=cur,got=false,fails=0;
    if(first){spin.style.display='';spin.classList.remove('err');spinTxt.textContent='بنجهّز الكتاب…'}
    else if(img){img.classList.add('ld')}
    function ok(src){
      if(got||pageNo!==cur)return;
      got=true;first=false;
      clearTimeout(slowT);
      if(spin)spin.style.display='none';
      if(img){img.src=src;img.style.display='block';img.classList.remove('ld');img.alt=b.t+' — صفحة '+(pageNo+1)}
      progSet(b.id,pageNo+1);
    }
    function fail(){
      if(got||pageNo!==cur)return;
      if(++fails<2)return;
      if(img)img.classList.remove('ld');
      if(spin){spin.style.display='';spin.classList.add('err');spinTxt.textContent='الصفحة دي مش بتفتح. جرّب الصفحة اللي بعدها، أو افتح القارئ الكامل.'}
    }
    var im=new Image(),tries=0;
    im.onload=function(){ok(im.src)};
    im.onerror=function(){if(tries++===0){im.src=imgFallback(pageNo);return}fail()};
    im.src=imgURL(pageNo,800);
  }
  try{
    fetch('https://archive.org/metadata/'+encodeURIComponent(aid)+'/metadata').then(function(r){return r.json()}).then(function(j){
      var n=parseInt(j&&j.result&&j.result.imagecount,10);
      if(n>0&&n<100000){count=n;drawNum()}
    }).catch(function(){});
  }catch(e){}
  if(prev)prev.onclick=function(){if(cur>0)show(cur-1)};
  if(next)next.onclick=function(){if(!count||cur<count-1)show(cur+1)};
  var _sv=document.getElementById('arcsave');
  if(_sv)_sv.onclick=function(){
    var v=pgIn?pgIn.valueAsNumber:NaN,msg=document.getElementById('arcmsg');
    if(!Number.isInteger(v)||v<1||v>=100000){if(msg)msg.textContent=tr('arc_bad');return}
    if(msg)msg.textContent=tr('arc_saved');
    show(v-1);
  };
  var _fu=document.getElementById('arcfull');
  if(_fu)_fu.onclick=function(){
    var host=document.getElementById('arcembed');
    if(!host)return;
    if(host.firstChild){host.innerHTML='';return}
    host.innerHTML='<div class="arcwrap"><iframe id="arcif" src="https://archive.org/embed/'+encodeURIComponent(aid)+(cur>0?'/page/n'+cur:'')+'" title="'+esc(b.t)+'" allowfullscreen loading="lazy" referrerpolicy="no-referrer"></iframe></div>';
    host.scrollIntoView({behavior:'smooth',block:'start'});
  };
  if(!window.__arcKeys){window.__arcKeys=1;document.addEventListener('keydown',function(e){
    if(!document.getElementById('arcstage'))return;
    if((location.hash||'').indexOf('#/read/')!==0)return;
    if(e.target&&/input|textarea|select/i.test(e.target.tagName))return;
    if(e.key==='ArrowLeft'&&document.getElementById('arcnext'))document.getElementById('arcnext').click();
    if(e.key==='ArrowRight'&&document.getElementById('arcprev'))document.getElementById('arcprev').click();
  })}
  if(!window.__arcHook){window.__arcHook=1;window.addEventListener('message',function(e){
    try{
      var f=document.getElementById('arcif');
      if(!f||e.source!==f.contentWindow||e.origin!=='https://archive.org')return;
      var d=e.data,n=0;
      if(d&&typeof d==='object'){
        if(typeof d.page==='number')n=d.page;
        else if(typeof d.pageIndex==='number')n=d.pageIndex+1;
        else if(d.data&&typeof d.data.page==='number')n=d.data.page;
      }
      if(!Number.isInteger(n)||n<1||n>=100000)return;
      var h=(location.hash||'');if(h.indexOf('#/read/')!==0)return;
      var rid=decodeURIComponent(h.replace(/^#\/read\//,'').split('?')[0]);if(!rid)return;
      if(progGet(rid)===n)return;
      progSet(rid,n);
    }catch(x){}
  })}
  show(cur);
}

/* ---------- نص مستخرج آليًا (OCR) ---------- */
var OCRIDX=null,_OCRQ=null,OCRC={};
function ocrLoad(cb){
  if(OCRIDX){try{cb(OCRIDX)}catch(e){}return}
  _OCRQ=_OCRQ||[];_OCRQ.push(cb);if(_OCRQ.length>1)return;
  function done(m){OCRIDX=m||{};var q=_OCRQ;_OCRQ=null;(q||[]).forEach(function(f){try{f(OCRIDX)}catch(e){}})}
  getJSON('ocr/index.json?v='+BUILD).then(function(o){done(o&&o.books)}).catch(function(){done({})});
}
function ocrChunk(bid,n){
  var k=bid+':'+n;if(OCRC[k])return Promise.resolve(OCRC[k]);
  return getJSON('ocr/'+bid+'/c'+('00'+n).slice(-3)+'.json?v='+BUILD).then(function(a){OCRC[k]=a||[];return OCRC[k]});
}
function ocrHL(t,q){
  var qs=rdNorm(q).split(' ').filter(Boolean);
  return String(t||'').split('\n').map(function(ln){
    if(!ln)return '';
    return ln.split(/(\s+)/).map(function(w){
      if(!w||/^\s+$/.test(w))return esc(w);
      if(qs.length){var nw=rdNorm(w);for(var i=0;i<qs.length;i++){if(nw.indexOf(qs[i])>-1)return '<mark>'+esc(w)+'</mark>'}}
      return esc(w);
    }).join('');
  }).join('\n');
}
function ocrSnip(t,q){
  var ws=String(t||'').split(/\s+/),qs=rdNorm(q).split(' ').filter(Boolean),at=-1;
  for(var i=0;i<ws.length&&at<0;i++){var nw=rdNorm(ws[i]);for(var j=0;j<qs.length;j++){if(qs[j]&&nw.indexOf(qs[j])>-1){at=i;break}}}
  if(at<0)at=0;
  var a=Math.max(0,at-10),b=Math.min(ws.length,at+28);
  return (a>0?'… ':'')+ws.slice(a,b).join(' ')+(b<ws.length?' …':'');
}
function ocrPageHTML(pg,q){
  var lbl=pg.pp?('ص '+pg.pp):(tr('ocr_pg')+' '+fmt(pg.p));
  return '<section class="ocrpg" id="ocrp'+pg.p+'"><h3 class="ocrpgh">'+esc(lbl)+'</h3>'+
    (pg.t?'<div class="ocrp">'+ocrHL(pg.t,q)+'</div>':'<p class="ocrp mut">'+esc(tr('ocr_empty'))+'</p>')+'</section>';
}
function ocrAttach(b){
  ocrLoad(function(idx){
    var m=idx[b.id];if(!m)return;
    var host=document.getElementById('ocrslot');if(!host)return;
    var h='<section class="ocrsec" id="ocrsec"><h2 class="sec" id="ocrh">'+esc(tr('ocr_t'))+'</h2>'+
      '<p class="ocrwarn">'+esc(tr('ocr_warn'))+'</p>'+
      '<div class="ocracts"><button type="button" class="btn" id="ocrstart">'+esc(tr('ocr_read'))+'</button>'+
      (b.d?'<a class="btn alt" href="'+esc(b.d)+'" target="_blank" rel="noopener">'+esc(tr('ocr_pdf'))+'</a>':'')+
      '</div><p class="ocrinfo">'+esc(tr('ocr_info',{p:fmt(m.pages),c:fmt(m.chars),m:m.model||'OCR'}))+'</p>'+(m.empty?('<p class="ocrinfo mut">'+fmt(m.empty)+' '+esc(tr('ocr_empty_note'))+'</p>'):'')+
      '<div id="ocrbox" hidden><div class="ocrfind"><input id="ocrq" type="search" autocomplete="off" placeholder="'+esc(tr('ocr_ph'))+'" aria-label="'+esc(tr('ocr_ph'))+'"><button type="button" class="btn" id="ocrgo">'+esc(tr('ocr_go'))+'</button><button type="button" class="btn ghost" id="ocrclr" hidden>'+esc(tr('ocr_clear'))+'</button></div>'+
      '<p class="ocrstat" id="ocrstat" role="status"></p><div id="ocrtext" class="ocrtext"></div>'+
      '<div class="ocrfoot"><button type="button" class="btn ghost" id="ocrmore">'+esc(tr('ocr_more'))+'</button></div></div></section>';
    host.innerHTML=h;
    var box=document.getElementById('ocrbox'),tx=document.getElementById('ocrtext'),
        more=document.getElementById('ocrmore'),stat=document.getElementById('ocrstat'),
        qi=document.getElementById('ocrq'),clr=document.getElementById('ocrclr'),
        st={n:0,all:null,q:'',busy:false};
    function setStat(s){if(stat)stat.textContent=s||''}
    function append(pages,q){tx.insertAdjacentHTML('beforeend',pages.map(function(p){return ocrPageHTML(p,q||'')}).join(''))}
    function loadNext(){
      if(st.busy||st.n>=m.chunks){more.hidden=true;return}
      st.busy=true;setStat(tr('ocr_loading'));
      ocrChunk(b.id,st.n+1).then(function(pages){
        st.n++;append(pages,st.q);setStat('');more.hidden=(st.n>=m.chunks);
      }).catch(function(){setStat(tr('ocr_err'))}).then(function(){st.busy=false});
    }
    document.getElementById('ocrstart').onclick=function(){
      var open=box.hidden;box.hidden=!open;this.textContent=open?tr('ocr_hide'):tr('ocr_read');
      if(open&&!st.n)loadNext();
    };
    more.onclick=loadNext;
    function allPages(){
      if(st.all)return Promise.resolve(st.all);
      var ps=[];for(var i=1;i<=m.chunks;i++)ps.push(ocrChunk(b.id,i));
      return Promise.all(ps).then(function(list){var a=[];list.forEach(function(x){a=a.concat(x)});st.all=a;return a});
    }
    function runSearch(){
      var q=(qi.value||'').trim();if(!q){setStat(tr('ocr_ph'));return}
      st.q=q;setStat(tr('ocr_loading'));
      allPages().then(function(a){
        var qs=rdNorm(q).split(' ').filter(Boolean),hits=[];
        a.forEach(function(p){
          var nt=rdNorm(p.t);if(!nt)return;
          var ok=true;for(var i=0;i<qs.length;i++){if(nt.indexOf(qs[i])<0){ok=false;break}}
          if(ok)hits.push(p);
        });
        if(!hits.length){setStat(tr('ocr_none'));tx.innerHTML='';more.hidden=true;clr.hidden=false;return}
        setStat(tr('ocr_hits',{n:fmt(hits.length)}));
        tx.innerHTML=hits.slice(0,80).map(function(p){
          var lbl=p.pp?('ص '+p.pp):(tr('ocr_pg')+' '+fmt(p.p));
          return '<button type="button" class="ocrhit" data-p="'+p.p+'"><span class="ocrhitp">'+esc(lbl)+'</span><span class="ocrhitt">'+ocrHL(ocrSnip(p.t,q),q)+'</span></button>';
        }).join('');
        more.hidden=true;clr.hidden=false;
        Array.prototype.forEach.call(tx.querySelectorAll('.ocrhit'),function(el){
          el.onclick=function(){
            var a2=st.all||[],pg=null;
            for(var i=0;i<a2.length;i++){if(String(a2[i].p)===el.getAttribute('data-p')){pg=a2[i];break}}
            if(!pg)return;tx.innerHTML=ocrPageHTML(pg,st.q);
            try{window.scrollTo(0,0)}catch(e){}
          };
        });
      }).catch(function(){setStat(tr('ocr_err'))});
    }
    document.getElementById('ocrgo').onclick=runSearch;
    qi.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();runSearch()}});
    clr.onclick=function(){
      st.q='';qi.value='';setStat('');clr.hidden=true;tx.innerHTML='';
      st.n=0;more.hidden=false;st.busy=false;loadNext();
    };
  });
}
function ocrUpgrade(b){
  if(b.s!=='aco')return;
  ocrLoad(function(idx){
    if(!idx[b.id])return;
    var a=document.getElementById('rdlink');
    if(a){a.href='#/read/'+b.id;a.removeAttribute('target');a.removeAttribute('rel')}
  });
}
function readView(id){
  var b=BYID[id];if(!b||HIDDEN[id])return notFound();
  if((b.s==='hw'||b.s==='ia')&&!b.d){main.innerHTML='<p class="pdfmsg">'+esc(tr('rdload'))+'</p>';ensureUrls(id,function(){readView(id)});return}
  if(b.s==='ia'){return archiveView(b)}
  if(b.s==='hw'){return readerView(b)}
  markRecent(b.id);setTitle(b.t);
  var sk2=b.s==='ws'?'ws':b.s==='pg'?'pg':b.s==='hw'?'hw':b.s==='aco'?'aco':b.s==='ext'?'ext':b.s==='gal'?'gal':'ia';
  var srcN=tr('s'+sk2),srcR=tr('r'+sk2);
  if(srcN==='s'+sk2)srcN=srcLabel(b.s);
  if(srcR==='r'+sk2)srcR='';
  var direct=b.d||b.r||'';
  var pdfok=(navigator.pdfViewerEnabled!==false);
  main.innerHTML='<div class="crumb"><a href="#/">'+esc(tr('home'))+'</a> › <a href="#/cat/'+b.c+'">'+esc(CN(b.c))+'</a> › <a href="#/book/'+b.id+'">'+esc(b.t)+'</a></div>'+
   '<h1 class="rdt">'+tHTML(b.t)+'</h1>'+
   '<div class="acts">'+
     '<a class="btn" href="'+direct+'" target="_blank" rel="noopener">'+esc(tr('rdopen'))+'</a>'+
     '<a class="btn alt" href="'+esc(b.d)+'" target="_blank" rel="noopener">'+esc(tr('dl',{f:b.df}))+(b.sz?' ('+fmt(b.sz)+' '+esc(tr('mb'))+')':'')+'</a>'+
     '<a class="btn ghost" href="'+esc(b.p)+'" target="_blank" rel="noopener">'+esc(tr('srcp'))+'</a>'+
     '<a class="btn ghost" href="'+direct+'" target="_blank" rel="noopener">'+esc(tr('rdopen'))+'</a>'+
   '</div>'+
   '<p class="rdnote">'+esc(tr(pdfok?'rdnote':'rdnote2'))+'</p>'+
   '<div class="src"><b>'+esc(tr('srcl'))+'</b> '+esc(srcN)+'<br><a href="'+esc(b.p)+'" target="_blank" rel="noopener">'+esc(tr('srcp'))+'</a>'+(srcR?'<br><span class="rt">'+esc(srcR)+' <a href="#/rights">'+esc(tr('rdet'))+'</a></span>':'')+'</div>'+
   '<div id="ocrslot"></div>';
  try{ocrAttach(b)}catch(e){}
}
function authorsIndex(qs){
  nav('auts');setTitle(tr('auts'));
  var m={},L=vis();
  for(var i=0;i<L.length;i++){var an=L[i].a;if(an&&an!=='-')m[an]=(m[an]||0)+1}
  var names=Object.keys(m);
  try{names.sort(new Intl.Collator(LANG==='ar'?'ar':LANG,{sensitivity:'base'}).compare)}catch(e){names.sort()}
  var top=names.slice().sort(function(a,b){return m[b]-m[a]}).slice(0,12);
  main.innerHTML='<div class="page"><h1>'+esc(tr('auts'))+'</h1><p class="mut">'+esc(tr('auts_d',{n:fmt(names.length)}))+'</p>'+
    '<p class="note"><a href="/khaled-mohamed-khaled">خالد محمد خالد — صفحة مستقلة بكتبه وأماكن شرائها (حقوق محفوظة)</a></p>'+
    '<h2 class="sec">'+esc(tr('auts_top'))+'</h2><div class="cats">'+top.map(function(n){return '<a class="cat" href="#/author/'+encodeURIComponent(n)+'"><b>'+esc(n)+'</b><span>'+esc(tr('nb',{n:fmt(m[n])}))+'</span></a>'}).join('')+'</div>'+
    '<div class="autsearch"><input id="autq" type="search" placeholder="'+esc(tr('auts_ph'))+'" aria-label="'+esc(tr('auts_ph'))+'"></div>'+
    '<ul class="autlist" id="autlist"></ul></div>';
  var ul=document.getElementById('autlist');
  function draw(q){
    var f=q?names.filter(function(n){return norm(n).indexOf(norm(q))>-1}):names;
    ul.innerHTML=f.slice(0,400).map(function(n){
      return '<li><a href="#/author/'+encodeURIComponent(n)+'"><span>'+esc(n)+'</span><span class="cnt">'+fmt(m[n])+'</span></a></li>';
    }).join('')||'<li class="mut">'+esc(tr('emp'))+'</li>';
  }
  draw(qs);
  var qi=document.getElementById('autq');
  qi.value=qs||'';
  qi.addEventListener('input',function(){draw(this.value.trim())});
}
function authorView(name){
  if(!name)return notFound();
  if(listState.key!=='a'+name)listState={l:'',s:'',n:PAGE,key:'a'+name};
  var items=vis().filter(function(b){return b.a===name});
  if(!items.length)return notFound();
  var _s=aSplit(name),_t=tr('aut')+': '+_s.n+(_s.y?' \u2066('+fmtYears(_s.y,_s.ar)+')\u2069':'');
  list(applyFS(items),_t,'');
}
function discoverView(){
  var v=vis();if(!v.length)return notFound();
  var b=v[Math.floor(Math.random()*v.length)];
  location.replace('#/book/'+b.id);
}
function installView(){
  nav('');setTitle(tr('instt'));
  main.innerHTML='<div class="page"><h1>'+esc(tr('instt'))+'</h1><p>'+esc(tr('instp'))+'</p><div id="instmount"></div></div>';
  if(window.SamiInstall)window.SamiInstall.mount('#instmount');
}
function about(){
  nav('');setTitle(tr('about_t'));var d=legalDict();
  main.innerHTML='<div class="page"'+(LANG==='ar'?'':' dir="ltr"')+'><h1>'+esc(tr('about_t'))+'</h1>'+d.about_html.replace('{n}',fmt(visAr().length))+'</div>';
}

var SECS=null;
function secCount(cats){var n=0,m=counts();cats.forEach(function(c){n+=m[c]||0});return n}
function sections(){
  nav('secs');setTitle('الأقسام');
  if(!SECS){main.innerHTML='<div class="empty">'+esc(tr('load'))+'</div>';
    fetch('sections.json?v=2').then(function(r){return r.json()}).then(function(j){SECS=j;sections()}).catch(function(){main.innerHTML='<div class="empty">'+esc(tr('rpnet'))+'</div>'});return}
  var h='<div class="page" dir="rtl"><h1>الأقسام</h1><p>ثمانية أقسام. كل مصدر بعده رابطه الكامل وترخيصه ورابط الدليل المكتوب على الترخيص، وتاريخ آخر تحقق.</p><p class="note">الأقسام متداخلة — الكتاب ممكن يظهر في أكتر من قسم، فمجموعها أكبر من عدد كتب المكتبة.</p>';
  SECS.sections.forEach(function(sc){
    var n=secCount(sc.cats);
    h+='<section class="lib" id="sec-'+sc.id+'"><h2>'+esc(sc.n)+'</h2><p>'+esc(sc.d)+'</p>';
    if(sc.cats.length){var m=counts();h+='<p><b>في مِعراج: '+esc(fmt(n))+'</b> — '+sc.cats.map(function(c){return '<a href="#/cat/'+c+'">'+esc(CN(c))+' ('+esc(fmt(m[c]||0))+')</a>'}).join(' · ')+'</p>'}
    else if(sc.id==='other')h+='<p><b>في مِعراج: '+esc(fmt(vis().filter(isOther).length))+'</b> — <a href="#/other">تصفح القسم</a></p>';
    else h+='<p class="mut">لا نستضيف ملفات في هذا القسم. هذه مصادر خارجية موثقة.</p>';
    h+='<ul class="srclist">';
    sc.src.forEach(function(x){h+='<li><a href="'+esc(x.u)+'" target="_blank" rel="noopener"><b>'+esc(x.n)+'</b></a><br><span class="u" dir="ltr">'+esc(x.u)+'</span><br><span class="mut">الترخيص: '+esc(x.lic)+'</span><br><span class="mut">دليل الترخيص (مصدر مكتوب):</span> <a class="u" dir="ltr" href="'+esc(x.p)+'" target="_blank" rel="noopener">'+esc(decodeURI(x.p))+'</a><br><span class="mut">آخر تحقق: <span dir="ltr">'+esc(SECS.checked)+'</span></span></li>'});
    h+='</ul></section>';
  });
  h+='</div>';main.innerHTML=h;
}
function otherView(){nav('other');setTitle('كتب بلغات أخرى');var it=vis().filter(isOther);main.innerHTML='<div class="page" dir="rtl"><h1>كتب بلغات أخرى</h1><p>'+esc(fmt(it.length))+' كتابًا بلغات غير العربية، منفصلة عن رقم الكتب العربية ولا تُحسب فيه.</p><p class="mut">المصدر: مشروع جوتنبرج، نصوص خرجت من حقوق النشر. <a href="https://www.gutenberg.org/policy/license.html" target="_blank" rel="noopener">صفحة الرخصة</a></p>'+(it.length?'<div class="grid">'+it.map(card).join('')+'</div>':'<div class="empty">'+esc(tr('emp'))+'</div>')+'</div>'}
function report(id){
  nav('');setTitle(tr('rpt'));var b=id&&BYID[id];
  main.innerHTML='<div class="page"><h1>'+esc(tr('rpt'))+'</h1><p>'+esc(tr('rpi'))+'</p><p class="mut"><b>'+(LANG==='ar'?'لا تدخل بيانات حساسة.':'Do not enter sensitive data.')+'</b></p>'+
  '<form class="rep" id="rf"><label>'+esc(tr('rpb'))+'<input name="title" required maxlength="200" value="'+esc(b?b.t:'')+'"></label><input type="hidden" name="id" value="'+esc(b?b.id:'')+'">'+
  '<label>'+esc(tr('rpr'))+'<textarea name="reason" rows="4" required maxlength="1000" placeholder="'+esc(tr('rpph'))+'"></textarea></label>'+
  '<label>'+esc(tr('rpc'))+'<input name="contact" maxlength="120"></label><button class="btn" type="submit">'+esc(tr('rps'))+'</button><div id="rm" role="status"></div></form></div>';
  document.getElementById('rf').onsubmit=function(e){
    e.preventDefault();var f=e.target,m=document.getElementById('rm'),btn=f.querySelector('button');btn.disabled=true;
    var payload={title:f.title.value,id:f.id.value,reason:f.reason.value,contact:f.contact.value};
    fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'content-type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:'695ce5bd-52db-42c7-b87f-fabe3eceebf1',subject:'بلاغ من مِعراج: '+payload.title,from_name:'مِعراج',botcheck:'',title:payload.title,book_id:payload.id,message:payload.reason,contact:payload.contact,link:location.href})})
    .then(function(r){return r.json()}).then(function(j){
      if(j&&j.success){m.className='msg ok';m.textContent=tr('rpok');f.reason.value=''}
      else{m.className='msg er';m.textContent=tr('rpfail')}
      btn.disabled=false}).catch(function(){m.className='msg er';m.textContent=tr('rpnet');btn.disabled=false});
  };
}
function notFound(){nav('');setTitle(tr('nf'));main.innerHTML='<div class="empty"><h1>'+esc(tr('nf'))+'</h1><p><a href="#/">'+esc(tr('nfb'))+'</a></p></div>'}
function go(h){try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}if(location.hash===h)render();else location.hash=h}

/* shelves: local only */
function shGet(){try{return JSON.parse(localStorage.getItem('shelf')||'{}')||{}}catch(e){return {}}}
function shSet(o){try{localStorage.setItem('shelf',JSON.stringify(o))}catch(e){}}
function monthKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)}
function goalGet(){try{var g=JSON.parse(localStorage.getItem('goal')||'null');return (g&&typeof g==='object')?g:{}}catch(e){return {}}}
function goalSet(g){try{localStorage.setItem('goal',JSON.stringify(g||{}))}catch(e){}}
function notesCount(){var n=0;try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf('nt_')===0){var a=JSON.parse(localStorage.getItem(k)||'[]');if(Array.isArray(a))n+=a.length}}}catch(e){}return n}
function goalBlock(o){
  var g=goalGet(),m=monthKey(),gN=parseInt(g.n,10)||0,doneM=0,readNow=0;
  Object.keys(o).forEach(function(i){var e=o[i]||{};if(e.done&&e.dm===m)doneM++;if(e.read&&!e.done)readNow++});
  var pct=gN?Math.min(100,Math.round(doneM*100/gN)):0;
  var lbl=gN?tr('goal_p',{d:fmt(doneM),n:fmt(gN)}):tr('goal_none');
  return '<div class="goalbox"><div class="goaltop"><b>'+esc(tr('goal_t'))+'</b> <span>'+esc(lbl)+'</span></div>'+
   '<div class="goalbar" role="img" aria-label="'+esc(lbl)+'"><i style="width:'+pct+'%"></i></div>'+
   '<div class="goalrow"><label for="goaln">'+esc(tr('goal_set'))+'</label> <input id="goaln" type="number" aria-describedby="goalmsg" min="1" max="400" inputmode="numeric" value="'+(gN||'')+'"> <button class="btn ghost" id="goalsave" type="button">'+esc(tr('sh_save'))+'</button> <span class="goalmsg" id="goalmsg" role="status"></span></div>'+
   '<p class="goalst">'+esc(tr('goal_stats',{r:fmt(readNow),q:fmt(notesCount())}))+'</p></div>';
}
function shTog(id,f){var o=shGet(),e=o[id]||{};e[f]=!e[f];if(f==='done'&&e.done)e.read=false;if(f==='read'&&e.read)e.done=false;if(f==='done'){if(e.done)e.dm=monthKey();else delete e.dm}e.ts=Date.now();if(!e.read&&!e.done&&!e.fav&&!e.page)delete o[id];else o[id]=e;shSet(o)}
function shBox(id){
  var e=shGet()[id]||{};
  function b(f,k){return '<button class="btn ghost sh'+(e[f]?' on':'')+'" data-sh="'+f+'" data-id="'+id+'" aria-pressed="'+(e[f]?'true':'false')+'">'+(e[f]?'✓ ':'')+esc(tr(k))+'</button>'}
  return '<div class="shbox"><div class="acts">'+b('read','sh_read')+b('done','sh_done')+b('fav','sh_fav')+'</div><div class="shpg"><label>'+esc(tr('sh_page'))+' <input type="number" min="0" inputmode="numeric" id="shp" value="'+(e.page||'')+'"></label> <button class="btn ghost" id="shs" data-id="'+id+'">'+esc(tr('sh_save'))+'</button> <span class="shmsg" id="shmsg" role="status"></span></div></div>'
}
function shelfView(){
  nav('shelf');setTitle(tr('shelf'));
  var o=shGet(),tab=window._shTab||'read';
  var tabs=[['read','sh_reading'],['done','sh_finished'],['fav','sh_favs']];
  var ids=Object.keys(o).filter(function(i){return BYID[i]&&!HIDDEN[i]&&o[i][tab]}).sort(function(x,y){return (o[y].ts||0)-(o[x].ts||0)});
  var h='<h1 class="sec">'+esc(tr('shelf'))+'</h1>'+goalBlock(o)+'<div class="shtabs">'+tabs.map(function(t){var n=Object.keys(o).filter(function(i){return BYID[i]&&o[i][t[0]]}).length;return '<button class="btn ghost'+(tab===t[0]?' on':'')+'" data-tab="'+t[0]+'">'+esc(tr(t[1]))+' ('+fmt(n)+')</button>'}).join('')+'</div>';
  if(!ids.length)h+='<div class="empty"><p>'+esc(tr('sh_empty'))+'</p></div>';
  else h+='<div class="grid autofit">'+ids.map(function(i){var b=BYID[i];var dl=(tab==='done'?' <button type="button" class="btn ghost shdone" data-sh="read" data-id="'+esc(i)+'">'+esc(tr('sh_reading'))+'</button>':' <button type="button" class="btn ghost shdone" data-sh="done" data-id="'+esc(i)+'">'+esc(tr('sh_finished'))+'</button>');return card(b).replace('</div></article>','<div class="shl">'+(o[i].page?esc(tr('sh_last',{p:fmt(o[i].page)})):'')+dl+'</div></div></article>')}).join('')+'</div>';
  h+='<p class="shn">'+esc(tr('sh_note'))+'</p><div class="acts"><button class="btn ghost" id="shx">'+esc(tr('sh_export'))+'</button><label class="btn ghost">'+esc(tr('sh_import'))+'<input type="file" accept="application/json" id="shi" hidden></label></div>';
  main.innerHTML=h;
}
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-sh]');if(t){var _sid=t.getAttribute('data-id');shTog(_sid,t.getAttribute('data-sh'));var pg=document.getElementById('shp');var keep=pg?pg.value:'';var bx=t.closest('.shbox');if(bx){bx.outerHTML=shBox(_sid);var n=document.getElementById('shp');if(n&&keep)n.value=keep}else{shelfView()}return}
  t=e.target.closest('#shs');if(t){var id=t.getAttribute('data-id'),o=shGet(),en=o[id]||{},v=parseInt(document.getElementById('shp').value,10);if(v>0)en.page=v;else delete en.page;en.ts=Date.now();if(!en.read&&!en.done&&!en.fav&&!en.page)delete o[id];else{if(en.page&&!en.done)en.read=true;o[id]=en}shSet(o);var ms=document.getElementById('shmsg');if(ms)ms.textContent=tr('sh_saved');return}
  t=e.target.closest('[data-tab]');if(t){window._shTab=t.getAttribute('data-tab');shelfView();return}
  if(e.target.id==='goalsave'){
    var gi=document.getElementById('goaln'),gm=document.getElementById('goalmsg');if(!gi)return;
    var gv=gi.valueAsNumber,clear=!gi.value&&!gi.validity.badInput;
    if(!clear&&(!Number.isInteger(gv)||gv<1||gv>400)){gi.setAttribute('aria-invalid','true');if(gm)gm.textContent=tr('goal_bad');gi.focus();return}
    goalSet(clear?{}:{n:gv,m:monthKey()});shelfView();var gs=document.getElementById('goalsave');if(gs)gs.focus({preventScroll:true});return
  }
  if(e.target.id==='shx'){var bl=new Blob([JSON.stringify(shGet())],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='miraj-shelves.json';a.click();return}
});
document.addEventListener('change',function(e){if(e.target.id==='shi'){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);if(!d||typeof d!=='object'||Array.isArray(d))throw 0;var o=shGet(),c={};Object.keys(d).forEach(function(i){var v=d[i];if(BYID[i]&&v&&typeof v==='object')c[i]={read:!!v.read,done:!!v.done,fav:!!v.fav,page:parseInt(v.page,10)||undefined,ts:+v.ts||Date.now()}});for(var i in c)o[i]=c[i];shSet(o);shelfView()}catch(x){alert(tr('sh_bad'))}};r.readAsText(f)}});
/* unified sites bar */
var SITES=[];function buildSites(){var el=document.getElementById('sites');if(el){el.hidden=true;el.innerHTML='';el.style.display='none';}return;el.innerHTML=SITES.map(function(s){return s.id==='miraj'?'<span class="cur" aria-current="page">'+esc(s.n)+'</span>':'<a href="'+s.u+'" rel="noopener"'+(s.t?' title="'+esc(s.t)+'"':'')+'>'+esc(s.n)+'</a>'}).join('')}
if(NATIVE){var _ib=document.getElementById('inst');if(_ib)_ib.hidden=true;}

function refreshCatalog(){
  if(!NATIVE||!BOOKS.length)return;
  try{
    fetch(ORIGIN+'books-index.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(d){
      if(!d||!d.length||d.length<=BOOKS.length)return;
      BOOKS=(Array.isArray(d[0]))?expandIndex(d):d;BYID={};URLS=null;urlsP=null;BOOKS.forEach(function(b){BYID[b.id]=b});buildGroups();
      var h=location.hash||'';
      if(h===''||h==='#/'||h.indexOf('#/cat/')===0)render();
    }).catch(function(){});
  }catch(e){}
}
var URLS=null,urlsP=null;
function expandIndex(a){return a.map(function(r){return {id:r[0],t:r[1],a:r[2],c:r[3],l:r[4]||'ar',y:r[5]||undefined,s:r[6],v:r[7]||undefined,ia:r[8]||undefined,tv:r[9]||undefined,lic:r[10]||undefined}})}
var BUILD=(function(){var m=document.querySelector('meta[name="build"]');return (m&&m.content)||'1'})();
var _IDB=null;
function idbOpen(cb){if(_IDB){cb(_IDB);return}var _dn=false;function _fin(db){if(_dn)return;_dn=true;cb(db)}var _tm=setTimeout(function(){_fin(null)},1200);try{var r=indexedDB.open('miraj',1);r.onupgradeneeded=function(){try{r.result.createObjectStore('kv')}catch(e){}};r.onsuccess=function(){_IDB=r.result;clearTimeout(_tm);_fin(_IDB)};r.onerror=function(){clearTimeout(_tm);_fin(null)};r.onblocked=function(){clearTimeout(_tm);_fin(null)}}catch(e){clearTimeout(_tm);_fin(null)}}
function idbGet(k,cb){idbOpen(function(db){if(!db)return cb(null);try{var t=db.transaction('kv','readonly').objectStore('kv').get(k);t.onsuccess=function(){cb(t.result||null)};t.onerror=function(){cb(null)}}catch(e){cb(null)}})}
function idbPut(k,v){idbOpen(function(db){if(!db)return;try{db.transaction('kv','readwrite').objectStore('kv').put(v,k)}catch(e){}})}
function retryJSON(p,n){return getJSON(p).catch(function(e){if(!n)throw e;return new Promise(function(r){setTimeout(r,900)}).then(function(){return retryJSON(p,n-1)})})}
function loadIndex(){
  function withTr(list){return getJSON('translators.json?v='+BUILD).then(function(m){TRMAP=m||{};return list}).catch(function(){TRMAP={};return list})}
  function fetchList(){return retryJSON('books-index.json?v='+BUILD,2).then(function(x){return (Array.isArray(x)&&x.length&&Array.isArray(x[0]))?expandIndex(x):x}).then(function(l){idbPut('idx:'+BUILD,l);return l})}
  return new Promise(function(res){idbGet('idx:'+BUILD,function(c){res(c&&c.length?c:null)})}).then(function(c){
    if(c){fetchList().catch(function(){});return withTr(c)}
    return fetchList().then(withTr).catch(function(){return retryJSON('books-index.json?v='+BUILD,4).then(function(x){return (Array.isArray(x)&&x.length&&Array.isArray(x[0]))?expandIndex(x):x}).then(withTr)});
  });
}
var USH={};
function ubucket(id){var h=0;for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))&0xffff;return h%64}
function applyUrls(m){Object.keys(m||{}).forEach(function(id){var b=BYID[id];if(!b)return;var u=m[id];if(!u)return;b.d=u[0];b.r=u[1];b.df=u[2];b.sz=u[3];b.np=u[4]||null;b.pb=u[5]||'';b.p=u[6];b.to=u[7]||undefined})}
function ensureUrls(id,cb){
  if(typeof id==='function'){cb=id;id=null}
  if(!id||(BYID[id]&&BYID[id].d))return cb();
  var bk=ubucket(id);
  if(USH[bk])return cb();
  USH[bk]=1;
  retryJSON('u/'+bk+'.json?v='+BUILD,1).then(function(m){applyUrls(m);cb()}).catch(function(){cb()});
}
var MS=null;
function msLoad(cb){if(MS)return cb(MS);getJSON('data/masriya.json?v=1').then(function(d){MS=d;cb(d)}).catch(function(){cb(null)})}
function masriyaView(a){
  if(a)return seriesView(a);
  nav('masriya');setTitle(tr('ms_t'));
  main.innerHTML='<div class="page"><div class="crumb"><a href="#/">'+esc(tr('home'))+'</a> \u203a '+esc(tr('ms_t'))+'</div>'+
   '<h1>'+esc(tr('ms_t'))+'</h1><p class="mut">'+esc(tr('ms_d'))+'</p><div id="msbody"><p class="mut">'+esc(tr('load'))+'</p></div></div>';
  msLoad(function(d){
    var box=document.getElementById('msbody');if(!box)return;
    if(!d){box.innerHTML='<p class="mut">'+esc(tr('rdfail'))+'</p>';return}
    var h='<h2 class="sec">'+esc(tr('ms_series'))+'</h2><div class="msgrid">';
    d.series.forEach(function(s){
      h+='<a class="mscard2" href="#/masriya/'+esc(s.h)+'"><b>'+esc(s.n)+'</b><span class="msa">'+esc(s.a)+'</span><span class="msd">'+esc(s.d)+'</span><span class="msc">'+esc(tr('ms_cnt',{n:fmt(s.c)}))+'</span></a>';
    });
    h+='</div>';
    if(d.all&&d.all.length){
      h+='<h2 class="sec">'+esc(tr('ms_all',{n:fmt(d.all.length)}))+'</h2><ol class="mslist msall">';
      d.all.forEach(function(c){
        h+='<li><a href="#/masriya/'+esc(c.h)+'"><span class="mst">'+esc(c.n)+'</span><span class="msc2">'+(c.c?fmt(c.c)+' '+esc(tr('ms_item')):'')+'</span></a></li>';
      });
      h+='</ol>';
    }
    h+='<h2 class="sec">'+esc(tr('ms_pubs'))+'</h2><div class="msgrid">';
    d.publishers.forEach(function(p){
      h+='<div class="mscard2"><b>'+esc(p.n)+'</b><span class="msd">'+esc(p.d)+'</span>'+
         '<span class="mslinks"><a class="btn ghost" href="'+esc(p.u)+'" target="_blank" rel="noopener">'+esc(tr('ms_off'))+'</a>'+
         (p.ab?'<a class="btn ghost" href="'+esc(p.ab)+'" target="_blank" rel="noopener">'+esc(tr('ms_about'))+'</a>':'')+'</span></div>';
    });
    h+='</div><p class="msnote">'+esc(tr('ms_note'))+'</p>';
    box.innerHTML=h;
  });
}
function seriesView(hid){
  if(!MS){msLoad(function(){render()});return}
  var s=(MS.series||[]).filter(function(x){return x.h===hid})[0];
  if(!s){
    var c=(MS.all||[]).filter(function(x){return x.h===hid})[0];
    if(!c)return notFound();
    s={h:c.h,n:c.n,a:'',d:'',c:c.c||0,u:c.u};
    nav('masriya');setTitle(c.n);
    main.innerHTML='<div class="page"><div class="crumb"><a href="#/">'+esc(tr('home'))+'</a> \u203a <a href="#/masriya">'+esc(tr('ms_t'))+'</a> \u203a '+esc(c.n)+'</div>'+
      '<h1 class="rdt">'+esc(c.n)+'</h1>'+
      (c.c?'<p class="mut">'+esc(fmt(c.c)+' '+tr('ms_item'))+'</p>':'')+
      '<p class="acts"><a class="btn" href="'+esc(c.u)+'" target="_blank" rel="noopener">'+esc(tr('ms_src'))+'</a></p>'+
      '<p class="msnote">'+esc(tr('ms_soon'))+'</p></div>';
    return;
  }
  nav('masriya');setTitle(s.n);
  var items=(MS.issues[hid]||[]);
  var h='<div class="crumb"><a href="#/">'+esc(tr('home'))+'</a> \u203a <a href="#/masriya">'+esc(tr('ms_t'))+'</a> \u203a '+esc(s.n)+'</div>'+
   '<h1 class="rdt">'+esc(s.n)+'</h1><p class="mut">'+esc(s.a)+' \u00b7 '+esc(tr('ms_cnt',{n:fmt((MS.issues[hid]||[]).length)}))+'</p><p>'+esc(s.d)+'</p>'+
   '<p class="acts"><a class="btn" href="'+esc(s.u)+'" target="_blank" rel="noopener">'+esc(tr('ms_src'))+'</a></p>'+
   '<h2 class="sec">'+esc(tr('ms_issues'))+' ('+fmt(items.length)+')</h2><ol class="mslist">';
  items.forEach(function(it){
    h+='<li><a href="'+esc(it.u)+'" target="_blank" rel="noopener"><span class="msn">'+fmt(it.n)+'</span><span class="mst">'+esc(it.t)+'</span></a></li>';
  });
  h+='</ol><p class="msnote">'+esc(tr('ms_note'))+'</p>';
  main.innerHTML='<div class="page">'+h+'</div>';
}
function savePos(){try{sessionStorage.setItem('mback',JSON.stringify({h:location.hash,y:window.scrollY,n:listState.n}))}catch(e){}}
function goBack(){try{var b=JSON.parse(sessionStorage.getItem('mback')||'null');if(b&&b.h){location.hash=b.h;return}}catch(e){}if(history.length>1)history.back();else go('#/')}
function readChrome(){try{if(document.querySelector('.rdtop'))return;
  var bar=document.createElement('div');bar.className='rdtop';
  var a1=document.createElement('a');a1.href='#';a1.textContent='\u21a9 \u0631\u062c\u0648\u0639 \u0644\u0644\u0645\u0643\u062a\u0628\u0629';a1.onclick=function(e){e.preventDefault();goBack()};
  var _t=document.querySelector('.rdt');var _sp=document.createElement('span');_sp.className='rdttl';_sp.textContent=_t?(_t.textContent||'').slice(0,40):'';bar.appendChild(_sp);
  document.documentElement.classList.add('rdmin');
  bar.appendChild(a1);main.insertBefore(bar,main.firstChild);
  var fab=document.createElement('a');fab.className='backfab';fab.href='#';fab.textContent='\u21a9 \u0631\u062c\u0648\u0639';fab.onclick=function(e){e.preventDefault();goBack()};
  document.body.appendChild(fab);
  var hf=document.createElement('a');hf.className='homefab';hf.href='#';hf.textContent='\u2302 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629';hf.style.cssText='position:fixed;inset-block-end:18px;inset-inline-end:18px;z-index:2147483000;background:#123a34;color:#fff;text-decoration:none;padding:0 18px;min-height:52px;display:inline-flex;align-items:center;border-radius:26px;font-weight:800;box-shadow:0 4px 16px #0006';hf.onclick=function(e){e.preventDefault();go('#/')};document.body.appendChild(hf);}catch(e){}}
/* فتح الرئيسية دايماً: رابط قديم على كتاب/قارئ يتحوّل للرئيسية مع زرار «أكمل من حيث وقفت» */
try{if(/^#\/(book|read)\//.test(location.hash||'')){window._resume=location.hash;history.replaceState(null,'',location.pathname+location.search+'#/');}}catch(e){}
function render(){
  if(stopBookAudio){stopBookAudio();stopBookAudio=null}
  if((location.hash||'').indexOf('#/read/')!==0){document.documentElement.classList.remove('rdfull');document.documentElement.classList.remove('rdmin');}
  var _hk=((location.hash||'').replace(/^#\/?/,'').split('/')[0]||'');
  var _headMode=!BOOKS.length&&HEAD.length>0&&(_hk===''||_hk==='book'||_hk==='read');
  if((!BOOKS.length&&!_headMode)||!(DICT.ttl||EN.ttl)){if(!document.getElementById('ssr'))main.innerHTML='<div class="empty">جارٍ التحميل…</div>';if(!window._rq){window._rq=1;var _tryN=0;(function again(){_tryN++;if(BOOKS.length&&(DICT.ttl||EN.ttl)){window._rq=0;try{render()}catch(e){}return}if(_tryN<60){setTimeout(again,300)}else{window._rq=0}})()}return}
  var h=location.hash||'#/',p=h.replace(/^#\/?/,'').split('/'),k=p[0]||'',a=decodeURIComponent(p.slice(1).join('/')||'');
  if(k==='book'||k==='read'){var _bb=BYID[a];if(_bb&&!_bb.d&&!_bb.r){ensureUrls(a,function(){render()});return}}
  if(k===''){if(window._ssrHome){if(document.getElementById('ssr')){nav('home');setTitle('')}else if(window._ssrHTML){main.innerHTML=window._ssrHTML;nav('home');setTitle('');try{bindHomeMore(document.getElementById('ssr'))}catch(e){}}else home()}else home()}else if(k==='cat')catView(a);else if(k==='search')search(a);else if(k==='book')book(a);
  else if(k==='read'){readView(a);readChrome()}else if(k==='authors')authorsIndex(a);else if(k==='author')authorView(a);else if(k==='discover')discoverView();else if(k==='install')installView();else if(k==='shelf')shelfView();else if(k==='libraries')libraries();else if(k==='sections')sections();else if(k==='other')otherView();else if(k==='rights')rights();else if(k==='about')about();else if(k==='report')report(a);else notFound();
  if(!window._keepScroll)window.scrollTo(0,0);
  if(k===''&&window._resume){try{var _rb=document.createElement('a');_rb.href=window._resume;_rb.textContent='\u25B6 \u0623\u0643\u0645\u0644 \u0645\u0646 \u062D\u064A\u062B \u0648\u0642\u0641\u062A';_rb.style.cssText='display:block;margin:10px auto 16px;max-width:340px;text-align:center;padding:14px 18px;border-radius:14px;background:#c9a227;color:#141414;font-weight:800;text-decoration:none';main.insertBefore(_rb,main.firstChild);}catch(e){}}
}
window.addEventListener('pagehide',function(){if(stopBookAudio){stopBookAudio();stopBookAudio=null}});
window.addEventListener('hashchange',function(){window._headHome=0;var b=null;try{b=JSON.parse(sessionStorage.getItem('mback')||'null')}catch(e){}if(b&&b.h===location.hash){listState.n=b.n||PAGE;window._keepScroll=true;render();setTimeout(function(){window.scrollTo(0,b.y||0);window._keepScroll=false},30);return}listState.n=PAGE;render()});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#/book/"],a[href^="#/read/"]');if(a)savePos()},true);
document.addEventListener('click',function(e){var b=e.target.closest('[data-rep]');if(b){e.preventDefault();go('#/report/'+b.getAttribute('data-rep'))}});
var t;document.getElementById('topSearch').addEventListener('submit',function(e){e.preventDefault();go('#/search/'+encodeURIComponent(q.value))});
q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){var v=q.value.trim();if(v)location.replace('#/search/'+encodeURIComponent(v));else if(location.hash.indexOf('#/search')===0)location.replace('#/')},180)});
var sizes=[18,20,22,16],si=0;
function applySize(){document.documentElement.style.setProperty('--fs',sizes[si%sizes.length]+'px')}applySize();

document.getElementById('lsel').onchange=function(){setLang(this.value)};
/* نبدأ تنزيل فهرس المكتبة وأغلفة الكتب بالتوازي مع ملفات اللغة — بدل ما يكونوا ورا بعض بالترتيب */
var _IDXP=null,_COVP=null;
_IDXP=null;/* تحسين أداء (٢٠ ديسمبر): فهرس المكتبة ٧١١ ك.ب ميتحمّلش في المسار الحرج — بيبدأ بعد أول رسم من books-head.json */
try{_COVP=getJSON('covers.json?v='+BUILD).catch(function(){return null})}catch(e){_COVP=null}
/* ملف صغير بأول شاشة: إحصاءات جاهزة + ٣٦٠ كتاب عشان الرئيسية تترسم قبل الفهرس الكبير */
try{if(document.getElementById('ssr')){window._ssrHome=1;window._ssrHTML=main.innerHTML;bindHomeMore(document.getElementById('ssr'))}}catch(e){}
var _HEADP=null;try{_HEADP=getJSON('books-head.json?v='+BUILD).catch(function(){return null})}catch(e){_HEADP=null}
getJSON('i18n/langs.json').then(function(l){LANGS=l;return setLang(pickLang())})
 .then(function(){return (_COVP||Promise.resolve(null)).then(function(a){COV={};(a||[]).forEach(function(i){COV[i]=1})}).catch(function(){COV={}}).then(function(){try{window.COVN=Object.keys(COV).length}catch(e){}try{if(BOOKS.length)render()}catch(e){}})})
 .then(function(){if(BOOKS.length||!_HEADP)return null;return _HEADP.then(function(h){if(!h||!h.books||!h.books.length)return;HS=h.stats||null;HCAT=h.cat||{};HEAD=expandIndex(h.books);HEAD.forEach(function(b){BYID[b.id]=b});if(!BOOKS.length)try{window._ssrHome=0;render()}catch(e){}}).catch(function(){})})
 .then(function(){return _IDXP||loadIndex()}).then(function(d){BOOKS=d;d.forEach(function(b){BYID[b.id]=b});buildGroups();
  (function(){
    var KEY='mhid_130',TTL=5*60*1000,now=Date.now(),cached=null,done=false;
    function paint(a){
      HIDDEN={ia_a128192:1,"ia_AAlexandrina-128192":1};
      if(a&&a.length){a.forEach(function(i){HIDDEN[i]=1})}
      /* لو الرئيسية اترسمت من الملف الصغير، سيبها زي ما هي عشان مفيش قفزة — الفهرس الكبير جاهز للتنقل */
      if(window._headHome&&(location.hash||'')===''){try{refreshCatalog()}catch(e){}}else{window._ssrHome=0;render();refreshCatalog()}
      try{var _rh=location.hash||'';if(_rh.indexOf('#/read/')===0&&!document.getElementById('pdfv')){var _rid=decodeURIComponent(_rh.replace(/^#\/read\//,'').split('?')[0]);if(_rid)readView(_rid)}}catch(e){}
    }
    try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);if(o&&o.t&&now-o.t<TTL&&Array.isArray(o.v))cached=o.v}}catch(e){}
    if(cached){paint(cached);done=true}
    fetch('hidden.json?v='+BUILD,{cache:'no-store'}).then(function(r){return r.json()}).then(function(a){
      done=true;
      try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),v:a||[]}))}catch(e){}
      paint(a||[]);
    }).catch(function(){if(!done){done=true;paint(cached||[])}});
    setTimeout(function(){if(!done){done=true;paint(cached||[])}},2500);
  })()})
 .catch(function(){
   var msg='\u062a\u0639\u0630\u0651\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0643\u062a\u0628\u0629. \u062d\u0627\u0648\u0644 \u062a\u0627\u0646\u064a.';
   main.innerHTML='<div class="empty"><p style="padding:2rem 1rem;font-size:1.05rem">'+msg+'</p><p style="text-align:center"><button class="btn" type="button" onclick="location.reload()">\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629</button></p></div>';
 });
if(!NATIVE&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
})();

/* ---------- التثبيت على الشاشة + عدّادات الزيارات والتحميلات ---------- */
(function(){
  var CNT='https://sami-counters.samisaleh875.workers.dev';
  var inst=document.getElementById('inst'),deferred=null;
  /* وضع المالك: ?owner=1 مرة واحدة على الجهاز يوقف العد على الجهاز ده */
  var OWN=false;
  try{
    if(/[?&]owner=1\b/.test(location.search))localStorage.setItem('mowner','1');
    OWN=localStorage.getItem('mowner')==='1';
    if(/[?&]internal=1\b/.test(location.search))localStorage.setItem('minternal','1');
    if(/[?&]internal=0\b/.test(location.search))localStorage.removeItem('minternal');
  }catch(e){}
  function ping(t,f,v){
    if(OWN)return;
    try{if(/[?&]nocount=1\b/.test(location.search))return;if(localStorage.getItem('minternal')==='1')return}catch(e){}
    try{
      var u=CNT+'/api/count?site=miraj&hit=1'+(t==='dl'?'&type=download':'');
      fetch(u,{keepalive:true,mode:'cors',cache:'no-store'}).catch(function(){});
    }catch(e){}
  }
  var standalone=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
  if(inst&&!standalone)inst.hidden=false;
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;if(inst)inst.hidden=false});
  var counted=false;
  function countInstall(){if(counted)return;counted=true;ping('dl','web-install','1')}
  window.addEventListener('appinstalled',function(){countInstall();if(inst)inst.hidden=true});
  if(inst)inst.onclick=function(){location.hash='#/install'};
  try{var d=new Date(),today=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(localStorage.getItem('mvisit_day')!==today){localStorage.setItem('mvisit_day',today);ping('visit','page','')}}catch(e){}
  document.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('a[href]'):null;if(!a)return;
    var h=a.getAttribute('href')||'';
    if(/\.pdf($|\?)|\.epub($|\?)|downloads\.hindawi\.org|archive\.org\/download|gutenberg\.org\/cache/.test(h))ping('dl','book','');
  },true);
})();

/* ---------- المشاركة ---------- */
(function(){
  var btn=document.getElementById('shr'),sheet=document.getElementById('shm');
  if(!btn||!sheet)return;
  function T(k,p){
    var f=window.MIRAJ_TR;
    if(f)return f(k,p);
    var s=k;if(p)for(var x in p)s=s.split('{'+x+'}').join(p[x]);return s;
  }
  var toast=null;
  function say(msg){
    if(!toast){toast=document.createElement('div');toast.className='shtoast';document.body.appendChild(toast)}
    toast.textContent=msg;toast.hidden=false;
    clearTimeout(toast._t);toast._t=setTimeout(function(){if(toast)toast.hidden=true},2200);
  }
  function link(){
    var h=location.hash||'',m=h.match(/^#\/(book|read|author|cat)\/([^/?#]+)$/);
    if(m)return 'https://miraj-7ng.pages.dev/'+(m[1]==='read'?'book':m[1])+'/'+m[2];
    if(h==='#/'||h==='#')return 'https://miraj-7ng.pages.dev/';
    return 'https://miraj-7ng.pages.dev'+(h?'/'+h:location.pathname);
  }
  function bookTitle(){
    var t=document.title||'',b=T('bname');
    var i=t.indexOf('| '+b);
    if(i>0){var p=t.slice(0,i).trim();if(p&&p!==b)return p}
    return '';
  }
  function shareText(){
    var t=bookTitle();
    return t?T('shtxtb',{t:t}):T('shtxt');
  }
  function enc(s){return encodeURIComponent(s)}
  function fill(){
    document.getElementById('shmt').textContent=T('sht');
    var nat=document.getElementById('shnat');
    if(navigator.share){nat.hidden=false;nat.textContent=T('shnat')}else{nat.hidden=true}
    document.getElementById('shwa').textContent=T('shwa');
    document.getElementById('shtg').textContent=T('shtg');
    document.getElementById('shfb').textContent=T('shfb');
    document.getElementById('shx2').textContent=T('shx');
    document.getElementById('shcp').textContent=T('shcp');
    document.getElementById('shcl').textContent=T('shclose');
    var u=enc(link()),x=enc(shareText());
    document.getElementById('shwa').href='https://wa.me/?text='+enc(shareText()+' '+link());
    document.getElementById('shtg').href='https://t.me/share/url?url='+u+'&text='+x;
    document.getElementById('shfb').href='https://www.facebook.com/sharer/sharer.php?u='+u;
    document.getElementById('shx2').href='https://twitter.com/intent/tweet?url='+u+'&text='+x;
  }
  function closeOthers(){
    var cp=document.getElementById('sc-colorpanel');if(cp)cp.classList.remove('on');
    var ix=document.querySelector('.si-sheet .si-x');if(ix)ix.click();
  }
  function open(){closeOthers();fill();sheet.hidden=false}
  window.addEventListener('miraj:lang',function(){if(!sheet.hidden)fill()});
  function close(){sheet.hidden=true}
  function copy(){
    var u=link(),ok=function(){say(T('shcpd'))};
    function legacy(){
      var i=document.createElement('input');i.value=u;i.setAttribute('readonly','');
      i.style.position='fixed';i.style.top='-1000px';document.body.appendChild(i);i.select();
      var done=false;try{done=document.execCommand('copy')}catch(e){done=false}
      i.remove();
      if(done)ok();else prompt(T('shcp'),u);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(ok,legacy)}else legacy();
  }
  btn.onclick=function(e){e.preventDefault();open()};
  document.getElementById('shcp').onclick=copy;
  document.getElementById('shcl').onclick=close;
  document.getElementById('shnat').onclick=function(){
    if(navigator.share){navigator.share({title:T('bname'),text:shareText(),url:link()}).then(close,function(){})}
  };
  sheet.addEventListener('click',function(e){if(e.target===sheet)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sheet.hidden)close()});
  ['shwa','shtg','shfb','shx2'].forEach(function(id){
    document.getElementById(id).addEventListener('click',function(){setTimeout(close,150)});
  });
  /* لوحة واحدة في المرة: ألوان الموقع أو التثبيت تقفل شيت المشاركة */
  (function watchPanels(){
    var cp=document.getElementById('sc-colorpanel');
    if(cp){new MutationObserver(function(){if(cp.classList.contains('on')&&!sheet.hidden)close()}).observe(cp,{attributes:true,attributeFilter:['class']});return}
    setTimeout(watchPanels,400);
  })();
  new MutationObserver(function(){
    if(!sheet.hidden&&document.querySelector('.si-sheet'))close();
  }).observe(document.body,{childList:true});
})();





/* === reader gestures + word lookup (preview) === */
(function(){
  function inReader(){return !!document.getElementById('rpnum')}
  function nav(dir){var b=document.getElementById(dir>0?'rnext':'rprev');if(b&&!b.disabled){b.click();return true}return false}
  document.addEventListener('keydown',function(e){
    if(!inReader())return;
    if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
    if(e.key==='ArrowLeft'){nav(1)}
    else if(e.key==='ArrowRight'){nav(-1)}
    else if(e.key==='PageDown'){nav(1)}
    else if(e.key==='PageUp'){nav(-1)}
  });
  var sx=null,sy=null;
  document.addEventListener('touchstart',function(e){
    if(!inReader()||e.touches.length!==1)return;
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;
  },{passive:true});
  document.addEventListener('touchend',function(e){
    if(sx===null||!inReader())return;
    var dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
    sx=null;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){nav(dx<0?1:-1)}
  },{passive:true});
  document.addEventListener('click',function(e){
    if(!inReader())return;
    var a=e.target.closest&&e.target.closest('#pdfv, .pdfv, iframe'); if(!a)return;
    var r=a.getBoundingClientRect(); var x=e.clientX-r.left;
    if(x>r.width*0.72){nav(1)} else if(x<r.width*0.28){nav(-1)}
  },true);
  var btn=null;
  function hideBtn(){if(btn){btn.remove();btn=null}}
  document.addEventListener('selectionchange',function(){
    if(!inReader()){hideBtn();return}
    var sel=window.getSelection();var t=sel&&sel.toString?sel.toString().trim():'';
    if(!t||t.length>60){hideBtn();return}
    if(btn)return;
    btn=document.createElement('button');
    btn.type='button';btn.textContent='معنى الكلمة';
    btn.style.cssText='position:fixed;z-index:9999;inset-inline-start:50%;transform:translateX(-50%);bottom:14px;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid rgba(0,0,0,.15);background:#123c4a;color:#fff;font:inherit;font-size:15px;cursor:pointer';
    btn.onclick=function(){
      var q=encodeURIComponent('معنى كلمة '+t);
      window.open('https://www.google.com/search?q='+q,'_blank','noopener');
      hideBtn();
    };
    document.body.appendChild(btn);
    setTimeout(hideBtn,9000);
  });
})();

/* ٢٦ ديسمبر ٢٠٢٦ — أيقونة البحث كانت راكبة على النص (left بيكسب على right).
   إصلاح بالستايل المباشر (important) عشان يغلب أي ورقة بتتحمّل بعده. */
(function () {
  function fixSearch() {
    var q = document.getElementById('q');
    var btn = document.querySelector('form.tsearch button[aria-label="ابحث"]');
    if (!q || !btn) return false;
    q.style.setProperty('padding-inline-end', '44px', 'important');
    q.style.setProperty('padding-right', '44px', 'important');
    btn.style.setProperty('left', 'auto', 'important');
    btn.style.setProperty('right', '6px', 'important');
    btn.style.setProperty('inset-inline-start', 'auto', 'important');
    btn.style.setProperty('inset-inline-end', '6px', 'important');
    btn.style.setProperty('position', 'absolute', 'important');
    btn.style.setProperty('top', '50%', 'important');
    btn.style.setProperty('transform', 'translateY(-50%)', 'important');
    return true;
  }
  fixSearch();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fixSearch);
  var n = 0;
  var t = setInterval(function () { if (fixSearch() || ++n > 40) clearInterval(t); }, 250);
})();
