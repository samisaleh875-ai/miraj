// Self-contained proof: serve the candidate tree from disk, run its _worker.js in front of it,
// and compare the result with the live production deployment.
import fs from 'fs';
import path from 'path';
const TREE = process.argv[2] || '/tmp/archive/site';
const PROD = 'https://4fe7c705.miraj-7ng.pages.dev';
const N = Number(process.argv[3] || 10);
const mod = await import('file://' + TREE + '/_worker.js?' + Date.now());
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0', accept: '*/*' };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/vnd.microsoft.icon', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.apk': 'application/vnd.android.package-archive', '.woff2': 'font/woff2' };
const ASSETS = {
  async fetch(req) {
    const u = typeof req === 'string' ? req : req.url;
    let p = decodeURIComponent(new URL(u).pathname);
    if (p === '/' || p === '') p = '/index.html';
    if (p.endsWith('/')) p += 'index.html';
    const cands = [path.join(TREE, p)];
    if (!path.extname(p)) { cands.push(path.join(TREE, p + '.html')); cands.push(path.join(TREE, p, 'index.html')); }
    let f = cands.find(c => fs.existsSync(c) && fs.statSync(c).isFile());
    if (!f.startsWith(path.resolve(TREE))) return new Response('bad path', { status: 400 });
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return new Response('not found', { status: 404 });
    const body = fs.readFileSync(f);
    return new Response(body, { status: 200, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  }
};
const env = { ASSETS, STATS_KEY: 'probe', REPORTS: null };
const books = JSON.parse(fs.readFileSync(TREE + '/books.json', 'utf8'));
const shards = new Set(fs.readdirSync(TREE + '/meta/details').map(f => f.replace('.json', '')));
const cache = {};
function hasD(id) { const c = id.charAt(0).toLowerCase(); if (!shards.has(c)) return false; if (!cache[c]) cache[c] = JSON.parse(fs.readFileSync(TREE + '/meta/details/' + c + '.json', 'utf8')); return !!cache[c][id]; }
const withD = books.filter(b => hasD(b.id));
const sample = [];
for (let i = 0; i < N; i++) sample.push(withD[Math.floor(i * withD.length / N)].id);
sample.push('zzz-not-a-book-999');
let same = 0, diff = 0;
for (const id of sample) {
  const mine = await mod.default.fetch(new Request('https://local.test/book/' + encodeURIComponent(id)), env);
  const mineBody = await mine.text();
  const live = await fetch(PROD + '/book/' + encodeURIComponent(id), { headers: UA });
  const liveBody = await live.text();
  if (mine.status === live.status && mineBody === liveBody) same++;
  else { diff++; let i = 0; while (i < mineBody.length && i < liveBody.length && mineBody[i] === liveBody[i]) i++;
    console.log('DIFF', id, mine.status, live.status, mineBody.length, liveBody.length, 'at', i); }
}
console.log('book pages identical:', same + '/' + (same + diff));
// static pages served straight from disk
for (const u of ['/', '/about', '/cat/adab', '/writers', '/novels', '/privacy', '/terms', '/contact', '/sources', '/quwwa', '/gateways', '/manuscripts']) {
  const local = await ASSETS.fetch(new Request('https://local.test' + u));
  const live = await fetch(PROD + u, { headers: UA });
  const a = Buffer.from(await local.arrayBuffer()), b = Buffer.from(await live.arrayBuffer());
  console.log((a.equals(b) ? 'same ' : 'DIFF ') + u, a.length, b.length);
}
const apiApk = await mod.default.fetch(new Request('https://local.test/api/apk'), env);
console.log('api/apk:', apiApk.status, apiApk.headers.get('location'));
