/* وِثاق — share bar. Adds a "share" block to the site footer on every page.
   Clean link only (canonical, no query/hash), native share on mobile, copy fallback. */
(function () {
  var lang = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
  var T = {
    ar: { label: 'شارك الصفحة', native: 'مشاركة', copy: 'نسخ الرابط', wa: 'واتساب', tg: 'تليجرام', fb: 'فيسبوك', x: 'إكس', ok: 'تم نسخ الرابط ✓', fail: 'مقدرناش ننسخ — انسخ الرابط من العنوان', suffix: 'من وِثاق، منصة وثائقيات.', tagline: 'وِثاق — منصة وثائقيات: وثائقيات وأفلام كلاسيكية ملكية عامة، بلا إعلانات.' },
    en: { label: 'Share this page', native: 'Share', copy: 'Copy link', wa: 'WhatsApp', tg: 'Telegram', fb: 'Facebook', x: 'X', ok: 'Link copied ✓', fail: "Couldn't copy — copy it from the address bar", suffix: 'from Withaq, a documentary platform.', tagline: 'Withaq — a documentary platform: documentaries and public-domain classics, no ads.' },
    fr: { label: 'Partager cette page', native: 'Partager', copy: 'Copier le lien', wa: 'WhatsApp', tg: 'Telegram', fb: 'Facebook', x: 'X', ok: 'Lien copié ✓', fail: "Copie impossible — copiez l'adresse", suffix: 'sur Withaq, plateforme de documentaires.', tagline: 'Withaq — plateforme de documentaires : documentaires et classiques du domaine public, sans publicité.' },
    es: { label: 'Compartir esta página', native: 'Compartir', copy: 'Copiar enlace', wa: 'WhatsApp', tg: 'Telegram', fb: 'Facebook', x: 'X', ok: 'Enlace copiado ✓', fail: 'No se pudo copiar — copia la dirección', suffix: 'en Withaq, plataforma de documentales.', tagline: 'Withaq — plataforma de documentales: documentales y clásicos de dominio público, sin anuncios.' },
    de: { label: 'Diese Seite teilen', native: 'Teilen', copy: 'Link kopieren', wa: 'WhatsApp', tg: 'Telegram', fb: 'Facebook', x: 'X', ok: 'Link kopiert ✓', fail: 'Kopieren fehlgeschlagen — Adresse manuell kopieren', suffix: 'auf Withaq, Dokumentarfilm-Plattform.', tagline: 'Withaq — Dokumentarfilm-Plattform: Dokumentationen und gemeinfreie Klassiker, ohne Werbung.' },
    tr: { label: 'Bu sayfayı paylaş', native: 'Paylaş', copy: 'Bağlantıyı kopyala', wa: 'WhatsApp', tg: 'Telegram', fb: 'Facebook', x: 'X', ok: 'Bağlantı kopyalandı ✓', fail: 'Kopyalanamadı — adres çubuğundan kopyalayın', suffix: 'Withaq, belgesel platformu.', tagline: 'Withaq — belgesel platformu: belgeseller ve kamu malı klasikler, reklamsız.' },
    ur: { label: 'یہ صفحہ شیئر کریں', native: 'شیئر', copy: 'لنک کاپی کریں', wa: 'واٹس ایپ', tg: 'ٹیلی گرام', fb: 'فیس بک', x: 'X', ok: 'لنک کاپی ہو گیا ✓', fail: 'کاپی نہیں ہو سکا — ایڈریس بار سے کاپی کریں', suffix: 'وِثاق، دستاویزی فلموں کا پلیٹ فارم۔', tagline: 'وِثاق — دستاویزی فلموں کا پلیٹ فارم: دستاویزی فلمیں اور پبلک ڈومین کلاسیک، اشتہارات کے بغیر۔' },
    id: { label: 'Bagikan halaman ini', native: 'Bagikan', copy: 'Salin tautan', wa: 'WhatsApp', tg: 'Telegram', fb: 'Facebook', x: 'X', ok: 'Tautan disalin ✓', fail: 'Gagal menyalin — salin dari bilah alamat', suffix: 'di Withaq, platform dokumenter.', tagline: 'Withaq — platform dokumenter: dokumenter dan klasik domain publik, tanpa iklan.' },
    ru: { label: 'Поделиться страницей', native: 'Поделиться', copy: 'Копировать ссылку', wa: 'WhatsApp', tg: 'Telegram', fb: 'Facebook', x: 'X', ok: 'Ссылка скопирована ✓', fail: 'Не удалось скопировать — скопируйте адрес', suffix: 'на Withaq, платформе документального кино.', tagline: 'Withaq — платформа документального кино: документальные фильмы и классика общественного достояния, без рекламы.' }
  };
  var t = T[lang] || T.en;

  /* film pages carry their film in the query string: keep it, or the shared link opens nothing */
  function isFilm() {
    return /(^|\/)(documentary|library)(\.html)?$/.test(location.pathname) && /[?&](id|v)=/.test(location.search);
  }
  function cleanUrl() {
    var q = isFilm() ? location.search : '';
    var c = document.querySelector('link[rel="canonical"]');
    if (c && c.href && /^https:\/\//.test(c.href) && !/[?#]/.test(c.href)) return c.href + q;
    return location.origin + location.pathname.replace(new RegExp('index\\.html$'), '') + q;
  }
  var BRAND = /^(وِثاق|مشكاة|withaq|mishkat)$/i;
  function pageTitle() {
    if (isFilm() && document.title) return document.title.split('|')[0].split('—')[0].trim();
    var m = document.querySelector('meta[property="og:title"]');
    var s = (m && m.content) || document.title || '';
    return s.split('|')[0].split('—')[0].trim();
  }
  function shareText() {
    var h = pageTitle();
    if (!h || h.length < 4 || BRAND.test(h)) return t.tagline;
    return h + ' — ' + t.suffix;
  }

  var footer = document.querySelector('.site-footer .container') || document.querySelector('.site-footer') || document.querySelector('footer');
  if (!footer) return;

  var url = cleanUrl(), text = shareText();  /* recomputed by applyLinks() */
  var wrap = document.createElement('div');
  wrap.className = 'share-bar';
  wrap.innerHTML =
    '<span class="share-label">' + t.label + '</span>' +
    '<div class="share-btns">' +
      '<button type="button" class="share-btn share-native" hidden>' + icon('share') + '<span>' + t.native + '</span></button>' +
      '<button type="button" class="share-btn" data-act="copy">' + icon('link') + '<span>' + t.copy + '</span></button>' +
      '<a class="share-btn wa" target="_blank" rel="noopener noreferrer">' + icon('wa') + '<span>' + t.wa + '</span></a>' +
      '<a class="share-btn tg" target="_blank" rel="noopener noreferrer">' + icon('tg') + '<span>' + t.tg + '</span></a>' +
      '<a class="share-btn fb" target="_blank" rel="noopener noreferrer">' + icon('fb') + '<span>' + t.fb + '</span></a>' +
      '<a class="share-btn xx" target="_blank" rel="noopener noreferrer">' + icon('x') + '<span>' + t.x + '</span></a>' +
    '</div>' +
    '<span class="share-toast" role="status" aria-live="polite"></span>';

  var legal = footer.querySelector('.footer-legal'); var cp = footer.querySelector('.sami-f-copy'); if (legal) footer.insertBefore(wrap, legal); else if (cp) footer.insertBefore(wrap, cp); else footer.appendChild(wrap);

  function icon(k) {
    var d = {
      share: 'M18 8a3 3 0 1 0-2.8-4H15a3 3 0 0 0 .1 1L8.9 8.6a3 3 0 0 0-1.8-.6 3 3 0 1 0 1.8 5.4l6.2 3.2a3 3 0 1 0 .9-1.8L9.8 11.6a3 3 0 0 0 0-3.2l6.2-3.2A3 3 0 0 0 18 8z',
      link: 'M10.6 13.4a1 1 0 0 1 0-1.4l1.4-1.4a1 1 0 1 1 1.4 1.4l-1.4 1.4a1 1 0 0 1-1.4 0zm2.8-6.4 1.4-1.4a3 3 0 1 1 4.2 4.2l-1.4 1.4a3 3 0 0 1-4.2 0 1 1 0 0 1 1.4-1.4 1 1 0 0 0 1.4 0l1.4-1.4a1 1 0 0 0-1.4-1.4L15 8.4a1 1 0 0 1-1.4-1.4zM7.6 12l-1.4 1.4a1 1 0 0 0 1.4 1.4l1.4-1.4a1 1 0 0 1 1.4 1.4L9 16.2a3 3 0 0 1-4.2-4.2l1.4-1.4A1 1 0 0 1 7.6 12z',
      wa: 'M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.5-5.9c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.7-.8c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.7 2.7 4.2 3.7 1.5.6 2.1.6 2.8.5.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3z',
      tg: 'M21.9 4.3 2.9 11.5c-1 .4-1 1 0 1.3l4.8 1.5 1.8 5.6c.2.6.4.7.9.4l2.7-2 4.7 3.5c.6.4 1 .2 1.2-.6l2.9-13.5c.2-.9-.3-1.3-1-1.1zM9.4 14.3l8-5c.3-.2.6 0 .4.2l-6.6 6-.3 2.6-1.5-3.8z',
      fb: 'M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.6V4.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.3H7.5V14h2.8v8h3.2z',
      x: 'M17.5 3h3.1l-6.8 7.8L21.9 21h-5.6l-4.4-5.7L6.8 21H3.7l7.1-8.1L3.4 3H9l4.1 5.4L17.5 3zm-1 16.1h1.7L7.6 4.8H5.8l10.7 14.3z'
    }[k];
    return '<svg class="sh-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>';
  }

  function applyLinks() {
    url = cleanUrl(); text = shareText();
    var u = encodeURIComponent(url), tx = encodeURIComponent(text);
    wrap.querySelector('.wa').href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url);
    wrap.querySelector('.tg').href = 'https://t.me/share/url?url=' + u + '&text=' + tx;
    wrap.querySelector('.fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + u;
    wrap.querySelector('.xx').href = 'https://twitter.com/intent/tweet?url=' + u + '&text=' + tx;
  }
  applyLinks();
  /* a film page fills in its title after this runs, so refresh once the page has loaded */
  if (isFilm()) window.addEventListener('load', applyLinks);

  var toast = wrap.querySelector('.share-toast');
  var timer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('on'); }, 2600);
  }

  var nativeBtn = wrap.querySelector('.share-native');
  if (navigator.share) {
    nativeBtn.hidden = false;
    nativeBtn.addEventListener('click', function () {
      navigator.share({ title: pageTitle(), text: text, url: url }).catch(function () {});
    });
  }

  function legacyCopy() {
    var ta = document.createElement('textarea');
    ta.value = url;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  wrap.querySelector('[data-act="copy"]').addEventListener('click', function () {
    var settled = false;
    function done(ok) { if (settled) return; settled = true; say(ok ? t.ok : t.fail); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(legacyCopy()); });
      // some browsers leave the promise pending without a permission prompt: fall back quickly
      setTimeout(function () { if (!settled) done(legacyCopy()); }, 1200);
    } else {
      done(legacyCopy());
    }
  });
})();