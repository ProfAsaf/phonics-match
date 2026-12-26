// Offline support. Online, every file comes fresh from the network (revalidated, so updates show
// up at once); the copy kept here is used only when the network is missing or slow.
// Bump VERSION on each release.
const VERSION = 'brain-arcade-v44';
const CORE = ['./', 'index.html', 'css/app.css', 'css/art.css', 'css/runway.css', 'js/app.js'];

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
// v41: the audio player asks for a clip in pieces (a Range request: an iPad first asks for 2 bytes),
// and the server answers in pieces (206), which a cache can't keep, so clips were never kept: each
// came over the Wi-Fi again. Now the whole clip is fetched (no Range) and kept, and each piece the
// player asks for is cut from it.
const CLIPS = 'brain-arcade-clips';
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/\/audio\/[0-9a-z]+\.mp3$/.test(url.pathname)) {
    e.respondWith(clip(req, url.origin + url.pathname));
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

// One clip: whole from the cache (fetched whole, without a Range, the first time), or the piece asked for.
async function clip(req, key) {
  const cache = await caches.open(CLIPS);
  let whole = await cache.match(key);
  if (!whole) {
    let res;
    try { res = await fetch(key); } catch { return Response.error(); } // offline and never heard: the game's own voice says it
    if (res.status !== 200) return res;
    await cache.put(key, res.clone()).catch(() => {}); // (storage full: it still plays, just isn't kept)
    whole = res;
  }
  const range = req.headers.get('range');
  return range ? piece(whole, range) : whole;
}

// The part of a clip a Range request asks for ("bytes=0-1", "bytes=100-", "bytes=-500"), as a 206.
async function piece(res, range) {
  const body = await res.arrayBuffer();
  const size = body.byteLength;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let start = m && m[1] !== '' ? +m[1] : null, end = m && m[2] !== '' ? +m[2] : null;
  if (m && start == null && end != null) { start = Math.max(0, size - end); end = size - 1; } // the last n bytes
  else if (m && start != null) end = Math.min(end ?? size - 1, size - 1);
  if (!m || start == null || start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(body.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' },
  });
}
