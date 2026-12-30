// No.12 Live Captions. The text comes in the way live captions do on television, typed by a captioner a breath
// behind the speaker: a word or two at a time, each burst landing almost at once, then a pause. The lines roll up:
// each new row is written in the text's bottom row and the rows above move up one to make room, until the last row
// is written and every row sits in its place. Japanese words: mark them with <wbr>.
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, bySize, randomInt, random, splitBlock } from './split.js';
import { Timeline, clearProps, set } from './timeline.js';

export const settings = {
  // seconds per letter within a burst, the shortest and longest pause between bursts, and the most words in one
  // burst: quicker and in longer bursts on small text (20 px), slower and a word at a time on big text (80 px)
  small: { size: 20, letter: 0.01, gap: [0.04, 0.1], burst: 3 },
  big: { size: 80, letter: 0.045, gap: [0.3, 0.45], burst: 1 },
  roll: 0.22, // seconds the rows take to roll up one row
};

addStyle('12', `[data-effect='live-captions'] .tc-char { opacity: 0; }`);

export default class LiveCaptions {
  words = [];
  chars = [];
  rows = [];
  row = 0;
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'live-captions';
    this.el = el;
    const lines = splitBlock(el);
    this.lineEls = lines.map((l) => l.el);
    for (const l of lines) { for (const w of l.words) this.words.push(w.chars); this.chars.push(...l.chars); }
    this.reset();
  }

  // the words grouped into rows as the text lays them out
  measure() {
    set(this.lineEls, { y: 0 });
    const box = this.el.getBoundingClientRect();
    this.rows = [];
    for (const w of this.words) {
      const top = w[0].getBoundingClientRect().top - box.top;
      let row = this.rows[this.rows.length - 1];
      if (!row || Math.abs(top - row.top) > 1) this.rows.push((row = { top, words: [] }));
      row.words.push(w);
    }
  }

  // how far down the text sits while a row is written, so that row is in the bottom row
  offset(row) { const last = this.rows[this.rows.length - 1]; return last && this.rows[row] ? last.top - this.rows[row].top : 0; }

  refresh() { if (!this.timeline?.isActive) return; this.measure(); set(this.lineEls, { y: this.offset(this.row) }); }

  play() {
    this.reset();
    this.measure();
    const { letter, gap, burst } = bySize(this.el, settings.small, settings.big);
    const most = Math.round(burst);
    this.row = 0;
    set(this.lineEls, { y: this.offset(0) });
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    let time = 0;
    this.rows.forEach((row, ri) => {
      // the rows roll up one to make room for the next
      if (ri > 0) {
        tl.to(this.lineEls, { y: () => this.offset(ri), duration: settings.roll, ease: 'power2.inOut', onStart: () => (this.row = ri) }, time);
        time += settings.roll * 0.6;
      }
      // a word or few at a time, each burst landing letter by letter in a blink
      let i = 0;
      while (i < row.words.length) {
        const n = randomInt(1, most);
        const chars = row.words.slice(i, i + n).flat();
        i += n;
        chars.forEach((c, k) => tl.set(c, { opacity: 1 }, time + k * letter));
        time += chars.length * letter + random(gap[0], gap[1]);
      }
    });
    tl.play();
  }

  reset() { this.timeline?.kill(); clearProps(this.chars, 'opacity'); clearProps(this.lineEls, 'transform'); this.row = 0; }
  show() { this.timeline?.kill(); set(this.chars, { opacity: 1 }); clearProps(this.lineEls, 'transform'); }
}
