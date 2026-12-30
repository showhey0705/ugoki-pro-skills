// No.10 Find All. The text is found rather than typed, one character at a time, the way an editor highlights every
// match of a search: every place the character occurs lights up at once, quickly in reading order, and the
// character stays as its highlight fades. The most common characters are searched for first, so the text fills in
// from scattered common letters (の, 、, e, t), faster and faster, until the rare ones complete it.
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, bySize, splitBlock } from './split.js';
import { Timeline } from './timeline.js';

// The letters of English, most common first, to settle ties; other characters keep their order of first use
const ORDER = 'etaoinshrdlucmfwypvbgkjqxz';

export const settings = {
  // seconds between two searches, at the start and (quicker) at the end; slower on big text, which has fewer
  // characters to find; small at 20 px, big at 80 px, mapped in between
  small: { size: 20, first: 0.12, last: 0.04 },
  big: { size: 80, first: 0.22, last: 0.1 },
  scan: 0.006, // seconds between two matches of one search lighting up, in reading order
  hold: 0.08, // seconds a match stays highlighted before its highlight fades
};

addStyle('10', `
[data-effect='find-all'] .tc-char { opacity: 0; transition: background-color 0.45s ease-out, color 0.45s ease-out; }
[data-effect='find-all'] .tc-char.is-match { color: var(--color-bg, #0b0b0b); background-color: var(--color-accent, #ee4b2b); transition: none; }
`);

export default class FindAll {
  chars = [];
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'find-all';
    this.el = el;
    for (const line of splitBlock(el)) this.chars.push(...line.chars);
    // every place each character occurs, capitals with their small letters
    const matches = new Map();
    this.chars.forEach((c) => { const k = c.textContent.toLowerCase(); if (!matches.has(k)) matches.set(k, []); matches.get(k).push(c); });
    const firstUse = [...matches.keys()];
    const rank = (k) => (ORDER.includes(k) ? ORDER.indexOf(k) : ORDER.length + firstUse.indexOf(k));
    this.searches = [...matches.entries()].sort(([ka, a], [kb, b]) => b.length - a.length || rank(ka) - rank(kb)).map(([, list]) => list);
    this.reset();
  }

  play() {
    this.reset();
    const { first, last } = bySize(this.el, settings.small, settings.big);
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    let time = 0;
    this.searches.forEach((chars, i) => {
      chars.forEach((c, order) => {
        const at = time + order * settings.scan;
        tl.call(() => { c.style.opacity = 1; c.classList.add('is-match'); }, at).call(() => c.classList.remove('is-match'), at + settings.hold);
      });
      // the next search comes a little sooner than this one did
      const share = this.searches.length > 1 ? i / (this.searches.length - 1) : 1;
      time += first + (last - first) * share;
    });
    tl.call(() => {}, time + 0.45);
    tl.play();
  }

  reset() { this.timeline?.kill(); this.chars.forEach((c) => { c.classList.remove('is-match'); c.style.opacity = ''; }); }
  show() { this.timeline?.kill(); this.chars.forEach((c) => { c.classList.remove('is-match'); c.style.opacity = 1; }); }
  refresh() {}
}
