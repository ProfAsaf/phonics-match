// The animal across the table (v55). It was a tiny picture on a bar above the board. Now it sits behind the table, as big as there is room
// for: it watches, hops when something goes its way, shakes when it loses a piece, and says a few words now and then, in a speech bubble and
// aloud (the words: lines.js TABLE; what it notices: chess-talk.js; when: chess-ui.js). A tap on it, or on its bubble, says them again.
import { animal } from './pictures.js';
import { speak } from './speech.js';
import { sfx } from './sfx.js';

// Each animal: its drawing (pictures.js), how tall it is next to Fox, how much of it is behind the table's edge, and where its head is (0 left, 1 right)
const SEATS = {
  chick: ['pal-chick', 0.72, 0.13, 0.5], turtle: ['turtle', 0.74, 0.09, 0.2], monkey: ['pal-monkey', 0.96, 0.16, 0.4], fox: ['fox', 1, 0.17, 0.43], lion: ['pal-lion', 1.08, 0.16, 0.44],
  owl: ['owl', 0.94, 0.13, 0.5], bear: ['pal-bear', 1.04, 0.16, 0.5], dragon: ['dragon', 1.04, 0.16, 0.5],
  puzzles: ['owl', 0.94, 0.13, 0.5], // Owl shows the puzzles
};
export const friendSVG = (id) => animal((SEATS[id] || SEATS.fox)[0]);

export class Table {
  constructor(scene) {
    this.guest = scene.querySelector('.ch-guest');
    this.bubble = scene.querySelector('.csays');
    this.text = '';
    this.tall = 1; // next to Fox
    this.wide = 0.8; // for its height
    this.head = 0.5;
    this.said = Promise.resolve(); // done when its last words are
    const again = () => {
      if (!this.id) return;
      this.move('hop');
      if (this.text) speak(this.text); else sfx.giggle();
    };
    this.guest.addEventListener('click', again);
    this.bubble.addEventListener('click', again);
  }
  // who sits there; true when it is someone else than before
  seat(id) {
    if (id === this.id) return false;
    this.id = id;
    const [pal, tall, sink, head] = SEATS[id] || SEATS.fox;
    this.guest.innerHTML = `<div class="cg-in">${animal(pal)}</div>`;
    const [, , w, h] = this.guest.querySelector('svg').getAttribute('viewBox').split(' ').map(Number);
    this.tall = tall;
    this.head = head;
    this.wide = w / h;
    for (const [k, v] of [['--tall', tall], ['--wide', this.wide], ['--sink', sink]]) this.guest.style.setProperty(k, v);
    return true;
  }
  say(text, { aloud = true } = {}) {
    this.text = text;
    this.bubble.textContent = text;
    this.bubble.classList.remove('think');
    this.bubble.classList.add('on');
    this.said = aloud ? speak(text) : Promise.resolve();
    return this.said;
  }
  // its turn: three dots, unless it has just said something
  think() {
    if (this.bubble.classList.contains('on')) return;
    this.text = '';
    this.bubble.innerHTML = '<i></i><i></i><i></i>';
    this.bubble.classList.add('on', 'think');
  }
  hush() { this.text = ''; this.bubble.classList.remove('on', 'think'); }
  // 'hop' (glad), 'oops' (it lost something), 'nod' (it moves a piece)
  move(how) {
    const el = this.guest.firstChild;
    if (!el) return;
    el.classList.remove('hop', 'oops', 'nod');
    void el.offsetWidth;
    el.classList.add(how);
  }
}
