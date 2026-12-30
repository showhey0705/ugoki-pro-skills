// The WebGL2 renderer behind No.16 to No.19 (Filament, Photocopy, Photon, Caustics). The DOM text keeps the layout
// and is what screen readers read. While an effect plays, the DOM letters turn transparent and a canvas over them
// shows the same letters, drawn by the effect's fragment shader. The last frame is the plain letters; the page text
// then comes back under it and the canvas fades out over it. WebGL runs only while a block plays: nothing is drawn
// when it stands still, and sleep() (called when the block leaves the screen) gives the context back.
//
// The shader reads one texture, as large as the canvas, one texel per pixel:
// R  the letters, as the page draws them
// G  the letters blurred (0 for an effect that sets no blur)
// B  when the nearest letter starts, as a share of uMaxDelay
// A  the nearest letter's random seed, 1/255 to 1; 0 where no letter is near. With smoothStart (em), the letters'
//    starts blurred over that distance instead, 1/255 to 1 for 0 to uMaxDelay.
// After Codrops TextCharacterAnimations (MIT) js/variations/glText.js. Needs: split.js, timeline.js.

import { splitBlock, getBaseline, addStyle } from './split.js';
import { Timeline, set, clearProps } from './timeline.js';

export const settings = {
  letter: 0.035, // seconds between the starts of two letters
  line: 0.25, // seconds of pause before each new line; with overlap, seconds between the starts of two lines
  overlap: false,
  pad: '0.6em', // how far the canvas reaches past the text on every side
  maxPixelRatio: 2, // the canvas never draws at more device pixels per CSS pixel than this
  hold: 0.05, // seconds the last frame is held
  handover: 0.8, // seconds the canvas takes to fade out over the page text at the end
  live: 8, // the most WebGL canvases kept at once; the one used longest ago gives up its WebGL first
  still: 800, // ms the page must have been still before WebGL is started ahead of play
  edge: 2.4, // a curve on the letters' edges that brings the canvas letters to the page's weight
};

addStyle('gl', `
.gl-host { position: relative; }
.gl-host.is-masked [data-line] { color: transparent; }
.gl-host .gl-text { position: absolute; pointer-events: none; display: none; }
.gl-host .gl-text.is-visible { display: block; }
`);

const live = new Set();

const VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vec2 position = vec2(float((gl_VertexID & 1) << 2) - 1.0, float((gl_VertexID & 2) << 1) - 1.0);
  vUv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const PRELUDE = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uTexture;
