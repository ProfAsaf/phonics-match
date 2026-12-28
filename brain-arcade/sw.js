// Offline support. Online, every file comes fresh from the network (revalidated, so updates show
// up at once); the copy kept here is used only when the network is missing or slow.
// v45: the whole game is kept as soon as a version installs, all of it or nothing. Before, only the first page was
// kept then and the rest as it was used, so a device that had opened the game just once since an update had an
// empty page offline. Now a version whose files didn't all arrive doesn't take over: the one before stays, with its
// own full copy, and the next start tries again. Nothing else writes to the copy, so it is always one whole version.
// Bump VERSION on each release. FILES is written by tools/offline-list.mjs (test/offline.test.mjs checks it).
const VERSION = 'brain-arcade-v56';
const FILES = `
  ./ index.html manifest.webmanifest
  css/app.css css/art.css css/cup.css css/runway.css
  js/answers.js js/app.js js/art.js js/balloons.js js/bubble-album.js js/bubbles.js js/castle.js js/chess-pieces.js
  js/chess-puzzles.js js/chess-rewards.js js/chess-start.js js/chess-table.js js/chess-talk.js js/chess-ui.js
  js/chess-worker.js js/chess.js js/content-files.js js/cup-art.js js/cup-ui.js js/cup.js js/curriculum.js
  js/dashboard.js js/drawn.js js/engine.js js/facts.js js/family-sync.js js/family.js js/flight-art.js js/flights.js
  js/fluency.js js/games.js
  js/gen/dressup.js js/gen/math.js js/gen/reading.js
  js/gifts.js js/growth-ui.js js/growth.js js/hills.js js/home-games.js js/keypad.js js/lines.js js/meadow.js
  js/merge.js js/milestones.js js/model.js js/monster-art.js js/monster-pet.js js/monster.js js/music.js js/parent.js
  js/pawnrace.js js/pics-animals.js js/pics-food.js js/pics-home.js js/pics-kit.js js/pics-people.js js/pics-play.js
  js/pics-signs.js js/pics-world.js js/pictures.js js/play.js js/pools.js js/readaloud-core.js js/readaloud.js
  js/review.js js/rng.js js/rocket.js js/runway-art.js js/runway-book.js js/runway-boxes.js js/runway-catalog.js
  js/runway-closet.js js/runway-clothes.js js/runway-extras.js js/runway-first.js js/runway-hair.js js/runway-judge.js
  js/runway-kit.js js/runway-looks.js js/runway-pals.js js/runway-room.js js/runway-show.js js/runway-sizes.js
  js/runway.js js/scale.js js/scenes.js js/scores.js js/sfx.js js/signin.js js/skin.js js/sounds.js js/space-art.js
  js/space.js js/speech.js js/speed-ui.js js/speed.js js/stickers.js js/store.js js/svg.js js/sync-config.js
  js/sync.js js/teach.js js/team.js js/together.js js/typing.js js/ui.js js/version.js js/voice-clips.js js/world.js
  content/fluency.json content/letters.json content/listening.json content/maze.json content/nonsense1.json
  content/pa.json content/passages.json content/phonics1.json content/phonics2.json content/readaloud.json
  content/scenes.json content/sentpic.json content/sightwords.json content/spelling.json content/truefalse.json
  content/vocab.json
  fonts/andika-400.woff2 fonts/andika-700.woff2 fonts/fredoka.woff2
  icons/apple-touch-icon.png icons/icon-192.png icons/icon-512.png
  audio/clips.json
`.trim().split(/\s+/);

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(FILES.map((f) => `${f}?${VERSION}`)); // (asked for under the version's own address: no cache on the way can answer with an older file)
    await self.skipWaiting();
  })());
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
  e.respondWith(file(req));
});

// One of the game's files. When the page itself could not come from the network, all that belongs to it comes from
// the kept copy at once: it is of the same version, and a start on a Wi-Fi without internet waits 4 seconds once
// instead of once for each file.
let alone = false;
async function file(req) {
  const page = req.mode === 'navigate', cache = await caches.open(VERSION);
  const kept = () => cache.match(req, { ignoreSearch: true });
  if (alone && !page) { const k = await kept(); if (k) return k; }
  try {
    const res = await Promise.race([
      fetch(req.url, { cache: 'no-cache' }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), 4000)),
    ]);
    if (res.status >= 500) throw new Error('the site is down');
    if (page) alone = false;
    return res;
  } catch {
    if (page) alone = true;
    return (await kept()) || (page && (await cache.match('index.html', { ignoreSearch: true }))) || Response.error();
  }
}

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
