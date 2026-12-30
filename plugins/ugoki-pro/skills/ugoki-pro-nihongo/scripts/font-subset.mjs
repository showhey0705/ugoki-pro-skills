#!/usr/bin/env node
// 日本語の Google Fonts を、ページで使っている字だけに絞る（css2 の text=）。
//
//   node font-subset.mjs <フォルダ>            調べるだけ
//   node font-subset.mjs <フォルダ> --write    index.html などの <link> を書き換える
//   node font-subset.mjs <フォルダ> --write --refresh   文言を変えたあとに、字の一覧を作り直す
//
// 日本語の書体を丸ごと読むと、太さごとに約 100 個に分かれたファイルのうち、ページにある字を含むものを全部取りに行く。
// text= を付けると、太さごとに小さなファイル 1 つで済む。一覧に無い字は次の書体で出るので、文言を変えたら --refresh。
// 対象はフォルダ直下の .html。フォームの入力や API の返事など、後から入る字がある所には使わない。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const JP_FAMILY = /^(?:Noto (?:Sans|Serif) JP|M PLUS.*|Zen .*|Kosugi.*|Sawarabi.*|BIZ UD.*|Shippori.*|Kaisei.*|Klee One|Yomogi|Hina Mincho|Dela Gothic One|DotGothic16|RocknRoll One|Reggae One|Stick|Yusei Magic|Rampart One|Mochiy Pop.*|Potta One|Train One|Hachi Maru Pop|Kiwi Maru|Murecho|Yuji .*|Zen Old Mincho|Kaisei .*|IBM Plex Sans JP|LINE Seed JP)$/;

const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', reg: '®', hellip: '…', mdash: '—', ndash: '–', yen: '¥' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1));
  return ENTITY[e.toLowerCase()] ?? m;
});

/**
 * Characters the page can show: the text of the HTML (and its alt / title / aria-label / placeholder / content
 * attributes), every non-ASCII character in its own JS and CSS (copy that scripts put in, CSS content:), and all
 * printable ASCII (cheap, and keeps numbers or Latin words that scripts build from falling back).
 */
function pageChars(htmlTexts, codeTexts = []) {
  const set = new Set();
  for (let c = 0x20; c < 0x7f; c++) set.add(String.fromCharCode(c));
  for (const html of htmlTexts) {
    const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, ' ');
    const attrs = [...body.matchAll(/\s(?:alt|title|aria-label|placeholder|content|value|data-text)\s*=\s*"([^"]*)"/gi)].map((m) => m[1]);
    for (const c of decode(body.replace(/<[^>]+>/g, ' ') + attrs.join(' '))) if (c.codePointAt(0) >= 0x20) set.add(c);
  }
  for (const raw of codeTexts) {
    const code = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"`])\/\/.*$/gm, '$1'); // comments are not shown
    for (const c of code.replace(/\\u\{?([0-9a-f]{4,5})\}?/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))) if (c.codePointAt(0) > 0x7e) set.add(c);
  }
  set.delete(' ');
  return [...set].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join('');
}

/** The Google Fonts css2 links in a page: { tag, url, families: [{ name, spec }], text } */
function fontLinks(html) {
  const out = [];
  for (const m of html.matchAll(/<link\b[^>]*href=(?:"(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)"|'(https:\/\/fonts\.googleapis\.com\/css2\?[^']+)')[^>]*>/gi)) {
    const url = (m[1] || m[2]).replace(/&amp;/g, '&');
    const q = new URLSearchParams(url.split('?')[1]);
    const families = q.getAll('family').map((spec) => ({ name: spec.split(':')[0], spec }));
    out.push({ tag: m[0], url, families, text: q.get('text') });
  }
  return out;
}

const css2 = (families, extra = {}) => {
  const q = families.map((f) => 'family=' + encodeURIComponent(f.spec).replace(/%20/g, '+').replace(/%3A/g, ':').replace(/%40/g, '@').replace(/%3B/g, ';').replace(/%2C/g, ','));
  for (const [k, v] of Object.entries(extra)) q.push(`${k}=${encodeURIComponent(v).replace(/'/g, '%27')}`);
  return `https://fonts.googleapis.com/css2?${q.join('&')}`;
};

