/* Sami Colors UI retired by request. The floating Arabic-letter color button and its panel are permanently disabled.
   ES5 فقط: مفيش ?. ولا arrow — عشان يشتغل على المتصفحات القديمة (ويندوز ٧). */
(function () {
  'use strict';
  function drop(id) {
    var el = document.getElementById(id);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }
  function removeLegacyControl() {
    drop('sc-colorbtn');
    drop('sc-colorpanel');
    drop('sami-colors-css');
  }
  removeLegacyControl();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', removeLegacyControl, { once: true });
})();
