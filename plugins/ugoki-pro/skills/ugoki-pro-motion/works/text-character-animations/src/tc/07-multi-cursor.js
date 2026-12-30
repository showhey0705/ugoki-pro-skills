// No.07 Multi-cursor. A caret lands at the start of every word, one word after another in reading order, quickly,
// the way a code editor adds a caret with each click. Every caret starts typing its own word as soon as it lands,
// and they all type on the same keystrokes, at an uneven human pace, so letters appear in many places at once. A
// caret that finishes its word fades; the last one blinks twice first. Japanese words: mark them with <wbr>.
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, after, before, random, splitBlock, spotsOf } from './split.js';
import { Timeline, clearProps, set } from './timeline.js';

export const settings = {
  lead: 0.15, // seconds before the first caret lands
  land: 0.035, // seconds between two carets landing
  grow: 0.15, // seconds a caret takes to grow to its full height as it lands
  key: 0.065, // seconds between two keystrokes, on average
  jitter: 0.35, // how much a keystroke can come early or late, as a share of that
  hold: 0.08, // seconds a caret waits at the end of its word
  fade: 0.25, // then takes to fade
  blink: 0.16, // seconds the last caret is off, then on, as it blinks at the end
  blinks: 2, // blinks at the end
};

addStyle('07', `
[data-effect='multi-cursor'] { position: relative; }
[data-effect='multi-cursor'] .tc-char { opacity: 0; }
[data-effect='multi-cursor'] .cursors { position: absolute; inset: 0; pointer-events: none; }
[data-effect='multi-cursor'] .cursor { position: absolute; left: 0; top: 0; white-space: nowrap; color: var(--color-accent, #ee4b2b); visibility: hidden; will-change: transform; }
[data-effect='multi-cursor'] .cursor__bar { --width: max(1.5px, 0.025em); display: inline-block; width: var(--width); height: 0.7em; margin: 0 calc(var(--width) / -2); vertical-align: baseline; background: currentColor; transform-origin: 50% 100%; }
`);

export default class MultiCursor {
  chars = [];
  words = [];
  spots = [];
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'multi-cursor';
    this.el = el;
    this.layer = document.createElement('div');
    this.layer.className = 'cursors';
    this.layer.setAttribute('aria-hidden', 'true');
    for (const line of splitBlock(el)) {
      for (const w of line.words) {
        const cursor = document.createElement('span');
        cursor.className = 'cursor';
        const bar = document.createElement('span');
        bar.className = 'cursor__bar';
        cursor.append(bar);
        this.layer.append(cursor);
        const start = this.chars.length;
        this.words.push({ start, count: w.chars.length, cursor, bar, spot: before(start) });
        this.chars.push(...w.chars);
      }
    }
    el.append(this.layer);
    this.reset();
  }

  measure() { this.spots = spotsOf(this.chars, this.el.getBoundingClientRect()); }
  place(word, spot) { const { x, y } = this.spots[spot] ?? { x: 0, y: 0 }; word.spot = spot; set(word.cursor, { x, y }); }
  refresh() { this.measure(); this.words.forEach((w) => this.place(w, w.spot)); }

  play() {
    this.reset();
    this.measure();
    this.words.forEach((w) => this.place(w, before(w.start)));
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    // the keystrokes, unevenly spaced, made as they're needed
    const keys = [];
    let clock = settings.lead;
    const keyAt = (i) => { while (keys.length <= i) { clock += settings.key * random(1 - settings.jitter, 1 + settings.jitter); keys.push(clock); } return keys[i]; };
    const firstKeyAfter = (t) => { let i = 0; while (keyAt(i) < t) i++; return i; };

    const ends = this.words.map((w, wi) => {
      // the caret lands, growing up from the baseline
      const land = settings.lead + wi * settings.land;
      tl.set(w.cursor, { autoAlpha: 1 }, land).fromTo(w.bar, { scaleY: 0 }, { scaleY: 1, duration: settings.grow, ease: 'expo.out' }, land);
      // and types its word on the keystrokes that follow
      const first = firstKeyAfter(land + settings.grow * 0.5);
      for (let i = 0; i < w.count; i++) {
        const index = w.start + i;
        const t = keyAt(first + i);
        tl.set(this.chars[index], { opacity: 1 }, t).call(() => this.place(w, after(index)), t);
      }
      return keyAt(first + w.count - 1);
    });
    // each caret fades once its word is typed; the last one blinks twice first
    const end = Math.max(...ends);
    this.words.forEach((w, wi) => {
      if (ends[wi] < end) { tl.to(w.cursor, { autoAlpha: 0, duration: settings.fade, ease: 'power1.out' }, ends[wi] + settings.hold); return; }
      for (let i = 0; i < settings.blinks; i++) tl.set(w.cursor, { opacity: 0 }, end + settings.blink * (2 * i + 1)).set(w.cursor, { opacity: 1 }, end + settings.blink * (2 * i + 2));
      tl.set(w.cursor, { autoAlpha: 0 }, end + settings.blink * (2 * settings.blinks + 1));
    });
    tl.play();
  }

  reset() {
    this.timeline?.kill();
    clearProps(this.chars, 'opacity');
    this.words.forEach((w) => { set(w.cursor, { autoAlpha: 0 }); set(w.bar, { scaleY: 0 }); w.spot = before(w.start); });
  }

  show() { this.timeline?.kill(); set(this.chars, { opacity: 1 }); set(this.words.map((w) => w.cursor), { autoAlpha: 0 }); }
}
