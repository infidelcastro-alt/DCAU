/* The Animated Universe — Offline-First Service Worker (App Shell + Fonts + Dynamic Comic Cover Cache) */
const CACHE_NAME = 'dcau-vault-v21';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/fonts.css',
  './styles/tokens.css',
  './styles/base.css',
  './styles/hero.css',
  './styles/library.css',
  './styles/dashboard.css',
  './styles/tree.css',
  './styles/overlays.css',
  './js/data.js',
  './js/extended.js',
  './js/airdates.js',
  './js/qr.js',
  './js/issue-covers.js',
  './js/icons.js',
  './js/utils.js',
  './js/store.js',
  './js/hero.js',
  './js/library.js',
  './js/tree.js',
  './js/playlists.js',
  './js/credits.js',
  './js/dossiers.js',
  './js/dashboard.js',
  './js/drawer.js',
  './js/search.js',
  './js/app.js',
  './assets/fonts/ostrich-sans-inline.otf',
  './assets/fonts/poiret-one.ttf',
  './assets/fonts/big-shoulders-display-1.woff2',
  './assets/fonts/instrument-sans-2.woff2',
  './assets/images/dc-bullet.png',
  './assets/images/universe-poster.webp',
  './assets/images/chapter-btas.webp',
  './assets/images/chapter-worldsfinest.jpg',
  './assets/images/chapter-jlu.jpeg',
  './assets/images/chapter-beyond.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .catch(() => {})
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for fonts and images (including all 226 local comic covers)
  if (url.pathname.includes('/assets/')) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy).catch(() => {})).catch(() => {});
          }
          return res;
        }).catch(() => new Response('', { status: 504, statusText: 'Offline' }));
      })
    );
    return;
  }

  // Network-first with offline cache fallback for HTML, JS, CSS & manifest
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy).catch(() => {})).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
  );
});
