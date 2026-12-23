const SHELL_CACHE = 'digispark-shell-v3';
const API_CACHE = 'digispark-api-v3';

const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/favicon-32x32.png',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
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

const CACHEABLE_API_PREFIXES = [
  '/api/modules',
  '/api/lessons',
  '/api/scams',
  '/api/progress',
  '/api/bookmarks',
  '/api/notes',
  '/api/quests',
  '/api/flashcards',
  '/api/projects',
  '/api/scorm/packages',
  '/api/scorm/content/',
  '/api/auth/me',
  '/api/health',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.all(
          SHELL_ASSETS.map((asset) =>
            cache.add(asset).catch(() => undefined)
          )
        )
      )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL_CACHE, API_CACHE, 'digispark-tts-offline-v1']);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

function isCacheableApiGet(pathname) {
  if (pathname === '/api/notifications/stream') return false;
  return CACHEABLE_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // 1. Safe read-only API GETs: Network-First with automatic Cache fallback for 100% offline use
  if (url.pathname.startsWith('/api/')) {
    if (!isCacheableApiGet(url.pathname)) return;
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(API_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => {
            if (cached) return cached;
            return new Response(
              JSON.stringify({
                success: false,
                message: 'Offline mode: cached data not found for this request yet.',
                code: 'OFFLINE_NO_CACHE',
              }),
              { status: 503, headers: { 'Content-Type': 'application/json' } }
            );
          })
        )
    );
    return;
  }

  // 2. Hashed static JS/CSS chunks & media: Cache-First with background refresh
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/media/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok) {
              const clone = response.clone();
              caches.open(SHELL_CACHE).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
    return;
  }

  // 3. App Shell & Navigation: Network-First with offline fallback to cached page or index.html
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => cached || caches.match('/index.html') || caches.match('/'))
      )
  );
});
