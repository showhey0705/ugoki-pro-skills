// No.04 Loupe. A lens passes along each line, from before its first letter to past its last, and the line appears
// inside it. The lens is not drawn: it is the magnification. Letters swell up from their baseline as it comes, the
// way icons do in the macOS Dock, and their neighbours move aside so none overlap. Letters ahead of the lens fade in
// as its front reaches them, in the accent colour at its centre, and settle behind it to their normal size, place
// and colour. Lines start one after another and overlap; at the end of each line the lens shrinks away.
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, fontSize, getBaseline, splitBlock } from './split.js';
import { Timeline, clamp } from './timeline.js';

export const settings = {
  letter: 0.04, // seconds the lens takes per letter of the line
  stagger: 0.45, // seconds between the starts of two lines
  magnify: 1.9, // magnification at the centre of the lens
  radius: 1.6, // how quickly the magnification falls off around the centre, in em
  before: 1.5, // how far before the first letter the lens starts, in radii
  after: 1, // and past the last one it stops
  front: 1.2, // letters ahead of the centre start to fade in this far from it, in radii
  fadeIn: 0.7, // and are fully in this much closer
  accent: 2, // letters behind the centre lose the accent within this many letters
  shrink: 0.3, // seconds for the lens to shrink away at the end of a line
};

addStyle('04', `
[data-effect='loupe'] .tc-char { opacity: 0; color: color-mix(in srgb, var(--color-accent, #ee4b2b) calc(var(--lens, 0) * 100%), currentColor); transform-origin: 50% var(--baseline); }
`);

// The error function (Abramowitz and Stegun 7.1.26): with it the push adds up the room the magnified letters take
const erf = (x) => {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const tail = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return Math.sign(x) * (1 - tail * Math.exp(-x * x));
};
const HALF_ROOT_PI = Math.sqrt(Math.PI) / 2;
const smooth = (t) => t * t * (3 - 2 * t);
const hasMoved = (a, b, tol) => a !== b && (Math.abs(a - b) >= tol || b === 0 || b === 1);

class Line {
  centres = [];
  advance = 0;
  radius = 0;
  lens = { position: 0, magnify: 1 };
  drawn = [];
  running = false;

  constructor({ el, chars }) { this.el = el; this.chars = chars; }

  // where every character's centre is along the line, as if the line never wrapped
  measure() {
    this.chars.forEach((c) => (c.style.transform = ''));
    this.drawn = [];
    const em = fontSize(this.el);
    const left = this.el.getBoundingClientRect().left;
    const rects = this.chars.map((c) => c.getBoundingClientRect());
    let offset = 0;
    this.centres = rects.map((r, i) => {
      const prev = rects[i - 1];
      if (prev && r.top > prev.top + r.height / 2) offset += prev.right - r.left + 0.25 * em;
      return r.left + r.width / 2 - left + offset;
    });
    const span = this.centres[this.centres.length - 1] - this.centres[0];
    this.advance = span / Math.max(1, this.el.textContent.length - 1);
    this.radius = settings.radius * em;
  }

  path() {
    const from = this.centres[0] - settings.before * this.radius;
    const to = this.centres[this.centres.length - 1] + settings.after * this.radius;
    return { from, to, duration: (settings.letter * (to - from)) / this.advance };
  }

  render() {
    const { position, magnify } = this.lens;
    const grow = magnify - 1;
    const push = grow * this.radius * HALF_ROOT_PI;
    const strength = grow / (settings.magnify - 1);
    const reach = (settings.accent * this.advance) / this.radius;
    this.centres.forEach((centre, i) => {
      const d = (centre - position) / this.radius; // in radii, ahead of the lens is positive
      const opacity = smooth(clamp(0, 1, (settings.front - d) / settings.fadeIn));
      const scale = 1 + grow * Math.exp(-d * d);
      const x = push * (1 + erf(d));
      const accent = strength * (d >= 0 ? 1 : clamp(0, 1, 1 + d / reach));
      this.draw(i, { x, scale, opacity, accent });
    });
  }

  draw(i, v) {
    const last = this.drawn[i];
    if (last) {
      if (last.opacity === 0 && v.opacity === 0) return;
      if (Math.abs(last.x - v.x) < 0.05 && Math.abs(last.scale - v.scale) < 0.0005 && !hasMoved(last.opacity, v.opacity, 0.005) && !hasMoved(last.accent, v.accent, 0.005)) return;
    }
    const { style } = this.chars[i];
    style.transform = `translateX(${v.x}px) scale(${v.scale})`;
    style.opacity = v.opacity;
    style.setProperty('--lens', v.accent);
    this.drawn[i] = v;
  }

  finish() {
    this.running = false;
    this.drawn = [];
    this.chars.forEach((c) => { c.style.transform = ''; c.style.opacity = 1; c.style.removeProperty('--lens'); });
  }

  reset() {
    this.running = false;
    this.drawn = [];
    this.lens.position = 0;
    this.lens.magnify = 1;
    this.chars.forEach((c) => { c.style.transform = ''; c.style.opacity = ''; c.style.removeProperty('--lens'); });
  }
}

export default class Loupe {
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'loupe';
    this.el = el;
    this.lines = splitBlock(el).map((l) => new Line(l));
    this.measureBaseline();
    this.reset();
  }

  // the letters swell from the middle of their baseline
  measureBaseline() { this.el.style.setProperty('--baseline', `${getBaseline(this.lines[0].chars[0])}px`); }

  refresh() {
    this.lines.forEach((l) => l.measure());
    this.measureBaseline();
    this.lines.forEach((l) => l.running && l.render());
  }

  play() {
    this.reset();
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    this.lines.forEach((line, i) => {
      line.measure();
      const { from, to, duration } = line.path();
      const start = i * settings.stagger;
      tl.fromTo(line.lens, { position: from, magnify: settings.magnify }, { position: to, duration, ease: 'sine.inOut', onStart: () => (line.running = true), onUpdate: () => line.render() }, start)
        .to(line.lens, { magnify: 1, duration: settings.shrink, ease: 'power2.out', onUpdate: () => line.render(), onComplete: () => line.finish() }, start + duration);
    });
    tl.play();
  }

  reset() { this.timeline?.kill(); this.lines.forEach((l) => l.reset()); }
  show() { this.timeline?.kill(); this.lines.forEach((l) => l.finish()); }
}
