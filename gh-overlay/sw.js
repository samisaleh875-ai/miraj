// مِعراج — service worker (إصدار 226d7a0406)
const V = 'miraj-v-226d7a0406';
const SHELL = ['/', '/index.html', '/404.html', '/miraj/img/favicon.svg'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map((u) => c.add(new Request(u, {cache: 'reload'})).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.indexOf('miraj') === 0 && k !== V).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });

const isCode = (p) => /\.(css|js|mjs)$/.test(p);
const isAsset = (p) => /\.(woff2?|ttf|otf|webp|png|jpg|jpeg|gif|ico|svg)$/.test(p) || p.indexOf('/miraj/img/') === 0;
const isFresh = (p) => p === '/miraj/counts.json' || p === '/miraj/sw.js' || p.indexOf('/miraj/data/') === 0 || p.indexOf('/api/') === 0;

function netFirst(req) {
  return fetch(req, {cache: 'no-cache'}).then((r) => {
    if (r && r.ok) { const c = r.clone(); caches.open(V).then((x) => x.put(req, c)).catch(() => {}); }
    return r;
  }).catch(() => caches.match(req).then((m) => m || Response.error()));
}
function cacheFirst(req) {
  return caches.match(req).then((m) => m || fetch(req).then((r) => {
    if (r && r.ok) { const c = r.clone(); caches.open(V).then((x) => x.put(req, c)).catch(() => {}); }
    return r;
  }).catch(() => Response.error()));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.indexOf('/api/report') === 0) return;
  // الصفحات: الشبكة أولًا
  if (req.mode === 'navigate') {
    e.respondWith(netFirst(req).then((r) => r || caches.match('/index.html')));
    return;
  }
  // الأرقام والبيانات: الشبكة أولًا
  if (isFresh(u.pathname)) { e.respondWith(netFirst(req)); return; }
  // CSS/JS: الشبكة أولًا حتى يصل التحديث، والكاش بديل عند انقطاع النت
  if (isCode(u.pathname)) { e.respondWith(netFirst(req)); return; }
  // الصور والخطوط: الكاش أولًا
  if (isAsset(u.pathname)) { e.respondWith(cacheFirst(req)); return; }
  e.respondWith(netFirst(req));
});
