const CACHE_NAME = 'passo-certo-root-shell-v14';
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
  './icons/favicon-32.png'
];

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
        .filter(key => key !== CACHE_NAME && !key.startsWith('passo-certo-cartoes-shell-') && !key.startsWith('passo-certo-conversor-shell-'))
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/cartoes/')) return;
  if (url.pathname.includes('/conversor/')) return;

  if (request.mode === 'navigate') {
    const target = url.pathname.endsWith('/privacidade.html') ? './privacidade.html' : './index.html';
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(target, copy));
        }
        return response;
      }).catch(() => caches.match(target))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response && response.ok && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});
