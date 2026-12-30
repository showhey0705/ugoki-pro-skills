// No.02 Proofread. The lines are typed fast, each led by a thin caret, with the slips a fast typist makes: a wrong
// key, two letters the wrong way round, a letter left out, a letter typed twice. Then one caret goes back through
// the text in reading order and mends each one: a wrong letter drops out as the right one comes down, swapped
// letters trade places over and under each other, the letters after a missing one part to let it in, and a
// doubled letter slides into its twin as the line closes up. Works on Latin text (QWERTY neighbours) and on
// Japanese (the next kana in its gojūon row stands in for the wrong key).
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, fitCarets, fontSize, splitBlock } from './split.js';
import { Timeline, clearProps, getProp, set } from './timeline.js';

export const settings = {
  mistakes: 5, // mistakes across the lines
  letter: 0.016, // seconds per glyph typed
  stagger: 0.18, // seconds between the starts of two lines
  pause: 0.2, // seconds between the last glyph typed and the caret going back
  move: 0.2, // seconds the caret takes to reach a mistake
  rest: 0.03, // seconds the caret rests at a mistake before it blinks, and after
  off: 0.08, // seconds the caret is off as it blinks
  settle: 0.6, // seconds a mended letter takes to go from the accent back to the text colour
};

// The keys next to each letter on a QWERTY keyboard, the same row first
const NEIGHBOURS = { q: 'wa', w: 'qeas', e: 'wrsd', r: 'etdf', t: 'ryfg', y: 'tugh', u: 'yihj', i: 'uojk', o: 'ipkl', p: 'ol', a: 'sqwz', s: 'adwezx', d: 'sferxc', f: 'dgrtcv', g: 'fhtyvb', h: 'gjyubn', j: 'hkuinm', k: 'jliom', l: 'kop', z: 'xas', x: 'zcsd', c: 'xvdf', v: 'cbfg', b: 'vngh', n: 'bmhj', m: 'njk' };
// Kana: the next one in the same row of the gojūon table (a slip of the vowel key in romaji input)
const KANA_ROWS = ['あいうえお', 'かきくけこ', 'がぎぐげご', 'さしすせそ', 'ざじずぜぞ', 'たちつてと', 'だぢづでど', 'なにぬねの', 'はひふへほ', 'ばびぶべぼ', 'ぱぴぷぺぽ', 'まみむめも', 'やゆよ', 'らりるれろ', 'わを'];
const KANA = {};
for (const row of KANA_ROWS) {
  [...row].forEach((k, i) => {
    const next = row[(i + 1) % row.length];
    KANA[k] = next;
    KANA[String.fromCharCode(k.charCodeAt(0) + 0x60)] = String.fromCharCode(next.charCodeAt(0) + 0x60); // katakana
  });
}
const wrongKey = (letter) => {
  if (KANA[letter]) return KANA[letter];
  const n = NEIGHBOURS[letter.toLowerCase()]?.[0];
  if (!n) return null;
  return letter === letter.toLowerCase() ? n : n.toUpperCase();
};
const isLetterChar = (t) => /^\p{L}$/u.test(t);

addStyle('02', `
[data-effect='proofread'] { position: relative; }
[data-effect='proofread'] [data-line] { position: relative; }
[data-effect='proofread'] .tc-char, [data-effect='proofread'] .slip { opacity: 0; }
[data-effect='proofread'] .slip { display: inline-block; position: relative; }
[data-effect='proofread'] .is-out { display: none !important; }
[data-effect='proofread'] .caret { position: absolute; left: 0; top: 0; white-space: nowrap; pointer-events: none; visibility: hidden; will-change: transform; }
[data-effect='proofread'] .caret__bar { --width: max(2.5px, 0.06em); display: inline-block; width: var(--width); height: calc(var(--caret-ascent, 0.72em) + var(--caret-descent, 0em)); margin-left: calc(var(--width) / -2); vertical-align: calc(-1 * var(--caret-descent, 0em)); background: currentColor; }
`);

// Where an element sits in the block, leaving out the transform it may be animating
const getBox = (el, origin) => {
  const r = el.getBoundingClientRect();
  return { x: r.left - origin.left - getProp(el, 'x'), y: r.top - origin.top - getProp(el, 'y'), width: r.width };
};
const getEnd = (el, origin) => { const b = getBox(el, origin); return { x: b.x + b.width, y: b.y }; };

