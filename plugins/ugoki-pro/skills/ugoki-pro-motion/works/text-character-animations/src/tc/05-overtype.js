// No.05 Overtype. Typing in overwrite mode: the new text is typed over the old one (each line's data-from). The old
// lines wait in place, dimmer. In each line an underscore cursor types the new text; every new letter strikes down
// into place at full strength, and every old letter the cursor passes is knocked out, falling and tipping as it
// fades. Where the old line runs longer, the cursor carries on over the rest of it, deleting faster, then blinks
// twice and goes. Lines start one after another.
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js. Input: data-from on each line.

import { addStyle, fontSize, splitLine } from './split.js';
import { Timeline, clamp, EASE } from './timeline.js';

export const settings = {
  letter: 0.045, // seconds per character typed, spaces included
  erase: 0.018, // seconds per old character deleted past the end of the new text
  lead: 0.2, // seconds from the cursor appearing to the first key
  strike: 0.08, // how far above its place a new letter strikes, in em
  drop: 0.15, // seconds it takes to drop in
  fall: 1.3, // how far a knocked out letter falls, in em
  tilt: 14, // its largest tilt, in degrees
  knock: 0.75, // seconds it takes to fall
  stagger: 0.3, // seconds between the starts of two lines
  blink: 0.25, // seconds the cursor is off, then on, as it blinks out
  blinks: 2, // blinks at the end of a line
};

addStyle('05', `
[data-effect='overtype'] { overflow-x: clip; }
[data-effect='overtype'] [data-line] { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }
[data-effect='overtype'] .typed, [data-effect='overtype'] .old { grid-area: 1 / 1; }
[data-effect='overtype'] .old { white-space: nowrap; color: var(--color-text, rgb(255 255 255 / 50%)); pointer-events: none; user-select: none; }
[data-effect='overtype'] .old .tc-char { transform-origin: 50% 100%; }
[data-effect='overtype'] .cursor { position: absolute; left: 0; top: 0; white-space: nowrap; pointer-events: none; visibility: hidden; }
[data-effect='overtype'] .cursor__underscore { display: inline-block; width: 0.5em; height: 0.08em; vertical-align: -0.1em; background: currentColor; }
`);

const dropEase = EASE['power2.out'];
const knockEase = EASE['power2.in'];
const progressAt = (t, start, duration, ease) => ease(clamp(0, 1, (t - start) / duration));
const getTilt = () => (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5) * settings.tilt;

// the inline styles last written to each element, so a frame only writes what changed
const written = new WeakMap();
const setStyles = (el, styles) => {
  let last = written.get(el);
  if (!last) written.set(el, (last = {}));
  for (const [k, v] of Object.entries(styles)) if (last[k] !== v) { el.style[k] = v; last[k] = v; }
};

class Line {
  strikes = [];
  knocks = [];
  stops = [];
  end = 0;
  duration = 0;

  constructor(el, start) {
    this.el = el;
    this.start = start;
    const from = el.dataset.from || '';
    this.chars = splitLine(el).chars;
    const typed = document.createElement('span');
    typed.className = 'typed';
    typed.setAttribute('aria-hidden', 'true');
    typed.append(...el.childNodes);
    this.old = document.createElement('span');
    this.old.className = 'old';
    this.old.setAttribute('aria-hidden', 'true');
    this.old.textContent = from;
    this.cursor = document.createElement('span');
    this.cursor.className = 'cursor';
    this.cursor.setAttribute('aria-hidden', 'true');
    this.cursor.innerHTML = '<span class="cursor__underscore"></span>';
    // the old text first, so the new letters strike over it
    el.append(this.old, typed, this.cursor);
    this.oldChars = splitLine(this.old).chars;
    this.tilts = this.oldChars.map(getTilt);
    el.classList.add('is-ready');
    this.measure();
  }

