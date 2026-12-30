// No.03 Telegram. Each line first shows only its content words, packed together like a telegram. As soon as they
// are in, the line opens out: the content words slide apart to where they belong while the small words rise into
// the gaps, and the punctuation drops in last. Lines follow one another, each opening while the next is still
// coming in. Small words are English function words and Japanese particles (mark Japanese words with <wbr>).
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, isCJK, splitBlock } from './split.js';
import { Timeline, clearProps, getProp } from './timeline.js';

// The small words a telegram leaves out, compared lowercase
const SMALL_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'by', 'for', 'as', 'if', 'is', 'are', 'was',
  'were', 'be', 'it', 'its', 'with', 'from', 'into', 'so', 'no', 'not', 'that', 'this', 'then',
  'は', 'が', 'を', 'に', 'で', 'の', 'と', 'も', 'へ', 'や', 'か', 'から', 'まで', 'より', 'だ', 'です', 'そう', 'ね', 'よ', 'て', 'た',
]);
// Punctuation at the end of a word, held back until last
const PUNCTUATION = /^[.,;:!?、。，．！？」』）]$/;

export const settings = {
  letter: 0.015, // seconds between two letters of a word as the telegram comes in
  word: 0.09, // seconds between two words of a line
  line: 0.3, // seconds between two lines
  enter: 0.35, // seconds a content word's letters take to come in
  open: 0.12, // seconds after its last content word starts coming in that a line opens out
  slide: 0.65, // seconds the content words take to slide apart
  slideStagger: 0.025, // seconds between one content word and the next as they slide
  rise: 0.15, // seconds into the slide when the small words' letters start rising
  riseStagger: 0.015, // seconds between two of those letters
  punctuate: 0.3, // seconds after the small words start that the punctuation drops in
  drop: 0.1, // seconds between two marks
  land: 0.45, // seconds a small word's letter or a punctuation mark takes to land
};

addStyle('03', `
[data-effect='telegram'] .tc-char { opacity: 0; }
[data-effect='telegram'] .is-packed .word--small, [data-effect='telegram'] .is-packed .char--punctuation { display: none !important; }
[data-effect='telegram'] .is-packed.is-cjk .tc-word:not(.word--small) { margin-right: 0.35em; }
`);

const createWord = ({ el, chars }) => {
  let end = chars.length;
  while (end > 0 && PUNCTUATION.test(chars[end - 1].textContent)) end--;
  const letters = chars.slice(0, end);
  const punctuation = chars.slice(end);
  const isSmall = SMALL_WORDS.has(letters.map((c) => c.textContent).join('').toLowerCase());
  el.classList.toggle('word--small', isSmall);
  punctuation.forEach((c) => c.classList.add('char--punctuation'));
  return { el, letters, punctuation, isSmall };
};

export default class Telegram {
  timeline = null;
  slides = [];
  wordOrder = new Map();
  onend = null;

  constructor(el) {
    el.dataset.effect = 'telegram';
    this.el = el;
    this.chars = [];
    this.lines = splitBlock(el).map((line) => {
      this.chars.push(...line.chars);
      line.el.classList.toggle('is-cjk', isCJK(line.el.textContent));
      const words = line.words.map(createWord);
      words.filter((w) => !w.isSmall).forEach((w, i) => w.letters.forEach((l) => this.wordOrder.set(l, i)));
      return { el: line.el, words };
    });
    this.reset();
  }

  refresh() {}

  play() {
    this.reset();
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    this.lines.forEach((line, li) => {
      const start = li * settings.line;
      const content = line.words.filter((w) => !w.isSmall && w.letters.length);
      const small = line.words.filter((w) => w.isSmall).flatMap((w) => w.letters);
      const punctuation = line.words.flatMap((w) => w.punctuation);
      // the telegram: the content words come in letter by letter, closed up over the rest
      line.el.classList.add('is-packed');
      content.forEach((w, wi) => {
        tl.fromTo(w.letters, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: settings.enter, ease: 'expo.out', stagger: settings.letter }, start + wi * settings.word);
      });
      // the line opens out as its last content word comes in
      const open = start + Math.max(0, content.length - 1) * settings.word + settings.open;
      tl.call(() => this.unpack(line), open);
      if (small.length) tl.fromTo(small, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: settings.land, ease: 'power3.out', stagger: settings.riseStagger }, open + settings.rise);
      if (punctuation.length) tl.fromTo(punctuation, { opacity: 0, yPercent: -60 }, { opacity: 1, yPercent: 0, duration: settings.land, ease: 'power3.out', stagger: settings.drop }, open + settings.rise + settings.punctuate);
    });
    // the slides started by unpack() run in their own timelines; the play ends after the last of them
    tl.call(() => {}, tl.duration + settings.slide);
    tl.play();
  }

  // The line's small words and punctuation take their places again, still unseen, and its content words slide
  // apart to make room: x (and y if a word changes row), apart from the rise (yPercent)
  unpack(line) {
    const letters = line.words.filter((w) => !w.isSmall).flatMap((w) => w.letters);
    const measure = () => letters.map((l) => ({ x: l.getBoundingClientRect().left - getProp(l, 'x'), y: l.parentElement.getBoundingClientRect().top }));
    const before = measure();
    line.el.classList.remove('is-packed');
    const after = measure();
    const slide = new Timeline();
    letters.forEach((l, i) => {
      slide.fromTo(l, { x: before[i].x - after[i].x, y: before[i].y - after[i].y }, { x: 0, y: 0, duration: settings.slide, ease: 'power3.inOut' }, this.wordOrder.get(l) * settings.slideStagger);
    });
    this.slides.push(slide.play());
  }

  reset() {
    this.timeline?.kill();
    this.slides.forEach((s) => s.kill());
    this.slides = [];
    this.lines.forEach((l) => l.el.classList.remove('is-packed'));
    clearProps(this.chars, 'transform,opacity');
  }

  show() { this.reset(); this.chars.forEach((c) => (c.style.opacity = 1)); }
}
