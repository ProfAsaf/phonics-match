// The recorded voice's clips are named by a hash of exactly what they say, so the game can tell
// whether a line has a recording without a list of every sentence. Shared by the game
// (speech.js) and the tool that makes the clips (tools/make-voices.mjs). No DOM here.

export const normalize = (text) => String(text).replace(/[✓✗]/g, '').replace(/\s+/g, ' ').trim();

// cyrb53: a fast 53-bit string hash, written in base 36 (about 11 characters)
export function clipKey(text) {
  const s = normalize(text);
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
