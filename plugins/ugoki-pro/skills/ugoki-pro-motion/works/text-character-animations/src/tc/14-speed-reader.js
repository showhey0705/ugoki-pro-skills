// No.14 Speed Reader. The words flash one at a time at a fixed point just right of the text, the way speed-reading
// apps show a text, with one letter of each word marked in the accent so the eye never has to move: every word is
// placed so that its marked letter falls on the same spot. A word holds there for a blink, then flies left along
// its row into its place as the next one flashes in, its marked letter fading to the text colour as it lands.
// Lines start one after another and build up at the same time, each at the reading point on its own row.
// Japanese words: mark them with <wbr>. After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, bySize, fontSize, splitBlock } from './split.js';
import { Timeline, clearProps, getProp, set } from './timeline.js';

export const settings = {
  // seconds a word holds at the reading point, plus seconds per letter, and seconds it takes to fly into its place:
  // quicker on small text (20 px), slower on big text (80 px)
  small: { size: 20, hold: 0.06, letter: 0.014, fly: 0.4 },
  big: { size: 80, hold: 0.15, letter: 0.033, fly: 0.5 },
  line: 0.3, // seconds between the starts of two lines
  gap: 1, // how far past the right end of the longest row the reading point sits, in em
};

const LETTER = /[\p{L}\p{N}]/u;
// which letter is marked, by how many the word has: a little left of its middle
const markAt = (n) => (n < 2 ? 0 : n < 6 ? 1 : n < 10 ? 2 : n < 14 ? 3 : 4);

addStyle('14', `
[data-effect='speed-reader'] .tc-word { opacity: 0; }
[data-effect='speed-reader'] .char--mark { color: var(--color-accent, #ee4b2b); }
[data-effect='speed-reader'] .is-placed .char--mark { color: inherit; }
`);

export default class SpeedReader {
  words = [];
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'speed-reader';
    this.el = el;
    splitBlock(el).forEach((line, li) => {
      for (const w of line.words) {
        const letters = w.chars.filter((c) => LETTER.test(c.textContent));
        const counted = letters.length ? letters : w.chars;
        const mark = counted[markAt(counted.length)];
        mark.classList.add('char--mark');
        this.words.push({ el: w.el, line: li, letters: counted.length, mark, offset: 0 });
      }
    });
    this.reset();
  }

  // the reading point, a little past the longest row (or in just enough for every word to fit on a narrow screen),
  // and how far each word moves sideways from its place for its marked letter to sit on it
  measure() {
    const s = getComputedStyle(this.el);
    this.em = fontSize(this.el);
    this.color = s.color;
    const places = this.words.map((w) => {
      const x = getProp(w.el, 'x');
      const m = w.mark.getBoundingClientRect();
      return { right: w.el.getBoundingClientRect().right - x, mark: m.left + m.width / 2 - x };
    });
    const box = this.el.getBoundingClientRect();
    const edge = document.documentElement.clientWidth - Math.min(box.left, this.em);
    const reach = Math.max(...places.map((p) => p.right - p.mark));
    const point = Math.min(Math.max(...places.map((p) => p.right)) + settings.gap * this.em, edge - reach);
    this.words.forEach((w, i) => (w.offset = point - places[i].mark));
  }

  refresh() { if (this.timeline?.isActive) this.measure(); }

  play() {
    this.reset();
    this.measure();
    const { hold, letter, fly } = bySize(this.el, settings.small, settings.big);
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    let time = 0;
    let line = -1;
    for (const w of this.words) {
      if (w.line !== line) { line = w.line; time = line * settings.line; }
      const leave = time + hold + w.letters * letter;
      // the word flashes at the reading point, holds for a blink, then flies left into its place
      tl.set(w.el, { x: () => w.offset, opacity: 1 }, time)
        .to(w.el, { x: 0, duration: fly, ease: 'expo.out' }, leave)
        .to(w.mark, { color: () => this.color, duration: fly, ease: 'power1.out', clearProps: 'color', onComplete: () => w.el.classList.add('is-placed') }, leave);
      time = leave;
    }
    tl.play();
  }

  reset() {
    this.timeline?.kill();
    this.words.forEach((w) => w.el.classList.remove('is-placed'));
    clearProps(this.words.map((w) => w.el), 'transform,opacity');
    clearProps(this.words.map((w) => w.mark), 'color');
  }

  show() { this.reset(); this.words.forEach((w) => w.el.classList.add('is-placed')); set(this.words.map((w) => w.el), { opacity: 1 }); }
}
