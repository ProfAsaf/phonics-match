// Every emoji on a screen becomes our own drawing of it (v54). The screens and the content go on writing emoji in their texts: easy to read there, and
// each is the name of a picture (pictures.js). What a page adds is looked through right after the code that added it, before it is painted, so
// that no emoji is ever seen. An emoji without a drawing stays (a test looks for those).
import { EMOJI, PICS, blank, nameOf, pic, picURL } from './pictures.js';
import { esc } from './ui.js';

const MAYBE = /[\u203c-\u3299\ud83c-\ud83e\u20e3]/; // (a quick look: could there be one?)
const NOT = 'option, textarea, title, style, script', SVG = 'http://www.w3.org/2000/svg';

// in words: <x-p> holds the text and its pictures together, so that it is laid out like the text it was (css: x-p)
function inWords(t, how = pic) {
  const html = esc(t.data).replace(EMOJI, how);
  if (!html.includes('<svg')) return null;
  const el = document.createElement('x-p');
  el.innerHTML = html;
  t.replaceWith(el);
  return el;
}
// in a drawing: <text x y font-size> with an emoji alone
function inDrawing(t) {
  const el = t.parentElement.closest('text'), name = el && nameOf(el.textContent.trim());
  if (!name) return;
  const cs = getComputedStyle(el), at = (a) => parseFloat(el.getAttribute(a)) || 0, size = parseFloat(cs.fontSize) || at('font-size') || 16;
  const x = at('x') + ({ middle: 0, end: -0.6 }[cs.textAnchor || el.getAttribute('text-anchor')] ?? 0.6) * size;
  const y = at('y') - (/central|middle/.test(cs.dominantBaseline || el.getAttribute('dominant-baseline')) ? 0 : 0.36 * size);
  const g = document.createElementNS(SVG, 'g');
  for (const a of ['class', 'transform', 'opacity']) if (el.hasAttribute(a)) g.setAttribute(a, el.getAttribute(a));
  g.dataset.pic = name;
  g.innerHTML = `<g transform="translate(${x} ${y}) scale(${size / 18})">${PICS[name]()}</g>`;
  el.replaceWith(g);
}
const draw = (t, how) => {
  const el = t.parentElement;
  if (!el || !MAYBE.test(t.data)) return null;
  if (el.namespaceURI === SVG) inDrawing(t);
  else if (!el.closest(NOT)) return inWords(t, how);
  return null;
};
// many at once (the sticker book has hundreds): all get their places, those in view are drawn right away, and the rest just after, a few at a time
const MANY = 60, waiting = [];
const fill = (el) => { if (el.isConnected && !el.firstChild) el.innerHTML = PICS[el.dataset.pic](); };
const fillSome = () => { waiting.splice(0, 24).forEach(fill); if (waiting.length) setTimeout(fillSome, 8); };
function drawMany(found) {
  const all = found.flatMap((t) => [...(draw(t, blank)?.children || [])]), near = all.map((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > -200 && r.top < innerHeight + 200; });
  if (!waiting.length) setTimeout(fillSome, 30);
  all.forEach((el, i) => { if (near[i]) fill(el); else waiting.push(el); });
}
export function drawIn(root) {
  if (root.nodeType === Node.TEXT_NODE) { draw(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE || !MAYBE.test(root.textContent)) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found = [];
  while (walk.nextNode()) if (MAYBE.test(walk.currentNode.data)) found.push(walk.currentNode);
  if (found.length > MANY) drawMany(found); else found.forEach((t) => draw(t));
}

// from now on, for the whole page
export function watchDrawn(root = document.body) {
  const css = document.documentElement.style;
  css.setProperty('--pic-sparkle', `url("${picURL('✨')}")`); // (for ::after: a text there can't be looked through)
  css.setProperty('--pic-tap', `url("${picURL('👆')}")`);
  drawIn(root);
  const seen = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') { if (m.target.isConnected) draw(m.target); } else for (const n of m.addedNodes) if (n.isConnected) drawIn(n);
    }
    seen.takeRecords(); // (what this changed itself)
  });
  seen.observe(root, { childList: true, subtree: true, characterData: true });
}
