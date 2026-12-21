// _worker.js — Miraj site worker (reconstruction of the original Pages Functions)
// Routes: /book/<id> SSR, /api/apk, /api/report, /api/stats. Everything else -> static assets.

const SITE = 'https://miraj-7ng.pages.dev';

// miraj-book-records-v1: built from catalog data before upload.
const BOOK_ASSETS = '/_book-render/';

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
    const json = (data, status) => new Response(JSON.stringify(data), {
      status,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
    if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
    if (!(request.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
      return json({ ok: false, error: 'json-required' }, 415);
    }
    const declaredLength = Number(request.headers.get('content-length') || 0);
    if (declaredLength > 16384) return json({ ok: false, error: 'payload-too-large' }, 413);

    let raw;
    try {
      raw = await request.text();
    } catch (e) {
      return json({ ok: false, error: 'invalid-body' }, 400);
    }
    if (new TextEncoder().encode(raw).length > 16384) return json({ ok: false, error: 'payload-too-large' }, 413);

    let body;
    try {
      body = JSON.parse(raw);
    } catch (e) {
      return json({ ok: false, error: 'invalid-json' }, 400);
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return json({ ok: false, error: 'invalid-payload' }, 400);
    }

    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
    if (!reason) return json({ ok: false, error: 'reason-required' }, 400);
    if (reason.length > 1000) return json({ ok: false, error: 'reason-too-long' }, 400);

    if (!env.REPORTS || typeof env.REPORTS.put !== 'function') {
      return json({ ok: false, error: 'report-storage-unavailable' }, 503);
    }

    const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
    const report = {
      title: clean(body.title, 200),
      book_id: clean(body.book_id || body.id, 120),
      reason,
      contact: clean(body.contact, 200),
      link: clean(body.link, 2048),
      at: new Date().toISOString(),
    };
    try {
      const key = Date.now() + '-' + crypto.randomUUID();
      await env.REPORTS.put(key, JSON.stringify(report), {
        httpMetadata: { contentType: 'application/json; charset=utf-8' },
      });
    } catch (e) {
      return json({ ok: false, error: 'report-storage-failed' }, 503);
    }
    return json({ ok: true }, 200);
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
