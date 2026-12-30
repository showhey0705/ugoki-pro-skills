// No.09 T9. The text is typed on a phone with number keys and predictive text. Lines start one after another.
// Each key stands for three or four letters, so as keys come the word being typed keeps changing to the likeliest
// word, or start of a word, those keys could spell. While a word is being typed it shows in inverse, like the word
// on an old phone's screen. When the keys spell more than one word and the first guess is wrong, the next key
// cycles through the others until it's right (good → home). Then the space key takes the word. Commas and full
// stops come from one key too, cycling . , ? ! to the right one; digits are typed as they are.
// English only (the guesses come from an English word list). After Codrops TextCharacterAnimations (MIT).
// Needs: split.js, timeline.js.

import { addStyle, bySize, splitBlock } from './split.js';
import { Timeline } from './timeline.js';

const KEYS = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
const KEY_OF = Object.fromEntries(Object.entries(KEYS).flatMap(([k, ls]) => [...ls].map((l) => [l, k])));
const PUNCTUATION = ['.', ',', '?', '!'];

// Common English words, the most common first: the guesses come from these, then from the text's own words
const WORDS = `
  the of and a to in is it you that he was for on are as with his they i at be this have from or one had by not
  but what all were we when your can said there an each which she do how their if will up other about out many
  then them these so some her would make like him into time has look two more go see no way could people my than
  first been call who its now find long down day did get come made may part good new take only little work know
  place year live me back give most very after thing our just name man think say great where help through much
  before line right too mean old any same tell boy follow came want show also around form three small set put end
  does another well large must big even such because turn here why ask went men read need land different home us
  move try kind hand picture again change off play air away animal house point page letter mother answer found
  study still learn should world high every near add food between own below country plant last school father keep
  tree never start city earth eye light thought head under story saw left few while along might close something
  seem next hard open example begin life always those both paper together got group often run important until
  side feet car mile night walk white sea began grow took river four carry state once book hear stop without
  second later miss idea enough eat face watch far really almost let above girl sometimes room act bat good gone
  hood ice fee
`.trim().split(/\s+/);

export const settings = {
  // seconds per key press, quicker on small text (20 px) and slower on big text (80 px), mapped in between
  small: { size: 20, key: 0.04 },
  big: { size: 80, key: 0.08 },
  next: 0.12, // seconds per press of the next key, as the guesses cycle
  commit: 0.06, // seconds between the last key of a word and the space key taking it
  line: 0.3, // seconds between the starts of two lines
};

addStyle('09', `
[data-effect='t9'] .tc-char { opacity: 0; }
[data-effect='t9'] .is-composing .tc-char { color: var(--color-bg, #0b0b0b); background: var(--color-strong, rgb(255 255 255 / 88%)); }
`);

const keysOf = (w) => [...w.toLowerCase()].map((l) => KEY_OF[l] ?? l).join('');
const inCaseOf = (guess, word) => {
  if (word.length > 1 && word === word.toUpperCase()) return guess.toUpperCase();
  if (word[0] === word[0].toUpperCase()) return guess[0].toUpperCase() + guess.slice(1);
  return guess;
};

export default class T9 {
  words = [];
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 't9';
    this.el = el;
    splitBlock(el).forEach((line, li) => {
      for (const w of line.words) {
        const letters = w.text.match(/^[a-z]+/i)?.[0] ?? '';
        this.words.push({ el: w.el, chars: w.chars, text: w.text, line: li, letters });
      }
    });
    const own = this.words.map((w) => w.letters.toLowerCase()).filter(Boolean);
    this.dictionary = [...new Set([...WORDS, ...own])].map((word) => ({ word, keys: keysOf(word) }));
    this.reset();
  }

  // the likeliest word the keys spell, or the start of the likeliest longer word, or the first letter on each key
  guess(keys) {
    const exact = this.dictionary.find((e) => e.keys === keys);
    if (exact) return exact.word;
    const longer = this.dictionary.find((e) => e.keys.startsWith(keys));
    if (longer) return longer.word.slice(0, keys.length);
    return [...keys].map((k) => KEYS[k]?.[0] ?? k).join('');
  }

  // every word the keys of a whole word spell, likeliest first, ending with the right one
  candidates(word) {
    const keys = keysOf(word);
    const right = word.toLowerCase();
    const all = this.dictionary.filter((e) => e.keys === keys).map((e) => e.word);
    return all.slice(0, all.indexOf(right) + 1);
  }

  write(word, guess) { [...guess].forEach((l, i) => { const c = word.chars[i]; c.textContent = l; c.style.opacity = 1; }); }
  restoreWord(word) { word.chars.forEach((c, i) => (c.textContent = word.text[i])); }
  restore() { this.words.forEach((w) => this.restoreWord(w)); }

  play() {
    this.reset();
    const { key } = bySize(this.el, settings.small, settings.big);
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    let time = 0;
    let line = -1;
    for (const word of this.words) {
      if (word.line !== line) { line = word.line; time = line * settings.line; } else time += key;
      const { letters } = word;
      // the letters: each key changes the guess, shown in inverse
      for (let n = 1; n <= letters.length; n++) {
        time += key;
        const keys = keysOf(letters.slice(0, n));
        const guess = inCaseOf(n < letters.length ? this.guess(keys) : this.candidates(letters)[0], letters);
        tl.call(() => { word.el.classList.add('is-composing'); this.write(word, guess); }, time);
      }
      // a wrong guess for the whole word: the next key, until it's right
      this.candidates(letters).slice(1).forEach((c) => { time += settings.next; tl.call(() => this.write(word, inCaseOf(c, letters)), time); });
      if (letters) { time += settings.commit; tl.call(() => { word.el.classList.remove('is-composing'); this.restoreWord(word); }, time); }
      // the rest, as it is, but . , ? ! cycle on their key to the right one
      word.chars.slice(letters.length).forEach((c) => {
        const target = c.textContent;
        const steps = PUNCTUATION.includes(target) ? PUNCTUATION.slice(0, PUNCTUATION.indexOf(target) + 1) : [target];
        steps.forEach((s, i) => { time += i === 0 ? key : settings.next; tl.call(() => { c.textContent = s; c.style.opacity = 1; }, time); });
      });
    }
    tl.play();
  }

  reset() {
    this.timeline?.kill();
    this.restore();
    this.words.forEach((w) => { w.el.classList.remove('is-composing'); w.chars.forEach((c) => (c.style.opacity = '')); });
  }

  show() {
    this.timeline?.kill();
    this.restore();
    this.words.forEach((w) => { w.el.classList.remove('is-composing'); w.chars.forEach((c) => (c.style.opacity = 1)); });
  }

  refresh() {}
}
