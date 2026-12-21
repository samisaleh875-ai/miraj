// sw.js — خدمة العمل دون اتصال لمِعراج
// غيّر BUILD مع كل نشر؛ تتخلص مرحلة activate من الكاش السابق.
const BUILD = '20261221-miraj-audit1';
const V = 'miraj-v' + BUILD;

// يجب أن تطابق عناوين الأصول هنا عناوينها في index.html حرفيًا
// حتى تُخزَّن النسخة نفسها التي يطلبها المتصفح.
const SHELL = [
  '/',
  '/index.html',
  '/style.css?v=20261220-obsidian1',
  '/install-app.css?v=2',
  '/brand/miraj-v1/header.css',
  '/miraj-cosmos.css?v=20261220-mobilefix1',
  '/miraj-library.css?v=20261220-library3',
  '/miraj-odyssey.css?v=20261221-mobile6',
  '/miraj-odyssey-ii.css?v=20261221-miraj-refresh1',
  '/install-app.js',
  '/sami-a11y.js?v=2.4',
  '/sami-colors.js',
  '/app.js?v=20261221-miraj-refresh1',
  '/sites.json',
  '/sections.json',
  '/counts.json',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/brand/miraj-v1/favicon.ico',
  '/brand/miraj-v1/apple-touch-icon.png',
  '/brand/miraj-v1/header.webp',
  '/khaled-mohamed-khaled.html',
  '/privacy',
  '/terms',
  '/about',
  '/contact'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(V)
      .then(cache => Promise.all(SHELL.map(url => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('miraj-v') && key !== V).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(V).then(cache => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(request).then(cached => cached || caches.match('/index.html')))
  );
});