// Records where the glyphs after an element in its line are; the returned function, called once the line has
// changed, slides them from there to where they are now (our own FLIP)
const recordGlyphsAfter = (el) => {
  const glyphs = [...el.closest('[data-line]').querySelectorAll('.tc-char, .slip')];
  const after = glyphs.slice(glyphs.indexOf(el) + 1).filter((g) => !g.classList.contains('is-out'));
  const first = after.map((g) => { const r = g.getBoundingClientRect(); return { x: r.left - getProp(g, 'x'), y: r.top - getProp(g, 'y') }; });
  return (tl, at, duration, ease) => {
    after.forEach((g, i) => {
      const r = g.getBoundingClientRect();
      const dx = first[i].x - (r.left - getProp(g, 'x'));
      const dy = first[i].y - (r.top - getProp(g, 'y'));
      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) return;
      tl.fromTo(g, { x: dx, y: dy }, { x: 0, y: 0, duration, ease }, at);
    });
  };
};

// Takes a letter out of the line, leaving it where it stands
const liftOut = (el) => {
  const r = el.getBoundingClientRect();
  const p = el.offsetParent.getBoundingClientRect();
  el.style.position = 'absolute';
  el.style.left = `${r.left - p.left}px`;
  el.style.top = `${r.top - p.top}px`;
};

const createSlip = (text) => {
  const s = document.createElement('span');
  s.className = 'slip';
  s.setAttribute('aria-hidden', 'true');
  s.textContent = text;
  return s;
};

