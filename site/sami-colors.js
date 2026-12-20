/* Sami Colors UI retired by request. The floating Arabic-letter color button and its panel are permanently disabled. */
(function () {
  'use strict';
  function removeLegacyControl() {
    document.getElementById('sc-colorbtn')?.remove();
    document.getElementById('sc-colorpanel')?.remove();
    document.getElementById('sami-colors-css')?.remove();
  }
  removeLegacyControl();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', removeLegacyControl, { once: true });
})();