  // both texts at rest, and the typing worked out from them
  measure() {
    const { chars, oldChars } = this;
    [...chars, ...oldChars].forEach((c) => setStyles(c, { transform: '' }));
    const box = this.el.getBoundingClientRect();
    const rowHeight = chars[0].getBoundingClientRect().height;
    const em = fontSize(this.el);
    this.strikeHeight = settings.strike * em;
    this.fallDepth = settings.fall * em;
    const place = (c) => { const r = c.getBoundingClientRect(); const top = r.top - box.top; return { left: r.left - box.left, right: r.right - box.left, top, row: Math.round(top / rowHeight) }; };
    const typed = chars.map(place);
    const old = oldChars.map(place);
    const stops = [{ time: 0, x: typed[0].left, y: typed[0].top, row: typed[0].row }];
    let time = settings.lead;
    // a key per character, and per space between two words on a row
    typed.forEach((p, i) => {
      const prev = typed[i - 1];
      if (prev && prev.row === p.row && chars[i].tcSpace) { stops.push({ time, x: p.left, y: p.top, row: p.row }); time += settings.letter; }
      this.strikes[i] = time;
      stops.push({ time, x: p.right, y: p.top, row: p.row });
      time += settings.letter;
    });
    // an old character is knocked out once the cursor has passed its left edge
    const keys = stops.slice(1);
    this.knocks = old.map((p) => { const k = keys.find((s) => s.row > p.row || (s.row === p.row && s.x > p.left)); return k ? k.time : null; });
    // whatever is left of the old line, the cursor runs over on its own, faster
    old.forEach((p, i) => {
      if (this.knocks[i] !== null) return;
      this.knocks[i] = time;
      stops.push({ time, x: p.right, y: p.top, row: p.row });
      time += settings.erase;
    });
    this.stops = stops;
    this.end = stops[stops.length - 1].time;
    this.duration = Math.max(this.end + settings.blink * (2 * settings.blinks + 1), Math.max(0, ...this.knocks) + settings.knock, this.strikes[this.strikes.length - 1] + settings.drop);
  }

  render(time) {
    const t = time - this.start;
    this.chars.forEach((c, i) => {
      if (t < this.strikes[i]) { setStyles(c, { visibility: 'hidden', transform: '' }); return; }
      const lift = this.strikeHeight * (1 - progressAt(t, this.strikes[i], settings.drop, dropEase));
      setStyles(c, { visibility: '', transform: lift ? `translateY(${-lift}px)` : '' });
    });
    this.oldChars.forEach((c, i) => {
      const fall = progressAt(t, this.knocks[i], settings.knock, knockEase);
      if (fall === 0) { setStyles(c, { visibility: '', opacity: '', transform: '' }); return; }
      if (fall === 1) { setStyles(c, { visibility: 'hidden' }); return; }
      setStyles(c, { visibility: '', opacity: 1 - fall, transform: `translateY(${this.fallDepth * fall}px) rotate(${this.tilts[i] * fall}deg)` });
    });
    const blink = t < this.end ? 0 : Math.floor((t - this.end) / settings.blink);
    const shown = t >= 0 && blink < 2 * settings.blinks + 1 && blink % 2 === 0;
    let stop = this.stops[0];
    for (const s of this.stops) if (s.time <= t) stop = s;
    setStyles(this.cursor, { visibility: shown ? 'visible' : 'hidden', transform: `translate(${stop.x}px, ${stop.y}px)` });
  }
}

export default class Overtype {
  clock = { time: -1 };
  tween = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'overtype';
    this.el = el;
    this.lines = [...el.querySelectorAll('[data-line]')].map((l, i) => new Line(l, i * settings.stagger));
    this.reset();
  }

  render() { this.lines.forEach((l) => l.render(this.clock.time)); }

  run(from) {
    this.tween?.kill();
    const end = Math.max(...this.lines.map((l) => l.start + l.duration));
    this.tween = new Timeline({ onComplete: () => { this.clock.time = Infinity; this.render(); this.onend?.(); } })
      .fromTo(this.clock, { time: from }, { time: end, duration: Math.max(0, end - from), ease: 'none', onUpdate: () => this.render() }, 0)
      .play();
  }

  refresh() {
    this.lines.forEach((l) => l.measure());
    if (this.tween?.isActive) this.run(this.clock.time);
    this.render();
  }

  play() { this.reset(); this.lines.forEach((l) => l.measure()); this.run(0); }
  reset() { this.tween?.kill(); this.clock.time = -1; this.render(); }
  show() { this.tween?.kill(); this.clock.time = Infinity; this.render(); }
}
