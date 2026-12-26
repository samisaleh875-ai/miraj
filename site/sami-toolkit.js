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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
