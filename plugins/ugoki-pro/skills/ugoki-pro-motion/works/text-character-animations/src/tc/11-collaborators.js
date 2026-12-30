// No.11 Collaborators. Three people write the text together, at once, as in a shared document. Each has a caret in
// their own colour with a small flag on top, and takes different lines: the first, fourth and so on for the first
// person, the second and fifth for the next. A single line is split between them at its words. Each types at their
// own uneven pace, with the odd pause between words; their fresh letters show in their colour and fade to the
// text's. When someone finishes a line, their caret glides to the next one they're writing; once done, it blinks
// and goes. Colours: --color-person-1, -2, -3.
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, after, before, bySize, fitCarets, random, splitBlock, spotsOf } from './split.js';
import { Timeline, set } from './timeline.js';

export const settings = {
  // the people writing: when each starts, how fast they type (share of the pace), and their default colour
  people: [{ start: 0, speed: 1, color: '#ff5d8f' }, { start: 0.12, speed: 1.15, color: '#4aa3ff' }, { start: 0.24, speed: 0.9, color: '#ffb020' }],
  // seconds per letter, quicker on small text (20 px) and slower on big text (80 px), mapped in between
  small: { size: 20, letter: 0.026 },
  big: { size: 80, letter: 0.075 },
  jitter: 0.35, // how much a key can come early or late, as a share of a letter's time
  pause: 2, // the longest pause between two words, in letters
  move: 0.4, // seconds a caret takes to glide to its next line
  fresh: 0.12, // seconds a fresh letter keeps its writer's colour before fading
  blink: 0.16, // seconds a caret is off, then on, as it blinks once done
  fade: 0.25, // and takes to go
};

addStyle('11', `
[data-effect='collaborators'] { position: relative; }
[data-effect='collaborators'] .tc-char { opacity: 0; transition: color 0.6s ease-out; }
[data-effect='collaborators'] .tc-char.is-fresh { color: var(--person); transition: none; }
[data-effect='collaborators'] .collabs { position: absolute; inset: 0; pointer-events: none; }
[data-effect='collaborators'] .collab { position: absolute; left: 0; top: 0; white-space: nowrap; color: var(--person); visibility: hidden; will-change: transform; }
[data-effect='collaborators'] .collab__bar { --width: max(2px, 0.04em); position: relative; display: inline-block; width: var(--width); height: calc(var(--caret-ascent, 0.72em) + var(--caret-descent, 0em)); margin-left: calc(var(--width) / -2); vertical-align: calc(-1 * var(--caret-descent, 0em)); background: currentColor; }
[data-effect='collaborators'] .collab__flag { position: absolute; left: 0; bottom: 100%; width: max(6px, 0.22em); height: max(4px, 0.14em); background: currentColor; }
`);

export default class Collaborators {
  chars = [];
  runs = [];
  people = [];
  spots = [];
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'collaborators';
    this.el = el;
    fitCarets(el);
    const lines = splitBlock(el).map((line) => {
      const start = this.chars.length;
      this.chars.push(...line.chars);
      return { start, words: line.words.map((w) => w.chars.length) };
    });
    // one run per line; with fewer lines than people, the lines are split at their words
    const count = settings.people.length;
    lines.forEach((line) => {
      const parts = lines.length >= count ? 1 : Math.min(line.words.length, Math.ceil(count / lines.length));
      const total = line.words.reduce((s, n) => s + n, 0);
      let start = line.start;
      let words = [];
      line.words.forEach((len, i) => {
        words.push(len);
        const written = start - line.start + words.reduce((s, n) => s + n, 0);
        const isLast = i === line.words.length - 1;
        if (isLast || written >= (total * (this.runs.filter((r) => r.line === line).length + 1)) / parts) {
          this.runs.push({ line, start, words });
          start += words.reduce((s, n) => s + n, 0);
          words = [];
        }
      });
    });
    this.layer = document.createElement('div');
    this.layer.className = 'collabs';
    this.layer.setAttribute('aria-hidden', 'true');
    this.people = settings.people.map((p, i) => {
      const caret = document.createElement('span');
      caret.className = 'collab';
      caret.style.setProperty('--person', `var(--color-person-${i + 1}, ${p.color})`);
      caret.innerHTML = '<span class="collab__bar"><span class="collab__flag"></span></span>';
      this.layer.append(caret);
      return { ...p, index: i, caret, runs: this.runs.filter((r, ri) => ri % count === i), spot: 0 };
    }).filter((p) => p.runs.length);
    el.append(this.layer);
    this.reset();
  }

  measure() { this.spots = spotsOf(this.chars, this.el.getBoundingClientRect()); }
  place(p, spot) { const { x, y } = this.spots[spot] ?? { x: 0, y: 0 }; p.spot = spot; set(p.caret, { x, y }); }
  refresh() { this.measure(); this.people.forEach((p) => this.place(p, p.spot)); }

  play() {
    this.reset();
    this.measure();
    const { letter } = bySize(this.el, settings.small, settings.big);
    const vary = () => random(1 - settings.jitter, 1 + settings.jitter);
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    for (const p of this.people) {
      const key = letter / p.speed;
      let time = p.start;
      this.place(p, before(p.runs[0].start));
      tl.set(p.caret, { autoAlpha: 1 }, time);
      p.runs.forEach((run, ri) => {
        // the caret glides to the start of its next run
        if (ri > 0) {
          const spot = before(run.start);
          tl.to(p.caret, { x: () => this.spots[spot].x, y: () => this.spots[spot].y, duration: settings.move, ease: 'power3.inOut', onStart: () => (p.spot = spot) }, time);
          time += settings.move;
        }
        // and types it, word by word, with the odd pause between words
        let index = run.start;
        run.words.forEach((len, wi) => {
          if (wi > 0) time += key * (1 + Math.random() * settings.pause);
          for (let i = 0; i < len; i++, index++) {
            const c = this.chars[index];
            const spot = after(index);
            time += key * vary();
            tl.call(() => { c.style.setProperty('--person', p.caret.style.getPropertyValue('--person')); c.style.opacity = 1; c.classList.add('is-fresh'); this.place(p, spot); }, time)
              .call(() => c.classList.remove('is-fresh'), time + settings.fresh);
          }
        });
      });
      // done: the caret blinks once and goes
      tl.set(p.caret, { opacity: 0 }, time + settings.blink).set(p.caret, { opacity: 1 }, time + settings.blink * 2)
        .to(p.caret, { autoAlpha: 0, duration: settings.fade, ease: 'power1.inOut' }, time + settings.blink * 3);
    }
    tl.play();
  }

  reset() {
    this.timeline?.kill();
    this.chars.forEach((c) => { c.classList.remove('is-fresh'); c.style.opacity = ''; });
    this.people.forEach((p) => set(p.caret, { autoAlpha: 0 }));
  }

  show() {
    this.timeline?.kill();
    this.chars.forEach((c) => { c.classList.remove('is-fresh'); c.style.opacity = 1; });
    this.people.forEach((p) => set(p.caret, { autoAlpha: 0 }));
  }
}
