// _worker.js — Miraj site worker (reconstruction of the original Pages Functions)
// Routes: /book/<id> SSR, /api/apk, /api/report, /api/stats. Everything else -> static assets.

const SITE = 'https://miraj-7ng.pages.dev';

// miraj-book-records-v1: built from catalog data before upload.
const BOOK_ASSETS = '/_book-render/';
// 110 x 301: duplicate archive records (removed -> surviving)
const REDIRECT_301 = {
  '1888_20221010': 'ia_1888_20221010',
  'AAlexandrina-013925': 'ia_AAlexandrina-013925',
  'AAlexandrina-027893': 'ia_AAlexandrina-027893',
  'AAlexandrina-027993': 'ia_AAlexandrina-027993',
  'AAlexandrina-033448': 'ia_AAlexandrina-033448',
  'AAlexandrina-045736': 'ia_AAlexandrina-045736',
  'AAlexandrina-051858': 'ia_AAlexandrina-051858',
  'AAlexandrina-052009': 'ia_AAlexandrina-052009',
  'AAlexandrina-057263': 'ia_AAlexandrina-057263',
  'AAlexandrina-059069': 'ia_AAlexandrina-059069',
  'AAlexandrina-062484': 'ia_AAlexandrina-062484',
  'AAlexandrina-063040': 'ia_AAlexandrina-063040',
  'AAlexandrina-068528': 'ia_AAlexandrina-068528',
  'AAlexandrina-071781': 'ia_AAlexandrina-071781',
  'AAlexandrina-085028': 'ia_AAlexandrina-085028',
  'AAlexandrina-088631': 'ia_AAlexandrina-088631',
  'AAlexandrina-099214': 'ia_AAlexandrina-099214',
  'AAlexandrina-100022': 'ia_AAlexandrina-100022',
  'AAlexandrina-100875': 'ia_AAlexandrina-100875',
  'AAlexandrina-101541': 'ia_AAlexandrina-101541',
  'AAlexandrina-112459': 'ia_AAlexandrina-112459',
  'AAlexandrina-114680': 'ia_AAlexandrina-114680',
  'AAlexandrina-117232': 'ia_AAlexandrina-117232',
  'AAlexandrina-118992': 'ia_AAlexandrina-118992',
  'AAlexandrina-121682': 'ia_AAlexandrina-121682',
  'AAlexandrina-124529': 'ia_AAlexandrina-124529',
  'AAlexandrina-128240': 'ia_AAlexandrina-128240',
  'AAlexandrina-129173': 'ia_AAlexandrina-129173',
  'AAlexandrina-134196': 'ia_AAlexandrina-134196',
  'AAlexandrina-134259': 'ia_AAlexandrina-134259',
  'AAlexandrina-138157': 'ia_AAlexandrina-138157',
  'AAlexandrina-138546': 'ia_AAlexandrina-138546',
  'AAlexandrina-139073': 'ia_AAlexandrina-139073',
  'AAlexandrina-140218': 'ia_AAlexandrina-140218',
  'AAlexandrina-140258': 'ia_AAlexandrina-140258',
  'AAlexandrina-140454': 'ia_AAlexandrina-140454',
  'AAlexandrina-140627': 'ia_AAlexandrina-140627',
  'AAlexandrina-140723': 'ia_AAlexandrina-140723',
  'AAlexandrina-141615': 'ia_AAlexandrina-141615',
  'AAlexandrina-141618': 'ia_AAlexandrina-141618',
  'AAlexandrina-141645': 'ia_AAlexandrina-141645',
  'AAlexandrina-142178': 'ia_AAlexandrina-142178',
  'AAlexandrina-142327': 'ia_AAlexandrina-142327',
  'AAlexandrina-142832': 'ia_AAlexandrina-142832',
  'AAlexandrina-142895': 'ia_AAlexandrina-142895',
  'AAlexandrina-142939': 'ia_AAlexandrina-142939',
  'AAlexandrina-144272': 'ia_AAlexandrina-144272',
  'AAlexandrina-144473': 'ia_AAlexandrina-144473',
  'AAlexandrina-144723': 'ia_AAlexandrina-144723',
  'AAlexandrina-145024': 'ia_AAlexandrina-145024',
  'AAlexandrina-145025': 'ia_AAlexandrina-145025',
  'AAlexandrina-145181': 'ia_AAlexandrina-145181',
  'AAlexandrina-145486': 'ia_AAlexandrina-145486',
  'AAlexandrina-145575': 'ia_AAlexandrina-145575',
  'AAlexandrina-146900': 'ia_AAlexandrina-146900',
  'AAlexandrina-148109': 'ia_AAlexandrina-148109',
  'AAlexandrina-148399': 'ia_AAlexandrina-148399',
  'AAlexandrina-148745': 'ia_AAlexandrina-148745',
  'AAlexandrina-149843': 'ia_AAlexandrina-149843',
  'AAlexandrina-151950': 'ia_AAlexandrina-151950',
  'AAlexandrina-152022': 'ia_AAlexandrina-152022',
  'AAlexandrina-152026': 'ia_AAlexandrina-152026',
  'AAlexandrina-154295': 'ia_AAlexandrina-154295',
  'AAlexandrina-156156': 'ia_AAlexandrina-156156',
  'AAlexandrina-156167': 'ia_AAlexandrina-156167',
  'AAlexandrina-156900': 'ia_AAlexandrina-156900',
  'AAlexandrina-156924': 'ia_AAlexandrina-156924',
  'AAlexandrina-156951': 'ia_AAlexandrina-156951',
  'AAlexandrina-156997': 'ia_AAlexandrina-156997',
  'AAlexandrina-157023': 'ia_AAlexandrina-157023',
  'AAlexandrina-160753': 'ia_AAlexandrina-160753',
  'AAlexandrina-174560': 'ia_AAlexandrina-174560',
  'AAlexandrina-177250': 'ia_AAlexandrina-177250',
  'AAlexandrina-187956': 'ia_AAlexandrina-187956',
  'AAlexandrina-187962': 'ia_AAlexandrina-187962',
  'AAlexandrina-190282': 'ia_AAlexandrina-190282',
  'AAlexandrina-191568': 'ia_AAlexandrina-191568',
  'AAlexandrina-191579': 'ia_AAlexandrina-191579',
  'AAlexandrina-191598': 'ia_AAlexandrina-191598',
  'AAlexandrina-192943': 'ia_AAlexandrina-192943',
  'AAlexandrina-194207': 'ia_AAlexandrina-194207',
  'AAlexandrina-194242': 'ia_AAlexandrina-194242',
  'AAlexandrina-194243': 'ia_AAlexandrina-194243',
  'AAlexandrina-195130': 'ia_AAlexandrina-195130',
  'AAlexandrina-196363': 'ia_AAlexandrina-196363',
  'AAlexandrina-196368': 'ia_AAlexandrina-196368',
  'AAlexandrina-197418': 'ia_AAlexandrina-197418',
  'AAlexandrina-198339': 'ia_AAlexandrina-198339',
  'AAlexandrina-198395': 'ia_AAlexandrina-198395',
  'AAlexandrina-199752': 'ia_AAlexandrina-199752',
  'AAlexandrina-200221': 'ia_AAlexandrina-200221',
  'AAlexandrina-200907': 'ia_AAlexandrina-200907',
  'AAlexandrina-204303': 'ia_AAlexandrina-204303',
  'AAlexandrina-206559': 'ia_AAlexandrina-206559',
  'AAlexandrina-209462': 'ia_AAlexandrina-209462',
  'AAlexandrina-223855': 'ia_AAlexandrina-223855',
  'AAlexandrina-224076': 'ia_AAlexandrina-224076',
  'AAlexandrina-230498': 'ia_AAlexandrina-230498',
  'AAlexandrina-230499': 'ia_AAlexandrina-230499',
  'AAlexandrina-230504': 'ia_AAlexandrina-230504',
  'AAlexandrina-230505': 'ia_AAlexandrina-230505',
  'AAlexandrina-312014': 'ia_AAlexandrina-312014',
  'EgyptInSixtySixYears': 'ia_EgyptInSixtySixYears',
  'MaHounalika': 'ia_MaHounalika',
  'McGillLibrary-rbsc_isl_tasrih-al-uyun_TX725M6281890-18173': 'ia_McGillLibrary-rbsc_isl_tasrih-al-uyun_TX725M6281890-18173',
  'MiraatAlAyaam02': 'ia_MiraatAlAyaam02',
  'TarikhMisrIsmael02': 'ia_TarikhMisrIsmael02',
  'almenhaaldahria': 'ia_almenhaaldahria',
  'tarikh-gawdat-01': 'ia_tarikh-gawdat-01',
  'tazkirat-al-mohamndeseen': 'ia_tazkirat-al-mohamndeseen'
};


