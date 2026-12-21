/* badge.js — عدّاد مِعراج الثابت (بديل سكربت الـWorker)
   يقرا /counters.json من نفس الموقع، مفيش أي طلب لأي Worker، ولو الملف مش موجود مايعرضش حاجة. */
(function () {
  function arNum(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u066C").replace(/[0-9]/g, function (d) {
      return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".charAt(+d);
    });
  }
  function show() {
    fetch("/counters.json", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d) return;
        var v = (typeof d.views === "number") ? d.views : (typeof d.total === "number" ? d.total : 0);
        var i = (typeof d.installs === "number") ? d.installs : (typeof d.dl === "number" ? d.dl : 0);
        if (!v && !i) return;
        var el = document.createElement("div");
        el.setAttribute("dir", "rtl");
        el.style.cssText = "text-align:center;font-size:12.5px;line-height:1.9;opacity:.72;margin:10px auto 6px;padding:0 12px;font-family:inherit";
        el.textContent = "\u0632\u0627\u0626\u0631 " + arNum(v) + (i ? (" \u00b7 \u062a\u062d\u0645\u064a\u0644 " + arNum(i)) : "");
        var f = document.querySelector("footer") || document.body;
        f.appendChild(el);
      })
      .catch(function () {});
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", show);
  } else {
    show();
  }
})();
