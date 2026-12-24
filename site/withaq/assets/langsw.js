/* وِثاق — مبدّل اللغة: قائمة واضحة، وحفظ الاختيار */
(function(){
'use strict';
var KEY = 'withaq_lang';
var CODES = ['en','fr','es','de','tr','ur','id','ru'];
var SUPPORTED = ['ar','en']; /* اللي معلن = اللي موجود */
var CUR = (window.WITHAQ_LANG && window.WITHAQ_LANG.code) || 'ar';
var CUR_LABEL = (window.WITHAQ_LANG && window.WITHAQ_LANG.label) || 'العربية';

function segs(){
  var s = location.pathname.split('/').filter(Boolean);
  if(s.length && CODES.indexOf(s[0]) !== -1) s.shift();
  if(s.length && s[s.length-1] === 'index.html') s.pop();
  return s;
}

function pathFor(code){
  var s = segs();
  var rest = s.join('/');
  var out;
  if(code === 'ar'){ out = '/' + rest; }
  else { out = '/' + code + (rest ? '/' + rest : '/'); }
  if(out !== '/' && out.charAt(out.length-1) === '/') out = out.slice(0, -1);
  return out + (location.search || '') + (location.hash || '');
}

function apply(code){
  try{ localStorage.setItem(KEY, code); }catch(e){}
  var to = pathFor(code);
  if(to !== location.pathname + location.search + location.hash){ location.href = to; }
}
window.WQSETLANG = apply;

function init(){
  var box = document.querySelector('.lang-switch');
  var btn = box && box.querySelector('.lang-btn');
  var menu = box && box.querySelector('.lang-menu');
  var label = box && box.querySelector('.lang-current');

  if(label){ label.textContent = CUR_LABEL; }

  /* كل لينكات اللغة تتحسب من الصفحة الحالية، فاللينك يفضل هو نفسه بعد التبديل */
  var HAVE = {
    ar: { library: 1, series: 1, sources: 1, top: 1, suggest: 1, archive: 1, app: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, tools: 1, documentary: 1 },
    en: { library: 1, series: 1, sources: 1, top: 1, suggest: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, tools: 1, documentary: 1 },
    fr: { library: 1, series: 1, sources: 1, suggest: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, documentary: 1 }, es: { library: 1, series: 1, sources: 1, suggest: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, documentary: 1 }, de: { library: 1, series: 1, sources: 1, suggest: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, documentary: 1 }, tr: { library: 1, series: 1, sources: 1, suggest: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, documentary: 1 }, ur: { library: 1, series: 1, sources: 1, suggest: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, documentary: 1 }, id: { library: 1, series: 1, sources: 1, suggest: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, documentary: 1 }, ru: { library: 1, series: 1, sources: 1, suggest: 1, documentaries: 1, categories: 1, search: 1, 'my-list': 1, about: 1, terms: 1, privacy: 1, documentary: 1 }
  };
  try {
    var here = (segs()[0] || 'index').replace(/\.html$/, '');
    var links = document.querySelectorAll('.lang-menu a[hreflang]');
    for (var li = 0; li < links.length; li++) {
      var code = links[li].getAttribute('hreflang');
      if (SUPPORTED.indexOf(code) === -1) { links[li].style.display = 'none'; continue; }
      if (code === CUR) { links[li].setAttribute('href', location.pathname + location.search); continue; }
      var have = HAVE[code] || {};
      var target = (code === 'ar') ? pathFor('ar') : (have[here] ? pathFor(code) : ('/' + code + '/'));
      links[li].setAttribute('href', target);
    }
  } catch (e) {}

  if(btn && menu){
    /* نلف القائمة في صندوق فيه أسهم فوق وتحت، والسكرول جواه */
    var pop = document.createElement('div');
    pop.className = 'lang-pop';
    var up = document.createElement('button');
    up.type = 'button'; up.className = 'lm-arrow'; up.setAttribute('aria-label', 'فوق');
    up.innerHTML = '&#9650;';
    var dn = document.createElement('button');
    dn.type = 'button'; dn.className = 'lm-arrow'; dn.setAttribute('aria-label', 'تحت');
    dn.innerHTML = '&#9660;';
    menu.parentNode.insertBefore(pop, menu);
    pop.appendChild(up); pop.appendChild(menu); pop.appendChild(dn);
    if(btn.parentNode){ btn.setAttribute('aria-expanded','false'); }

    var isMobile = function(){ return window.matchMedia && window.matchMedia('(max-width:760px)').matches; };

    var checkScroll = function(){
      var can = menu.scrollHeight - menu.clientHeight > 4;
      pop.classList.toggle('scrollable', can);
      up.disabled = !can; dn.disabled = !can;
    };

    var place = function(){
      if(isMobile()){
        pop.style.position=''; pop.style.left=''; pop.style.top=''; pop.style.right='';
        pop.style.bottom=''; pop.style.width=''; pop.style.maxHeight='';
        menu.style.maxHeight='';
        var pr = pop.getBoundingClientRect();
        var room = window.innerHeight - pr.top - 24;
        menu.style.maxHeight = Math.max(120, Math.min(420, room - 74)) + 'px';
        checkScroll(); return;
      }
      var r = btn.getBoundingClientRect();
      var vw = window.innerWidth, vh = window.innerHeight;
      var w = Math.min(260, vw - 16);
      var rtl = (document.documentElement.getAttribute('dir') || 'rtl') === 'rtl';
      var left;
      if(rtl){
        left = r.right - w;                 /* حاذي حرف القايمة مع حرف الزرار */
        if(left < 8) left = r.left;         /* لو خرج من الشمال، حاذيه مع بداية الزرار */
      } else {
        left = r.left;
        if(left + w > vw - 8) left = r.right - w;
      }
      left = Math.max(8, Math.min(left, vw - w - 8));
      var below = vh - r.bottom - 16, above = r.top - 16;
      var openUp = below < 200 && above > below;
      var avail = Math.max(150, Math.min(500, openUp ? above : below));
      pop.style.position = 'fixed';
      pop.style.width = w + 'px';
      pop.style.minWidth = '0';
      pop.style.left = left + 'px';
      pop.style.right = 'auto';
      pop.style.maxHeight = avail + 'px';
      if(openUp){ pop.style.top = 'auto'; pop.style.bottom = (vh - r.top + 8) + 'px'; }
      else { pop.style.bottom = 'auto'; pop.style.top = (r.bottom + 8) + 'px'; }
      menu.style.maxHeight = avail + 'px';
      checkScroll();
      if(pop.classList.contains('scrollable')){ menu.style.maxHeight = Math.max(120, avail - 76) + 'px'; }
    };

    var setOpen = function(open){
      if(open){ pop.classList.add('open'); place(); }
      else { pop.classList.remove('open'); }
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    var isOpen = function(){ return pop.classList.contains('open'); };

    btn.addEventListener('click', function(e){
      e.stopPropagation();
      setOpen(!isOpen());
    });
    var step = function(dir){
      menu.scrollTop = menu.scrollTop + dir * Math.max(80, Math.round(menu.clientHeight * 0.8));
      checkScroll();
    };
    up.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); step(-1); });
    dn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); step(1); });
    menu.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', function(){ if(isOpen()) place(); });
    window.addEventListener('scroll', function(){ if(isOpen() && !isMobile()) place(); }, true);
    menu.addEventListener('click', function(e){
      var a = e.target.closest ? e.target.closest('a') : null;
      if(!a) return;
      var code = a.getAttribute('hreflang') || a.getAttribute('data-lang');
      if(code){ try{ localStorage.setItem(KEY, code); }catch(err){} }
      /* let the link navigate on its own */
    });
    document.addEventListener('click', function(e){
      if(!pop.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape') setOpen(false);
      if(isOpen() && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && menu.contains(document.activeElement)){
        e.preventDefault(); step(e.key === 'ArrowDown' ? 1 : -1);
      }
    });
  }

  /* the saved choice only steers a visit to a home page; deep links stay where they are */
  var stored = null;
  try{ stored = localStorage.getItem(KEY); }catch(e){}
  if(stored && stored !== CUR && segs().length === 0 && !/[?&]stay=1/.test(location.search)){
    var to = pathFor(stored);
    if(to !== location.pathname + location.search + location.hash){ location.replace(to); }
  }
}
if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();