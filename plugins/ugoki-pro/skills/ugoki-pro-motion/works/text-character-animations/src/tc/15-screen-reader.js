// No.15 Screen Reader. The text is read out the way a screen reader reads a page, one thing at a time. A focus box
// in the accent colour, like the one VoiceOver draws, shows up around the first word, shrinking in to fit it, and
// moves through the text word by word, line after line. As it lands on a word, the word's letters appear quickly
// from left to right; the box stays as long as the word takes to say, then glides on, stretching or shrinking to
// fit the next one. After the last word, it fades. Japanese words: mark them with <wbr>.
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, bySize, fontSize, splitBlock } from './split.js';
import { Timeline, clearProps, set } from './timeline.js';

export const settings = {
  appear: 0.2, // seconds the box takes to show up around the first word, fading in as it shrinks to fit
  grow: 0.2, // how much larger it starts, in em on each side
  // the pace, quicker on small text (20 px) and slower on big text (80 px): seconds the box stays on a word, plus
  // more per letter; seconds it takes to glide to the next word; seconds apart the word's letters start to appear,
  // and seconds each takes
  small: { size: 20, word: 0.01, letter: 0.0055, move: 0.035, stagger: 0.004, reveal: 0.04 },
  big: { size: 80, word: 0.045, letter: 0.022, move: 0.14, stagger: 0.012, reveal: 0.08 },
  room: 0.12, // room between a word and the outline on either side, in em
  stroke: 0.05, // the outline's thickness, in em
  thinnest: 2, // never thinner than this, in px
  radius: 0.18, // its corner radius, in em
  fade: 0.25, // seconds the box takes to fade once the last word is read
};

// The box's straight sides are 100 px long in the CSS and stretched to fit; each reaches 1 px into the corners
const SIDE = 100;
const OVERLAP = 1;

addStyle('15', `
[data-effect='screen-reader'] { position: relative; }
[data-effect='screen-reader'] .tc-char { opacity: 0; }
[data-effect='screen-reader'] .focus { position: absolute; inset: 0; color: var(--color-accent, #ee4b2b); pointer-events: none; visibility: hidden; will-change: opacity; }
[data-effect='screen-reader'] .focus__corner, [data-effect='screen-reader'] .focus__side { position: absolute; left: 0; top: 0; box-sizing: border-box; transform-origin: 0 0; will-change: transform; }
[data-effect='screen-reader'] .focus__corner { width: var(--radius, 0.18em); height: var(--radius, 0.18em); border: 0 solid currentColor; }
[data-effect='screen-reader'] .focus__corner--top-left { border-top-width: var(--stroke, 2px); border-left-width: var(--stroke, 2px); border-top-left-radius: var(--radius, 0.18em); }
[data-effect='screen-reader'] .focus__corner--top-right { border-top-width: var(--stroke, 2px); border-right-width: var(--stroke, 2px); border-top-right-radius: var(--radius, 0.18em); }
[data-effect='screen-reader'] .focus__corner--bottom-left { border-bottom-width: var(--stroke, 2px); border-left-width: var(--stroke, 2px); border-bottom-left-radius: var(--radius, 0.18em); }
[data-effect='screen-reader'] .focus__corner--bottom-right { border-bottom-width: var(--stroke, 2px); border-right-width: var(--stroke, 2px); border-bottom-right-radius: var(--radius, 0.18em); }
[data-effect='screen-reader'] .focus__side { background: currentColor; }
[data-effect='screen-reader'] .focus__side--top, [data-effect='screen-reader'] .focus__side--bottom { width: 100px; height: var(--stroke, 2px); }
[data-effect='screen-reader'] .focus__side--left, [data-effect='screen-reader'] .focus__side--right { width: var(--stroke, 2px); height: 100px; }
`);

