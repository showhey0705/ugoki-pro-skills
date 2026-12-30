// No.06 Autocomplete. One typist types the lines with a thin caret leading, and dim text keeps running ahead of
// it, the way a phone keyboard guesses. After each word, a guess at the next one or two words shows past the
// space. While the typed letters fit the guess it stays, each letter landing on its own dim one; once they don't,
// a guess at a longer word starting with those letters takes its place, often wrong. Whenever the guess is the
// right word, the word fills itself in, left to right, faster than typing, and the caret jumps to its end. No guess
// runs past the right edge of the text. After the last line the caret blinks twice and fades.
// English only (the guesses come from an English word list). After Codrops TextCharacterAnimations (MIT).
// Needs: split.js, timeline.js.

import { addStyle, after, before, splitBlock, spotsOf } from './split.js';
import { Timeline, clearProps, set } from './timeline.js';

// Common English words; a guess at a word is the longest one here that starts with the letters typed so far
const WORDS = `
  a about above across after afternoon again against air all almost along already also always among an and animal
  another answer any anything around ask asked asking at away back bad bag ball because become bed before began begin
  behind being below best better between big bird black blue boat body book both bottom box boy bread bridge bright
  bring brother brought build bus but buy by call came can car care carry cat catch city clear close cold colour come
  coming could country course cover cross cup cut dark day dear deep did different dinner do does dog done door down
  draw dream drink drive dry each early earth easy eat egg end enough even evening ever every everyone everything
  eye face fall family far farm fast father feel feet few field fill find fine fire first fish five floor flower fly
  follow food foot for forest found four free friend from front full game garden gardens gate gave get girl give
  glad glass go going gold gone good got great green grew ground group grow growing grown had half hand happy hard
  has have he head hear heard heart heavy help her here herself high hill him his hold hole home hope horse hot hour
  house how hundred idea if in inside into is island it its job jump just keep kept kind kitchen knew know land large
  last late later learn least leave left less let letter life light like line list listen listener listening little
  live long look lost lot loud love low made make many map mark market may me mean meet milk mind minute miss
  moment money month moon more morning most mother mountain move much music must my name near need never new news
  next night no north not nothing now number of off often old on once one only open or order other our out outside
  over own page paper park part party pass past pay people pick picture piece place plan plant play please point
  poor post pull put question quick quiet rain rather reach read ready real red remember rest rice ride right river
  road rock room round run said same sat save saw say school sea season second see seed seen sell send set seven
  shall she ship shop short should show side simple since sing sister sit six size sleep slow small snow so some
  someone something sometimes song soon sound south speak special spring stand start station stay still stone stop
  story street strong such summer sun sure table take talk taught teach teacher team tell than that the their them
  then there these they thing think this those though thought three through time to today together told tomato
  tomatoes tomorrow too took top toward town tree true try turn two under until up upon us use very visit voice wait
  walk wall want warm was watch water way we weather week well went were west what when where which while white who
  whole why will wind window winter wish with without woman wonder wood word work world would write writes writing
  written year yellow yes yet you young your
`.trim().split(/\s+/);

// The next words a phone might guess after a word, one or two, often wrong. '#' stands for a number or a time.
const FOLLOW = {
  '#': 'and the', listener: 'calls in', writes: 'to us', in: 'the morning', about: 'the weather', her: 'own',
  garden: 'party', the: 'same day', tomatoes: 'and', she: 'said', grew: 'up in', from: 'the', seed: 'and',
  this: 'morning', year: 'and', and: 'the', asks: 'us to', for: 'the', song: 'for', mother: 'and', who: 'is',
  taught: 'her to', how: 'to', to: 'the', grow: 'up', we: 'are', play: 'it', it: 'is', right: 'now', after: 'the',
  next: 'week', news: 'at',
};
const COMMON = ['the', 'and', 'to', 'of', 'in', 'a'];
const guessNext = (word) => {
  if (FOLLOW[word]) return FOLLOW[word];
  const sum = [...word].reduce((t, l) => t + l.charCodeAt(0), 0);
  return COMMON[sum % COMMON.length];
};

export const settings = {
  letter: 0.042, // seconds per typed letter, or space
  shortest: 3, // the shortest word that gets guesses as it's typed
  fadeOut: 0.08, // seconds a wrong guess takes to fade out
  fadeIn: 0.28, // seconds the next one takes to fade in
  slide: 0.05, // how far a new guess slides in from, in em
  take: 0.08, // seconds the right guess shows before it fills in
  sweep: 0.02, // seconds per letter as the right guess fills in
  brighten: 0.12, // seconds a filled-in letter takes to brighten
  jump: 0.06, // seconds the caret takes to jump to the end of a filled-in word
  lead: 0.2, // seconds the caret waits before the first letter
  blink: 0.16, // seconds the caret is off, then on, as it blinks at the end
  blinks: 2, // blinks at the end
  fade: 0.3, // seconds it then takes to fade
};

