/* أرقام مِعراج من العدّاد المشترك — مش من ملف ثابت. */
(function () {
  "use strict";
  var U = "https://sami-counters.samisaleh875.workers.dev/api/count?site=miraj&_=" + Date.now();
  function ar(n){ try { return Number(n||0).toLocaleString("ar-EG"); } catch(e){ return String(n||0); } }
  fetch(U, { mode: "cors", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || d.error) return;
    var v = (typeof d.views === "number") ? d.views : null;
    var i = (typeof d.installs === "number") ? d.installs : (typeof d.downloads === "number" ? d.downloads : null);
    if (v !== null) {
      var b = document.querySelector('[data-c="views"]'); if (b) b.textContent = ar(v);
    }
    if (i !== null) {
      var host = document.querySelector("[data-installs]");
      if (host) { host.setAttribute("data-installs", String(i)); var s = host.querySelector('[data-c="installs"]'); if (s) s.textContent = ar(i); }
    }
  }).catch(function () {});
})();
