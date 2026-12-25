const SHELL_CACHE = 'digispark-shell-v5';
const API_CACHE = 'digispark-api-v5';

const STATIC_SHELL_ASSETS = [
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
  '/media/mod-mobile-devices-az.jpg',
  '/media/mod-eservices-careers.jpg',
  '/media/mod-ai-prompting.jpg',
  '/media/mod-cyber-networking.jpg',
  '/media/mod-digital-design.jpg',
  '/media/mod-web-coding.jpg',
  '/media/mod-cloud-collab.jpg',
  '/media/mod-data-analytics.jpg',
  '/media/mod-smart-tech-iot.jpg',
  '/media/mod-pc-maintenance.jpg',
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

// Extract hashed Vite JS & CSS asset URLs directly from index.html so first-visit offline reload ALWAYS works
async function precacheShellAndEntryBundles() {
  const cache = await caches.open(SHELL_CACHE);
  await Promise.all(STATIC_SHELL_ASSETS.map((a) => cache.add(a).catch(() => undefined)));
  try {
    const res = await fetch('/index.html', { cache: 'no-store' });
    if (res.ok) {
      const html = await res.clone().text();
      await cache.put('/index.html', res.clone());
      await cache.put('/', res);
      const assetUrls = new Set();
      const regex = /(?:src|href)=["'](\/assets\/[^"']+)["']/g;
      let m;
      while ((m = regex.exec(html)) !== null) {
        assetUrls.add(m[1]);
      }
      await Promise.all([...assetUrls].map((u) => cache.add(u).catch(() => undefined)));
    }
  } catch {
    // ignore if offline during install
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShellAndEntryBundles());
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

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CACHE_URLS' && Array.isArray(event.data.urls)) {
    event.waitUntil(
      caches.open(SHELL_CACHE).then((cache) =>
        Promise.all(
          event.data.urls.map((u) =>
            fetch(u)
              .then((r) => (r.ok ? cache.put(u, r) : undefined))
              .catch(() => undefined)
          )
        )
      )
    );
  }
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

  // 1. Safe read-only API GETs: Network-First, stored by clean URL key (with pathname fallback!)
  if (url.pathname.startsWith('/api/')) {
    if (!isCacheableApiGet(url.pathname)) return;
    const exactKey = url.pathname + url.search;
    const baseKey = url.pathname;
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const c1 = response.clone();
            const c2 = response.clone();
            caches.open(API_CACHE).then((cache) => {
              cache.put(exactKey, c1);
              if (exactKey !== baseKey) cache.put(baseKey, c2);
            });
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(API_CACHE);
          const hit = (await cache.match(exactKey)) || (await cache.match(baseKey));
          if (hit) return hit;
          return new Response(
            JSON.stringify({
              success: false,
              message: 'Offline mode: cached data not found for this request yet.',
              code: 'OFFLINE_NO_CACHE',
            }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
          );
        })
    );
    return;
  }

  // 2. Hashed static JS/CSS chunks & media: Cache-First with background refresh
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/media/')) {
    event.respondWith(
      caches.open(SHELL_CACHE).then((cache) =>
        cache.match(url.pathname).then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response.ok) {
                cache.put(url.pathname, response.clone());
              }
              return response;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  // 3. App Shell & Navigation: Network-First with reliable offline fallback to index.html
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(url.pathname, clone));
        }
        return response;
      })
      .catch(async () => {
        const cache = await caches.open(SHELL_CACHE);
        return (await cache.match(url.pathname)) || (await cache.match('/index.html')) || (await cache.match('/'));
      })
  );
});