// A wrong key, typed in place of the right letter
class Typo {
  constructor(char, wrong) { this.char = char; this.slip = createSlip(wrong); this.anchor = this.slip; this.marked = [this.slip]; }
  apply() { this.char.before(this.slip); this.char.classList.add('is-out'); }
  restore() { this.slip.remove(); clearProps(this.slip, 'all'); this.char.classList.remove('is-out'); }
  mend(caret, origin, em, colors) {
    const slide = recordGlyphsAfter(this.char);
    liftOut(this.slip);
    this.char.classList.remove('is-out');
    const end = getEnd(this.char, origin);
    const tl = new Timeline()
      .to(this.slip, { y: 0.35 * em, opacity: 0, duration: 0.25, ease: 'power2.in' }, 0)
      .fromTo(this.char, { y: -0.35 * em, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out' }, 0)
      .fromTo(this.char, { color: colors.accent }, { color: colors.text, duration: settings.settle, ease: 'power1.in', clearProps: 'color' }, 0.3)
      .to(caret, { x: end.x, y: end.y, duration: 0.3, ease: 'power3.out' }, 0)
      .call(() => this.slip.remove(), 0.3);
    slide(tl, 0, 0.3, 'power3.out');
    return { tl, mended: 0.3 };
  }
}

// Two letters typed the wrong way round
class Swap {
  constructor(first, second) { this.first = first; this.second = second; this.anchor = first; this.marked = [second, first]; }
  apply() { this.home = { parent: this.second.parentNode, next: this.second.nextSibling }; this.first.before(this.second); }
  restore() { if (this.home) this.home.parent.insertBefore(this.second, this.home.next); }
  mend(caret, origin, em, colors) {
    const left = getBox(this.second, origin).x;
    const right = getBox(this.first, origin).x;
    this.restore();
    const toLeft = getBox(this.first, origin).x;
    const toRight = getBox(this.second, origin).x;
    const end = getEnd(this.second, origin);
    const tl = new Timeline()
      .fromTo(this.second, { x: left - toRight }, { x: 0, duration: 0.38, ease: 'power2.inOut' }, 0)
      .to(this.second, { y: -0.45 * em, duration: 0.19, ease: 'sine.out', yoyo: true }, 0)
      .fromTo(this.first, { x: right - toLeft }, { x: 0, duration: 0.38, ease: 'power2.inOut' }, 0)
      .to(this.first, { y: 0.15 * em, duration: 0.19, ease: 'sine.out', yoyo: true }, 0)
      .to(this.marked, { color: colors.text, duration: settings.settle, ease: 'power1.in', clearProps: 'color' }, 0.3)
      .to(caret, { x: end.x, y: end.y, duration: 0.38, ease: 'power2.inOut' }, 0);
    return { tl, mended: 0.38 };
  }
}

// A letter left out
class Missing {
  constructor(char, previous) { this.char = char; this.anchor = previous; this.marked = []; }
  apply() { this.char.classList.add('is-out'); }
  restore() { this.char.classList.remove('is-out'); }
  mend(caret, origin, em, colors) {
    const slide = recordGlyphsAfter(this.char);
    this.restore();
    const end = getEnd(this.char, origin);
    const tl = new Timeline()
      .fromTo(this.char, { y: -0.5 * em, opacity: 0 }, { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out' }, 0.05)
      .fromTo(this.char, { color: colors.accent }, { color: colors.text, duration: settings.settle, ease: 'power1.in', clearProps: 'color' }, 0.37)
      .to(caret, { x: end.x, y: end.y, duration: 0.32, ease: 'power3.inOut' }, 0);
    slide(tl, 0, 0.32, 'power3.inOut');
    return { tl, mended: 0.37 };
  }
}

// A letter typed twice
class Double {
  constructor(char) { this.char = char; this.slip = createSlip(char.textContent); this.anchor = this.slip; this.marked = [this.slip]; }
  apply() { this.char.after(this.slip); }
  restore() { this.slip.remove(); clearProps(this.slip, 'all'); }
  mend(caret, origin) {
    const slide = recordGlyphsAfter(this.slip);
    const from = getBox(this.slip, origin);
    const twin = getBox(this.char, origin);
    liftOut(this.slip);
    const tl = new Timeline()
      .to(this.slip, { x: twin.x - from.x, opacity: 0, duration: 0.3, ease: 'power2.inOut' }, 0)
      .to(caret, { x: twin.x + twin.width, y: twin.y, duration: 0.3, ease: 'power2.inOut' }, 0)
      .call(() => this.slip.remove(), 0.3);
    slide(tl, 0, 0.3, 'power2.inOut');
    return { tl, mended: 0.3 };
  }
}

// Each kind of mistake, made where a fast typist slips; handed out in this order to the runs picked
const MISTAKES = {
  swap: (letters) => { for (let i = letters.length - 3; i >= 1; i--) if (letters[i].textContent.toLowerCase() !== letters[i + 1].textContent.toLowerCase()) return new Swap(letters[i], letters[i + 1]); return null; },
  double: (letters) => new Double(letters[Math.floor((letters.length - 1) / 2)]),
  missing: (letters) => new Missing(letters[2], letters[1]),
  typo: (letters) => { for (let i = letters.length - 2; i >= 1; i--) { const w = wrongKey(letters[i].textContent); if (w) return new Typo(letters[i], w); } return null; },
};
const KINDS = Object.keys(MISTAKES);

// Runs of letters: a word in Latin text, a stretch between punctuation in Japanese
const letterRuns = (lines) => {
  const runs = [];
  for (const line of lines) {
    let run = [];
    for (const c of line.chars) {
      if (!isLetterChar(c.textContent) || c.tcSpace) { if (run.length) runs.push(run); run = []; }
      if (isLetterChar(c.textContent)) run.push(c);
    }
    if (run.length) runs.push(run);
  }
  return runs;
};

// Where the typist slips, the same every time: runs of four letters or more, spread evenly, one mistake each
const pickMistakes = (lines) => {
  const runs = letterRuns(lines).filter((r) => r.length >= 4);
  const count = Math.min(settings.mistakes, runs.length);
  const out = [];
  for (let i = 0; i < count; i++) {
    const m = MISTAKES[KINDS[i % KINDS.length]](runs[Math.floor(((i + 0.5) * runs.length) / count)]);
    if (m) out.push(m);
  }
  return out;
};

class Line {
  typed = [];
  stops = [];
  progress = { head: 0 };
  head = 0;

  constructor({ el, chars }, block) {
    this.el = el;
    this.chars = chars;
    this.caret = document.createElement('span');
    this.caret.className = 'caret';
    this.caret.setAttribute('aria-hidden', 'true');
    this.bar = document.createElement('span');
    this.bar.className = 'caret__bar';
    this.caret.append(this.bar);
    block.append(this.caret);
  }
  collect() { this.typed = [...this.el.querySelectorAll('.tc-char, .slip')].filter((g) => !g.classList.contains('is-out')); }
  measure(origin) {
    if (!this.typed.length) return;
    const first = getBox(this.typed[0], origin);
    this.stops = [{ x: first.x, y: first.y }, ...this.typed.map((g) => getEnd(g, origin))];
  }
  render() {
    const head = Math.min(Math.floor(this.progress.head), this.typed.length);
    if (head === this.head) return;
    for (let i = this.head; i < head; i++) this.typed[i].style.opacity = 1;
    this.head = head;
    this.place();
  }
  finish() { this.typed.forEach((g) => (g.style.opacity = 1)); this.head = this.typed.length; this.place(); }
  place() { const { x, y } = this.stops[this.head] ?? { x: 0, y: 0 }; set(this.caret, { x, y }); }
  reset() {
    this.typed = []; this.stops = []; this.progress.head = 0; this.head = 0;
    set(this.caret, { autoAlpha: 0, x: 0, y: 0 });
    set(this.bar, { opacity: 1 });
  }
}

export default class Proofread {
  timeline = null;
  chain = null;
  mends = [];
  onend = null;

  constructor(el) {
    el.dataset.effect = 'proofread';
    this.el = el;
    fitCarets(el);
    this.lines = splitBlock(el).map((l) => new Line(l, el));
    this.chars = this.lines.flatMap((l) => l.chars);
    this.mistakes = pickMistakes(this.lines);
    this.reset();
  }

  refresh() {
    if (!this.timeline?.isActive) return;
    const origin = this.el.getBoundingClientRect();
    this.lines.forEach((l) => { l.measure(origin); l.place(); });
  }

  play() {
    this.reset();
    this.mistakes.forEach((m) => m.apply());
    const style = getComputedStyle(this.el);
    this.colors = { accent: style.getPropertyValue('--color-accent').trim() || '#ee4b2b', text: style.color };
    const origin = this.el.getBoundingClientRect();
    this.lines.forEach((l) => { l.collect(); l.measure(origin); l.place(); });

    const ends = this.lines.map((l, i) => i * settings.stagger + l.typed.length * settings.letter);
    const last = ends.lastIndexOf(Math.max(...ends));
    this.reader = this.lines[last];
    const tl = (this.timeline = new Timeline());
    this.lines.forEach((line, i) => {
      const start = i * settings.stagger;
      tl.set(line.caret, { autoAlpha: 1 }, start).to(line.progress, {
        head: line.typed.length, duration: line.typed.length * settings.letter, ease: 'none',
        onUpdate: () => line.render(), onComplete: () => line.finish(),
      }, start);
      // the other carets go once their line is typed
      if (i !== last) tl.to(line.caret, { autoAlpha: 0, duration: 0.15, ease: 'power1.out' }, ends[i] + 0.1);
    });
    tl.call(() => this.proofread(0), ends[last] + settings.pause);
    tl.play();
  }

  // Takes the caret to a mistake and blinks it there as the letters in question light up, then mends it
  proofread(index) {
    const mistake = this.mistakes[index];
    const { caret, bar } = this.reader;
    if (!mistake) {
      this.chain = new Timeline({ onComplete: () => this.onend?.() }).to(caret, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }, 0.15).play();
      return;
    }
    const spot = getEnd(mistake.anchor, this.el.getBoundingClientRect());
    const off = settings.move + settings.rest;
    const on = off + settings.off;
    this.chain = new Timeline()
      .to(caret, { x: spot.x, y: spot.y, duration: settings.move, ease: 'power3.inOut' }, 0)
      .set(bar, { opacity: 0 }, off)
      .set(bar, { opacity: 1 }, on)
      .call(() => this.mend(index), on + settings.rest);
    if (mistake.marked.length) this.chain.to(mistake.marked, { color: this.colors.accent, duration: settings.off, ease: 'power1.out' }, off);
    this.chain.play();
  }

  // Mends a mistake, measured as the text stands now, then goes on to the next once the letters are in place
  mend(index) {
    const { tl, mended } = this.mistakes[index].mend(this.reader.caret, this.el.getBoundingClientRect(), fontSize(this.el), this.colors);
    tl.call(() => this.proofread(index + 1), mended);
    this.mends.push(tl);
    tl.play();
  }

  reset() {
    this.timeline?.kill();
    this.chain?.kill();
    this.mends.forEach((m) => m.kill());
    this.mends = [];
    // undo in reverse, so swapped letters find their way home
    [...this.mistakes].reverse().forEach((m) => m.restore());
    clearProps(this.chars, 'transform,opacity,color');
    this.lines.forEach((l) => l.reset());
  }

  show() { this.reset(); set(this.chars, { opacity: 1 }); }
}
