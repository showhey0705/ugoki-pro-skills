#!/usr/bin/env node
// ページを実際に開いて確かめる。スクリーンショットと、直すところの一覧を出す。
//
//   node check.mjs <フォルダ | index.html | http://localhost:5173> [出力フォルダ] [--full]
//
// フォルダを渡すと、その場で小さなサーバーを立てて開く（ES モジュールは file:// では動かないため）。
// 見るもの：PC 1440×900 / スマホ 390×844 / 動きを減らす設定（reduced motion）
//   ✗ 直す    コンソールのエラー、読めないファイル、横のはみ出し、viewport や lang の抜け、壊れた画像
//   ⚠ 見る    見出しと大きな文の最後の行が 1〜2 文字、詰まった行間、小さい字、丸ごと読んでいる日本語フォント、
//              reduced motion でも回り続ける CSS アニメーション
// ✗ が 1 つでもあれば終了コード 1。
//
// Playwright が要る：npm i -D playwright && npx playwright install chromium
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const full = argv.includes('--full');
const [target, outArg] = argv.filter((a) => !a.startsWith('--'));
if (!target) { console.error('使い方: node check.mjs <フォルダ | index.html | URL> [出力フォルダ] [--full]'); process.exit(2); }
const out = path.resolve(outArg || 'shots');

const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', wasm: 'application/wasm', glb: 'model/gltf-binary' };

async function serve(root) {
  const server = createServer((req, res) => {
    let rel;
    try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    let file = path.join(root, rel);
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!existsSync(file)) { res.writeHead(rel === '/favicon.ico' ? 204 : 404).end(); return; }
    const body = readFileSync(file);
    const headers = { 'content-type': TYPES[path.extname(file).slice(1).toLowerCase()] || 'application/octet-stream', 'accept-ranges': 'bytes' };
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (range && +range[1] < body.length) {
      const end = Math.min(range[2] ? +range[2] : body.length - 1, body.length - 1);
      res.writeHead(206, { ...headers, 'content-range': `bytes ${range[1]}-${end}/${body.length}` }).end(body.subarray(+range[1], end + 1));
    } else res.writeHead(200, headers).end(body);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections?.(); server.close(); } };
}

async function loadPlaywright() {
  // 作業中のプロジェクト → このスクリプトの場所 の順に探す
  for (const base of [path.join(process.cwd(), 'x.js'), import.meta.url]) {
    try { return createRequire(base)('playwright'); } catch { /* 次を探す */ }
  }
  console.error('Playwright が見つかりません。次を実行してからもう一度：\n  npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

/** ページの中で動く。直すところを集める。 */
function inspect() {
  const JA = /[\u3040-\u30ff\u3400-\u9fff]/;
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '');
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.opacity !== '0'; };
  const vw = document.documentElement.clientWidth;
  const errors = [], warns = [];

  if (!document.querySelector('meta[name=viewport]')) errors.push('<meta name="viewport"> が無い（スマホで縮んで表示される）');
  if (!document.documentElement.lang) errors.push('<html lang="…"> が無い（日本語のページは lang="ja"）');
  if (!document.title.trim()) errors.push('<title> が空');

  // html / body が横を隠していれば、訪問者は横に動かせない（スクリプトの scrollTo だけは動いてしまう）
  const hides = [document.documentElement, document.body].some((e) => /hidden|clip/.test(getComputedStyle(e).overflowX));
  scrollTo(99999, scrollY);
  const slid = hides ? 0 : scrollX;
  scrollTo(0, scrollY);
  if (slid > 1) {
    const wide = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > vw + 1 && shown(e)).slice(0, 4).map(name);
    errors.push(`横に ${slid}px はみ出して動く：${wide.join('、')}`);
  }
  for (const i of document.images) {
    if (i.complete && i.naturalWidth === 0 && i.currentSrc) errors.push(`画像が出ない：${i.currentSrc.slice(-70)}`);
    if (!i.hasAttribute('alt')) errors.push(`画像に alt が無い：${(i.currentSrc || i.src).slice(-60)}`);
  }

  // 見出しと大きな文（28px 以上）の最後の行に 1〜2 文字だけ残っていないか
  for (const h of document.querySelectorAll('h1, h2, h3, p, li')) {
    const big = /^H/.test(h.tagName) || parseFloat(getComputedStyle(h).fontSize) >= 28;
    if (!big || !shown(h) || !JA.test(h.textContent) || getComputedStyle(h).writingMode !== 'horizontal-tb') continue;
    const lines = [];
    const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) for (let i = 0; i < n.data.length; i++) {
      if (!n.data[i].trim()) continue;
      const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
      const b = r.getBoundingClientRect(); if (!b.width) continue;
      const mid = b.top + b.height / 2, line = lines.find((l) => Math.abs(l.mid - mid) < b.height * 0.6);
      if (line) line.text += n.data[i]; else lines.push({ mid, text: n.data[i] });
    }
    const last = lines.at(-1);
    if (lines.length > 1 && last.text.replace(/[、。！？」』）]/g, '').length <= 2) warns.push(`大きな文字の最後の行が「${last.text}」だけ：${h.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)}`);
  }

  // 日本語の本文の行間と大きさ
  const tight = new Set(), small = new Set();
  for (const p of document.querySelectorAll('p, li, dd')) {
    const text = p.textContent.trim();
    if (text.length < 40 || !JA.test(text) || !shown(p) || p.querySelector('p, li, div')) continue;
    const s = getComputedStyle(p), size = parseFloat(s.fontSize), lh = s.lineHeight === 'normal' ? 1.45 : parseFloat(s.lineHeight) / size;
    if (lh < 1.6 && p.getBoundingClientRect().height > size * lh * 1.5) tight.add(`${name(p)}（${lh.toFixed(2)}）`);
    if (size < 14) small.add(`${name(p)}（${size}px）`);
  }
  if (tight.size) warns.push(`日本語の本文の行間が 1.6 未満：${[...tight].slice(0, 5).join('、')}`);
  if (small.size) warns.push(`日本語の本文が 14px 未満：${[...small].slice(0, 5).join('、')}`);

  // 日本語の Google Fonts を丸ごと読んでいないか
  const JP = /^(Noto (Sans|Serif) JP|M PLUS|Zen |BIZ UD|Shippori|Kaisei|Dela Gothic|Klee|Kiwi Maru|Murecho|IBM Plex Sans JP|LINE Seed JP|DotGothic16|Yusei Magic|RocknRoll|Reggae|Potta|Mochiy)/;
  for (const l of document.querySelectorAll('link[href*="fonts.googleapis.com/css2"]')) {
    const q = new URL(l.href).searchParams;
    const jp = q.getAll('family').map((f) => f.split(':')[0]).filter((f) => JP.test(f));
    if (jp.length && !q.get('text')) warns.push(`${jp.join('、')} を丸ごと読んでいる（使う字に絞ると軽くなる：ugoki-pro-nihongo の font-subset.mjs）`);
  }
  return { errors, warns, height: document.documentElement.scrollHeight };
}

