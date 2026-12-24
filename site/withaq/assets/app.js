/* وِثاق — منطق العرض المشترك (يدعم تعدد اللغات) */
(function(){
'use strict';
var DOCS = window.WITHAQ_DOCS, CATS = window.WITHAQ_CATS;
var L = window.WITHAQ_LANG || {};
var UI = L.ui || {};
var TR = L.docs || {};
var LC = L.cats || {};

function dropUntranslated(){
  if(!L.code || L.code === 'ar') return;
  var before=DOCS.length;
  for(var i=DOCS.length-1;i>=0;i--){ var k=DOCS[i].id; if(!(TR[k] && TR[k].t)) DOCS.splice(i,1); }
  if(DOCS.length === before) return;
  var f=document.querySelector('footer');
  if(f && !document.getElementById('tr-note')){
    var el=document.createElement('p'); el.id='tr-note';
    el.style.cssText='font-size:13px;opacity:.7;margin:14px auto 0;max-width:900px;padding:0 16px';
    el.textContent='More films are being translated.';
    f.parentNode.insertBefore(el,f);
  }
}
function t(k, fb){ return (UI[k] !== undefined && UI[k] !== null) ? UI[k] : fb; }
function docTitle(d){ return (TR[d.id] && TR[d.id].t) || d.title; }
function docDesc(d){ return (TR[d.id] && TR[d.id].d) || d.desc; }
function catName(c){ return (LC[c.slug] && LC[c.slug].name) || c.name; }
function catBlurb(c){ return (LC[c.slug] && LC[c.slug].blurb) || c.blurb; }
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function arNum(v){var s=String(v);if(L.code&&L.code!=='ar')return s;return s.replace(/[0-9]/g,function(d){return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.charAt(d);});}
function catOf(d){return window.WITHAQ_CAT(d.cat);}
function dur(d){ return L.dur ? L.dur(d) : window.WITHAQ_DUR(d); }
function thumb(d){return window.WITHAQ_THUMB(d);}
function srcName(s){ return L.srcName ? L.srcName(s) : s; }
function watchUrl(d){return window.WITHAQ_SRC_URL(d);}
function nfmt(n){ return String(n); }

function cardHtml(d){
  var c = catOf(d);
  var href = d.lib ? ('library.html?v='+encodeURIComponent(d.yt)) : ('documentary.html?id='+encodeURIComponent(d.id));
  var dd = docDesc(d) || '';
  return '<a class="card" href="'+href+'">'
    + '<div class="thumb"><img loading="lazy" src="'+thumb(d)+'" alt="'+esc(docTitle(d))+'">'
    + '<span class="dur">'+dur(d)+'</span>'
    + '<span class="play"><span>▶</span></span></div>'
    + '<div class="body"><span class="cat">'+c.icon+' '+esc(catName(c))+'</span>'
    + '<h3>'+esc(docTitle(d))+'</h3>'
    + (dd ? '<p class="desc">'+esc(dd)+'</p>' : '')
    + '<span class="src">📺 '+esc(srcName(d.src))+'</span></div></a>';
}
function renderGrid(el, list){
  el.innerHTML = list.map(cardHtml).join('') || '<div class="no-results"><span class="big">🕯️</span>'+esc(t('no_results','لا توجد نتائج هنا بعد.'))+'</div>';
}

function initNav(){
  var tg = document.querySelector('.nav-toggle'), n = document.querySelector('.main-nav');
  if(tg && n){ tg.addEventListener('click', function(){ n.classList.toggle('open'); }); }
  var cur = document.body.getAttribute('data-page');
  document.querySelectorAll('.main-nav a').forEach(function(a){
    if(a.getAttribute('data-nav') === cur) a.classList.add('active');
  });
  var sel = document.querySelector('.lang-select');
  if(sel){ sel.addEventListener('change', function(){ window.WQSETLANG(sel.value); }); }
}

function initHome(){
  var feat = document.getElementById('featured-grid');
  if(feat) renderGrid(feat, DOCS.filter(function(d){return d.featured;}).slice(0,6));
  var latest = document.getElementById('latest-grid');
  if(latest) renderGrid(latest, DOCS.slice(-8).reverse());
  var cg = document.getElementById('cats-grid');
  if(cg){
    cg.innerHTML = CATS.map(function(c){
      var n = DOCS.filter(function(d){return d.cat===c.slug;}).length;
      return '<a class="cat-card" href="documentaries.html?cat='+c.slug+'">'
        + '<span class="icon">'+c.icon+'</span><h3>'+esc(catName(c))+'</h3><p>'+esc(catBlurb(c))+'</p>'
        + '<span class="count">'+arNum(n)+' '+esc(t('docs_count_many','وثائقيات'))+' ←</span></a>';
    }).join('');
  }
  var st = document.getElementById('stats-row');
  if(st){
    var ALLS = window.WQ_ALL || DOCS;
    var ST = window.WQ_STATS;
    var totalMin = ALLS.reduce(function(s,d){return s+(d.mins||0);},0);
    var hours = ST ? ST.hours : Math.round(totalMin/60);
    var chans = {}, i2;
    for(i2=0;i2<ALLS.length;i2++){ if(ALLS[i2].src) chans[ALLS[i2].src]=1; }
    var nch = ST ? ST.channels : Object.keys(chans).length;
    var ntot = ST ? ST.n : ALLS.length;
    var pct = (L.code && L.code !== 'ar') ? '100%' : '\u0661\u0660\u0660\u066A';
    st.innerHTML = '<div class="stat"><b>'+arNum(ntot)+'</b><span>'+esc(t('stat_docs','وثائقي كامل'))+'</span></div>'
      + '<div class="stat"><b>'+arNum(hours)+'</b><span>'+esc(t('stat_hours','ساعة مشاهدة'))+'</span></div>'
      + '<div class="stat"><b>'+arNum(nch)+'</b><span>'+esc(t('stat_channels','قناة رسمية'))+'</span></div>'
      + '<div class="stat"><b>'+arNum(CATS.length)+'</b><span>'+esc(t('stat_cats','تصنيفات'))+'</span></div>'
      + '<div class="stat"><b>'+pct+'</b><span>'+esc(t('stat_free','مجاني وقانوني'))+'</span></div>';
  }
}

function sortDocs(list, mode){
  var a = list.slice();
  if(mode === 'oldest') return a.reverse();
  if(mode === 'longest') return a.sort(function(x,y){return y.mins - x.mins;});
  if(mode === 'shortest') return a.sort(function(x,y){return x.mins - y.mins;});
  if(mode === 'az') return a.sort(function(x,y){return String(docTitle(x)).localeCompare(String(docTitle(y)));});
  return a.reverse(); /* newest first: data order runs oldest -> newest */
}
function durMatch(d, f){
  if(f === 'short') return d.mins < 30;
  if(f === 'mid')   return d.mins >= 30 && d.mins <= 60;
  if(f === 'long')  return d.mins > 60;
  return true;
}
function loadMoreBtn(el, remaining){
  el.innerHTML = '<button class="btn btn-ghost load-more" type="button">'+esc(t('load_more','تحميل المزيد'))+' ('+remaining+')</button>';
  return el.querySelector('.load-more');
}
function initList(){
  var chipsEl = document.getElementById('cat-chips'), grid = document.getElementById('all-grid'), info = document.getElementById('list-info');
  if(!grid) return;
  var PAGE = 24;
  var params = new URLSearchParams(location.search);
  var st = {cat: params.get('cat') || 'all', sort: params.get('sort') || 'newest', dur: params.get('dur') || 'all', shown: PAGE};
  var moreEl = document.querySelector('.load-more-wrap');
  if(!moreEl){ moreEl = document.createElement('div'); moreEl.className = 'load-more-wrap';
    grid.parentNode.insertBefore(moreEl, grid.nextSibling); }

  var ctl = document.querySelector('.controls');
  var firstBuild = !ctl;
  if(firstBuild){ ctl = document.createElement('div'); ctl.className = 'controls'; }
  if(firstBuild) ctl.innerHTML =
      '<label class="ctl"><span>'+esc(t('sort_by','الترتيب'))+'</span>'
    + '<select id="sort-select">'
    + '<option value="newest">'+esc(t('sort_newest','الأحدث'))+'</option>'
    + '<option value="oldest">'+esc(t('sort_oldest','الأقدم'))+'</option>'
    + '<option value="longest">'+esc(t('sort_longest','الأطول'))+'</option>'
    + '<option value="shortest">'+esc(t('sort_shortest','الأقصر'))+'</option>'
    + '<option value="az">'+esc(t('sort_az','أبجديًا'))+'</option>'
    + '</select></label>'
    + '<label class="ctl"><span>'+esc(t('filter_dur','المدة'))+'</span>'
    + '<select id="dur-select">'
    + '<option value="all">'+esc(t('dur_all','كل المدد'))+'</option>'
    + '<option value="short">'+esc(t('dur_short','أقل من 30 دقيقة'))+'</option>'
    + '<option value="mid">'+esc(t('dur_mid','30 – 60 دقيقة'))+'</option>'
    + '<option value="long">'+esc(t('dur_long','أكثر من ساعة'))+'</option>'
    + '</select></label>';
  var anchor = chipsEl || grid;
  if(firstBuild) anchor.parentNode.insertBefore(ctl, anchor);
  var sortSel = ctl.querySelector('#sort-select'), durSel = ctl.querySelector('#dur-select');
  sortSel.value = st.sort; durSel.value = st.dur;

  function url(){
    var q = [];
    if(st.cat !== 'all') q.push('cat='+encodeURIComponent(st.cat));
    if(st.sort !== 'newest') q.push('sort='+encodeURIComponent(st.sort));
    if(st.dur !== 'all') q.push('dur='+encodeURIComponent(st.dur));
    return 'documentaries.html' + (q.length ? '?'+q.join('&') : '');
  }
  function full(){
    var list = st.cat === 'all' ? DOCS.slice() : DOCS.filter(function(d){return d.cat === st.cat;});
    list = list.filter(function(d){ return durMatch(d, st.dur); });
    return sortDocs(list, st.sort);
  }
  function paint(){
    var list = full(), part = list.slice(0, st.shown);
    renderGrid(grid, part);
    if(info){
      var c = st.cat === 'all' ? null : catOf(st.cat);
      var word = list.length === 1 ? t('docs_count_one','وثائقي') : t('docs_count_many','وثائقيات');
      var head = c ? (t('cat_label','تصنيف')+': '+catName(c)) : t('docs_all','كل الوثائقيات');
      info.textContent = head + ' — ' + list.length + ' ' + word;
    }
    moreEl.innerHTML = '';
    if(list.length > st.shown){
      var b = loadMoreBtn(moreEl, list.length - st.shown);
      if(b) b.addEventListener('click', function(){ st.shown += PAGE; paint(); });
    }
  }
  function draw(){
    st.shown = PAGE;
    paint();
    if(chipsEl){
      var html = '<button class="chip'+(st.cat==='all'?' active':'')+'" data-cat="all">'+esc(t('all','الكل'))+'</button>';
      html += CATS.map(function(c){
        return '<button class="chip'+(st.cat===c.slug?' active':'')+'" data-cat="'+c.slug+'">'+c.icon+' '+esc(catName(c))+'</button>';
      }).join('');
      chipsEl.innerHTML = html;
      chipsEl.querySelectorAll('.chip').forEach(function(ch){
        ch.addEventListener('click', function(){
          st.cat = ch.getAttribute('data-cat');
          history.replaceState(null,'',url());
          draw();
          grid.scrollIntoView({behavior:'smooth', block:'start'});
        });
      });
    }
  }
  if(firstBuild){
    sortSel.addEventListener('change', function(){ st.sort = sortSel.value; history.replaceState(null,'',url()); draw(); });
    durSel.addEventListener('change', function(){ st.dur = durSel.value; history.replaceState(null,'',url()); draw(); });
  }
  draw();
}

function initCats(){
  var cg = document.getElementById('cats-page-grid');
  if(!cg) return;
  cg.innerHTML = CATS.map(function(c){
    var list = DOCS.filter(function(d){return d.cat===c.slug;});
    var mins = list.reduce(function(s,d){return s+d.mins;},0);
    return '<a class="cat-card" href="documentaries.html?cat='+c.slug+'">'
      + '<span class="icon">'+c.icon+'</span><h3>'+esc(catName(c))+'</h3><p>'+esc(catBlurb(c))+'</p>'
      + '<span class="count">'+list.length+' '+esc(t('docs_count_many','وثائقيات'))+' · ~'+Math.round(mins/60)+' '+esc(t('hours_short','ساعة'))+' ←</span></a>';
  }).join('');
}

function initDoc(){
  var box = document.getElementById('doc-page');
  if(!box) return;
  var id = new URLSearchParams(location.search).get('id');
  var d = DOCS.find(function(x){return x.id===id;});
  if(!d){
    box.innerHTML = '<div class="no-results"><span class="big">🕯️</span>'+esc(t('doc_missing','هذا الوثائقي غير موجود.'))+'<br><br><a class="btn btn-gold" href="documentaries.html">'+esc(t('docs_all','تصفح كل الوثائقيات'))+'</a></div>';
    return;
  }
  var c = catOf(d);
  document.title = docTitle(d) + ' | ' + (L.brand || 'وِثاق');
  var can = document.querySelector('link[rel="canonical"]');
  if (can) can.href = location.origin + location.pathname + '?id=' + encodeURIComponent(d.id);
  var related = DOCS.filter(function(x){return x.cat===d.cat && x.id!==d.id;}).slice(0,4);
  box.innerHTML =
    '<a class="btn btn-ghost btn-back" href="documentaries.html?cat='+d.cat+'">→ '+esc(t('back_to_cat','عودة إلى'))+' '+esc(catName(c))+'</a>'
    + '<div class="player-box" style="margin-top:18px"><iframe src="https://www.youtube-nocookie.com/embed/'+d.yt+'?rel=0&enablejsapi=1&origin='+encodeURIComponent(location.origin)+'" title="'+esc(docTitle(d))+'" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>'
    + '<div class="doc-meta">'
    + '<div class="meta-row"><span class="meta-tag gold">'+c.icon+' '+esc(catName(c))+'</span><span class="meta-tag">⏱️ '+dur(d)+'</span><span class="meta-tag">📺 '+esc(srcName(d.src))+'</span></div>'
    + '<h1>'+esc(docTitle(d))+'</h1>'
    + '<div class="doc-desc">'+esc(docDesc(d))+'</div>'
    + '<div class="doc-actions"><a class="btn btn-gold" href="'+watchUrl(d)+'" target="_blank" rel="noopener">'+esc(t('watch_yt','المشاهدة على يوتيوب'))+' ↗</a>'
    + '<a class="btn btn-ghost" href="search.html">'+esc(t('find_other','ابحث عن وثائقي آخر'))+'</a></div>'
    + '</div>'
    + (related.length ? '<div class="section"><div class="section-head"><h2>'+esc(t('related','وثائقيات مشابهة'))+'</h2></div><div class="grid">'+related.map(cardHtml).join('')+'</div></div>' : '');
}

function initSearch(){
  var inp = document.getElementById('search-input'), grid = document.getElementById('search-grid'), info = document.getElementById('results-info');
  if(!inp || !grid) return;
  var PAGE = 24, shown = PAGE, current = [];
  var moreEl = document.createElement('div'); moreEl.className = 'load-more-wrap';
  grid.parentNode.insertBefore(moreEl, grid.nextSibling);
  function norm(s){return String(s).toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ً-ٟـ]/g,'');}
  function paint(){
    renderGrid(grid, current.slice(0, shown));
    moreEl.innerHTML = '';
    if(current.length > shown){
      var b = loadMoreBtn(moreEl, current.length - shown);
      if(b) b.addEventListener('click', function(){ shown += PAGE; paint(); });
    }
  }
  var ALLS = window.WQ_ALL || DOCS;
  function run(q){
    q = norm(q.trim());
    shown = PAGE;
    if(!q){ current = []; grid.innerHTML=''; moreEl.innerHTML=''; info.textContent = t('search_empty','اكتب كلمة للبحث في '+ALLS.length+' وثائقيًا: العنوان أو الوصف أو التصنيف.'); return; }
    current = ALLS.filter(function(d){
      var c = catOf(d);
      return norm(docTitle(d)).indexOf(q)>-1 || norm(docDesc(d)).indexOf(q)>-1
        || norm(catName(c)).indexOf(q)>-1 || norm(d.src).indexOf(q)>-1 || norm(srcName(d.src)).indexOf(q)>-1
        || norm(d.title).indexOf(q)>-1 || norm(d.desc).indexOf(q)>-1;
    });
    if(!current.length){
      grid.innerHTML = '<div class="no-results"><span class="big">🔍</span>'+esc(t('search_none','لا نتائج عن بحثك.'))+'</div>';
      moreEl.innerHTML=''; info.textContent = '';
      return;
    }
    paint();
    info.textContent = t('search_found','وجدنا '+current.length+' نتيجة عن «'+q+'»').replace('{n}', current.length).replace('{q}', q);
  }
  inp.addEventListener('input', function(){ run(inp.value); });
  var q0 = new URLSearchParams(location.search).get('q');
  if(q0){ inp.value = q0; }
  run(inp.value);
}

