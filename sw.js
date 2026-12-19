const CACHE_NAME = 'prottasha-expense-pages-v6';
const APP_SHELL = [
  './',
  './index.html', './classic.html', './js/home.js','./js/device-store.js','./js/ledger.js','./js/cloud-store.js', './js/firebase.js', './js/config.js', './js/understand.js', './home.css',
  './styles.css',
  './manifest.webmanifest',
  './js/idb.js',
  './js/api.js',
  './js/charts.js',
  './js/app.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('prottasha-expense-pages-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Never cache API calls in the service worker; API layer uses IndexedDB offline fallback
  if (!url.href.startsWith(self.registration.scope)) {
    return;
  }

  if (request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(cache => cache.match(request)).then((cached) => {
      if (cached) {
        // Stale-while-revalidate for static assets when online
        fetch(request)
          .then((response) => {
            if (response && response.ok) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, response));
            }
          })
          .catch(() => {});
        return cached;
      }
      return fetch(request)
        .then((response) => {
          if (response && response.ok && url.origin === self.location.origin) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.open(CACHE_NAME).then(cache => cache.match('./index.html')));
    })
  );
});

