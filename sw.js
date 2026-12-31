const CACHE = 'alingua-pwa-v1';
const CORE = [
  './',
  './index.html',
  './i18n.js',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/alingua_icon.png',
  './assets/alingua_splash.png',
  './data/meta.json',
  './data/langs.json',
  './data/lang_en.json',
  './data/lang_ar.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((resp) => {
        if (resp && resp.ok && e.request.url.startsWith(self.location.origin)) {
          const clone = resp.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
