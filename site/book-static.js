/* مِعراج — البحث في صفحات الكتاب الثابتة (بدون app.js) */
(function () {
  function root() {
    var m = String(document.baseURI).match(/^(.*\/)book\/[^\/]*$/);
    return m ? m[1] : String(document.baseURI);
  }
  function go(form) {
    if (form.__mjStatic) return;
    form.__mjStatic = 1;
    form.addEventListener('submit', function (e) {
      var q = form.querySelector('input[type=search],input[name=q],#q');
      var v = q && q.value ? String(q.value).replace(/^\s+|\s+$/g, '') : '';
      if (!v) return;
      e.preventDefault();
      e.stopPropagation();
      // ٢٦ ديسمبر ٢٠٢٦: الهاش على صفحة الكتاب مكانش بيتقرا من حد — البحث بيروح لصفحة المكتبة
      location.assign(root() + '?q=' + encodeURIComponent(v));
    }, true);
  }
  function ready() {
    var forms = document.querySelectorAll('form.sbox,form#topSearch');
    for (var i = 0; i < forms.length; i++) go(forms[i]);
  }
  if (document.readyState !== 'loading') ready();
  else document.addEventListener('DOMContentLoaded', ready);
})();
