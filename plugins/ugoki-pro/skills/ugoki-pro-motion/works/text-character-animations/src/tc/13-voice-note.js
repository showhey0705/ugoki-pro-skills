// No.13 Voice Note. The text comes in the way a voice message records in a chat app, transcribed as it goes. Lines
// start one after another; in each, a live waveform grows at the front as the line is spoken: a small bar in the
// accent colour for every letter, taller on vowels (and kana) and in the middle of a word, shorter on consonants
// and at its ends, with a silent gap at spaces and punctuation. While they wait, the bars keep moving a little, like
// a level meter. A few letters behind the front the transcription catches up: each bar shrinks back into its centre
// as its letter fades in.
// After Codrops TextCharacterAnimations (MIT). Needs: split.js, timeline.js.

import { addStyle, bySize, fontSize, getBaseline, random, splitBlock } from './split.js';
import { Timeline, clamp, clearProps, set } from './timeline.js';

export const settings = {
  // seconds per letter as a line is spoken: quicker on small text (20 px), slower on big text (80 px)
  small: { size: 20, letter: 0.035 },
  big: { size: 80, letter: 0.06 },
  line: 0.3, // seconds between the starts of two lines
  lag: 5, // how many letters behind the front the transcription follows
  levels: [0.2, 0.8], // the shortest and the tallest bar, in em
  loudness: { vowel: 1, kana: 0.85, consonant: 0.5, other: 0.05 }, // how loud a character sounds
  envelope: 0.6, // how much softer a word sounds at its ends than in its middle
  variance: 0.25, // how much a bar's height can vary at random, as a share of it
  middle: 0.35, // how high the middle of the bars sits, in em above the baseline
  grow: 0.1, // seconds a bar takes to grow as the front reaches its letter
  flicker: 0.08, // seconds between two changes in a waiting bar's height
  range: [0.7, 1.1], // the range its height moves in, as a share of its own
  shrink: 0.18, // seconds a bar takes to shrink back into its centre
  fade: 0.15, // seconds its letter takes to fade in
};

addStyle('13', `
[data-effect='voice-note'] { position: relative; }
[data-effect='voice-note'] .tc-char { opacity: 0; }
[data-effect='voice-note'] .bars { position: absolute; inset: 0; pointer-events: none; }
[data-effect='voice-note'] .bar { --width: max(2px, 0.1em); position: absolute; left: 0; top: 0; width: var(--width); height: var(--level, 0.5em); margin: calc(var(--level, 0.5em) / -2) 0 0 calc(var(--width) / -2); border-radius: var(--width); background: var(--color-accent, #ee4b2b); transform-origin: 50% 50%; }
`);

const VOWELS = 'aeiouy';
const SMALL_KANA = 'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮー';
const loudnessOf = (ch) => {
  const k = ch.normalize('NFD').charAt(0).toLowerCase();
  if (VOWELS.includes(k)) return settings.loudness.vowel;
  if (SMALL_KANA.includes(ch)) return settings.loudness.consonant;
  if (/[぀-ヿ一-鿿]/.test(ch)) return settings.loudness.kana;
  if (/\p{L}/u.test(k)) return settings.loudness.consonant;
  return settings.loudness.other;
};
const shapeAt = (i, n) => 1 - settings.envelope * (1 - Math.sin((Math.PI * (i + 0.5)) / n));
const isPause = (ch) => /^[\p{P}\s]$/u.test(ch);

export default class VoiceNote {
  chars = [];
  bars = [];
  letters = [];
  timeline = null;
  onend = null;

  constructor(el) {
    el.dataset.effect = 'voice-note';
    this.el = el;
    this.layer = document.createElement('div');
    this.layer.className = 'bars';
    this.layer.setAttribute('aria-hidden', 'true');
    splitBlock(el).forEach((line, li) => {
      let place = 0;
      for (const w of line.words) {
        // a space before the word is said in silence
        if (w.chars[0]?.tcSpace) place++;
        w.chars.forEach((c, i) => {
          const bar = document.createElement('span');
          bar.className = 'bar';
          this.layer.append(bar);
          this.bars.push(bar);
          this.letters.push({ char: c, bar, line: li, place: place++, voice: loudnessOf(c.textContent) * shapeAt(i, w.chars.length), x: 0, y: 0 });
          // and so is the beat after a comma or a full stop
          if (isPause(c.textContent)) place++;
        });
      }
      this.chars.push(...line.chars);
    });
    el.append(this.layer);
    this.reset();
  }

  // each bar centred on its letter, at the middle of the lowercase letters
  measure() {
    if (!this.letters.length) return;
    const box = this.el.getBoundingClientRect();
    const em = fontSize(this.el);
    const baselines = new Map();
    for (const l of this.letters) {
      if (!baselines.has(l.line)) baselines.set(l.line, getBaseline(l.char));
      const r = l.char.getBoundingClientRect();
      l.x = r.left - box.left + r.width / 2;
      l.y = r.top - box.top + baselines.get(l.line) - settings.middle * em;
      set(l.bar, { x: l.x, y: l.y });
    }
  }

  refresh() { this.measure(); }

  play() {
    this.reset();
    this.measure();
    const { letter } = bySize(this.el, settings.small, settings.big);
    const lag = Math.max(settings.grow, settings.lag * letter);
    const [low, high] = settings.levels;
    const tl = (this.timeline = new Timeline({ onComplete: () => this.onend?.() }));
    for (const { char, bar, line, place, voice } of this.letters) {
      // a fresh take each time: the bar's height, from the voice and some chance
      const share = clamp(0, 1, voice * random(1 - settings.variance, 1 + settings.variance));
      bar.style.setProperty('--level', `${low + (high - low) * share}em`);
      const said = line * settings.line + place * letter;
      const heard = said + lag;
      tl.to(bar, { scaleY: 1, duration: settings.grow, ease: 'power2.out' }, said);
      // it moves a little while it waits, like a level meter
      const wait = heard - said - settings.grow;
      if (wait > 0) {
        const steps = Math.max(1, Math.round(wait / settings.flicker));
        for (let s = 0; s < steps; s++) tl.to(bar, { scaleY: random(settings.range[0], settings.range[1]), duration: wait / steps, ease: 'sine.inOut' }, said + settings.grow + (s * wait) / steps);
      }
      // then the transcription catches up: the bar shrinks into its centre as its letter fades in
      tl.to(bar, { scaleY: 0, duration: settings.shrink, ease: 'power2.inOut' }, heard).to(char, { opacity: 1, duration: settings.fade, ease: 'power1.out' }, heard);
    }
    tl.play();
  }

  reset() { this.timeline?.kill(); clearProps(this.chars, 'opacity'); set(this.bars, { scaleY: 0 }); }
  show() { this.timeline?.kill(); set(this.chars, { opacity: 1 }); set(this.bars, { scaleY: 0 }); }
}