const { chromium } = await loadPlaywright();
let url = target, server = null;
if (!/^https?:\/\//.test(target)) {
  const abs = path.resolve(target);
  if (!existsSync(abs)) { console.error(`見つかりません：${abs}`); process.exit(2); }
  const dir = statSync(abs).isDirectory();
  server = await serve(dir ? abs : path.dirname(abs));
  url = server.origin + '/' + (dir ? '' : encodeURIComponent(path.basename(abs)));
}
mkdirSync(out, { recursive: true });

const flags = { args: ['--enable-unsafe-swiftshader'] };
let browser;
try { browser = await chromium.launch({ ...flags, channel: 'chrome' }); } catch { browser = await chromium.launch(flags); }

const VIEWS = [
  { key: 'desktop', label: 'PC 1440×900', viewport: { width: 1440, height: 900 } },
  { key: 'mobile', label: 'スマホ 390×844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { key: 'reduced', label: '動きを減らす設定', viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
];
let bad = 0;
const seen = new Set();
try {
  for (const { key, label, ...ctx } of VIEWS) {
    const context = await browser.newContext(ctx);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(`スクリプトのエラー：${String(e).slice(0, 180)}`));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(`コンソールのエラー：${m.text().slice(0, 180)}`); });
    page.on('requestfailed', (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText || '')) errors.push(`読めない：${r.url().slice(0, 110)}（${r.failure()?.errorText}）`); });
    page.on('response', (r) => { if (r.status() >= 400) errors.push(`読めない：${r.url().slice(0, 110)}（HTTP ${r.status()}）`); });
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(3500);   // 登場の動きが落ち着くまで
    await page.screenshot({ path: path.join(out, `${key}.png`), timeout: 120000 });
    if (full && key !== 'reduced') {
      // 端まで送って、スクロールで出る要素も出してから撮る
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      const step = ctx.viewport.height * 0.9;
      for (let y = 0, n = 1; y < h && n <= 20; y += step, n++) {
        await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y);
        await page.waitForTimeout(700);
        await page.screenshot({ path: path.join(out, `${key}-${String(n).padStart(2, '0')}.png`), timeout: 120000 });
      }
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    }
    const r = await page.evaluate(inspect);
    if (key === 'reduced') {
      const loops = await page.evaluate(() => [...new Set(document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity).map((a) => a.animationName || a.effect.target?.className || '?'))]);
      if (loops.length) r.warns.push(`動きを減らす設定でも回り続けるアニメーション：${loops.slice(0, 5).join('、')}`);
    }
    const es = [...new Set([...errors, ...r.errors])].filter((m) => !seen.has(m)), ws = [...new Set(r.warns)].filter((m) => !seen.has(m));
    [...es, ...ws].forEach((m) => seen.add(m));
    bad += es.length;
    console.log(`\n${label}（高さ ${r.height}px）`);
    es.forEach((m) => console.log(`  ✗ ${m}`));
    ws.forEach((m) => console.log(`  ⚠ ${m}`));
    if (!es.length && !ws.length) console.log('  ✓ 新しく見つかったものは無い');
    await context.close();
  }
} finally {
  await browser.close();
  server?.close();
}
console.log(`\n画像：${pathToFileURL(out).href}\n次に、画像を開いて自分の目で見る。この道具は、きれいかどうかは判定しない。`);
process.exit(bad ? 1 : 0);
