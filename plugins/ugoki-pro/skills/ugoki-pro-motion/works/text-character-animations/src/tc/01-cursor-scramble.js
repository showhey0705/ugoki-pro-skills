// No.01 Cursor Scramble. Lines start one after another from the top. In each one a block cursor appears and types
// the line out, with a few dim guesses running ahead of it; the letters it leaves behind brighten over the next
// few letters. At the end of its line the cursor blinks twice and goes.
// The cursor led by random glyphs comes from the help panel of SQNCR by halfof8 (seq.halfof8.com), by way of
// Codrops TextCharacterAnimations (MIT).
// Needs: split.js, timeline.js. Input: any element whose lines are marked with data-line.

import { addStyle, isCJK, pick, splitBlock } from './split.js';
import { Timeline, set } from './timeline.js';

// The glyphs the guesses are drawn from: Latin for Latin text, kana for Japanese text
const LATIN = [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>=+*'];
const KANA = [...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789'];

export const settings = {
  letter: 0.035, // seconds per letter
  shuffle: 0.05, // seconds between new guesses
  guesses: 3, // guesses running ahead of the cursor
  fade: 4, // letters a new letter takes to reach full brightness
  stagger: 0.18, // seconds between the starts of two lines
  blink: 0.25, // seconds the cursor is off, then on, as it blinks out
  blinks: 2, // blinks at the end of a line
};

addStyle('01', `
[data-effect='cursor-scramble'] [data-line] { position: relative; }
[data-effect='cursor-scramble'] .tc-char { opacity: 0; }
[data-effect='cursor-scramble'] .typer { position: absolute; left: 0; top: 0; white-space: nowrap; pointer-events: none; visibility: hidden; will-change: transform; }
[data-effect='cursor-scramble'] .typer__guesses { color: var(--color-guess, rgb(255 255 255 / 40%)); }
[data-effect='cursor-scramble'] .typer__cursor { display: inline-block; width: 0.45em; height: 0.7em; margin-left: 0.06em; vertical-align: baseline; background: currentColor; }
`);

class Line {
  stops = [];
  progress = { head: 0 };
  head = 0;
  lastShuffle = 0;

  constructor({ el, chars }) {
    this.el = el;
    this.chars = chars;
    this.glyphSet = isCJK(el.textContent) ? KANA : LATIN;
    this.glyphs = Array.from({ length: settings.guesses }, () => pick(this.glyphSet));
    this.typer = document.createElement('span');
    this.typer.className = 'typer';
    this.typer.setAttribute('aria-hidden', 'true');
    this.guesses = document.createElement('span');
    this.guesses.className = 'typer__guesses';
    this.cursor = document.createElement('span');
    this.cursor.className = 'typer__cursor';
    this.typer.append(this.guesses, this.cursor);
    el.append(this.typer);
  }

  // where the typer goes before each character, and after the last one, relative to the line
  measure() {
    const box = this.el.getBoundingClientRect();
    const rects = this.chars.map((c) => c.getBoundingClientRect());
    const last = rects[rects.length - 1];
    this.stops = rects.map((r) => ({ x: r.left - box.left, y: r.top - box.top }));
    this.stops.push({ x: last.right - box.left, y: last.top - box.top });
  }

  render() {
    const total = this.chars.length;
    const head = Math.floor(this.progress.head);
    const now = performance.now() / 1000;
    const due = now - this.lastShuffle >= settings.shuffle;
    if (head === this.head && !due) return;
    // each letter brightens as the cursor moves away from it
    for (let i = Math.max(0, this.head - settings.fade); i < Math.min(head, total); i++) {
      this.chars[i].style.opacity = Math.min(1, (head - i) / settings.fade);
    }
    if (due) { this.glyphs = this.glyphs.map(() => pick(this.glyphSet)); this.lastShuffle = now; }
    // fewer guesses as the line runs out of letters
    const left = Math.max(0, total - head);
    this.guesses.textContent = this.glyphs.slice(0, Math.min(settings.guesses, left)).join('');
    this.head = head;
    this.place();
  }

  place() {
    const { x, y } = this.stops[Math.min(this.head, this.chars.length)] ?? { x: 0, y: 0 };
    set(this.typer, { x, y });
  }

  finish() {
    this.chars.forEach((c) => (c.style.opacity = 1));
    this.guesses.textContent = '';
    this.head = this.chars.length;
    this.place();
  }

  reset() {
    this.chars.forEach((c) => (c.style.opacity = ''));
    this.guesses.textContent = '';
    this.progress.head = 0;
    this.head = 0;
    set(this.typer, { autoAlpha: 0 });
    set(this.cursor, { opacity: 1 });
    this.place();
  }
}

export default class CursorScramble {
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'cursor-scramble';
    this.el = el;
    this.lines = splitBlock(el).map((l) => new Line(l));
    this.reset();
  }

  refresh() { this.lines.forEach((l) => { l.measure(); l.place(); }); }

  play() {
    this.reset();
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    this.lines.forEach((line, index) => {
      line.measure();
      const total = line.chars.length;
      const start = index * settings.stagger;
      const end = start + total * settings.letter;
      tl.set(line.typer, { autoAlpha: 1 }, start).to(line.progress, {
        head: total + settings.fade,
        duration: (total + settings.fade) * settings.letter,
        ease: 'none',
        onUpdate: () => line.render(),
        onComplete: () => line.finish(),
      }, start);
      // the cursor blinks out at the end of its line
      for (let i = 0; i < settings.blinks; i++) {
        tl.set(line.cursor, { opacity: 0 }, end + settings.blink * (2 * i + 1)).set(line.cursor, { opacity: 1 }, end + settings.blink * (2 * i + 2));
      }
      tl.set(line.typer, { autoAlpha: 0 }, end + settings.blink * (2 * settings.blinks + 1));
    });
    tl.play();
  }

  reset() {
    this.timeline?.kill();
    this.lines.forEach((l) => l.reset());
  }

  show() {
    this.timeline?.kill();
    this.lines.forEach((l) => { l.finish(); set(l.typer, { autoAlpha: 0 }); });
  }
}
