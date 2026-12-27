/* © سامي صالح. Shared accessibility control, v2.2. No network requests. */
(() => {
  'use strict';
  const script = document.currentScript;
  const boot = () => {
    if (document.querySelector('sami-a11y') || document.querySelector('[data-existing-a11y]')) return;
    const key = 'sami.a11y.v2';
    const legacyKey = 'sami.a11y.v1';
    const sizes = [0.9, 1, 1.15, 1.3, 1.5, 1.75, 2];
    const english = !/^ar(?:-|$)/i.test(document.documentElement.lang || 'ar');
    const msg = english
      ? ['Text, contrast and colours','Smaller text','Larger text','High contrast','Reset','Close','Site colour','Dark mode','Light mode']
      : ['حجم الخط والتباين والألوان','تصغير الخط','تكبير الخط','تباين عالي','رجوع للوضع الأصلي','إغلاق','لون الموقع','الوضع الليلي','الوضع الفاتح'];
    const PALETTES = [['bronze','برونزي'],['sky','سماوي'],['gold','ذهبي'],['emerald','زمردي']];
    const PDEF = 'teal';
    const DOTS = {teal:'linear-gradient(140deg,#0e7490,#0a4f5c)',gold:'linear-gradient(140deg,#b3893f,#7d5430)',emerald:'linear-gradient(140deg,#0d6b52,#073f32)',bronze:'linear-gradient(140deg,#a8763f,#8a5a30)',sky:'linear-gradient(140deg,#1b6d8c,#17607e)'};
    const root = document.documentElement;
    let index = 1, contrast = false, palette = null, appearance = null;
    const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
    const store = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch (_) {} };
    const unpack = v => { try { return JSON.parse(v); } catch (_) { return v; } };
    const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    const cleanPalette = v => PALETTES.some(([k])=>k===v) ? v : null;
    const mode = v => {
      if (v === 'dark' || v === 'd') return 'dark';
      if (v === 'light' || v === 'l') return 'light';
      return null;
    };
    function capabilities() {
      let attr = root.hasAttribute('data-theme'), body = document.body.classList.contains('dark');
      function visit(rules) {
        for (const rule of rules) {
          const sel = rule.selectorText || '';
          if (/\[data-theme\s*=\s*["']?dark\b/i.test(sel)) attr = true;
          if (/\bbody\.dark\b/i.test(sel)) body = true;
          if (rule.cssRules && !(attr && body)) visit(rule.cssRules);
          if (attr && body) return;
        }
      }
      for (const sheet of document.styleSheets) {
        if (attr && body) break;
        try { visit(sheet.cssRules || []); } catch (_) {}
      }
      const palettes = (root.hasAttribute('data-jqt') || getComputedStyle(root).getPropertyValue('--t-bg1').trim() !== '');
      return {attr,body,palettes};
    }
    let caps = capabilities();
    const isDark = () => caps.attr ? root.getAttribute('data-theme') === 'dark' : document.body.classList.contains('dark');
    function appearanceApply() {
      if (caps.palettes && palette && root.getAttribute('data-jqt') !== palette) root.setAttribute('data-jqt',palette);
      if (appearance === null) return;
      if (caps.attr && root.getAttribute('data-theme') !== appearance) root.setAttribute('data-theme',appearance);
      if (caps.body && document.body.classList.contains('dark') !== (appearance === 'dark')) document.body.classList.toggle('dark',appearance === 'dark');
      if (caps.palettes && root.getAttribute('data-jqdark') !== (appearance === 'dark' ? '1' : '0')) root.setAttribute('data-jqdark',appearance === 'dark' ? '1' : '0');
    }
    function persist() { store(key,{index,contrast,palette,appearance}); try{ if(palette) localStorage.setItem('jq_theme',palette); }catch(e){} }
    function read(migrate) {
      const fresh = obj(unpack(get(key))), old = obj(unpack(get(legacyKey)));
      const validIndex = n => Number.isInteger(n) && n >= 0 && n < sizes.length;
      index = validIndex(fresh.index) ? fresh.index : (validIndex(old.index) ? old.index : 1);
      contrast = typeof fresh.contrast === 'boolean' ? fresh.contrast : old.contrast === true;
      const primary = caps.attr ? 'sh_theme' : 'th';
      const secondary = primary === 'th' ? 'sh_theme' : 'th';
      palette = cleanPalette(fresh.palette) || (migrate ? cleanPalette(unpack(get('jq_theme'))) : null);
      appearance = mode(fresh.appearance) || (migrate ? (mode(unpack(get(primary))) || mode(unpack(get(secondary)))) : null);
      if (migrate && (validIndex(old.index) || typeof old.contrast === 'boolean' || palette !== null || appearance !== null)) persist();
    }
    read(true);
    appearanceApply();
    const host = document.createElement('sami-a11y');
    host.dir = english ? 'ltr' : 'rtl';
    if (script && script.dataset.side === 'start') host.setAttribute('data-side','start');
    const shadow = host.attachShadow({ mode:'open' });
    shadow.innerHTML = `<style>
      :host{all:initial;display:block;position:fixed;inset-block-start:var(--sami-a11y-top,max(12px,env(safe-area-inset-top)));inset-inline-end:var(--sami-a11y-edge,12px);z-index:2147483000;color-scheme:light;font:16px/1.4 system-ui,sans-serif;direction:${english?'ltr':'rtl'}}
      :host([data-side="start"]){inset-inline-start:var(--sami-a11y-edge,12px);inset-inline-end:auto}:host([data-side="start"]) section{inset-inline-start:0;inset-inline-end:auto}
      button{font:inherit;box-sizing:border-box;min-inline-size:44px;min-block-size:44px;padding:7px 11px;color:#fff;background:#123a34;border:2px solid #fff;border-radius:9px;cursor:pointer}button:focus-visible{outline:3px solid #0759c4;outline-offset:2px}button:disabled{opacity:.65;cursor:default}
      #toggle{font-weight:800;font-size:calc(var(--a11y-size,34px)*.45);display:flex;align-items:center;justify-content:center;inline-size:var(--a11y-size,34px);block-size:var(--a11y-size,34px);min-inline-size:0;min-block-size:0;padding:0;border:1px solid var(--a11y-bd,rgba(255,255,255,.55));background:var(--a11y-bg,transparent);border-radius:var(--a11y-radius,9px);box-shadow:none;color:var(--a11y-fg,inherit)}#toggle img{display:block;width:calc(var(--a11y-size,34px)*.66);height:calc(var(--a11y-size,34px)*.66);border-radius:8px;object-fit:cover}#toggle:focus-visible{outline:2px solid var(--a11y-bd,rgba(228,192,121,.6));outline-offset:2px}#toggle:focus:not(:focus-visible){outline:none}#toggle:hover{filter:brightness(1.12)}#toggle:active{transform:scale(.95)}section{box-sizing:border-box;position:absolute;inset-inline-end:0;inset-block-start:calc(100% + 6px);inline-size:min(280px,calc(100vw - 28px));max-block-size:calc(100dvh - 82px);overflow:auto;padding:12px;background:#fff;color:#121212;border:2px solid #123a34;border-radius:10px;box-shadow:0 3px 14px #0005}section[hidden]{display:none}section button{margin-block:3px}output{display:inline-block;min-inline-size:64px;text-align:center;font-weight:bold}
      #high,#reset,#close,#dark{display:block;inline-size:100%}#high[aria-pressed="true"]{background:#000;color:#ffed59;border-color:#ffed59}
      .grp{margin-block-start:10px;padding-block-start:8px;border-block-start:1px solid #d7d7d7}.grp[hidden]{display:none}.grp>strong{display:block;margin-block-end:6px}
      #pals{display:grid;grid-template-columns:1fr 1fr;gap:6px}#pals button{margin:0;min-block-size:42px;font-size:14px;display:flex;align-items:center;gap:8px;justify-content:flex-start}#pals .dot{inline-size:16px;block-size:16px;border-radius:50%;flex:0 0 auto;box-shadow:inset 0 0 0 1px #0002}#pals .nm{flex:1 1 auto;text-align:start}#pals .ck{flex:0 0 auto;font-weight:800;min-inline-size:1em;text-align:center}
      #pals button[aria-pressed="true"]{background:#000;color:#ffed59;border-color:#000}
      #dark[aria-pressed="true"]{background:#000;color:#ffed59;border-color:#000}
    </style><button type="button" id="toggle" aria-label="${msg[0]}" aria-expanded="false" aria-controls="tools"><img src="/brand/miraj-v1/header.webp" alt="" aria-hidden="true" decoding="async"></button><section id="tools" hidden aria-label="${msg[0]}"><strong>${msg[0]}</strong><div><button type="button" id="minus" aria-label="${msg[1]}">−</button><output aria-live="polite"></output><button type="button" id="plus" aria-label="${msg[2]}">+</button></div><button type="button" id="high" aria-pressed="false">${msg[3]}</button><div class="grp" id="palwrap" hidden><strong>${msg[6]}</strong><div id="pals"></div></div><div class="grp" id="darkwrap" hidden><button type="button" id="dark" aria-pressed="false">${msg[7]}</button></div><button type="button" id="reset">${msg[4]}</button><button type="button" id="close">${msg[5]}</button></section>`;
    const q = s => shadow.querySelector(s);
    const theme = document.createElement('style');
    theme.textContent = `html[data-sami-contrast],html[data-sami-contrast] body{background:#000!important;color:#fff!important}
    html[data-sami-contrast] body :where(:not(sami-a11y,svg,svg *,img,picture,video,canvas,iframe)){color:#fff!important;background-image:none!important;border-color:#fff!important;text-shadow:none!important;box-shadow:none!important}
    html[data-sami-contrast] body :where(div,section,article,aside,main,header,footer,nav,figure,figcaption,fieldset,form,dialog,details,summary,blockquote,pre,p,h1,h2,h3,h4,h5,h6,ul,ol,li,dl,dt,dd,table,thead,tbody,tfoot,caption,tr,th,td,button,input,select,textarea,[role="button"]:not(a,span,strong,em,b,i,small,mark,code)){background-color:#000!important}
    html[data-sami-contrast] body :where(span,a,strong,em,b,i,small,mark,code,abbr,cite,del,dfn,kbd,label,q,s,samp,sub,sup,time,u,var){background-color:transparent!important}
    html[data-sami-contrast] body :is(a,a *){color:#ffed59!important;text-decoration:underline!important}
    html[data-sami-contrast] body :where(button,input,select,textarea,[role="button"]){outline:1px solid #fff;outline-offset:-1px}
    html[data-sami-contrast] body :focus-visible{outline:3px solid #ffed59!important;outline-offset:2px!important}
    html[data-sami-contrast] body :where([aria-pressed="true"],[aria-current="page"],:checked){outline:2px solid #ffed59!important}`;
    document.head.append(theme);
    const mount = script && script.dataset.mount && document.getElementById(script.dataset.mount);
    if (mount) { host.style.position='relative'; host.style.inset='auto'; mount.append(host); }
    else document.body.append(host);
    const previous = new Map();
    const excludes = 'sami-a11y,[data-sami-a11y-ignore],svg,math,script,style,template,noscript,iframe';
    const selector = 'body *';
    let pending = 0, lastSignature = '';
    const signature = () => {
      try { return document.body.scrollHeight + ':' + document.getElementsByTagName('*').length; } catch (_) { return ''; }
    };
    function restore() {
      for (const [el, old] of previous) {
        if (!el.isConnected) continue;
        if (old.value) el.style.setProperty('font-size',old.value,old.priority);
        else el.style.removeProperty('font-size');
      }
      previous.clear();
    }
    // full=true only when the chosen size changes; mutations only measure elements not yet scaled.
    function applyScale(full) {
      if (full) restore();
      if (sizes[index] === 1) { if (full) restore(); return; }
      const edits = [];
      for (const el of document.querySelectorAll(selector)) {
        if (previous.has(el)) continue;
        if (!(el instanceof HTMLElement) || el.closest(excludes)) continue;
        if (!el.matches('input,textarea,select,button') && !Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        if (px > 0) edits.push([el,px]);
      }
      for (const [el, px] of edits) {
        previous.set(el,{value:el.style.getPropertyValue('font-size'),priority:el.style.getPropertyPriority('font-size')});
        el.style.setProperty('font-size',`${Math.round(px * sizes[index] * 100)/100}px`,'important');
      }
      lastSignature = signature();
    }
    function queue(full) {
      if (full) { pending = 0; applyScale(true); return; }
      if (pending) clearTimeout(pending);
      pending = setTimeout(() => {
        pending = 0;
        if (sizes[index] === 1) return;
        const s = signature();
        if (s === lastSignature) return;
        applyScale(false);
      }, 250);
    }
    function render() {
      document.documentElement.toggleAttribute('data-sami-contrast',contrast);
      q('output').textContent = new Intl.NumberFormat(english ? 'en' : 'ar-EG',{style:'percent'}).format(sizes[index]);
      q('#minus').disabled = index === 0; q('#plus').disabled = index === sizes.length-1;
      q('#high').setAttribute('aria-pressed',String(contrast));
      appearanceApply();
      const dark = isDark();
      const dbtn = q('#dark');
      if (dbtn) { dbtn.setAttribute('aria-pressed',String(dark)); dbtn.textContent = dark ? msg[8] : msg[7]; }
      const _curPal = document.documentElement.getAttribute('data-jqt');
      for (const b of shadow.querySelectorAll('#pals button')) {
        const on = !!_curPal && b.dataset.k === _curPal;
        b.setAttribute('aria-pressed',String(on));
        const ck=b.querySelector('.ck'); if(ck) ck.textContent = on ? '✓' : '';
      }
      queue(true);
    }
    function save(){ persist(); render(); }
    function show(open,focus=true) {
      q('section').hidden=!open; q('#toggle').setAttribute('aria-expanded',String(open));
      if (focus) (open ? (q('#minus').disabled?q('#plus'):q('#minus')) : q('#toggle')).focus();
    }
    q('#toggle').onclick=()=>show(q('section').hidden); q('#close').onclick=()=>show(false);
    q('#plus').onclick=()=>{index=Math.min(index+1,sizes.length-1);save();if(q('#plus').disabled)q('#minus').focus();};
    q('#minus').onclick=()=>{index=Math.max(index-1,0);save();if(q('#minus').disabled)q('#plus').focus();};
    q('#high').onclick=()=>{contrast=!contrast;save();};
    q('#reset').onclick=()=>{index=1;contrast=false;if(caps.palettes){palette=null;try{document.documentElement.removeAttribute('data-jqt');localStorage.removeItem('jq_theme')}catch(e){}}if(caps.attr||caps.body)appearance='light';save();};

    function setupAppearance() {
      if (caps.palettes && !q('#pals').children.length) {
      const wrap = q('#palwrap'); wrap.hidden = false;
      const box = q('#pals');
      for (const [k,label] of PALETTES) {
        const b = document.createElement('button');
        b.type='button'; b.dataset.k=k;
        const dot=document.createElement('span'); dot.className='dot'; dot.style.background=DOTS[k]||'#888';
        const nm=document.createElement('span'); nm.className='nm'; nm.textContent=label;
        const ck=document.createElement('span'); ck.className='ck'; ck.setAttribute('aria-hidden','true');
        b.append(dot,nm,ck);
        b.onclick = () => { palette=k; save(); };
        box.append(b);
      }
      }
      if (caps.attr || caps.body) q('#darkwrap').hidden = false;
    }
    q('#dark').onclick = () => { appearance=isDark()?'light':'dark'; save(); };
    setupAppearance();
    function refreshAppearance() {
      const next = capabilities();
      caps = {attr:caps.attr||next.attr,body:caps.body||next.body,palettes:caps.palettes||next.palettes};
      setupAppearance(); appearanceApply(); render();
    }
    // Re-check after late styles and any later page initializer. Idempotent writes avoid loops.
    if (document.readyState !== 'complete') window.addEventListener('load',refreshAppearance,{once:true});
    window.addEventListener('pageshow',()=>{read(false);refreshAppearance();});
    const watchAppearance = new MutationObserver(appearanceApply);
    watchAppearance.observe(root,{attributes:true,attributeFilter:['data-theme','data-jqt','data-jqdark']});
    watchAppearance.observe(document.body,{attributes:true,attributeFilter:['class']});

    shadow.addEventListener('keydown',e=>{if(e.key==='Escape'&&!q('section').hidden){e.stopPropagation();show(false);}});
    document.addEventListener('pointerdown',e=>{if(!q('section').hidden&&!e.composedPath().includes(host))show(false,false);});
    window.addEventListener('storage',e=>{if(e.key===key||e.key===null){read(false);render();}});
    window.addEventListener('resize',()=>{if(index!==1)queue(false);},{passive:true});
    new MutationObserver(()=>{if(index!==1)queue(false);}).observe(document.body,{subtree:true,childList:true});
    render();
  };
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();
})();
