// No.08 Swipe. Each word is written in one stroke, the way a phone keyboard lets you glide across the keys. Lines
// start one after another; in each, a trail in the accent colour glides along a word, rising and dipping to the
// keyboard row each letter sits on (digits highest, then the top, middle and bottom rows). The letters show faintly
// as the trail passes; when the stroke lifts at the end of the word, the word comes in at full strength, left to
// right, as the trail shrinks into its last letter, and the next word starts.
// English only (QWERTY rows). After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, bySize, fontSize, getBaseline, splitBlock } from './split.js';
import { Timeline, clearProps, set } from './timeline.js';

const ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

export const settings = {
  heights: [0.95, 0.7, 0.42, 0.14], // how high each row of keys puts the trail, in em above the baseline
  // seconds of stroke per letter, the shortest stroke, and seconds between lifting and the next word; quicker on
  // small text (20 px), slower on big text (80 px), mapped in between
  small: { size: 20, letter: 0.035, shortest: 0.12, gap: 0.05 },
  big: { size: 80, letter: 0.06, shortest: 0.18, gap: 0.07 },
  line: 0.3, // seconds between the starts of two lines
  shrink: 0.22, // seconds the trail takes to shrink into the last letter after it lifts
  // the trail: a short bright head over a longer, thinner, fainter tail; lengths and widths in em
  trail: [{ length: 0.6, width: 0.14, opacity: 0.95 }, { length: 1.8, width: 0.09, opacity: 0.55 }, { length: 3.6, width: 0.05, opacity: 0.25 }],
  dim: 0.4, // the letters' strength as the trail passes over them
  show: 0.1, // seconds a letter takes to show faintly
  commit: 0.18, // and to come in at full strength
  stagger: 0.012, // seconds between two letters coming in as a word is committed
};

const SVG = 'http://www.w3.org/2000/svg';

addStyle('08', `
[data-effect='swipe'] { position: relative; }
[data-effect='swipe'] .tc-char { opacity: 0; }
[data-effect='swipe'] .trails { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
[data-effect='swipe'] .trail { visibility: hidden; }
[data-effect='swipe'] .trail path { fill: none; stroke: var(--color-accent, #ee4b2b); stroke-linecap: round; stroke-linejoin: round; }
`);

const rowOf = (ch) => { const r = ROWS.findIndex((k) => k.includes(ch.toLowerCase())); return r < 0 ? ROWS.length - 1 : r; };

// a smooth path through points, as cubic curves (Catmull-Rom)
const smoothPath = (pts) => {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
  }
  return d;
};
// the share of a power1.inOut stroke's time at which it has covered a share of its length
const timeAt = (s) => (s < 0.5 ? Math.sqrt(s / 2) : 1 - Math.sqrt((1 - s) / 2));

export default class Swipe {
  words = [];
  em = 0;
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'swipe';
    this.el = el;
    this.svg = document.createElementNS(SVG, 'svg');
    this.svg.classList.add('trails');
    this.svg.setAttribute('aria-hidden', 'true');
    splitBlock(el).forEach((line, li) => {
      for (const w of line.words) {
        const group = document.createElementNS(SVG, 'g');
        group.classList.add('trail');
        const paths = settings.trail.map(() => { const p = document.createElementNS(SVG, 'path'); group.append(p); return p; });
        this.svg.append(group);
        this.words.push({ chars: w.chars, line: li, group, paths, total: 0, lengths: [], head: 0 });
      }
    });
    el.append(this.svg);
    this.reset();
  }

  // each word's trail through its letters, at the height of their keys
  measure() {
    const box = this.el.getBoundingClientRect();
    const em = (this.em = fontSize(this.el));
    this.svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    this.svg.setAttribute('width', box.width);
    this.svg.setAttribute('height', box.height);
    for (const w of this.words) {
      const baseline = getBaseline(w.chars[0]);
      const pts = w.chars.map((c) => { const r = c.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + baseline - settings.heights[rowOf(c.textContent)] * em }; });
      const first = w.chars[0].getBoundingClientRect();
      const last = w.chars[w.chars.length - 1].getBoundingClientRect();
      pts.unshift({ x: first.left - box.left, y: pts[0].y });
      pts.push({ x: last.right - box.left, y: pts[pts.length - 1].y });
      const [path] = w.paths;
      w.lengths = w.chars.map((c, i) => { path.setAttribute('d', smoothPath(pts.slice(0, i + 2))); return path.getTotalLength(); });
      const d = smoothPath(pts);
      w.paths.forEach((p) => p.setAttribute('d', d));
      w.total = path.getTotalLength();
    }
    this.render();
  }

  refresh() { this.measure(); }

  // each trail's parts as dashes ending at its head
  render() {
    for (const w of this.words) {
      w.paths.forEach((p, i) => {
        const { length, width, opacity } = settings.trail[i];
        const dash = length * this.em;
        p.style.strokeWidth = width * this.em;
        p.style.strokeOpacity = opacity;
        p.style.strokeDasharray = `${dash} ${w.total + 5 * this.em}`;
        p.style.strokeDashoffset = dash - w.head;
      });
    }
  }

  play() {
    this.reset();
    this.measure();
    const { letter, shortest, gap } = bySize(this.el, settings.small, settings.big);
    const tl = (this.timeline = new Timeline({ onUpdate: () => this.render(), onComplete: () => this.onend?.() }));
    let time = 0;
    let line = -1;
    for (const w of this.words) {
      if (w.line !== line) { line = w.line; time = line * settings.line; }
      const duration = Math.max(shortest, w.chars.length * letter);
      const lift = time + duration;
      tl.set(w.group, { visibility: 'visible' }, time)
        .to(w, { head: w.total, duration, ease: 'power1.inOut' }, time)
        .to(w, { head: w.total + settings.trail[settings.trail.length - 1].length * this.em, duration: settings.shrink, ease: 'power2.out' }, lift)
        .set(w.group, { visibility: 'hidden' }, lift + settings.shrink);
      w.chars.forEach((c, i) => tl.to(c, { opacity: settings.dim, duration: settings.show, ease: 'power1.out' }, time + duration * timeAt(Math.min(1, w.lengths[i] / w.total))));
      tl.to(w.chars, { opacity: 1, duration: settings.commit, ease: 'power1.out', stagger: settings.stagger }, lift);
      time = lift + gap;
    }
    tl.play();
  }

  reset() {
    this.timeline?.kill();
    clearProps(this.words.flatMap((w) => w.chars), 'opacity');
    this.words.forEach((w) => { w.head = 0; set(w.group, { visibility: 'hidden' }); });
  }

  show() { this.timeline?.kill(); set(this.words.flatMap((w) => w.chars), { opacity: 1 }); this.words.forEach((w) => set(w.group, { visibility: 'hidden' })); }
}