function renderAll(){ dropUntranslated(); initHome(); initList(); initCats(); initDoc(); initSearch(); }
document.addEventListener('DOMContentLoaded', function(){
  initNav();
  /* الكروت الثابتة في الـHTML تفضل ظاهرة لحد ما البيانات توصل — بدل حالة «لا توجد نتائج» الفاضية */
  if((window.WITHAQ_DOCS || []).length){ try{ renderAll(); }catch(e){} }
});
/* إعادة الرسم بعد وصول بقية المحتوى (تحميل عند الطلب) */
window.__withaqReinit = function(){ try{ renderAll(); }catch(e){} };

})();

/* مزامنة النصوص التي تعتمد على عدد التصنيفات */
(function(){
  function syncCatsSub(){
    var s = document.getElementById('cats-sub');
    if(!s) return;
    var L = window.WITHAQ_LANG || {}, UI = L.ui || {};
    var n = (window.WITHAQ_CATS || []).length;
    if(UI.cats_page_sub){ s.textContent = UI.cats_page_sub; return; }
    var w = (n >= 3 && n <= 10) ? (n + ' أبواب') : (n + ' بابا');
    s.textContent = w + ' تغطي خريطة المعرفة الوثائقية.';
  }
  if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', syncCatsSub); } else { syncCatsSub(); }
})();