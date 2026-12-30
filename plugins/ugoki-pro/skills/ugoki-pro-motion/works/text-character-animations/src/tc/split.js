// Splits a line of text into words and characters, each in its own inline-block span, so the effects can move
// and measure single letters. Words are found at spaces and at <wbr> marks; a run of Japanese (or other text
// without spaces) and no <wbr> is cut with Intl.Segmenter. Punctuation stays with the word before it.
// Also the small helpers every effect shares. No library.

const SPACE = /\s+/;
// Japanese, Chinese, full-width forms
export const CJK = /[　-ヿ㐀-䶿一-鿿豈-﫿＀-￯]/;
export const isCJK = (text) => CJK.test(text);
// a letter (any script) or digit
export const isLetter = (ch) => /^[\p{L}\p{N}]$/u.test(ch);

const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;

// The words of a run without spaces: Intl.Segmenter where there is one, else one word per character
const segment = (run) => {
  if (!isCJK(run)) return [run];
  const parts = segmenter ? [...segmenter.segment(run)].map((s) => ({ text: s.segment, word: s.isWordLike })) : [...run].map((c) => ({ text: c, word: isLetter(c) }));
  const words = [];
  for (const p of parts) {
    if (!p.word && words.length) words[words.length - 1] += p.text;
    else words.push(p.text);
  }
  return words;
};

addStyle('split', `.tc-word, .tc-char { display: inline-block; position: relative; }
.tc-word { white-space: nowrap; }`);

/**
 * Splits one line element. Returns { words: [{ el, chars, text }], chars: [span…] }.
 * Each char span has .tcSpace = true when a space comes before it (the first char of a word after a space).
 */
export function splitLine(line) {
  // the line's text, with <wbr> kept as a mark
  let text = '';
  const walk = (node) => {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) text += n.data;
      else if (n.nodeName === 'WBR') text += '​';
      else if (n.nodeType === 1) walk(n);
    }
  };
  walk(line);
  text = text.replace(SPACE, ' ').replace(/\s+/g, ' ').trim();

  const tokens = []; // { text, space }
  text.split(' ').forEach((chunk, ci) => {
    const pieces = chunk.includes('​') ? chunk.split('​').filter(Boolean) : segment(chunk);
    pieces.forEach((piece, pi) => tokens.push({ text: piece, space: ci > 0 && pi === 0 }));
  });

  line.textContent = '';
  const words = [];
  const chars = [];
  tokens.forEach((tok, i) => {
    if (tok.space) line.append(' ');
    else if (i > 0) line.append(document.createElement('wbr'));
    const el = document.createElement('span');
    el.className = 'tc-word';
    const wc = [...tok.text].map((ch, j) => {
      const c = document.createElement('span');
      c.className = 'tc-char';
      c.textContent = ch;
      c.tcSpace = j === 0 && tok.space;
      el.append(c);
      return c;
    });
    line.append(el);
    words.push({ el, chars: wc, text: tok.text });
    chars.push(...wc);
  });
  return { words, chars };
}

/** Splits every [data-line] of a block; marks each line ready. */
export function splitBlock(block) {
  return [...block.querySelectorAll('[data-line]')].map((el) => {
    const split = splitLine(el);
    el.classList.add('is-ready');
    return { el, ...split };
  });
}

/** Adds a stylesheet once, by id. */
export function addStyle(id, css) {
  const key = `tc-style-${id}`;
  if (document.getElementById(key)) return;
  const style = document.createElement('style');
  style.id = key;
  style.textContent = css;
  document.head.append(style);
}

/** How far below the top of a character's box its baseline sits (a probe of no size on the baseline). */
export function getBaseline(char) {
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;';
  char.before(probe);
  const offset = probe.getBoundingClientRect().top - char.getBoundingClientRect().top;
  probe.remove();
  return offset;
}

/** Sets --caret-ascent and --caret-descent (em) on an element, measured in its font from its own text. */
export function fitCarets(el) {
  const style = getComputedStyle(el);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${style.fontStyle} ${style.fontWeight} 100px ${style.fontFamily}`;
  const m = ctx.measureText(el.textContent.replace(/\s+/g, ' ').trim());
  const ascent = m.actualBoundingBoxAscent / 100;
  const descent = m.actualBoundingBoxDescent / 100;
  if (ascent > 0) el.style.setProperty('--caret-ascent', `${ascent}em`);
  el.style.setProperty('--caret-descent', `${Math.max(0, descent)}em`);
}

export const fontSize = (el) => parseFloat(getComputedStyle(el).fontSize);

/**
 * A pace that differs between small and big text: values for `small` (at small.size px) and `big` (at big.size px),
 * mapped from the element's font size, clamped at both ends.
 */
export function bySize(el, small, big) {
  const em = fontSize(el);
  const share = Math.min(1, Math.max(0, (em - small.size) / (big.size - small.size)));
  const out = {};
  for (const k of Object.keys(small)) {
    if (k === 'size') continue;
    const a = small[k], b = big[k];
    out[k] = Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * share) : a + (b - a) * share;
  }
  out.em = em;
  out.share = share;
  return out;
}

export const random = (min, max) => min + Math.random() * (max - min);
export const randomInt = (min, max) => Math.floor(min + Math.random() * (max - min + 1));
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Where each char sits relative to a box: [{ x, y }] before and after each (index*2, index*2+1). */
export function spotsOf(chars, box) {
  return chars.flatMap((char) => {
    const r = char.getBoundingClientRect();
    const y = r.top - box.top;
    return [{ x: r.left - box.left, y }, { x: r.right - box.left, y }];
  });
}
export const before = (i) => i * 2;
export const after = (i) => i * 2 + 1;
