const CACHE_NAME = 'powder-rv-offline-v3';
const PRECACHE_CORE = ['./', './index.html', './favicon.svg', './manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of PRECACHE_CORE) {
        try {
          await cache.add(url);
        } catch {
          // ignore individual precache misses in dev
        }
      }
    })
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
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept Vite dev / HMR module requests
  if (
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.includes('/.vite/') ||
    url.pathname.includes('node_modules')
  ) {
    return;
  }

  // Navigation requests: Network first so new deploys update immediately, fallback to cache offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(req);
          if (cached) return cached;
          return caches.match('./index.html');
        })
    );
    return;
  }

  // API weather / FX calls: Network first, fallback to cached response when offline
  if (url.hostname.includes('open-meteo.com') || url.hostname.includes('open.er-api.com')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Same-origin static assets (hashed JS/CSS, images, maps, kml-icons, SVG): Cache first, then network
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
  }
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'CACHE_URLS' || !Array.isArray(data.urls)) return;

  const urls = data.urls;
  const sender = event.source;

  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      let done = 0;
      let cachedCount = 0;
      let failedCount = 0;

      const batchSize = 6;
      for (let i = 0; i < urls.length; i += batchSize) {
        const chunk = urls.slice(i, i + batchSize);
        await Promise.all(
          chunk.map(async (u) => {
            try {
              const res = await fetch(u, { cache: 'no-cache' });
              if (res && res.ok) {
                await cache.put(u, res);
                cachedCount++;
              } else {
                failedCount++;
              }
            } catch {
              failedCount++;
            } finally {
              done++;
              if (sender && 'postMessage' in sender) {
                sender.postMessage({
                  type: 'CACHE_PROGRESS',
                  done,
                  total: urls.length,
                });
              }
            }
          })
        );
      }

      if (sender && 'postMessage' in sender) {
        sender.postMessage({
          type: 'CACHE_COMPLETE',
          cached: cachedCount,
          failed: failedCount,
          total: urls.length,
        });
      }
    })()
  );
});