uniform float uTime;       // seconds since play
uniform float uDuration;   // seconds one letter takes
uniform float uMaxDelay;   // seconds until the last letter starts
uniform vec2 uResolution;  // the canvas in device pixels
uniform float uPixelRatio; // device pixels per CSS pixel
uniform float uFontSize;   // the text's font size, CSS px
uniform vec4 uColor;       // the text colour, 0 to 1
in vec2 vUv;
out vec4 fragColor;
vec4 texel() { return texelFetch(uTexture, ivec2(int(gl_FragCoord.x), int(uResolution.y - gl_FragCoord.y)), 0); }
vec4 texelAt(vec2 offset) { return texture(uTexture, vUv + offset * uPixelRatio / uResolution); }
vec2 pixel() { return vUv * uResolution / uPixelRatio; }
vec4 texelNearby(vec2 offset) {
  vec2 at = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) + offset * uPixelRatio;
  return texelFetch(uTexture, clamp(ivec2(floor(at)), ivec2(0), ivec2(uResolution) - 1), 0);
}
bool hasLetter(vec4 t) { return t.a > 0.0; }
float letterStart(vec4 t) { return t.b * uMaxDelay; }
float letterSeed(vec4 t) { return (t.a * 255.0 - 1.0) / 254.0; }
float nearbyStart(vec4 t) { return (t.a * 255.0 - 1.0) / 254.0 * uMaxDelay; }
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
vec4 paint(float alpha) { alpha = clamp(alpha, 0.0, 1.0); return vec4(uColor.rgb * alpha, alpha); }
`;

const fract = (x) => x - Math.floor(x);

const createProgram = (gl, vs, fs) => {
  const program = gl.createProgram();
  const shaders = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
    return s;
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('gl-text:', gl.getProgramInfoLog(program), ...shaders.map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  return program;
};

// ---- the texture, worked out in a worker (these functions are also sent to it as text) -------------------------

function boxBlur(source, target, length, count, step, lineStep, radius) {
  const scale = 1 / (2 * radius + 1);
  for (let line = 0; line < count; line++) {
    const start = line * lineStep;
    let sum = 0;
    for (let i = 0; i <= radius && i < length; i++) sum += source[start + i * step];
    for (let i = 0; i < length; i++) {
      target[start + i * step] = sum * scale;
      if (i + radius + 1 < length) sum += source[start + (i + radius + 1) * step];
      if (i - radius >= 0) sum -= source[start + (i - radius) * step];
    }
  }
}

// three box blurs each way, close to a gaussian of this standard deviation (px)
function blur(values, width, height, spread) {
  const radius = Math.max(1, Math.round((Math.sqrt(1 + 4 * spread * spread) - 1) / 2));
  const source = Float32Array.from(values);
  const target = new Float32Array(values.length);
  for (let pass = 0; pass < 3; pass++) {
    boxBlur(source, target, width, height, 1, width, radius);
    boxBlur(target, source, height, width, width, 1, radius);
  }
  return source;
}

// for every pixel, the letter whose drawn shape is nearest, up to reach px away; -1 farther out
function findOwners(coverage, boxes, width, height, reach) {
  const count = width * height;
  const inBox = new Int16Array(count).fill(-1);
  boxes.forEach(([x0, y0, x1, y1], index) => {
    for (let y = Math.max(0, y0); y < Math.min(height, y1); y++) inBox.fill(index, y * width + Math.max(0, x0), y * width + Math.min(width, x1));
  });
  const owners = new Int16Array(count).fill(-1);
  const distance = new Uint16Array(count);
  const queue = new Int32Array(count);
  let head = 0, tail = 0;
  for (let i = 0; i < count; i++) if (coverage[i] >= 0.25 && inBox[i] >= 0) { owners[i] = inBox[i]; queue[tail++] = i; }
  const claim = (from, to) => { if (owners[to] !== -1) return; owners[to] = owners[from]; distance[to] = distance[from] + 1; queue[tail++] = to; };
  while (head < tail) {
    const i = queue[head++];
    if (distance[i] >= reach) continue;
    const x = i % width;
    if (x > 0) claim(i, i - 1);
    if (x < width - 1) claim(i, i + 1);
    if (i >= width) claim(i, i - width);
    if (i < count - width) claim(i, i + width);
  }
  return owners;
}

// every pixel's letter start, blurred across the letters around it
function smoothStarts(owners, delays, width, height, spread) {
  const count = width * height;
  const weight = new Float32Array(count);
  const start = new Float32Array(count);
  for (let i = 0; i < count; i++) { if (owners[i] < 0) continue; weight[i] = 1; start[i] = delays[owners[i]]; }
  const weights = blur(weight, width, height, spread);
  const starts = blur(start, width, height, spread);
  for (let i = 0; i < count; i++) starts[i] = weights[i] > 0 ? starts[i] / weights[i] : 0;
  return starts;
}

function computeTexture({ pixels, width, height, boxes, reach, spread, smooth, delays, seeds, maxDelay, edge }) {
  const count = width * height;
  const coverage = new Float32Array(count);
  for (let i = 0; i < count; i++) coverage[i] = pixels[i * 4 + 3] / 255;
  const owners = findOwners(coverage, boxes, width, height, reach);
  const greens = spread > 0 ? blur(coverage, width, height, spread) : new Float32Array(count);
  const nearby = smooth ? smoothStarts(owners, delays, width, height, smooth) : null;
  const starts = delays.map((d) => (maxDelay ? Math.round((d / maxDelay) * 255) : 0));
  const data = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) {
    const owner = owners[i];
    data[i * 4] = Math.round(255 * Math.pow(coverage[i], edge));
    data[i * 4 + 1] = Math.min(255, Math.round(greens[i] * 255));
    if (owner >= 0) {
      data[i * 4 + 2] = starts[owner];
      data[i * 4 + 3] = nearby ? 1 + Math.round((maxDelay ? nearby[i] / maxDelay : 0) * 254) : seeds[owner];
    }
  }
  return data;
}

const WORKER_SOURCE = `${[boxBlur, blur, findOwners, smoothStarts, computeTexture].map((fn) => fn.toString()).join('\n')}
onmessage = ({ data: { id, job } }) => { const data = computeTexture(job); postMessage({ id, data }, [data.buffer]); };`;

let worker;
const jobs = new Map();
let jobCount = 0;
const getWorker = () => {
  if (worker !== undefined) return worker;
  try {
    worker = new Worker(URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' })));
    worker.onmessage = ({ data: { id, data } }) => { jobs.get(id)?.(data); jobs.delete(id); };
    worker.onerror = () => { worker = null; jobs.forEach((r) => r(null)); jobs.clear(); };
  } catch { worker = null; }
  return worker;
};
const runJob = (job) => {
  if (!getWorker()) return Promise.resolve(computeTexture(job));
  return new Promise((resolve) => { const id = jobCount++; jobs.set(id, resolve); worker.postMessage({ id, job }, [job.pixels.buffer]); });
};

// starting WebGL can hold the page up while the shader compiles, so it is started ahead of play only once the
// page has been still for a moment and the browser is idle
let lastScroll = -Infinity;
addEventListener('scroll', () => (lastScroll = performance.now()), { passive: true });
const whenStill = (cb) => {
  const wait = settings.still - (performance.now() - lastScroll);
  if (wait > 0) { setTimeout(() => whenStill(cb), wait); return; }
  if (!window.requestIdleCallback) { cb(); return; }
  requestIdleCallback(() => (performance.now() - lastScroll < settings.still ? whenStill(cb) : cb()), { timeout: 2000 });
};
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export class GLText {
  lines = [];
  handover = { canvas: 1 };
  letters = [];
  maxDelay = 0;
  gl = null;
  uniforms = {};
  maxTextureSize = null;
  built = null;
  building = null;
  waiting = false;
  textAlpha = 1;
  clock = { time: 0 };
  timeline = null;
  onend = null;

  constructor(el, { fragment, duration, blur = 0, letter = settings.letter, line = settings.line, overlap = settings.overlap, pad = settings.pad, smoothStart = 0 }) {
    this.el = el;
    el.classList.add('gl-host');
    this.fragment = fragment;
    this.duration = duration;
    this.blur = blur;
    this.smoothStart = smoothStart;
    this.timing = { letter, line, overlap };
    this.pad = Array.isArray(pad) ? pad : [pad, pad];
    this.split();
    this.canvas = this.createCanvas();
    el.append(this.canvas);
    this.ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!reducedMotion.matches) this.build();
    this.reset();
  }

  createCanvas() {
    const canvas = document.createElement('canvas');
    canvas.className = 'gl-text';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
      if (canvas !== this.canvas) return;
      live.delete(this);
      this.gl = null;
      if (this.timeline?.isActive) this.show();
    });
    return canvas;
  }

  // WebGL for this block: kept if it still has it, otherwise started on a fresh canvas
  acquire() {
    if (this.gl && !this.gl.isContextLost()) { live.delete(this); live.add(this); return true; }
    const canvas = this.createCanvas();
    this.canvas.replaceWith(canvas);
    this.canvas = canvas;
    this.setUp();
    if (!this.gl) return false;
    this.maxTextureSize = this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE);
    this.draw();
    live.add(this);
    for (const other of live) {
      if (live.size <= settings.live) break;
      if (other !== this && !other.timeline?.isActive) other.release();
    }
    return true;
  }

  release() {
    live.delete(this);
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
    this.gl = null;
  }

  // gone from the screen: WebGL is given back; the texture stays for the next play
  sleep() { if (!this.timeline?.isActive) this.release(); }

  split() {
    const { letter, line, overlap } = this.timing;
    let time = 0, lineStart = 0;
    splitBlock(this.el).forEach((l, i) => {
      if (i > 0) time = overlap ? lineStart + line : time + line;
      lineStart = time;
      l.chars.forEach(() => { this.letters.push({ delay: time, seed: Math.random() }); time += letter; });
      this.lines.push({ el: l.el, chars: l.chars });
    });
    this.maxDelay = this.letters.reduce((m, { delay }) => Math.max(m, delay), 0);
  }

  setUp() {
    this.gl = null;
    const gl = this.canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl || gl.isContextLost()) return;
    const program = createProgram(gl, VERTEX, PRELUDE + this.fragment);
    if (!program) return;
    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    for (const name of ['uTexture', 'uTime', 'uDuration', 'uMaxDelay', 'uResolution', 'uPixelRatio', 'uFontSize', 'uColor']) this.uniforms[name] = gl.getUniformLocation(program, name);
    gl.uniform1i(this.uniforms.uTexture, 0);
    gl.uniform1f(this.uniforms.uDuration, this.duration);
    gl.uniform1f(this.uniforms.uMaxDelay, this.maxDelay);
    this.gl = gl;
  }

  // fits the canvas to the text and sends the letters to the shader
  draw() {
    const gl = this.gl;
    if (!gl) return;
    const { data, width, height, left, top, pixelRatio, fontSize, color } = this.build();
    if (!data) return;
    const c = this.canvas;
    c.width = width;
    c.height = height;
    Object.assign(c.style, { left: `${left}px`, top: `${top}px`, width: `${width / pixelRatio}px`, height: `${height / pixelRatio}px` });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.viewport(0, 0, width, height);
    gl.uniform2f(this.uniforms.uResolution, width, height);
    gl.uniform1f(this.uniforms.uPixelRatio, pixelRatio);
    gl.uniform1f(this.uniforms.uFontSize, fontSize);
    gl.uniform4f(this.uniforms.uColor, color[0] / 255, color[1] / 255, color[2] / 255, color[3] / 255);
    this.textAlpha = color[3] / 255;
  }

  // draws the letters in a 2D canvas where the page draws them and has their texture worked out; kept until the
  // text's size or place changes (the colour is read fresh every time)
  build() {
    const el = this.el;
    const ctx = this.ctx;
    const style = getComputedStyle(el);
    const em = parseFloat(style.fontSize);
    const [padX, padY] = this.pad.map((v) => (typeof v === 'string' ? parseFloat(v) * em : v));
    const box = el.getBoundingClientRect();
    const maxSize = this.maxTextureSize ?? 4096;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, settings.maxPixelRatio, maxSize / (box.width + 2 * padX + 2), maxSize / (box.height + 2 * padY + 2));
    const left = -padX - fract((box.left - padX) * pixelRatio) / pixelRatio;
    const top = -padY;
    const width = Math.ceil((box.width + padX - left) * pixelRatio);
    const height = Math.ceil((box.height + 2 * padY) * pixelRatio);
    if (width < 1 || height < 1) return {};
    ctx.canvas.width = 1;
    ctx.canvas.height = 1;
    ctx.fillStyle = style.color;
    ctx.fillRect(0, 0, 1, 1);
    const color = ctx.getImageData(0, 0, 1, 1).data;
    const fonts = this.lines.map((l) => getComputedStyle(l.el).font).join();
    const key = [width, height, left, top, pixelRatio, fonts].join();
    if (this.built?.key === key) return { ...this.built, color };
    if (this.building === key) return {};
    ctx.canvas.width = width;
    ctx.canvas.height = height;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, -left * pixelRatio, -top * pixelRatio);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    const boxes = [];
    for (const l of this.lines) {
      const s = getComputedStyle(l.el);
      ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const baseline = getBaseline(l.chars[0]);
      for (const c of l.chars) {
        const r = c.getBoundingClientRect();
        const x = r.left - box.left, y = r.top - box.top;
        ctx.fillText(c.textContent, x, y + baseline);
        boxes.push([Math.floor((x - left) * pixelRatio), Math.floor((y - top) * pixelRatio), Math.ceil((x + r.width - left) * pixelRatio), Math.ceil((y + r.height - top) * pixelRatio)]);
      }
    }
    this.building = key;
    runJob({
      pixels: ctx.getImageData(0, 0, width, height).data, width, height, boxes,
      reach: Math.round(Math.max(padX, padY) * pixelRatio), spread: this.blur * em * pixelRatio, smooth: this.smoothStart * em * pixelRatio,
      delays: this.letters.map((l) => l.delay), seeds: this.letters.map((l) => 1 + Math.floor(l.seed * 254)), maxDelay: this.maxDelay, edge: settings.edge,
    }).then((data) => {
      if (this.building !== key) return;
      this.building = null;
      if (!data) { if (this.waiting) this.show(); return; }
      this.built = { key, data, width, height, left, top, pixelRatio, fontSize: em };
      this.onBuilt();
    });
    return {};
  }

  onBuilt() {
    if (this.gl) { this.draw(); if (this.timeline?.isActive) this.render(); }
    if (this.waiting) { this.play(); return; }
    if (!this.gl && !reducedMotion.matches) whenStill(() => { if (!this.gl && this.built && this.near()) this.acquire(); });
  }

  // within a screen of the viewport
  near() { const r = this.el.getBoundingClientRect(); return r.bottom > -innerHeight && r.top < innerHeight * 2; }

  render() {
    this.gl.uniform1f(this.uniforms.uTime, this.clock.time);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }

  play() {
    this.reset();
    if (!this.build().data) { this.waiting = true; return; }
    if (!this.acquire()) { this.show(); this.onend?.(); return; }
    const total = this.maxDelay + this.duration + settings.hold;
    this.canvas.classList.add('is-visible');
    this.render();
    this.timeline = new Timeline({ onComplete: () => { this.show(); this.onend?.(); } })
      .to(this.clock, { time: total, duration: total, ease: 'none', onUpdate: () => this.gl && this.render() }, 0)
      // the page text comes back under the last frame as the canvas fades out over it, at rates that keep the two
      // together exactly as bright as the text
      .call(() => { set(this.lineEls(), { opacity: 0 }); this.el.classList.remove('is-masked'); }, total)
      .to(this.handover, { canvas: 0, duration: settings.handover, ease: 'power1.inOut', onUpdate: () => this.blend() }, total)
      .play();
  }

  lineEls() { return this.lines.map((l) => l.el); }

  // canvas at opacity c over page text at opacity d, both at alpha a: a·c + a·d·(1 − a·c) = a when d = (1 − c) / (1 − a·c)
  blend() {
    const c = this.handover.canvas;
    const a = this.textAlpha ?? 1;
    this.canvas.style.opacity = c;
    set(this.lineEls(), { opacity: a * c >= 1 ? 1 : (1 - c) / (1 - a * c) });
  }

  reset() {
    this.show();
    this.clock.time = 0;
    this.handover.canvas = 1;
    this.el.classList.add('is-masked');
  }

  show() {
    this.timeline?.kill();
    this.waiting = false;
    this.el.classList.remove('is-masked');
    this.canvas.classList.remove('is-visible');
    this.canvas.style.removeProperty('opacity');
    clearProps(this.lineEls(), 'opacity');
  }

  refresh() { this.draw(); if (this.timeline?.isActive && this.gl) this.render(); }
}
