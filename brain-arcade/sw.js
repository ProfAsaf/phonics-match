// Offline support. Online, every file comes fresh from the network (revalidated, so updates show
// up at once); the copy kept here is used only when the network is missing or slow.
// Bump VERSION on each release.
const VERSION = 'brain-arcade-v37';
const CORE = ['./', 'index.html', 'css/app.css', 'css/art.css', 'js/app.js'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // other games on profasaf.github.io share this cache storage, so only this game's own old caches are deleted
    for (const key of await caches.keys()) if (key.startsWith('brain-arcade-') && key !== VERSION && key !== CLIPS) await caches.delete(key);
    await self.clients.claim();
  })());
});

// The recorded voice's clips never change (each is named by what it says), so they are kept in a
// cache of their own, across versions, and served from it once heard.
const CLIPS = 'brain-arcade-clips';
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/audio\/[0-9a-z]+\.mp3$/.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(CLIPS);
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      const res = await Promise.race([
        fetch(req.url, { cache: 'no-cache' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), 4000)),
      ]);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      return (await cache.match(req, { ignoreSearch: true })) || (await cache.match('index.html')) || Response.error();
    }
  })());
});
