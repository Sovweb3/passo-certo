const CACHE_NAME = 'passo-certo-root-shell-v36-v1581';
const OFFLINE_URL = './index.html';
const APP_SHELL = [
  './',
  './index.html',
  './privacidade.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-maskable.svg',
  './favicon.ico',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/favicon-96x96.png',
  './screenshots/cartoes-celular.png',
  './screenshots/cartoes-desktop.png'
];

function putInCache(requestOrKey, response) {
  return caches.open(CACHE_NAME)
    .then(cache => cache.put(requestOrKey, response))
    .catch(() => {});
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('passo-certo-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isNavigation =
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    (request.headers.get('accept') || '').includes('text/html');

  if (isNavigation) {
    const target = url.pathname.endsWith('/privacidade.html') ? './privacidade.html' : OFFLINE_URL;
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            event.waitUntil(putInCache(target, copy));
            return response;
          }
          return caches.open(CACHE_NAME)
            .then(cache => cache.match(target, { ignoreSearch: true })
              .then(cached => cached || cache.match(OFFLINE_URL, { ignoreSearch: true })))
            .then(cached => cached || response);
        })
        .catch(() =>
          caches.open(CACHE_NAME)
            .then(cache => cache.match(target, { ignoreSearch: true })
              .then(cached => cached || cache.match(OFFLINE_URL, { ignoreSearch: true }))
              .then(cached => cached || cache.match('./', { ignoreSearch: true })))
            .then(cached => cached || caches.match(OFFLINE_URL))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(cached => {
      if (cached) return cached;
      return fetch(request)
        .then(response => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            event.waitUntil(putInCache(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true }).then(fallback => fallback || Response.error()));
    })
  );
});
