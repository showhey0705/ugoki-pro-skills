// liquid.js — B01〜B04 リキッドガラスの縁の屈折と、ポインタを追う光（自作）。
// 使い方：<button class="btn-b01" data-liquid> … </button> を置き、
//   import { initLiquid } from './liquid.js'; initLiquid();
// - 屈折（SVG の feDisplacementMap を backdrop-filter に入れる）は Chromium 系だけ。ほかのブラウザでは何もせず、
//   CSS のすりガラス（blur + saturate）のまま。判定は canRefract()。
// - data-liquid="18"：屈折の強さ（px、既定 14）。data-liquid-bezel="22"：縁の幅（px、既定 高さの 0.42 倍）。
//   data-liquid-chroma：色ごとにずらして縁に虹色のにじみ（B04）。
// 考え方の参考：archisvaze/liquid-glass（MIT）・shuding/liquid-glass（MIT）の「縁だけを曲げる変位マップ」。コードは自作。

const NS = 'http://www.w3.org/2000/svg';
let svgRoot = null;
let uid = 0;

export function canRefract() {
  try {
    const brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
    const chromium = brands.some((b) => /Chromium|Google Chrome|Microsoft Edge|Opera|Brave/i.test(b.brand));
    return chromium && CSS.supports('backdrop-filter', 'url(#a)');
  } catch { return false; }
}

// 角の丸い四角の符号つき距離（内側が負）
function sdf(x, y, w, h, r) {
  const qx = Math.abs(x - w / 2) - (w / 2 - r);
  const qy = Math.abs(y - h / 2) - (h / 2 - r);
  const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
}

// 変位マップ：R = 横、G = 縦（128 が動かない）。縁から bezel の内側だけを、内向きに引く。
// 強さ m = (1 − s)^2.2（s = 縁からの距離 ÷ bezel）。縁に近いほど奥の絵を内側から持ってくる＝レンズの縁。
export function makeMap(w, h, r, bezel) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5, py = y + 0.5;
      const s0 = sdf(px, py, w, h, r);
      const inside = -s0;
      let R = 128, G = 128;
      if (inside > 0 && inside < bezel) {
        const gx = sdf(px + 0.5, py, w, h, r) - sdf(px - 0.5, py, w, h, r);
        const gy = sdf(px, py + 0.5, w, h, r) - sdf(px, py - 0.5, w, h, r);
        const len = Math.hypot(gx, gy) || 1;
        const nx = -gx / len, ny = -gy / len; // 内向き
        const m = Math.pow(1 - inside / bezel, 2.2);
        R = 128 + 127 * nx * m;
        G = 128 + 127 * ny * m;
      }
      const i = (y * w + x) * 4;
      d[i] = R; d[i + 1] = G; d[i + 2] = 128; d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

function ensureSvg() {
  if (svgRoot) return svgRoot;
  svgRoot = document.createElementNS(NS, 'svg');
  svgRoot.setAttribute('aria-hidden', 'true');
  svgRoot.setAttribute('width', '0');
  svgRoot.setAttribute('height', '0');
  svgRoot.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  document.body.appendChild(svgRoot);
  return svgRoot;
}

function el(name, attrs, parent) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}

function buildFilter(id, w, h, href, scale, chroma) {
  const f = el('filter', { id, x: '0', y: '0', width: '100%', height: '100%', filterUnits: 'objectBoundingBox',
    primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' });
  el('feImage', { href, x: '0', y: '0', width: String(w), height: String(h), preserveAspectRatio: 'none', result: 'map' }, f);
  if (!chroma) {
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: String(scale), xChannelSelector: 'R', yChannelSelector: 'G' }, f);
    return f;
  }
  // 色ごとに 0.9 / 1.0 / 1.1 倍ずらして重ねる（縁にだけ虹色のにじみ）
  const ch = [['r', 1.1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
    ['g', 1.0, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
    ['b', 0.9, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']];
  for (const [k, mul, mat] of ch) {
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: String(scale * mul), xChannelSelector: 'R', yChannelSelector: 'G', result: `d${k}` }, f);
    el('feColorMatrix', { in: `d${k}`, type: 'matrix', values: mat, result: `c${k}` }, f);
  }
  el('feBlend', { in: 'cr', in2: 'cg', mode: 'screen', result: 'rg' }, f);
  el('feBlend', { in: 'rg', in2: 'cb', mode: 'screen' }, f);
  return f;
}

function attach(btn, refract) {
  // ポインタを追う光（全ブラウザ）。--lx / --ly はボタンの左上からの位置。
  const move = (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--lx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    btn.style.setProperty('--ly', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };
  btn.addEventListener('pointermove', move, { passive: true });
  btn.addEventListener('pointerdown', move, { passive: true });
  btn.addEventListener('pointerleave', () => { btn.style.removeProperty('--lx'); btn.style.removeProperty('--ly'); }, { passive: true });

  if (!refract) return;
  const id = `lg-${++uid}`;
  const scale = Number(btn.dataset.liquid) || 14;
  const chroma = btn.hasAttribute('data-liquid-chroma');
  let filter = null, last = '';
  const build = () => {
    const w = Math.round(btn.offsetWidth), h = Math.round(btn.offsetHeight);
    if (!w || !h) return;
    const key = `${w}x${h}`;
    if (key === last) return;
    last = key;
    const cs = getComputedStyle(btn);
    const r = Math.min(parseFloat(cs.borderTopLeftRadius) || h / 2, h / 2, w / 2);
    const bezel = Number(btn.dataset.liquidBezel) || Math.round(h * 0.42);
    const next = buildFilter(id, w, h, makeMap(w, h, r, bezel), scale, chroma);
    if (filter) filter.replaceWith(next); else ensureSvg().appendChild(next);
    filter = next;
    btn.style.setProperty('--lg-filter', `url(#${id})`);
    btn.classList.add('is-refract');
  };
  build();
  new ResizeObserver(build).observe(btn);
}

export function initLiquid(root = document) {
  const refract = canRefract();
  document.documentElement.classList.toggle('lg-refract', refract);
  root.querySelectorAll('[data-liquid]').forEach((b) => attach(b, refract));
  return refract;
}
