/* مِعراج — النواة: الثيم، الترويسة، التنقل، البيانات، البطاقات
   ES5 خالص: بلا أسهم ولا قوالب نصية، ليعمل على كروم ١٠٩ وويندوز ٧ */
(function (w, d) {
  'use strict';
  var MJ = w.MJ = w.MJ || {};

  /* ---------- أرقام عربية ---------- */
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  MJ.fmt = function (n) {
    var s = String(n == null ? 0 : n), out = '', i, c, g = 0;
    for (i = s.length - 1; i >= 0; i--) {
      c = s.charAt(i);
      if (c >= '0' && c <= '9') {
        out = AR[+c] + out;
        g++;
        if (g % 3 === 0 && i > 0 && s.charAt(i - 1) >= '0' && s.charAt(i - 1) <= '9') out = '٬' + out;
      } else { out = c + out; }
    }
    return out;
  };
  MJ.num = function (v) { return MJ.fmt(v); };

  /* ---------- أدوات ---------- */
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  MJ.$ = $; MJ.$$ = $$;
  MJ.esc = function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  MJ.qs = function (k) {
    var m = (w.location.search || '').match(new RegExp('[?&]' + k + '=([^&]*)'));
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : '';
  };
  function store(k, v) {
    try {
      if (v === undefined) return w.localStorage.getItem(k);
      w.localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  MJ.store = store;

  /* ---------- الثيم والألوان ---------- */
  var root = d.documentElement;
  function applyTheme(mode) {
    var light = mode === 'light';
    if (mode === 'auto') {
      light = !!(w.matchMedia && w.matchMedia('(prefers-color-scheme: light)').matches);
    }
    root.setAttribute('data-theme', light ? 'light' : 'dark');
    root.setAttribute('data-mode', mode);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', light ? '#faf6ec' : '#0a111e');
  }
  MJ.setMode = function (mode) { store('miraj.mode', mode); applyTheme(mode); };
  MJ.setAccent = function (a) {
    if (a === 'gold') root.removeAttribute('data-accent'); else root.setAttribute('data-accent', a);
    store('miraj.accent', a);
  };
  applyTheme(store('miraj.mode') || 'dark');
  var acc = store('miraj.accent');
  if (acc && acc !== 'gold') root.setAttribute('data-accent', acc);

  /* ---------- المصادر والروابط ---------- */
  var SRC_AR = {
    ia: 'أرشيف الإنترنت', pg: 'مشروع جوتنبرج', aco: 'المجموعات العربية على الإنترنت',
    ws: 'ويكي مصدر', hw: 'مؤسسة هنداوي', doab: 'دليل الكتب المفتوحة', bhl: 'مكتبة التنوع الحيوي',
    lv: 'كتب صوتية LibriVox', aozora: 'أوزورا اليابانية', kram: 'المكتبات التشيكية الرقمية',
    dta: 'المكتبة الألمانية الرقمية', asb: 'المكتبة البرلمانية النمساوية', jar: 'دوريات يابانية',
    bulac: 'مكتبة BULAC', dpul: 'جامعة برينستون', poetrydb: 'قاعدة الشعر', gal: 'المكتبة الفرنسية جاليكا',
    oapen: 'منصة OAPEN', oape: 'منصة OAPEN', locper: 'مكتبة الكونجرس', per: 'دوريات',
    bd: 'بودلير', well: 'مكتبة ويلكوم', jps: 'المكتبة الوطنية الصربية', sw: 'ستوري ويفر',
    cudl: 'مكتبة كامبريدج', bod: 'مكتبة بودليان', cm: 'مجموعات رقمية', doaj: 'دليل الدوريات المفتوحة',
    gsa: 'مكتبة القصص العالمية', loceth: 'مكتبة الكونجرس', elpai: 'مصادر مفتوحة', iiif: 'مكتبة رقمية'
  };
  MJ.srcName = function (c, id) { c = c || (id ? srcOf(id, '') : ''); return SRC_AR[c] || 'أرشيف الإنترنت'; };

  var RIGHTS_AR = {
    'pd': 'ملكية عامة', 'pd-us': 'ملكية عامة في الولايات المتحدة', 'cc': 'رخصة مشاع إبداعي',
    'cc-by-4.0': 'رخصة مشاع إبداعي — نسب المصنف', 'aco-pd': 'ملكية عامة — المجموعات العربية',
    'wikisource': 'نص حر على ويكي مصدر', 'hindawi': 'متاح بإذن من المؤسسة وأصحاب الحقوق',
    'oa': 'وصول مفتوح', 'nc': 'رخصة غير تجارية', 'nd': 'رخصة بلا اشتقاق',
    'archive.org': 'حسب ما تعلنه صفحة المصدر', '': 'تُراجع صفحة المصدر'
  };
  MJ.rightsText = function (r) { return RIGHTS_AR[r] || 'حسب ما يعلنه المصدر'; };

  var SEARCH = {
    doab: 'https://directory.doabooks.org/discover?query=', lv: 'https://librivox.org/search?q=',
    bhl: 'https://www.biodiversitylibrary.org/search?searchTerm=',
    oapen: 'https://library.oapen.org/discover?query=', oape: 'https://library.oapen.org/discover?query=',
    dpul: 'https://dpul.princeton.edu/catalog?q=', cudl: 'https://cudl.lib.cam.ac.uk/search?keyword=',
    bod: 'https://digital.bodleian.ox.ac.uk/search/?q=', locper: 'https://www.loc.gov/search/?q=',
    loceth: 'https://www.loc.gov/search/?q='
  };
  var HOME = {
    aco: 'https://dlib.nyu.edu/aco/', hw: 'https://www.hindawi.org/books/', aozora: 'https://www.aozora.gr.jp/',
    asb: 'https://www.parlament.gv.at/', jar: 'https://www.ndl.go.jp/', jps: 'https://www.nb.rs/',
    per: 'https://www.loc.gov/', bulac: 'https://bibliotheque-numerique.bulac.fr/', bd: 'https://gallica.bnf.fr/',
    sw: 'https://storyweaver.org.in/', doaj: 'https://doaj.org/', gsa: 'https://global-asp.github.io/',
    cm: 'https://archive.org/', poetrydb: 'https://poetrydb.org/', iiif: 'https://digital.bodleian.ox.ac.uk/',
    elpai: 'https://www.loc.gov/'
  };
  var BARE = /^(pg|ia|aco|ws|hw|doab|lv|bhl|asb|aozora|kram|dta|jar|jps|oapen|oape|per|bulac|well|bd|locper|dpul|gal|sw|bod|cudl|doaj|loceth|gsa|cm|poem|iiif|ldpd)_/;

  function srcOf(id, src) {
    if (src) return src;
    if (id.indexOf('ia_') === 0) return 'ia';
    if (id.indexOf('aco_') === 0) return 'aco';
    if (id.indexOf('gal_') === 0) return 'gal';
    if (id.indexOf('ws_') === 0) return 'ws';
    if (id.indexOf('cm_') === 0) return 'cm';
    if (/^pg\d+$/.test(id)) return 'pg';
    if (/^hw\d+$/.test(id)) return 'hw';
    return '';
  }
  MJ.srcOf = srcOf;
  MJ.ident = function (r) {
    var id = r[0], src = srcOf(id, r[5] || '');
    if ((src === 'ia' || src === 'cm') && id.indexOf(src + '_') === 0) return id.slice(src.length + 1);
    return '';
  };
  MJ.links = function (r) {
    var id = r[0], src = srcOf(id, r[5] || ''), title = r[1] || '', read = '', dl = '';
    if (src === 'pg' && /^pg\d+$/.test(id)) {
      read = 'https://www.gutenberg.org/ebooks/' + id.slice(2);
      dl = 'https://www.gutenberg.org/cache/epub/' + id.slice(2) + '/pg' + id.slice(2) + '-images-3.epub';
    } else if (src === 'ia' && id.indexOf('ia_') === 0) {
      read = 'https://archive.org/details/' + id.slice(3);
      dl = 'https://archive.org/download/' + id.slice(3);
    } else if (src === '' && !BARE.test(id)) {
      read = 'https://archive.org/details/' + id;
      dl = 'https://archive.org/download/' + id;
    } else if (src === 'ws' && title) {
      read = 'https://ar.wikisource.org/wiki/' + encodeURIComponent(title.replace(/ /g, '_'));
    } else if (src === 'dta' && id.indexOf('dta_') === 0) {
      read = 'https://www.deutschestextarchiv.de/book/show/' + id.slice(4);
    } else if (src === 'kram' && id.indexOf('kram_') === 0) {
      read = 'https://www.digitalniknihovna.cz/mzk/uuid/' + id.slice(5);
    } else if (src === 'well' && id.indexOf('well_') === 0) {
      read = 'https://wellcomecollection.org/works/' + id.slice(5);
    } else if (src === 'gal' && id.indexOf('gal_') === 0) {
      read = 'https://gallica.bnf.fr/ark:/12148/' + id.slice(4);
    }
    if (r[8]) read = r[8];
    if (r[7]) dl = r[7];
    var search = '';
    if (!read) {
      if (SEARCH[src]) search = SEARCH[src] + encodeURIComponent(title);
      else if (HOME[src]) search = HOME[src];
    }
    return { read: read, download: dl, search: search };
  };

  MJ.cover = function (r) {
    var id = r[0], src = srcOf(r[0], r[5] || '');
    if (src === 'pg' && /^pg\d+$/.test(id)) {
      return 'https://www.gutenberg.org/cache/epub/' + id.slice(2) + '/pg' + id.slice(2) + '.cover.medium.jpg';
    }
    if (src === 'ia' && id.indexOf('ia_') === 0) return 'https://archive.org/services/img/' + id.slice(3);
    if (src === '' && !BARE.test(id)) return 'https://archive.org/services/img/' + id;
    return '';
  };

  /* ---------- جلب البيانات ---------- */
  var cache = {};
  MJ.getJSON = function (url, cb) {
    if (cache[url]) { cb(null, cache[url]); return; }
    var x = new XMLHttpRequest();
    x.open('GET', url, true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      if (x.status >= 200 && x.status < 300) {
        var o = null;
        try { o = JSON.parse(x.responseText); } catch (e) { cb({ code: 0, parse: 1 }); return; }
        cache[url] = o;
        cb(null, o);
      } else { cb({ code: x.status || 0 }); }
    };
    x.onerror = function () { cb({ code: 0 }); };
    x.send(null);
  };

  MJ.meta = function (cb) {
    MJ.getJSON('/miraj/data/meta.json', function (e, m) {
      if (e) { cb(e); return; }
      MJ.metaData = m;
      cb(null, m);
    });
  };

  var PARTS = 16, parts = {}, loading = {};
  MJ.PARTS = PARTS;
  MJ.shard = function (n, cb) {
    if (parts[n]) { cb(null, parts[n]); return; }
    if (loading[n]) { loading[n].push(cb); return; }
    loading[n] = [cb];
    MJ.getJSON('data/books-' + n + '.json', function (e, list) {
      parts[n] = e ? [] : list;
      var q = loading[n] || [];
      loading[n] = [];
      for (var i = 0; i < q.length; i++) q[i](e, parts[n]);
    });
  };
  MJ.eachShard = function (fn, done) {
    var n = 0;
    function step() {
      if (n >= PARTS) { if (done) done(); return; }
      n++;
      MJ.shard(n, function () { fn(n); step(); });
    }
    step();
  };
  MJ.all = function (cb) {
    if (MJ.allData) { cb(null, MJ.allData); return; }
    var out = [], n = 0;
    MJ.eachShard(function (i) {
      var p = parts[i] || [];
      for (var j = 0; j < p.length; j++) out.push(p[j]);
    }, function () { MJ.allData = out; cb(null, out); });
  };

  /* ---------- بطاقة كتاب ---------- */
  MJ.coverHTML = function (r, badge) {
    var src = MJ.cover(r), t = MJ.esc(r[11] || r[1]), a = MJ.esc(r[2] || '');
    var h = 0, i, s0 = String(r[1] || '');
    for (i = 0; i < s0.length; i++) h = (h * 31 + s0.charCodeAt(i)) % 360;
    var bg = 'background:linear-gradient(165deg, hsla(' + h + ',42%,48%,.26), rgba(13,22,38,.93) 62%)';
    return '<div class="cover">' +
      '<div class="cover-fb" style="' + bg + '"><span class="t">' + t + '</span><span class="a">' + a + '</span></div>' +
      (src ? '<img src="' + src + '" alt="" loading="lazy" onerror="this.parentNode.removeChild(this)">' : '') +
      (badge ? '<span class="badge">' + badge + '</span>' : '') +
      '</div>';
  };
  MJ.copy = function (r) { return r[10] === 1; };
  MJ.copies = function (r) { return r[9] > 1 ? r[9] : 0; };
  MJ.title = function (r) { return (r[11] || r[1]); };
  MJ.card = function (r) {
    var c = MJ.copies(r), alt = r[11] ? ' title="' + MJ.esc(r[1]) + '"' : '';
    return '<a class="bcard" href="book.html?id=' + encodeURIComponent(r[0]) + '">' +
      MJ.coverHTML(r, c ? MJ.fmt(c) + ' نسخ' : '') +
      '<div class="bt"' + alt + '>' + MJ.esc(MJ.title(r)) + '</div>' +
      '<div class="ba">' + MJ.esc(r[2] || 'مؤلف غير معروف') + '</div></a>';
  };
  MJ.fill = function (host, list, badge) {
    var h = '', i, n = 0;
    for (i = 0; i < list.length && n < 240; i++) {
      if (MJ.copy(list[i])) continue;
      h += MJ.card(list[i], badge);
      n++;
    }
    host.innerHTML = h;
  };

  /* ---------- الترويسة والتنقل ---------- */
  function ready(fn) {
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  MJ.ready = ready;

  ready(function () {
    /* لوحة الألوان */
    var panel = $('#colorPanel'), cbtn = $('#colorBtn');
    if (panel && cbtn) {
      cbtn.addEventListener('click', function (e) {
        e.stopPropagation();
        panel.hidden = !panel.hidden;
        cbtn.setAttribute('aria-expanded', panel.hidden ? 'false' : 'true');
      });
      d.addEventListener('click', function (e) {
        if (!panel.hidden && !panel.contains(e.target)) { panel.hidden = true; cbtn.setAttribute('aria-expanded', 'false'); }
      });
      $$('[data-mode]', panel).forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-mode') === (store('miraj.mode') || 'dark') ? 'true' : 'false');
        b.addEventListener('click', function () {
          MJ.setMode(b.getAttribute('data-mode'));
          $$('[data-mode]', panel).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
        });
      });
      $$('[data-accent]', panel).forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-accent') === (store('miraj.accent') || 'gold') ? 'true' : 'false');
        b.addEventListener('click', function () {
          MJ.setAccent(b.getAttribute('data-accent'));
          $$('[data-accent]', panel).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          b.setAttribute('aria-pressed', 'true');
        });
      });
    }

    /* الدرج */
    var dr = $('#drawer');
    if (dr) {
      $$('[data-drawer-open]').forEach(function (b) {
        b.addEventListener('click', function () { dr.classList.add('is-open'); var i = $('#drawerSearch'); if (i) setTimeout(function () { i.focus(); }, 60); });
      });
      $$('[data-drawer-close]').forEach(function (b) {
        b.addEventListener('click', function () { dr.classList.remove('is-open'); });
      });
      d.addEventListener('keydown', function (e) { if (e.keyCode === 27) dr.classList.remove('is-open'); });
    }

    /* المشاركة */
    $$('[data-share]').forEach(function (b) {
      b.addEventListener('click', function () {
        var url = w.location.href.split('#')[0], title = d.title;
        if (navigator.share) { navigator.share({ title: title, url: url }); return; }
        var tmp = d.createElement('textarea');
        tmp.value = url; d.body.appendChild(tmp); tmp.select();
        try { d.execCommand('copy'); } catch (e) {}
        d.body.removeChild(tmp);
        var old = b.getAttribute('title');
        b.setAttribute('title', 'تم نسخ الرابط');
        b.classList.add('is-done');
        setTimeout(function () { b.setAttribute('title', old || 'مشاركة'); b.classList.remove('is-done'); }, 1600);
      });
    });

    /* أزرار التنقل الأربعة */
    var nav = $('#navbtns');
    if (nav) {
      var bh = $('#navBack'), bf = $('#navFwd');
      if (bh) bh.addEventListener('click', function () { w.history.back(); });
      if (bf) bf.addEventListener('click', function () { w.history.forward(); });
      var bu = $('#navTop'), bd = $('#navBot');
      if (bu) bu.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: 'smooth' }); });
      if (bd) bd.addEventListener('click', function () { w.scrollTo({ top: d.body.scrollHeight, behavior: 'smooth' }); });
    }

    /* عدّاد الزيارات على الجهاز — رقم حقيقي لا مُقدَّر */
    var v = parseInt(store('miraj.visits') || '0', 10) + 1;
    store('miraj.visits', String(v));
    $$('[data-visits]').forEach(function (n) { n.textContent = MJ.fmt(v); });

    /* تثبيت التطبيق */
    var deferred = null;
    w.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
    $$('#installNow').forEach(function (b) {
      b.addEventListener('click', function () {
        if (deferred) { deferred.prompt(); deferred = null; return; }
        b.innerHTML = 'من قائمة المتصفح: تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية';
        b.classList.add('btn-gold');
      });
    });

    /* سنة الحقوق */
    $$('[data-year]').forEach(function (n) { n.textContent = MJ.fmt(new Date().getFullYear()); });
  });
})(window, document);