addStyle('06', `
[data-effect='autocomplete'] { position: relative; }
[data-effect='autocomplete'] .tc-char { opacity: 0; }
[data-effect='autocomplete'] .typist { position: absolute; inset: 0; pointer-events: none; }
[data-effect='autocomplete'] .typist__caret { position: absolute; left: 0; top: 0; white-space: nowrap; visibility: hidden; will-change: transform; }
[data-effect='autocomplete'] .typist__caret::before { content: ''; display: inline-block; width: 1.5px; height: 0.7em; margin: 0 -0.75px; vertical-align: baseline; background: currentColor; }
[data-effect='autocomplete'] .ghost { position: absolute; left: 0; top: 0; white-space: nowrap; color: var(--color-guess, rgb(255 255 255 / 40%)); visibility: hidden; }
[data-effect='autocomplete'] .ghost__inner, [data-effect='autocomplete'] .ghost__letter { display: inline-block; }
`);

export default class Autocomplete {
  words = [];
  chars = [];
  ghosts = [];
  spots = [];
  widths = new Map();
  caretSpot = 0;
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'autocomplete';
    this.el = el;
    this.ctx = document.createElement('canvas').getContext('2d');
    for (const line of splitBlock(el)) {
      // a line in capitals gets its guesses in capitals, as with caps lock on
      const letters = line.el.textContent.replace(/[^a-z]/gi, '');
      const capitals = letters.length > 1 && letters === letters.toUpperCase();
      for (const w of line.words) {
        const match = w.text.match(/^([a-z]+)[^a-z0-9]*$/i);
        this.words.push({ chars: w.chars, start: this.chars.length, text: w.text, letters: match ? match[1] : '', capitals });
        this.chars.push(...w.chars);
      }
    }
    this.typist = document.createElement('div');
    this.typist.className = 'typist';
    this.typist.setAttribute('aria-hidden', 'true');
    this.caret = document.createElement('span');
    this.caret.className = 'typist__caret';
    this.typist.append(this.caret);
    el.append(this.typist);
    this.reset();
  }

  measure() {
    const box = this.el.getBoundingClientRect();
    this.spots = spotsOf(this.chars, box);
    this.width = box.width;
    const s = getComputedStyle(this.el);
    this.em = parseFloat(s.fontSize);
    this.ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    this.widths.clear();
  }

  refresh() { this.measure(); this.placeCaret(this.caretSpot); this.ghosts.forEach((g) => this.placeGhost(g)); }

  fits(text, spot) {
    const w = [...text].reduce((t, l) => { if (!this.widths.has(l)) this.widths.set(l, this.ctx.measureText(l).width); return t + this.widths.get(l); }, 0);
    return this.spots[spot].x + w <= this.width;
  }

  predict(previous, spot) {
    const key = /^\d/.test(previous.text) ? '#' : previous.letters.toLowerCase();
    const words = guessNext(key).split(' ');
    if (previous.capitals) words.forEach((w, i) => (words[i] = w.toUpperCase()));
    else if (/[.!?]$/.test(previous.text)) words[0] = words[0][0].toUpperCase() + words[0].slice(1);
    while (words.length && !this.fits(words.join(' '), spot)) words.pop();
    return words.join(' ');
  }

  complete(word, typed) {
    const prefix = word.letters.slice(0, typed);
    const right = word.letters.toLowerCase();
    const spot = after(word.start + typed - 1);
    const caps = word.capitals || (prefix.length > 1 && prefix === prefix.toUpperCase());
    const write = (t) => (caps ? t.toUpperCase() : t);
    const guess = WORDS.filter((c) => c !== right && c.length > typed && c.startsWith(prefix.toLowerCase()))
      .sort((a, b) => b.length - a.length)
      .find((c) => this.fits(write(c.slice(typed)), spot));
    if (!guess && typed === word.letters.length) return '';
    const rest = guess ? write(guess.slice(typed)) : word.letters.slice(typed);
    const withNext = `${rest} ${write(guessNext(guess ?? right).split(' ')[0])}`;
    return this.fits(withNext, spot) ? withNext : rest;
  }

  placeCaret(spot) { const { x, y } = this.spots[spot] ?? { x: 0, y: 0 }; this.caretSpot = spot; set(this.caret, { x, y }); }
  placeGhost(g) { const { x, y } = this.spots[g.spot] ?? { x: 0, y: 0 }; set(g.el, { x, y }); }

  createGhost(text, spot) {
    const el = document.createElement('span');
    el.className = 'ghost';
    const inner = document.createElement('span');
    inner.className = 'ghost__inner';
    const letters = [...text].map((l) => {
      if (l === ' ') { inner.append(' '); return null; }
      const s = document.createElement('span');
      s.className = 'ghost__letter';
      s.textContent = l;
      inner.append(s);
      return s;
    });
    el.append(inner);
    this.typist.insertBefore(el, this.caret);
    const g = { el, inner, letters, text, spot, typed: 0 };
    this.ghosts.push(g);
    this.placeGhost(g);
    return g;
  }

  removeGhosts() { this.ghosts.forEach((g) => g.el.remove()); this.ghosts = []; }

  addKey(i, time) { this.timeline.set(this.chars[i], { opacity: 1 }, time).call(() => this.placeCaret(after(i)), time); }

  addGhost(text, spot, time) {
    if (!text) return null;
    const g = this.createGhost(text, spot);
    this.timeline.set(g.el, { visibility: 'visible' }, time)
      .fromTo(g.inner, { opacity: 0, x: () => settings.slide * this.em }, { opacity: 1, x: 0, duration: settings.fadeIn, ease: 'power2.inOut' }, time);
    return g;
  }

  addCover(g, time) { const l = g.letters[g.typed]; if (l) this.timeline.set(l, { visibility: 'hidden' }, time); g.typed++; }

  addDrop(g, time) {
    if (!g) return;
    this.timeline.to(g.inner, { opacity: 0, duration: settings.fadeOut, ease: 'power1.out' }, time).set(g.el, { visibility: 'hidden' }, time + settings.fadeOut);
  }

  isRight(g, word, typed) {
    const left = word.letters.slice(typed).toLowerCase();
    const guessed = g.text.slice(g.typed).split(' ')[0].toLowerCase();
    return left.length > 0 && guessed === left;
  }

  addFill(g, word, typed, time) {
    const start = time + settings.take;
    const count = word.letters.length - typed;
    const end = after(word.start + word.letters.length - 1);
    for (let i = 0; i < count; i++) {
      const at = start + i * settings.sweep;
      this.timeline.to(this.chars[word.start + typed + i], { opacity: 1, duration: settings.brighten, ease: 'power1.out' }, at)
        .to(g.letters[g.typed + i], { opacity: 0, duration: settings.brighten, ease: 'power1.out' }, at);
    }
    g.typed += count;
    this.timeline.to(this.caret, { x: () => this.spots[end].x, y: () => this.spots[end].y, duration: settings.jump, ease: 'expo.out', onStart: () => (this.caretSpot = end) }, start);
    return start + Math.max(count * settings.sweep, settings.jump);
  }

  play() {
    this.reset();
    this.measure();
    this.placeCaret(0);
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    tl.set(this.caret, { autoAlpha: 1 }, 0);
    let ghost = null;
    let time = settings.lead;
    this.words.forEach((word, wi) => {
      // the space before the word, or the move to the next line
      if (wi > 0) {
        const spot = before(word.start);
        time += settings.letter;
        tl.call(() => this.placeCaret(spot), time);
        const sameLine = ghost && Math.abs(this.spots[spot].y - this.spots[ghost.spot].y) < 1;
        if (sameLine && ghost.text[ghost.typed] === ' ') this.addCover(ghost, time);
        else { this.addDrop(ghost, time); ghost = this.addGhost(this.predict(this.words[wi - 1], spot), spot, time); }
      }
      let typed = 0;
      while (typed < word.chars.length) {
        if (ghost && this.isRight(ghost, word, typed)) { time = this.addFill(ghost, word, typed, time); typed = word.letters.length; continue; }
        time += settings.letter;
        this.addKey(word.start + typed, time);
        const ch = word.text[typed];
        typed++;
        if (ghost && ghost.text[ghost.typed]?.toLowerCase() === ch.toLowerCase()) { this.addCover(ghost, time); continue; }
        this.addDrop(ghost, time);
        ghost = null;
        if (word.letters.length >= settings.shortest && typed <= word.letters.length) ghost = this.addGhost(this.complete(word, typed), after(word.start + typed - 1), time);
      }
    });
    this.addDrop(ghost, time);
    for (let i = 0; i < settings.blinks; i++) tl.set(this.caret, { opacity: 0 }, time + settings.blink * (2 * i + 1)).set(this.caret, { opacity: 1 }, time + settings.blink * (2 * i + 2));
    const fade = time + settings.blink * (2 * settings.blinks + 1);
    tl.to(this.caret, { autoAlpha: 0, duration: settings.fade, ease: 'power1.inOut' }, fade).call(() => this.removeGhosts(), fade + settings.fade);
    tl.play();
  }

  reset() {
    this.timeline?.kill();
    this.removeGhosts();
    clearProps(this.chars, 'opacity');
    set(this.caret, { autoAlpha: 0 });
    this.placeCaret(0);
  }

  show() { this.timeline?.kill(); this.removeGhosts(); set(this.chars, { opacity: 1 }); set(this.caret, { autoAlpha: 0 }); }
}
