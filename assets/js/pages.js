/* مِعراج — صفحات: الرئيسية، الأقسام، المكتبات، الدوريات */
(function (w, d) {
  'use strict';
  var MJ = w.MJ, $ = MJ.$, $$ = MJ.$$, esc = MJ.esc, fmt = MJ.fmt;
  var page = (d.body.getAttribute('data-page') || '');

  function statCards(host, s) {
    if (!host) return;
    var items = [
      [fmt(s.records), 'مدخلًا في الفهرس', 'كل مدخل بمصدره'],
      [fmt(s.arabic), 'مدخلًا بالعربية', 'من مجموع الفهرس'],
      [fmt(s.works), 'عملًا مستقلًا', 'بعد جمع نسخ العمل'],
      [fmt(s.cats), 'قسمًا', 'كل قسم بكتبه']
    ];
    var h = '', i;
    for (i = 0; i < items.length; i++) {
      h += '<div class="stat card"><span class="stat-n">' + items[i][0] + '</span>' +
        '<span class="stat-l">' + items[i][1] + '</span>' +
        (items[i][2] ? '<span class="stat-s">' + items[i][2] + '</span>' : '') + '</div>';
    }
    host.innerHTML = h;
  }

  function catCard(c) {
    return '<a class="cat" href="category.html?c=' + encodeURIComponent(c.id) + '">' +
      '<span class="cat-ico"><svg class="icon" aria-hidden="true"><use href="#' + c.icon + '"></use></svg></span>' +
      '<span class="cat-t"><span class="cat-n">' + esc(c.ar) + '</span>' +
      '<span class="cat-c">' + fmt(c.n) + ' كتابًا</span></span></a>';
  }

  function libCard(l) {
    return '<article class="lib card"><h3><svg class="icon" aria-hidden="true"><use href="#i-library"></use></svg>' +
      esc(l.name_ar) + '</h3><p>' + esc(l.desc_ar) + '</p>' +
      '<span class="lic">' + esc(l.license_ar) + '</span>' +
      '<a class="go" href="' + esc(l.url) + '" target="_blank" rel="noopener">زيارة المكتبة' +
      '<svg class="icon" aria-hidden="true"><use href="#i-external"></use></svg></a></article>';
  }

  function boot(fn) {
    MJ.meta(function (e, m) {
      if (e) {
        $$('[data-loading]').forEach(function (n) { n.innerHTML = '<div class="empty"><svg class="icon"><use href="#i-info"></use></svg>تعذّر تحميل بيانات المكتبة. أعد تحميل الصفحة.</div>'; });
        return;
      }
      fn(m);
    });
  }

  if (page === 'home') {
    boot(function (m) {
      statCards($('#stats'), m.stats);
      var cats = m.cats.slice().sort(function (a, b) { return b.n - a.n; });
      var host = $('#cats');
      if (host) {
        var h = '', i, n = Math.min(11, cats.length);
        for (i = 0; i < n; i++) h += catCard(cats[i]);
        h += '<a class="cat" href="sections.html"><span class="cat-ico"><svg class="icon" aria-hidden="true"><use href="#i-grid"></use></svg></span>' +
          '<span class="cat-t"><span class="cat-n">كل الأقسام</span><span class="cat-c">' + fmt(m.stats.cats) + ' قسمًا</span></span></a>';
        host.innerHTML = h;
      }
      var shelf = $('#picks');
      if (shelf) {
        var ph = '', j;
        for (j = 0; j < m.picks.length; j++) {
          var r = [m.picks[j][0], m.picks[j][1], m.picks[j][2], m.picks[j][3], 'ar', ''];
          ph += MJ.card(r);
        }
        shelf.innerHTML = ph;
      }
      var fresh = $('#fresh');
      if (fresh) {
        var fh = '', k;
        for (k = 0; k < m.fresh.length; k++) {
          fh += MJ.card([m.fresh[k][0], m.fresh[k][1], m.fresh[k][2], m.fresh[k][3], '', '']);
        }
        fresh.innerHTML = fh;
      }
      var lh = $('#libStrip');
      if (lh) {
        MJ.getJSON('/miraj/data/libraries.json', function (e2, libs) {
          if (e2 || !libs) return;
          var out = '', i2, n2 = Math.min(6, libs.length);
          for (i2 = 0; i2 < n2; i2++) out += libCard(libs[i2]);
          lh.innerHTML = out;
        });
      }
      $$('[data-count]').forEach(function (n) {
        var k = n.getAttribute('data-count');
        if (m.stats[k] != null) n.textContent = fmt(m.stats[k]);
      });
    });
  }

  if (page === 'sections') {
    boot(function (m) {
      var cats = m.cats.slice().sort(function (a, b) { return b.n - a.n; });
      var host = $('#allCats');
      if (host) {
        var h = '', i;
        for (i = 0; i < cats.length; i++) h += catCard(cats[i]);
        host.innerHTML = h;
      }
      $$('[data-count]').forEach(function (n) {
        var k = n.getAttribute('data-count');
        if (m.stats[k] != null) n.textContent = fmt(m.stats[k]);
      });
    });
  }

  if (page === 'libraries') {
    MJ.getJSON('/miraj/data/libraries.json', function (e, libs) {
      var host = $('#libs');
      if (e || !libs) {
        if (host) host.innerHTML = '<div class="empty"><svg class="icon"><use href="#i-info"></use></svg>تعذّر تحميل قائمة المكتبات.</div>';
        return;
      }
      var h = '', i;
      for (i = 0; i < libs.length; i++) h += libCard(libs[i]);
      if (host) host.innerHTML = h;
      $$('[data-libcount]').forEach(function (n) { n.textContent = fmt(libs.length); });
    });
  }

  if (page === 'periodicals') {
    boot(function (m) {
      var cat = null, i;
      for (i = 0; i < m.cats.length; i++) if (m.cats[i].id === 'dawriyat') cat = m.cats[i];
      $$('[data-percount]').forEach(function (n) { n.textContent = cat ? fmt(cat.n) : ''; });
      var host = $('#perList');
      if (!host) return;
      host.innerHTML = '<div class="loading"><span class="spin"></span> نفتح أرشيف الدوريات…</div>';
      var all = [], n = 0;
      MJ.eachShard(function (k) {
        MJ.shard(k, function (e2, list) {
          if (e2 || !list) return;
          for (var j = 0; j < list.length; j++) if (list[j][3] === 'dawriyat') all.push(list[j]);
          n++;
        });
      }, function () {
        all.sort(function (a, b) { return (b[4] === 'ar' ? 1 : 0) - (a[4] === 'ar' ? 1 : 0); });
        MJ.fill(host, all.slice(0, 60));
        var more = $('#perMore');
        if (more) {
          if (all.length > 60) {
            more.innerHTML = '<a class="btn btn-gold" href="category.html?c=dawriyat">كل الدوريات (' + fmt(all.length) + ')</a>';
          } else { more.innerHTML = ''; }
        }
      });
    });
  }
})(window, document);
