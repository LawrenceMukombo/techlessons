const CACHE_NAME = 'ict-foundations-shell-v2';
const SHELL_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/icon.svg',
  '/media/mod-computer-basics.jpg',
  '/media/mod-files-folders.jpg',
  '/media/mod-keyboard-typing.jpg',
  '/media/mod-internet-safety.jpg',
  '/media/mod-docs-presentations.jpg',
  '/media/mod-spreadsheets-data.jpg',
  '/media/mod-email-etiquette.jpg',
  '/media/mod-computational-mobile.jpg',
  '/media/mod-gamified-missions.jpg',
  '/media/mod-digital-technology.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && url.origin === self.location.origin) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('/')))
  );
});