function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function escText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function langName(dict, code) {
  if (!code) return '';
  const v = dict && dict['l' + code];
  return v || '';
}

export function inApp(b) {
  return (b.id.indexOf('ia_') === 0 || b.id.indexOf('hw') === 0) && b.df !== 'قراءة على الإنترنت';
}

export function renderBook(shell, b, dict) {
  const id = b.id, title = b.t || '', author = b.a || '', lang = b.l || '', year = b.y;
  const fmt = b.df || '';
  const t = esc(title);
  const a = esc(author);
  const tt = escText(title);
  const ta = escText(author);
  const sheet = b.c === 'makhtutat' || b.c === 'lawhat';
  const dupAuthor = !!ta && tt.indexOf(ta) !== -1;
  const pageTitle = (ta && !dupAuthor) ? tt + ' — ' + ta + ' | مِعراج' : tt + ' | مِعراج';
  const tail = sheet ? ' اقرأه من عارض المصدر على مِعراج، مكتبة عربية للقراءة والتحميل.' : '. اقرأ أو حمّل الكتاب مجانًا من مِعراج، مكتبة عربية للقراءة والتحميل.';
  const desc = (ta && !dupAuthor) ? '«' + tt + '» — ' + ta + tail : '«' + tt + '»' + tail;

  const readInApp = inApp(b);
  const readHref = readInApp ? '/#/read/' + id : (b.r || b.p || b.d || '');
  let acts = '<a class="btn " href="' + readHref + '" rel="noopener">' + (readInApp ? 'اقرأ هنا في مِعراج' : 'اقرأ من المصدر') + '</a>';
  if (!sheet && fmt && b.d && b.d.indexOf('https://') === 0 && b.d !== b.r) {
    acts += '<a class="btn alt" href="' + b.d + '" rel="noopener">تحميل ' + esc(fmt) + '</a>';
  }
  if (b.p) {
    acts += '<a class="btn ghost" href="' + b.p + '" rel="noopener">صفحة الكتاب في المصدر</a>';
  }

  let meta = langName(dict, lang);
  if (year) meta = (meta ? meta + ' · ' : '') + (b.tv || ('سنة الطبعة: ' + year));
  if (b.np) meta = (meta ? meta + ' · ' : '') + b.np + ' صفحة';
  if (b.pb) meta = (meta ? meta + ' · ' : '') + b.pb;

  const article = '<article id="ssr" class="ssr-detail"><a href="/">المكتبة</a><h1 dir="auto">' + t + '</h1>'
    + (a && !dupAuthor ? '<p dir="auto">' + a + '</p>' : '')
    + (meta ? '<p class="mut" dir="auto">' + esc(meta) + '</p>' : '')
    + '<div class="acts">' + acts + '</div></article>';

  let html = shell;
  html = html.replace('<meta charset="utf-8">', '<base href="/">\n<meta charset="utf-8">');
  html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>' + pageTitle + '</title>');
  html = html.replace(/<meta name="description" content="[\s\S]*?">/, '<meta name="description" content="' + desc + '">');
  html = html.replace(/<main id="main" class="wrap">[\s\S]*?<\/main>/, '<main id="main" class="wrap">' + article + '</main>');
  const _canon = '<link rel="canonical" href="' + SITE + '/book/' + encodeURIComponent(id) + '">';
  if (/<link rel="canonical"[^>]*>/i.test(html)) {
    html = html.replace(/<link rel="canonical"[^>]*>/i, _canon);
  } else {
    html = html.replace('</head>', _canon + '\n</head>');
  }
  return html;
}

