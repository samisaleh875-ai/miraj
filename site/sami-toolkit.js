/* مِعراج — طقم أدوات الهيدر (رجوع · تقدم · أعلى · أسفل · مشاركة)
   ملف مستقل: بيشتغل على كل الصفحات، من غير أي مكتبة، ومن غير ما يلمس الأزرار الموجودة.
   الألوان كلها من رموز المنظومة (--s-*) — مفيش لون ثابت هنا. */
(function () {
  'use strict';
  if (window.__samiToolkitBooted) return;
  window.__samiToolkitBooted = 1;

  var SVG = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    top: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 19h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bottom: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 5h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8 8l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };

  function mk(name, label, icon, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'stk-b';
    b.setAttribute('data-stk', name);
    b.setAttribute('aria-label', label);
    b.setAttribute('title', label);
    b.innerHTML = icon;
    b.addEventListener('click', onClick);
    return b;
  }

  function toast(msg) {
    var t = document.querySelector('.stk-toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'stk-toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t.__h);
    t.__h = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  function share() {
    var data = { title: document.title, url: location.href };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
      return;
    }
    var done = function () { toast('تم نسخ رابط الصفحة'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).then(done, function () { toast('الرابط: ' + location.href); });
    } else {
      toast('الرابط: ' + location.href);
    }
  }

  function build() {
    var tools = document.querySelector('header .tools, header .bar');
    if (!tools) return;
    if (document.querySelector('.stk')) return;

    var box = document.createElement('div');
    box.className = 'stk';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'تنقل سريع');

    box.appendChild(mk('back', 'رجوع', SVG.back, function () { history.back(); }));
    box.appendChild(mk('fwd', 'تقدم', SVG.fwd, function () { history.forward(); }));
    box.appendChild(mk('top', 'أعلى الصفحة', SVG.top, function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }));
    box.appendChild(mk('bottom', 'أسفل الصفحة', SVG.bottom, function () {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }));
    box.appendChild(mk('share', 'مشاركة الصفحة', SVG.share, share));

    // على الموبايل الشريط بياخد سطر لوحده تحت البحث؛ على الكمبيوتر بيدخل مع بقية الأدوات
    tools.insertBefore(box, tools.firstChild);
    document.documentElement.classList.add('has-stk');
  }


  // ---- عدادات الموقع: الزيارات · التحميلات · الكتب · الأقسام ----
  // الرقم ماينزلش أبدًا: بنحفظ أعلى قيمة شوفناها لكل عداد، ولو الحالي أقل بنعرض الأعلى
  // ونكتب الفرق في سطر تحت. مفيش تصفير ومفيش إعادة بناء لأي عداد موجود.
  function arNum(t) {
    return String(t || '').replace(/[\u0660-\u0669]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[^0-9]/g, '');
  }
  function fmtNum(v, en) {
    var n = Number(v);
    if (!isFinite(n)) return String(v || '0');
    try { return n.toLocaleString(en ? 'en-US' : 'ar-EG'); } catch (e) { return String(n); }
  }
  function keepMax(key, v) {
    if (v === null || v === '' || !isFinite(Number(v))) return null;
    var n = Number(v);
    var prev = 0;
    try { prev = Number(localStorage.getItem('stk.max.' + key) || 0); } catch (e) {}
    if (n > prev) { try { localStorage.setItem('stk.max.' + key, String(n)); } catch (e) {} return { value: n, diff: 0 }; }
    return { value: prev, diff: prev - n };
  }

  // ---- كل رقم في الصفحة بيتقرا من مصدر واحد: counts.json ----
  function siteRoot() {
    var m = location.pathname.match(/^(\/[^\/]+\/)/);
    return m ? m[1] : '/';
  }
  function numbers() {
    return fetch(siteRoot() + 'counts.json?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (c) {
        if (!c) return null;
        window.__mirajCounts = c;
        var en = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0;
        var lis = document.querySelectorAll('.statbar li, .bc-grid li');
        for (var i = 0; i < lis.length; i++) {
          var li = lis[i], t = li.textContent || '';
          var b = li.querySelector('b') || li;
          var v = null;
          if (/بالعربية|in Arabic/i.test(t) && typeof c.arabic_visible === 'number') v = c.arabic_visible;
          else if (/بلغات|other languages/i.test(t) && typeof c.other_language_visible === 'number') v = c.other_language_visible;
          else if (/قسم|sections?/i.test(t) && typeof c.categories === 'number') v = c.categories;
          if (v !== null) b.textContent = fmtNum(v, en);
        }
        return c;
      })
      .catch(function () { return null; });
  }

  function counters() {
    if (document.querySelector('.stk-counts')) return;
    var en = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0;
    var L = en
      ? { views: 'Visits', installs: 'Downloads', books: 'Books', sections: 'Sections', less: 'down since last check' }
      : { views: 'زيارة', installs: 'تحميل', books: 'كتابًا', sections: 'قسمًا', less: 'أقل من آخر قياس' };

    var src = document.querySelector('.cntline[data-counters]');
    var rows = [];
    if (src) {
      var v = keepMax('views', src.getAttribute('data-views'));
      var i = keepMax('installs', src.getAttribute('data-installs'));
      if (v) rows.push({ label: L.views, value: v.value, diff: v.diff });
      if (i) rows.push({ label: L.installs, value: i.value, diff: i.diff });
    }
    var big = document.querySelector('.bc-num, [data-count="total"]');
    if (big && arNum(big.textContent)) rows.push({ label: L.books, value: Number(arNum(big.textContent)), diff: 0, raw: big.textContent.trim() });

    var c = window.__mirajCounts || null;
    var secVal = c && typeof c.categories === 'number' ? String(c.categories) : '';
    if (!secVal) {
      var secEl = null;
      var lis = document.querySelectorAll('.statbar li, .bc-grid li');
      for (var k = 0; k < lis.length; k++) {
        if (/قسم|sections?/i.test(lis[k].textContent || '')) { secEl = lis[k]; break; }
      }
      secVal = secEl ? arNum((secEl.querySelector('b') || secEl).textContent) : '';
    }
    if (!secVal) secVal = String(document.querySelectorAll('.catcard').length || '');
    if (secVal) rows.push({ label: L.sections, value: Number(secVal), diff: 0 });

    if (!rows.length) return;

    var box = document.createElement('div');
    box.className = 'stk-counts';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', en ? 'Site counters' : 'عدادات الموقع');
    rows.forEach(function (r) {
      var c = document.createElement('div');
      c.className = 'stk-count';
      var b = document.createElement('b');
      b.textContent = r.raw || fmtNum(r.value, en);
      var sp = document.createElement('span');
      sp.textContent = r.label;
      c.appendChild(b);
      c.appendChild(sp);
      if (r.diff > 0) {
        var d = document.createElement('i');
        d.className = 'stk-count-diff';
        d.textContent = (en ? '-' + r.diff + ' ' : '−' + fmtNum(r.diff, en) + ' ') + L.less;
        c.appendChild(d);
      }
      box.appendChild(c);
    });

    var foot = (src && src.closest('footer')) || document.querySelector('footer');
    if (foot && foot.parentNode) foot.parentNode.insertBefore(box, foot);
    else document.body.appendChild(box);
  }

  function start() {
    build();
    numbers().then(counters, counters);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ٢٦ ديسمبر ٢٠٢٦ — أيقونة البحث في الهيدر كانت راكبة على النص (left بيكسب على right).
   بنظبطها بالستايل المباشر بـimportant لأن ورقة البناء بتتحمّل بعدنا. */
(function () {
  function fixSearch() {
    var q = document.getElementById('q');
    var btn = document.querySelector('form.tsearch button[aria-label="ابحث"]') ||
              document.querySelector('form.tsearch button');
    if (!q || !btn) return false;
    /* في RTL بداية السطر = اليمين: الأيقونة على inline-start والنص ياخد مساحة منها */
    q.style.setProperty('padding-inline-start', '44px', 'important');
    q.style.setProperty('padding-right', '44px', 'important');
    q.style.setProperty('padding-inline-end', '8px', 'important');
    q.style.setProperty('padding-left', '8px', 'important');
    btn.style.setProperty('inset-inline-start', '6px', 'important');
    btn.style.setProperty('right', '6px', 'important');
    btn.style.setProperty('inset-inline-end', 'auto', 'important');
    btn.style.setProperty('left', 'auto', 'important');
    btn.style.setProperty('position', 'absolute', 'important');
    btn.style.setProperty('top', '50%', 'important');
    btn.style.setProperty('transform', 'translateY(-50%)', 'important');
    return true;
  }
  fixSearch();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fixSearch);
  var n = 0;
  var t = setInterval(function () { if (fixSearch() || ++n > 60) clearInterval(t); }, 250);
})();
