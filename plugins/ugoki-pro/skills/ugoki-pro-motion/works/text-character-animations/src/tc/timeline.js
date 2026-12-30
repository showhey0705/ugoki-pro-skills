// A small timeline for the text effects: set, to, fromTo and call at times in seconds, played on one shared
// requestAnimationFrame loop that stops when nothing plays. It animates DOM elements (x, y, xPercent, yPercent,
// rotate, scale, scaleX, scaleY, opacity, autoAlpha, color, backgroundColor, CSS variables) and plain objects
// (any number property). No library.

// Eases by name, the usual Penner curves: power1 = quad, power2 = cubic, power3 = quart, power4 = quint
const powers = { power1: 2, power2: 3, power3: 4, power4: 5 };
export const EASE = {
  none: (t) => t,
  'sine.in': (t) => 1 - Math.cos((t * Math.PI) / 2),
  'sine.out': (t) => Math.sin((t * Math.PI) / 2),
  'sine.inOut': (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  'expo.in': (t) => (t === 0 ? 0 : 2 ** (10 * t - 10)),
  'expo.out': (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t)),
  'expo.inOut': (t) => (t === 0 || t === 1 ? t : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2),
};
for (const [name, p] of Object.entries(powers)) {
  EASE[`${name}.in`] = (t) => t ** p;
  EASE[`${name}.out`] = (t) => 1 - (1 - t) ** p;
  EASE[`${name}.inOut`] = (t) => (t < 0.5 ? 2 ** (p - 1) * t ** p : 1 - (-2 * t + 2) ** p / 2);
}
const easeOf = (e) => (typeof e === 'function' ? e : EASE[e || 'power1.out'] || EASE.none);

export const clamp = (min, max, v) => Math.min(max, Math.max(min, v));

// ---- reading and writing one property -------------------------------------------------------------------------

const TRANSFORM = ['x', 'y', 'xPercent', 'yPercent', 'rotate', 'scale', 'scaleX', 'scaleY'];
const IS_TRANSFORM = new Set(TRANSFORM);
const COLOR = new Set(['color', 'backgroundColor']);
const states = new WeakMap();
const stateOf = (el) => {
  let s = states.get(el);
  if (!s) states.set(el, (s = { x: 0, y: 0, xPercent: 0, yPercent: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }));
  return s;
};
const writeTransform = (el) => {
  const s = stateOf(el);
  let t = '';
  if (s.xPercent || s.yPercent) t += `translate(${s.xPercent}%, ${s.yPercent}%) `;
  if (s.x || s.y) t += `translate(${s.x}px, ${s.y}px) `;
  if (s.rotate) t += `rotate(${s.rotate}deg) `;
  const sx = s.scale * s.scaleX, sy = s.scale * s.scaleY;
  if (sx !== 1 || sy !== 1) t += `scale(${sx}, ${sy})`;
  el.style.transform = t.trim();
};

// a colour as [r, g, b, a], read through a 1×1 canvas so any CSS colour works
let colorCtx = null;
const colorCache = new Map();
export const parseColor = (str) => {
  if (colorCache.has(str)) return colorCache.get(str);
  colorCtx ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  colorCtx.clearRect(0, 0, 1, 1);
  colorCtx.fillStyle = '#000';
  colorCtx.fillStyle = str;
  colorCtx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = colorCtx.getImageData(0, 0, 1, 1).data;
  // getImageData gives straight (not premultiplied) values
  const out = [r, g, b, a / 255];
  colorCache.set(str, out);
  return out;
};
const cssColor = ([r, g, b, a]) => `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${+a.toFixed(3)})`;
const kebab = (name) => name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

const isEl = (t) => typeof Element !== 'undefined' && t instanceof Element;

export function getProp(t, name) {
  if (!isEl(t)) return t[name];
  if (IS_TRANSFORM.has(name)) return stateOf(t)[name];
  if (name === 'opacity' || name === 'autoAlpha') return t.style.opacity !== '' ? parseFloat(t.style.opacity) : parseFloat(getComputedStyle(t).opacity);
  if (COLOR.has(name)) return parseColor(getComputedStyle(t)[name]);
  if (name.startsWith('--')) return parseFloat(t.style.getPropertyValue(name)) || 0;
  return parseFloat(getComputedStyle(t)[name]) || 0;
}

export function setProp(t, name, v) {
  if (!isEl(t)) { t[name] = v; return; }
  if (IS_TRANSFORM.has(name)) { stateOf(t)[name] = v; writeTransform(t); return; }
  if (name === 'autoAlpha') { t.style.opacity = v; t.style.visibility = v <= 0 ? 'hidden' : 'inherit'; return; }
  if (COLOR.has(name)) { t.style[name] = Array.isArray(v) ? cssColor(v) : v; return; }
  if (name.startsWith('--')) { t.style.setProperty(name, v); return; }
  t.style[name] = typeof v === 'number' && name !== 'opacity' && name !== 'zIndex' ? `${v}px` : v;
}

/** Removes inline styles, as a comma list ('transform,opacity,color') or 'all'. */
export function clearProps(targets, list) {
  for (const t of toArray(targets)) {
    if (!isEl(t)) continue;
    if (list === 'all') { t.removeAttribute('style'); states.delete(t); continue; }
    for (const name of list.split(',').map((s) => s.trim())) {
      if (name === 'transform' || IS_TRANSFORM.has(name)) { states.delete(t); t.style.removeProperty('transform'); }
      else if (name === 'autoAlpha') { t.style.removeProperty('opacity'); t.style.removeProperty('visibility'); }
      else if (name.startsWith('--')) t.style.removeProperty(name);
      else t.style.removeProperty(kebab(name));
    }
  }
}

