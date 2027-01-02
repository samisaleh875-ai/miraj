/* أرقام صفحة «عن المكتبة» من counts.json الحيّ — مصدر واحد للحقيقة.
   بيستبدل الأرقام المزروعة في النص بعد تحميل الصفحة، ولو الطلب فشل بيسيب النص زي ما هو. */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function fmt(n) {
    if (n === null || n === undefined || isNaN(n)) return null;
    var s = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s.replace(/\d/g, function (d) { return AR[+d]; });
  }
  function replaceAfter(text, label, value) {
    if (!value) return text;
    var re = new RegExp('([٠-٩0-9][٠-٩0-9,٬]*)(\\s*(?=' + label + '))');
    var m = text.match(new RegExp('[٠-٩0-9][٠-٩0-9,٬]*\\s*' + label));
    if (!m) return text;
    return text.replace(m[0], value + ' ' + label);
  }
  function run() {
    fetch('/miraj/counts.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (c) {
        if (!c) return;
        var map = [
          ['نسخة في المكتبة', fmt(c.visible)],
          ['عمل مختلف', fmt(c.works_visible)],
          ['نسخة بالعربي', fmt(c.arabic_visible)],
          ['قسمًا', fmt(c.categories)],
          ['قسم', fmt(c.categories)]
        ];
        var nodes = document.querySelectorAll('p, li, div, span');
        for (var i = 0; i < nodes.length; i++) {
          var el = nodes[i];
          if (el.children.length > 3) continue;
          var t = el.textContent || '';
          if (t.indexOf('الأرقام دلوقتي') === -1) continue;
          var out = t;
          for (var j = 0; j < map.length; j++) out = replaceAfter(out, map[j][0], map[j][1]);
          if (out !== t) { el.textContent = out; window.__aboutCountsFrom = 'counts.json'; }
          break;
        }
      })
      .catch(function () { /* نسيب النص الأصلي */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
