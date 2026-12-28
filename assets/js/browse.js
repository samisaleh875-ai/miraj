/* مِعراج — تصفّح: القسم، البحث، صفحة الكتاب */
(function (w, d) {
  'use strict';
  var MJ = w.MJ, $ = MJ.$, $$ = MJ.$$, esc = MJ.esc, fmt = MJ.fmt;
  var page = (d.body.getAttribute('data-page') || '');
  var PAGE_SIZE = 48;
  var LANGS = {};

  function langName(c) { return LANGS[c] || c || 'غير محددة'; }
  function arTitle(r) { return /[\u0600-\u06FF]/.test(String(r[1] || '')); }

  function boot(fn) {
    MJ.meta(function (e, m) {
      if (e) {
        $$('[data-loading]').forEach(function (n) {
          n.innerHTML = '<div class="empty"><svg class="icon"><use href="#i-info"></use></svg>تعذّر تحميل بيانات المكتبة.</div>';
        });
        return;
      }
      var i;
      for (i = 0; i < m.langs.length; i++) LANGS[m.langs[i][0]] = m.langs[i][1];
      fn(m);
    });
  }

  function catName(m, id) {
    for (var i = 0; i < m.cats.length; i++) if (m.cats[i].id === id) return m.cats[i].ar;
    return id;
  }

  function pager(host, cur, total, go) {
    if (!host) return;
    if (total <= 1) { host.innerHTML = ''; return; }
    var h = '', i, list = [];
    list.push(1);
    for (i = cur - 2; i <= cur + 2; i++) if (i > 1 && i < total) list.push(i);
    if (total > 1) list.push(total);
    var seen = {};
    h += '<button type="button" data-p="' + (cur - 1) + '"' + (cur <= 1 ? ' disabled' : '') + '>السابق</button>';
    for (i = 0; i < list.length; i++) {
      var p = list[i];
      if (seen[p]) continue;
      seen[p] = 1;
      if (i > 0 && list[i] - list[i - 1] > 1) h += '<button type="button" disabled>…</button>';
      h += '<button type="button" data-p="' + p + '"' + (p === cur ? ' aria-current="true"' : '') + '>' + fmt(p) + '</button>';
    }
    h += '<button type="button" data-p="' + (cur + 1) + '"' + (cur >= total ? ' disabled' : '') + '>التالي</button>';
    host.innerHTML = h;
    $$('button[data-p]', host).forEach(function (b) {
      b.addEventListener('click', function () {
        var p2 = parseInt(b.getAttribute('data-p'), 10);
        if (p2 >= 1 && p2 <= total) go(p2);
      });
    });
  }

  /* ================= القسم ================= */
  if (page === 'category') {
    boot(function (m) {
      var cid = MJ.qs('c') || 'hist', cat = null, i;
      for (i = 0; i < m.cats.length; i++) if (m.cats[i].id === cid) cat = m.cats[i];
      if (!cat) cat = { id: cid, ar: 'قسم', n: 0, icon: 'i-book' };
      d.title = cat.ar + ' — مِعراج';
      var h1 = $('#catTitle'); if (h1) h1.textContent = cat.ar;
      var cr = $('#crumbCat'); if (cr) cr.textContent = cat.ar;
      var ic = $('#catIcon'); if (ic) ic.setAttribute('href', '#' + cat.icon);

      var host = $('#books'), info = $('#count'), loading = $('#loading'), bar = $('#bar');
      var langSel = $('#langSel'), srt = $('#sortSel');
      var state = { page: parseInt(MJ.qs('page') || '1', 10) || 1, lang: MJ.qs('lang') || '', sort: MJ.qs('sort') || 'def', rows: [], done: false };
      if (bar) bar.innerHTML = '<i style="width:6%"></i>';

      function paint() {
        var out = [], x;
        for (x = 0; x < state.rows.length; x++) if ((!state.lang || state.rows[x][4] === state.lang) && !MJ.copy(state.rows[x])) out.push(state.rows[x]);
        if (state.sort === 'title') out.sort(function (a, b) { return String(MJ.title(a)).localeCompare(String(MJ.title(b)), 'ar'); });
        else if (state.sort === 'author') out.sort(function (a, b) { return String(a[2] || '').localeCompare(String(b[2] || ''), 'ar'); });
        else out.sort(function (a, b) {
          var aa = arTitle(a) ? 0 : (a[4] === 'ar' ? 1 : 2), bb = arTitle(b) ? 0 : (b[4] === 'ar' ? 1 : 2);
          if (aa !== bb) return aa - bb;
          return String(MJ.title(a)).localeCompare(String(MJ.title(b)), 'ar');
        });
        var total = out.length, pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        if (state.page > pages) state.page = pages;
        var slice = out.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
        if (info) {
          info.innerHTML = state.done
            ? 'هذا القسم فيه <b>' + fmt(total) + '</b> كتابًا' + (state.lang ? ' باللغة المختارة' : '')
            : 'نعرض أول النتائج… ما زلنا نجمع كتب القسم من الفهرس';
        }
        if (!total) {
          if (state.done) {
            host.innerHTML = '<div class="empty"><svg class="icon"><use href="#i-book"></use></svg>لا توجد كتب في هذا القسم بهذه اللغة.</div>';
          }
          pager($('#pager'), 1, 1, function () {});
          return;
        }
        MJ.fill(host, slice);
        pager($('#pager'), state.page, state.done ? pages : 1, function (p) {
          state.page = p;
          paint();
          w.scrollTo({ top: host.offsetTop - 90, behavior: 'smooth' });
        });
      }

      if (langSel) langSel.addEventListener('change', function () { state.lang = langSel.value; state.page = 1; paint(); });
      if (srt) srt.addEventListener('change', function () { state.sort = srt.value; state.page = 1; paint(); });
      paint();

      MJ.eachShard(function (k) {
        MJ.shard(k, function (e2, list) {
          if (e2 || !list) return;
          for (var j = 0; j < list.length; j++) if (list[j][3] === cid) state.rows.push(list[j]);
          if (state.rows.length >= PAGE_SIZE) paint();
        });
        if (bar) bar.firstChild.style.width = Math.round((k / MJ.PARTS) * 100) + '%';
      }, function () {
        state.done = true;
        if (loading) loading.style.display = 'none';
        if (bar) bar.style.display = 'none';
        if (langSel) {
          var langs = {}, k2;
          for (k2 = 0; k2 < state.rows.length; k2++) langs[state.rows[k2][4]] = (langs[state.rows[k2][4]] || 0) + 1;
          var codes = [];
          for (var c in langs) if (langs.hasOwnProperty(c) && langs[c] >= 10) codes.push(c);
          codes.sort(function (a, b) { return langs[b] - langs[a]; });
          var oh = '<option value="">كل اللغات</option>';
          for (var q = 0; q < codes.length; q++) {
            oh += '<option value="' + esc(codes[q]) + '"' + (codes[q] === state.lang ? ' selected' : '') + '>' +
              esc(langName(codes[q])) + ' (' + fmt(langs[codes[q]]) + ')</option>';
          }
          langSel.innerHTML = oh;
        }
        paint();
      });
    });
  }

  /* ================= البحث ================= */
  if (page === 'search') {
    boot(function (m) {
      var input = $('#q'), form = $('#searchForm');
      var host = $('#results'), info = $('#count'), loading = $('#loading'), bar = $('#bar');
      var sel = $('#catSel'), lsel = $('#langSel');
      var state = { q: MJ.qs('q') || '', cat: MJ.qs('c') || '', lang: MJ.qs('l') || '', hits: [], done: false, shown: 60 };

      if (sel) {
        var ch = '<option value="">كل الأقسام</option>';
        var cats = m.cats.slice().sort(function (a, b) { return b.n - a.n; });
        for (var i = 0; i < cats.length; i++) ch += '<option value="' + esc(cats[i].id) + '">' + esc(cats[i].ar) + '</option>';
        sel.innerHTML = ch;
        sel.addEventListener('change', function () { state.cat = sel.value; state.shown = 60; paint(); });
      }
      if (lsel) {
        var lh = '<option value="">كل اللغات</option>';
        for (var j = 0; j < m.langs.length; j++) lh += '<option value="' + esc(m.langs[j][0]) + '">' + esc(m.langs[j][1]) + '</option>';
        lsel.innerHTML = lh;
        lsel.addEventListener('change', function () { state.lang = lsel.value; state.shown = 60; paint(); });
      }

      function norm(s) {
        s = String(s || '').toLowerCase();
        return s.replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
      }
      var qn = norm(state.q);

      function match(r) {
        if (state.cat && r[3] !== state.cat) return false;
        if (state.lang && r[4] !== state.lang) return false;
        if (!qn) return true;
        return norm(r[1]).indexOf(qn) > -1 || norm(r[2]).indexOf(qn) > -1 || (r[11] && norm(r[11]).indexOf(qn) > -1);
      }
      function paint() {
        var out = [], i2;
        for (i2 = 0; i2 < state.hits.length; i2++) if (match(state.hits[i2]) && !MJ.copy(state.hits[i2])) out.push(state.hits[i2]);
        out.sort(function (a, b) {
          var aa = a[4] === 'ar' ? 0 : 1, bb = b[4] === 'ar' ? 0 : 1;
          if (aa !== bb) return aa - bb;
          return 0;
        });
        if (info) {
          if (!qn && !state.cat && !state.lang) info.innerHTML = 'اكتب كلمة في مربع البحث، أو اختر قسمًا.';
          else info.innerHTML = 'النتائج: <b>' + fmt(out.length) + '</b>' + (state.done ? '' : ' حتى الآن — ما زال يبحث في بقية الفهرس');
        }
        if (!out.length) {
          host.innerHTML = qn || state.cat || state.lang
            ? '<div class="empty"><svg class="icon"><use href="#i-search"></use></svg>لا توجد نتائج مطابقة. جرّب كلمة أقصر أو ابحث باسم المؤلف.</div>' : '';
          return;
        }
        MJ.fill(host, out.slice(0, state.shown));
        var more = $('#more');
        if (more) {
          more.innerHTML = out.length > state.shown
            ? '<button type="button" class="btn" id="moreBtn">المزيد (' + fmt(out.length - state.shown) + ')</button>' : '';
          var mb = $('#moreBtn');
          if (mb) mb.addEventListener('click', function () { state.shown += 60; paint(); });
        }
      }

      if (input) {
        input.value = state.q;
        var t = null;
        input.addEventListener('input', function () {
          clearTimeout(t);
          t = setTimeout(function () {
            state.q = input.value;
            qn = norm(state.q);
            state.shown = 60;
            paint();
          }, 200);
        });
      }
      if (form) form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (input) { state.q = input.value; qn = norm(state.q); paint(); }
        try { w.history.replaceState(null, '', 'search.html?q=' + encodeURIComponent(state.q)); } catch (er) {}
      });

      if (loading) loading.style.display = 'flex';
      MJ.eachShard(function (k) {
        MJ.shard(k, function (e2, list) {
          if (e2 || !list) return;
          for (var z = 0; z < list.length; z++) state.hits.push(list[z]);
          if (bar) bar.firstChild.style.width = Math.round((k / MJ.PARTS) * 100) + '%';
          paint();
        });
      }, function () {
        state.done = true;
        if (loading) loading.style.display = 'none';
        if (bar) bar.style.display = 'none';
        paint();
      });
      paint();
    });
  }

  /* ================= صفحة الكتاب ================= */
  if (page === 'book') {
    var id = MJ.qs('id');
    boot(function (m) {
      var host = $('#book');
      if (!id) { host.innerHTML = '<div class="empty"><svg class="icon"><use href="#i-book"></use></svg>لم يُحدَّد كتاب.</div>'; return; }
      var ranges = m.ranges, n = 0, i;
      for (i = 0; i < ranges.length; i++) {
        if (id >= ranges[i][0] && id <= ranges[i][1]) { n = i + 1; break; }
      }
      if (!n) n = 1;
      MJ.shard(n, function (e, list) {
        var rec = null, j;
        if (!e && list) for (j = 0; j < list.length; j++) if (list[j][0] === id) { rec = list[j]; break; }
        if (!rec) {
          MJ.all(function (e3, all) {
            for (var z = 0; z < all.length; z++) if (all[z][0] === id) { rec = all[z]; break; }
            if (rec) draw(rec, m); else host.innerHTML = '<div class="empty"><svg class="icon"><use href="#i-info"></use></svg>هذا الكتاب غير موجود في الفهرس.</div>';
          });
          return;
        }
        draw(rec, m);
      });

      function draw(r, meta) {
        var L = MJ.links(r), cover = MJ.cover(r), cat = catName(meta, r[3]);
        d.title = MJ.title(r) + ' — ' + (r[2] || 'مِعراج');
        var cr = $('#crumbBook'); if (cr) cr.textContent = MJ.title(r);
        var h = '<div class="book-top">' +
          '<div class="book-cover">' + MJ.coverHTML(r) + '</div>' +
          '<div class="book-info">' +
          '<h1 class="book-title">' + esc(MJ.title(r)) + '</h1>' +
          (r[11] ? '<p style="color:var(--muted);font-family:var(--font-ui);font-size:.86rem;margin:-4px 0 12px">العنوان في المصدر: ' + esc(r[1]) + '</p>' : '') +
          (r[2] ? '<p class="book-author"><svg class="icon" aria-hidden="true"><use href="#i-user"></use></svg>' + esc(r[2]) + '</p>' : '') +
          '<div class="book-meta">' +
          '<a class="meta-pill" href="category.html?c=' + encodeURIComponent(r[3]) + '"><svg class="icon"><use href="#' + catIcon(meta, r[3]) + '"></use></svg>' + esc(cat) + '</a>' +
          '<span class="meta-pill"><svg class="icon"><use href="#i-globe"></use></svg>' + esc(langName(r[4])) + '</span>' +
          '<span class="meta-pill"><svg class="icon"><use href="#i-library"></use></svg>' + esc(MJ.srcName(r[5], r[0])) + '</span>' +
          '<span class="meta-pill"><svg class="icon"><use href="#i-shield"></use></svg>' + esc(MJ.rightsText(r[6])) + '</span>' +
          '</div>' +
          '<div class="book-actions">' +
          (L.read ? '<a class="btn btn-gold" href="' + esc(L.read) + '" target="_blank" rel="noopener"><svg class="icon"><use href="#i-bookopen"></use></svg>اقرأ من المصدر</a>' : '') +
          (L.download ? '<a class="btn" href="' + esc(L.download) + '" target="_blank" rel="noopener" data-dl="1"><svg class="icon"><use href="#i-download"></use></svg>تحميل</a>' : '') +
          (!L.read && L.search ? '<a class="btn" href="' + esc(L.search) + '" target="_blank" rel="noopener"><svg class="icon"><use href="#i-search"></use></svg>ابحث عنه في المصدر</a>' : '') +
          (MJ.ident(r) ? '<button type="button" class="btn" id="readHere"><svg class="icon"><use href="#i-bookopen"></use></svg>اقرأ داخل الصفحة</button>' : '') +
          '<button type="button" class="btn btn-ghost" data-share><svg class="icon"><use href="#i-share"></use></svg>مشاركة</button>' +
          '</div>' +
          '<div class="rights"><h3><svg class="icon"><use href="#i-shield"></use></svg>حالة الحقوق</h3><p>' +
          esc(MJ.rightsText(r[6])) + '. مِعراج لا يستضيف نسخًا من الكتب؛ كل قراءة أو تحميل يحدث على موقع المصدر نفسه، ويرجع إلى صفحته لمعرفة الشروط قبل أي استخدام يتجاوز القراءة الشخصية.</p>' +
          (L.read ? '<p style="margin-top:8px"><a href="' + esc(L.read) + '" target="_blank" rel="noopener">الاطلاع على إفادة الحقوق في صفحة المصدر ←</a></p>' : '') +
          (!L.read ? '<p style="margin-top:8px;color:var(--warn)">لا يوجد لهذا الكتاب رابط مباشر متحقق في مصدره. زر «ابحث عنه في المصدر» يفتح بحثًا باسم الكتاب في موقع المصدر، وليس صفحة الكتاب.</p>' : '') +
          '</div>' +
          '<p style="color:var(--muted);font-family:var(--font-ui);font-size:.84rem">رقم الكتاب في الفهرس: ' + esc(r[0]) + '</p>' +
          '</div></div>';
        host.innerHTML = h;
        var rh = $('#readHere', host);
        if (rh) rh.addEventListener('click', function () {
          var box = d.createElement('div');
          box.className = 'reader';
          box.innerHTML = '<div class="reader-bar"><span>قارئ المصدر — أرشيف الإنترنت</span>' +
            '<a href="' + esc(L.read) + '" target="_blank" rel="noopener">فتح في تبويب جديد</a></div>' +
            '<iframe src="https://archive.org/embed/' + encodeURIComponent(MJ.ident(r)) + '" title="قارئ الكتاب" loading="lazy" allowfullscreen></iframe>';
          host.appendChild(box);
          rh.style.display = 'none';
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        var sh = $('[data-share]', host);
        if (sh) sh.addEventListener('click', function () {
          var url = w.location.href;
          if (navigator.share) { navigator.share({ title: d.title, url: url }); return; }
          var tmp = d.createElement('textarea');
          tmp.value = url; d.body.appendChild(tmp); tmp.select();
          try { d.execCommand('copy'); } catch (e) {}
          d.body.removeChild(tmp);
          sh.innerHTML = '<svg class="icon"><use href="#i-check"></use></svg>تم نسخ الرابط';
        });

        /* كتب أخرى للمؤلف + في نفس القسم */
        var same = [], byAuthor = [];
        MJ.all(function (e2, all) {
          if (e2) return;
          var i2, t = norm2(r[1]), a = norm2(r[2] || '');
          for (i2 = 0; i2 < all.length; i2++) {
            var x = all[i2];
            if (x[0] === r[0]) continue;
            if (MJ.copy(x)) continue;
            if (a && norm2(x[2] || '') === a) byAuthor.push(x);
            if (same.length < 12 && x[3] === r[3] && x[4] === r[4]) same.push(x);
          }
          var h2 = $('#authorShelf'), host2 = $('#sameShelf');
          var unknownAuthor = !r[2] || r[2] === 'مؤلف غير معروف';
          if (h2) {
            if (!unknownAuthor && byAuthor.length > 1) {
              $('#authorBlock').style.display = '';
              h2.innerHTML = byAuthor.slice(0, 12).map(function (x) { return MJ.card(x); }).join('');
              $('#authorCount').textContent = fmt(byAuthor.length);
            }
          }
          if (host2) host2.innerHTML = same.map(function (x) { return MJ.card(x); }).join('');
        });
      }

      function norm2(s) {
        return String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
      }
      function catIcon(meta, cid) {
        for (var z = 0; z < meta.cats.length; z++) if (meta.cats[z].id === cid) return meta.cats[z].icon;
        return 'i-book';
      }
    });
  }
})(window, document);
