const CACHE_NAME = 'prottasha-expense-pages-hishu-723public80a';
const APP_SHELL = ['./js/entry80.js','./icons/google.png','./js/rc72.js','./js/focus70.js','./js/experience68.js','./js/smart67.js','./js/plus66.js','./js/wrapped65.js','./js/life64.js','./js/hishu63.js','./art/island.png','./js/journey62.js','./js/garden61.js','./art/fox.png',
  './',
  './index.html', './classic.html', './js/home.js','./js/plans52.js','./js/policy52.js','./js/insight51.js','./js/finance.js','./js/tools.js','./js/monthly.js','./js/recap.js','./js/standard.js','./js/coach.js','./js/stable.js','./js/language.js','./js/category-intent.js','./js/guide.js','./js/story.js','./js/vault.js','./js/gemini.js','./js/device-store.js','./js/ledger.js','./js/cloud-store.js', './js/firebase.js', './js/config.js', './js/understand.js', './home.css',
  './js/intelligence.js','./js/insights.js','./js/recovery.js','./js/safety.js','./js/pending.js','./js/planner.js','./js/imports.js','./js/family.js','./js/group-store.js',
  ...['coffee','food','ride','grocery','bills','salary'].map(name=>'./art/'+name+'.svg'),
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

  if (url.pathname.endsWith('.apk') || url.pathname.endsWith('SHA256SUMS.txt')) return;
  if (request.method !== 'GET') {
    return;
  }

  if (request.mode==='navigate' && url.searchParams.has('copy')) { event.respondWith(caches.open(CACHE_NAME).then(cache=>cache.match('./index.html')).then(saved=>saved||fetch(request)));return }
  // A version tag does not change the public entry page. Never alias copy or auth URLs.
  if (request.mode==='navigate' && url.search && [...url.searchParams.keys()].every(k=>k==='build') &&
      [self.registration.scope,new URL('index.html',self.registration.scope).href].includes(url.origin+url.pathname)){
    event.respondWith(fetch(request).catch(()=>caches.open(CACHE_NAME).then(cache=>cache.match('./index.html'))))
    return
  }
  if(url.search)return;
  event.respondWith(
    caches.open(CACHE_NAME).then(cache => cache.match(request)).then((cached) => {
      if (cached) {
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