export default class ScreenReader {
  chars = [];
  words = [];
  boxes = [];
  box = { x: 0, y: 0, width: 0, height: 0 };
  outline = { stroke: 2, radius: 4 };
  reading = 0;
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'screen-reader';
    this.el = el;
    for (const line of splitBlock(el)) { for (const w of line.words) this.words.push({ el: w.el, chars: w.chars }); this.chars.push(...line.chars); }
    // the focus box, drawn from eight pieces so its outline keeps one thickness
    this.layer = document.createElement('div');
    this.layer.className = 'focus';
    this.layer.setAttribute('aria-hidden', 'true');
    const piece = (kind, name) => { const s = document.createElement('span'); s.className = `focus__${kind} focus__${kind}--${name}`; this.layer.append(s); return s; };
    this.corners = { tl: piece('corner', 'top-left'), tr: piece('corner', 'top-right'), bl: piece('corner', 'bottom-left'), br: piece('corner', 'bottom-right') };
    this.sides = { top: piece('side', 'top'), bottom: piece('side', 'bottom'), left: piece('side', 'left'), right: piece('side', 'right') };
    el.append(this.layer);
    this.reset();
  }

  measure() {
    const tr = this.el.getBoundingClientRect();
    const em = fontSize(this.el);
    const stroke = Math.round(Math.max(settings.thinnest, em * settings.stroke));
    const radius = Math.max(stroke, em * settings.radius);
    this.outline = { stroke, radius };
    this.layer.style.setProperty('--stroke', `${stroke}px`);
    this.layer.style.setProperty('--radius', `${radius}px`);
    const side = em * settings.room + stroke;
    this.boxes = this.words.map((w) => { const r = w.el.getBoundingClientRect(); return { x: r.left - tr.left - side, y: r.top - tr.top - stroke, width: r.width + side * 2, height: r.height + stroke * 2 }; });
  }

  fit(i) { return { x: () => this.boxes[i].x, y: () => this.boxes[i].y, width: () => this.boxes[i].width, height: () => this.boxes[i].height }; }

  // the corners move to the box's corners and the sides stretch between them
  draw() {
    const { x, y, width, height } = this.box;
    const { stroke, radius } = this.outline;
    const right = x + width, bottom = y + height;
    const put = (p, l, t, s = '') => (p.style.transform = `translate(${l}px, ${t}px)${s}`);
    put(this.corners.tl, x, y);
    put(this.corners.tr, right - radius, y);
    put(this.corners.bl, x, bottom - radius);
    put(this.corners.br, right - radius, bottom - radius);
    const across = ` scaleX(${Math.max(0, width - radius * 2 + OVERLAP * 2) / SIDE})`;
    const down = ` scaleY(${Math.max(0, height - radius * 2 + OVERLAP * 2) / SIDE})`;
    put(this.sides.top, x + radius - OVERLAP, y, across);
    put(this.sides.bottom, x + radius - OVERLAP, bottom - stroke, across);
    put(this.sides.left, x, y + radius - OVERLAP, down);
    put(this.sides.right, right - stroke, y + radius - OVERLAP, down);
  }

  refresh() { this.measure(); const b = this.boxes[this.reading]; if (!b) return; Object.assign(this.box, b); this.draw(); }

  play() {
    this.reset();
    if (!this.words.length) return;
    this.measure();
    const { word, letter, move, stagger, reveal, em } = bySize(this.el, settings.small, settings.big);
    const grow = em * settings.grow;
    const first = this.boxes[0];
    Object.assign(this.box, { x: first.x - grow, y: first.y - grow, width: first.width + grow * 2, height: first.height + grow * 2 });
    this.draw();
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    tl.to(this.layer, { autoAlpha: 1, duration: settings.appear, ease: 'power1.out' }, 0)
      .to(this.box, { ...this.fit(0), duration: settings.appear, ease: 'power2.out', onUpdate: () => this.draw() }, 0);
    let time = settings.appear;
    this.words.forEach(({ chars }, i) => {
      if (i > 0) {
        tl.to(this.box, { ...this.fit(i), duration: move, ease: 'power2.inOut', onStart: () => (this.reading = i), onUpdate: () => this.draw() }, time);
        time += move;
      }
      tl.to(chars, { opacity: 1, duration: reveal, stagger, ease: 'power1.out' }, time);
      time += word + letter * chars.length;
    });
    tl.to(this.layer, { autoAlpha: 0, duration: settings.fade, ease: 'power1.inOut' }, time);
    tl.play();
  }

  reset() { this.timeline?.kill(); clearProps(this.chars, 'opacity'); set(this.layer, { autoAlpha: 0 }); this.reading = 0; }
  show() { this.timeline?.kill(); set(this.chars, { opacity: 1 }); set(this.layer, { autoAlpha: 0 }); }
}
