/* Spelling Hive: offline service worker (registered on the hosted copy, not inside Claude).
   The page and its scripts are fetched network-first with a short timeout, so a new version shows up on the next
   launch whenever the iPad is online; the saved copies are used offline. Fonts, icons and the recorded voice are
   cache-first. The recordings listed in audio/clips.json are saved in the background, in a cache of their own that
   a new version keeps, and each launch fills in anything missing. Other games on this site keep their own caches:
   only spelling-hive-* ones are touched here. Bump CACHE (v2 -> v3 -> ...) when the file list changes, and AUDIO
   (with AUDIO_CACHE in engine.js) when the lines are recorded again: a clip keeps its name when its words stay the
   same, so without a new AUDIO a device would keep playing the copy it saved. */
const CACHE = 'spelling-hive-v7';   // v7: she can record her own trick for a word and play it as a hint (engine.js, ui.js, views.js, index.html)
const AUDIO = 'spelling-hive-audio-2';
const CORE = ['./', './index.html', './words.js', './rules.js', './engine.js', './ui.js', './views.js', './manifest.webmanifest',
  './audio/clips.json', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
  './fonts/andika-400.woff2', './fonts/andika-700.woff2', './fonts/fredoka.woff2'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })));   // the whole app, fresh from the server
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('spelling-hive-') && k !== CACHE && k !== AUDIO) await caches.delete(k);
    await self.clients.claim();
  })());
  event.waitUntil(saveAll());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;                         // leave other sites alone

  if (req.mode === 'navigate' || /\.(js|html|webmanifest|json)$/.test(url.pathname)) {
    if (req.mode === 'navigate') event.waitUntil(saveAll());
    event.respondWith((async () => {
      const cache = await caches.open(CACHE), key = req.mode === 'navigate' ? './index.html' : req;
      try {
        // no-cache: check with the server every launch (GitHub Pages lets browsers keep files 10 min)
        let res = await fetchWithTimeout(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }), 4000);
        if (res.redirected) res = new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
        if (res.ok) cache.put(key, res.clone());
        return res;
      } catch (e) {
        const hit = (await cache.match(key, { ignoreSearch: true })) || (req.mode === 'navigate' && (await cache.match('./')));
        return hit || Response.error();
      }
    })());
    return;
  }

  if (/\/audio\/[^/]+\.mp3$/.test(url.pathname)) {
    event.respondWith((async () => {
      const audio = await caches.open(AUDIO);
      let res = await audio.match(url.href, { ignoreSearch: true });
      if (!res) {
        res = await fetch(url.href, { cache: 'no-cache' });                // the whole file (no Range), so it can be kept
        if (res.ok && res.status === 200) await audio.put(url.href, res.clone());
      }
      return ranged(req, res);
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    const res = await fetch(req);
    if (res && res.ok && res.status === 200) cache.put(req, res.clone());
    return res;
  })());
});

/* Safari asks for audio a piece at a time ("Range: bytes=0-1") and won't play a whole file sent instead, so a kept
   recording is cut to the piece asked for. */
async function ranged(req, res) {
  const m = /^bytes=(\d*)-(\d*)$/.exec((req.headers.get('range') || '').trim());
  if (!m || !res || res.status !== 200) return res;
  const blob = await res.blob(), size = blob.size;
  let start = m[1] === '' ? size - Number(m[2]) : Number(m[1]);
  const end = m[1] !== '' && m[2] !== '' ? Math.min(Number(m[2]), size - 1) : size - 1;
  start = Math.max(0, start);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(blob.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}

/* Fill in whatever is missing: the app's files, then every recording, 20 at a time (a recording that fails now is
   saved when it is played); recordings nothing says any more are dropped. Offline, it waits for the next launch. */
let saving = null;
function saveAll() {
  if (!saving) saving = (async () => {
    try {
      const cache = await caches.open(CACHE), audio = await caches.open(AUDIO);
      for (const u of CORE) if (!(await cache.match(u))) await cache.add(new Request(u, { cache: 'reload' })).catch(() => {});
      const keys = ((await (await fetch('./audio/clips.json', { cache: 'no-cache' })).json()).keys) || [];
      const want = new Set(keys.map((k) => new URL(`./audio/${k}.mp3`, self.location).href));
      for (const r of await audio.keys()) if (!want.has(r.url.split('?')[0])) await audio.delete(r);
      const urls = [...want];
      for (let i = 0; i < urls.length; i += 20) {
        const batch = [];
        for (const u of urls.slice(i, i + 20)) if (!(await audio.match(u))) batch.push(u);
        await Promise.all(batch.map((u) => audio.add(new Request(u, { cache: 'no-cache' })).catch(() => {})));
      }
    } catch (e) {
      // offline: try again next launch
    } finally {
      saving = null;
    }
  })();
  return saving;
}

function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(req).then((r) => { clearTimeout(timer); resolve(r); }, (e) => { clearTimeout(timer); reject(e); });
  });
}
