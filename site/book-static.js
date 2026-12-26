/* مِعراج — البحث في صفحات الكتاب الثابتة (بدون app.js) */
(function () {
  function go(form) {
    if (form.__mjStatic) return;
    form.__mjStatic = 1;
    form.addEventListener('submit', function (e) {
      var q = form.querySelector('input[type=search],input[name=q],#q');
      var v = q && q.value ? String(q.value).replace(/^\s+|\s+$/g, '') : '';
      if (!v) return;
      e.preventDefault();
      e.stopPropagation();
      location.assign(document.baseURI + '#/search/' + encodeURIComponent(v));
    }, true);
  }
  function ready() {
    var forms = document.querySelectorAll('form.sbox,form#topSearch');
    for (var i = 0; i < forms.length; i++) go(forms[i]);
  }
  if (document.readyState !== 'loading') ready();
  else document.addEventListener('DOMContentLoaded', ready);
})();
