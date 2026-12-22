// sw.js — خدمة العمل دون اتصال لمِعراج
// ملاحظة: V لازم يتغيّر مع كل نشر عشان الكاش القديم يتمسح.
const BUILD = '20261222-header-colors';
const V = 'miraj-v' + BUILD;
const SHELL = ['./', 'index.html', 'style.css?v=' + BUILD, 'app.js?v=20261221-miraj-refresh1', 'sites.json', 'sections.json', 'counts.json', 'install-app.css', 'install-app.js', 'sami-colors.js?v=20261222-header-colors', 'icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'miraj-cosmos.css?v=20261220-hero4', 'miraj-library.css?v=20261220-library3', 'miraj-odyssey-ii.css?v=20261221-miraj-refresh1', 'miraj-odyssey.css?v=20261221-mobile6', 'sami-colors.js?v=20261222-header-colors'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r && r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)).catch(() => {}); }
        return r;
      })
      .catch(() => caches.match(e.request).then(m => m || caches.match('index.html')))
  );
});