/**
 * Rewrite each Google Fonts link so Japanese families come in their own link with text=<chars>.
 * Latin families stay in the original link, untouched. A link that already has text= is left alone unless refresh:
 * it may be cut down to the heading words on purpose, with the body in system fonts.
 * Returns { html, changed: [family names] }.
 */
function subsetJapanese(html, chars, { refresh = false } = {}) {
  const changed = [];
  for (const link of fontLinks(html)) {
    const jp = link.families.filter((f) => JP_FAMILY.test(f.name.replace(/\+/g, ' ')));
    if (!jp.length || (link.text && !refresh)) continue;
    const latin = link.families.filter((f) => !jp.includes(f));
    const display = new URLSearchParams(link.url.split('?')[1]).get('display') || 'swap';
    const jpUrl = css2(jp, { display, text: chars }).replace(/&/g, '&amp;');
    const jpTag = `<link rel="stylesheet" href="${jpUrl}">`;
    const tags = latin.length ? [link.tag.replace(link.url.replace(/&/g, link.tag.includes('&amp;') ? '&amp;' : '&'), css2(latin, { display }).replace(/&/g, '&amp;')), jpTag] : [jpTag];
    html = html.replace(link.tag, tags.join('\n'));
    changed.push(...jp.map((f) => f.name.replace(/\+/g, ' ')));
  }
  return { html, changed };
}

/** Japanese families loaded without text=, and characters the page shows that an existing text= list lacks. */
function fontTextGaps(html, chars) {
  const whole = [], missing = new Set();
  for (const link of fontLinks(html)) {
    const jp = link.families.filter((f) => JP_FAMILY.test(f.name.replace(/\+/g, ' ')));
    if (!jp.length) continue;
    if (!link.text) { whole.push(...jp.map((f) => f.name.replace(/\+/g, ' '))); continue; }
    for (const c of chars) if (!link.text.includes(c) && c.codePointAt(0) > 0x7e) missing.add(c);
  }
  return { whole: [...new Set(whole)], missing: [...missing].join('') };
}

const args = process.argv.slice(2);
const write = args.includes('--write'), refresh = args.includes('--refresh');
const dir = args.find((a) => !a.startsWith('--'));
if (!dir) { console.error('使い方: node font-subset.mjs <フォルダ> [--write] [--refresh]'); process.exit(2); }

const SKIP = /^(?:node_modules|vendor|dist|\..+)$/;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (SKIP.test(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const read = (p) => readFileSync(p, 'utf8');
const files = walk(dir);
const pages = files.filter((f) => path.dirname(f) === path.normalize(dir).replace(/[\\/]$/, '') && f.endsWith('.html'));
const code = files.filter((f) => /\.(?:m?js|css)$/.test(f) && !/\.min\./.test(f));
if (!pages.length) { console.error(`${dir} の直下に .html がありません`); process.exit(2); }
// <script> と <style> の中の日本語（JS が入れる文言、CSS の content）も集める
const inline = pages.flatMap((p) => [...read(p).matchAll(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => m[2]));
const chars = pageChars(pages.map(read), [...code.map(read), ...inline]);
console.log(`ページの字：${[...chars].length}`);
for (const p of pages) {
  const html = read(p);
  const { whole, missing } = fontTextGaps(html, chars);
  if (whole.length) console.log(`⚠ ${path.basename(p)}：丸ごと読んでいる：${whole.join('、')}`);
  else console.log(`✓ ${path.basename(p)}：丸ごと読んでいる日本語の書体は無い`);
  if (missing) console.log(`  text= に無い字 ${[...missing].length} 個：${missing.slice(0, 30)}（見出しだけに絞っているなら、このままでよい）`);
  if (write && (whole.length || (refresh && missing))) {
    const r = subsetJapanese(html, chars, { refresh });
    writeFileSync(p, r.html);
    console.log(`  → 書き換えた：${r.changed.join('、')}`);
  }
}