function assetUrl(origin, path) {
  return new URL(path, origin).toString();
}

async function getText(env, origin, path) {
  const r = await env.ASSETS.fetch(new Request(assetUrl(origin, path), { headers: { accept: '*/*' } }));
  return r.ok ? r.text() : '';
}

function recordLookup(id) {
  let key = '', hash = 2166136261;
  for (const byte of new TextEncoder().encode(id)) {
    key += byte.toString(16).padStart(2, '0');
    hash = Math.imul(hash ^ byte, 16777619);
  }
  return {key, file: (hash & 511).toString(16).padStart(3, '0') + '.txt'};
}

function readRecord(shard, key) {
  const prefix = '\n' + key + '\t';
  const start = shard.indexOf(prefix);
  if (start === -1) return null;
  const at = start + prefix.length, end = shard.indexOf('\n', at);
  return JSON.parse(shard.slice(at, end));
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (e) {
      return new Response('Internal Server Error', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-miraj-err': String(e && e.message ? e.message : e).slice(0, 300) } });
    }
  }
};

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const origin = url.origin;

  if (path.indexOf('/book/') === 0) {
    const id = decodeURIComponent(path.slice(6).replace(/\/+$/, ''));
    if (Object.prototype.hasOwnProperty.call(REDIRECT_301, id)) {
      return new Response(null, { status: 301, headers: { location: '/book/' + encodeURIComponent(REDIRECT_301[id]) } });
    }
    // ١٨ ديسمبر: نقدّم الصفحة الثابتة المولّدة (فيها بلوك «اقرأ كمان»)، والسجل fallback.
    try {
      const st = await env.ASSETS.fetch(new Request(assetUrl(origin, '/book/' + encodeURIComponent(id) + '.html'), { headers: { accept: 'text/html' } }));
      if (st.ok) {
        const ct = st.headers.get('content-type') || '';
        if (ct.indexOf('text/html') === 0) {
          return new Response(st.body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
        }
      }
    } catch (e) {}
    const lookup = recordLookup(id);
    const [shard, shell] = await Promise.all([
      getText(env, origin, BOOK_ASSETS + lookup.file),
      getText(env, origin, BOOK_ASSETS + 'shell.html'),
    ]);
    const b = readRecord(shard, lookup.key);
    if (!b || b.id !== id) {
      const nf = await env.ASSETS.fetch(new Request(assetUrl(origin, '/404.html'), { headers: { accept: 'text/html' } }));
      return new Response(nf.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
    const html = renderBook(shell, b, {['l' + (b.l || '')]: b._ln});
    return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
  }

  if (path === '/api/apk') {
    return new Response(null, { status: 302, headers: { location: SITE + '/download/miraj-1.40.apk' } });
  }

  if (path === '/api/report') {
    if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
    let body = {};
    try { body = await request.json(); } catch (e) {}
    const reason = (body && body.reason ? String(body.reason) : '').trim();
    if (!reason) {
      return new Response(JSON.stringify({ ok: false, error: 'reason-required' }), { status: 400, headers: { 'content-type': 'application/json; charset=utf-8' } });
    }
    try {
      if (env.REPORTS) {
        const key = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
        await env.REPORTS.put(key, JSON.stringify(Object.assign({}, body, { reason, at: new Date().toISOString() })));
      }
    } catch (e) {}
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'content-type': 'application/json; charset=utf-8' } });
  }

  if (path === '/api/stats') {
    const key = url.searchParams.get('key') || '';
    const want = env.STATS_KEY || '';
    if (!want || key !== want) {
      return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { 'content-type': 'application/json; charset=utf-8' } });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'content-type': 'application/json; charset=utf-8' } });
  }

  return env.ASSETS.fetch(request);
}