const toArray = (t) => (t == null ? [] : Array.isArray(t) || t instanceof NodeList ? [...t] : [t]);
const OPTIONS = new Set(['duration', 'ease', 'stagger', 'onStart', 'onUpdate', 'onComplete', 'yoyo', 'clearProps']);
const valueOf = (v) => (typeof v === 'function' ? v() : v);

/** Sets properties at once. */
export function set(targets, props) {
  for (const t of toArray(targets)) {
    for (const [k, v] of Object.entries(props)) if (k !== 'clearProps') setProp(t, k, valueOf(v));
    if (props.clearProps) clearProps(t, props.clearProps);
  }
}

// ---- the shared loop ------------------------------------------------------------------------------------------

const playing = new Set();
let frame = 0;
const loop = () => {
  frame = 0;
  const now = performance.now();
  for (const tl of [...playing]) tl.tick(now);
  if (playing.size) frame = requestAnimationFrame(loop);
};
const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };

// ---- the timeline ---------------------------------------------------------------------------------------------

export class Timeline {
  items = [];
  time = 0;
  isActive = false;
  sorted = true;
  seq = 0;

  constructor({ onUpdate, onComplete } = {}) {
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
  }

  get duration() {
    let end = 0;
    for (const it of this.items) end = Math.max(end, it.at + (it.dur || 0) * (it.yoyo ? 2 : 1));
    return end;
  }

  add(item, at) {
    item.at = at ?? this.duration;
    item.seq = this.seq++;
    this.items.push(item);
    this.sorted = false;
    // added while playing, at a time already passed: it runs on the next frame
    return this;
  }

  set(targets, props, at) { return this.add({ kind: 'set', targets: toArray(targets), props }, at); }
  call(fn, at) { return this.add({ kind: 'call', fn }, at); }

  to(targets, vars, at, from = null) {
    const list = toArray(targets);
    const props = {};
    for (const [k, v] of Object.entries(vars)) if (!OPTIONS.has(k)) props[k] = v;
    const base = at ?? this.duration;
    const stagger = vars.stagger || 0;
    list.forEach((t, i) => {
      this.add({
        kind: 'tween', target: t, props, from, dur: vars.duration ?? 0.5, ease: easeOf(vars.ease), yoyo: !!vars.yoyo,
        clear: vars.clearProps, onStart: i === 0 ? vars.onStart : null, onUpdate: vars.onUpdate,
        onComplete: i === list.length - 1 ? vars.onComplete : null,
      }, base + i * stagger);
    });
    return this;
  }

  /** Like to(), with the start values given; they are applied at once (before the tween starts). */
  fromTo(targets, from, vars, at) {
    const list = toArray(targets);
    const fromValues = {};
    for (const [k, v] of Object.entries(from)) fromValues[k] = valueOf(v);
    for (const t of list) for (const [k, v] of Object.entries(fromValues)) setProp(t, k, v);
    return this.to(list, vars, at, fromValues);
  }

  play() {
    this.isActive = true;
    this.t0 = performance.now();
    playing.add(this);
    this.render(0);
    if (this.isActive) wake();
    return this;
  }

  kill() {
    this.isActive = false;
    playing.delete(this);
    return this;
  }

  tick(now) { this.render((now - this.t0) / 1000); }

  render(time) {
    this.time = time;
    if (!this.sorted) { this.items.sort((a, b) => a.at - b.at || a.seq - b.seq); this.sorted = true; }
    let pending = false;
    // items may be added while this runs (a call that builds the next step): walk by index
    for (let i = 0; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.done) continue;
      if (it.at > time + 1e-9) { pending = true; break; }
      if (it.kind === 'set') { it.done = true; set(it.targets, it.props); continue; }
      if (it.kind === 'call') { it.done = true; it.fn(); if (!this.isActive) return; if (!this.sorted) { this.items.sort((a, b) => a.at - b.at || a.seq - b.seq); this.sorted = true; } continue; }
      // a tween
      if (!it.started) {
        it.started = true;
        it.to = {}; it.fromV = {};
        for (const [k, v] of Object.entries(it.props)) {
          const to = valueOf(v);
          it.to[k] = COLOR.has(k) ? parseColor(to) : to;
          it.fromV[k] = it.from && k in it.from ? (COLOR.has(k) ? parseColor(it.from[k]) : it.from[k]) : getProp(it.target, k);
        }
        it.onStart?.();
      }
      const total = it.dur * (it.yoyo ? 2 : 1);
      const q = time - it.at;
      let p = total > 0 ? clamp(0, 1, q / it.dur) : 1;
      if (it.yoyo) p = q < it.dur ? clamp(0, 1, q / it.dur) : clamp(0, 1, 2 - q / it.dur);
      const finished = q >= total;
      if (it.yoyo && finished) p = 0;
      const e = it.ease(p);
      for (const k in it.to) {
        const a = it.fromV[k], b = it.to[k];
        if (Array.isArray(a)) setProp(it.target, k, a.map((x, j) => x + (b[j] - x) * e));
        else if (typeof b === 'number') setProp(it.target, k, a + (b - a) * e);
        else if (finished) setProp(it.target, k, b);
      }
      it.onUpdate?.();
      if (finished) {
        it.done = true;
        if (it.clear) clearProps(it.target, it.clear);
        it.onComplete?.();
        if (!this.isActive) return;
      } else pending = true;
    }
    this.onUpdate?.();
    if (!pending && time >= this.duration) {
      this.kill();
      this.onComplete?.();
    }
  }
}

/** One tween on its own, played at once. */
export const tween = (targets, vars) => new Timeline({ onComplete: vars.onAllDone }).to(targets, vars, 0).play();
export const fromTo = (targets, from, vars) => new Timeline().fromTo(targets, from, vars, 0).play();
