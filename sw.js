const CACHE_NAME = 'paguena-cache-v2';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './anadir.html',
  './configuracion.html',
  './historial.html',
  './manifest.json',
  './icon-512.png',
  './js/store.js',
  './js/dashboard.js',
  './js/anadir.js',
  './js/historial.js',
  './js/configuracion.js'
];

self.addEventListener('install', event => {
  console.log('[SW] Install version:', CACHE_NAME);
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
          return cache.addAll(ASSETS_TO_CACHE.map(url => new Request(url, {mode: 'no-cors'})));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  console.log('[SW] Activate and purging old caches');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.filter(name => name !== CACHE_NAME).map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      // Network First strategy for HTML to avoid "stuck" versions
      if (event.request.mode === 'navigate') {
          return fetch(event.request)
            .then(networkResponse => {
                const copy = networkResponse.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
                return networkResponse;
            })
            .catch(() => cachedResponse);
      }

      // Stale-While-Revalidate for other assets
      const fetchPromise = fetch(event.request).then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then(cache => {
                cache.put(event.request, networkResponse.clone());
            });
        }
        return networkResponse;
      }).catch(err => {
        console.log('[SW] Fetch failed, relying on cache', err);
      });
      
      return cachedResponse || fetchPromise;
    })
  );
});
