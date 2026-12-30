// Fluid cursor trail: the pointer stirs a small 2D fluid and drops ink into it. The ink is a mask: inside it a
// looping colour video (or, until the video has a frame, a drawn swirl of the same colours) shows through, and the
// headline, re-drawn into a texture from its own layout, turns white there; at the thin edge of the ink a soft
// grey shadow is left on the light paper. The canvas sits over the section with normal blending.
//
// The solver is our own, written for this page in raw WebGL2, after the "Stable Fluids" method (Jos Stam, 1999):
// semi-Lagrangian advection, a Jacobi pressure solve that keeps the velocity free of divergence, and vorticity
// confinement to keep the small curls alive. Every frame, in this order:
//
//   1. splat     velocity += exp(−|d|² / RADIUS) · pointer move · FORCE,  ink += exp(−|d|² / RADIUS) · INK
//                (d = distance to the pointer ÷ (long side ÷ 1.6); one splat per frame)
//   2. curl      ω = ½ · ((vR.y − vL.y) − (vT.x − vB.x))
//   3. confine   v += dt · CURL · ω · (gy, −gx) / |g|,  g = (|ωR| − |ωL|, |ωT| − |ωB|)
//   4. diverge   div = ½ · ((vR.x − vL.x) + (vT.y − vB.y))      (walls reflect the normal component)
//   5. pressure  p ← p · PRESSURE_KEEP, then JACOBI times: p = (pL + pR + pT + pB − div) / 4
//   6. project   v −= ½ · (pR − pL, pT − pB)
//   7. advect    v(x) = v(x − dt · v / size) · VEL_KEEP^(dt·60)
//   8. advect    ink(x) = ink(x − dt · v · DYE_SPEED / size) · INK_KEEP^(dt·60)
//   9. draw      core = smoothstep around THRESHOLD (1 px), shadow = smoothstep(SHADOW_FROM, THRESHOLD) outside it;
//                colour = video (cover-fit to the section) mixed to white where the headline mask is
//
// Velocity is stored in CSS px per second, so the look does not depend on the grid size. The grids are capped
// (SIM_MAX cells and DYE_MAX texels on the long side) and nothing is drawn once the ink has settled
// (SETTLE_MS after the last splat): the loop stops and the video is paused; a new pointer move starts both again.
export const DEFAULTS = {
  SIM_MAX: 128,          // velocity / pressure grid, cells on the long side of the section
  DYE_MAX: 640,          // ink texture, texels on the long side
  DPR_MAX: 2,            // canvas pixel ratio cap
  JACOBI: 20,            // pressure iterations per frame
  PRESSURE_KEEP: 0.75,   // share of last frame's pressure used as the start of the solve
  CURL: 30,              // vorticity confinement strength (1/s)
  FORCE: 96,             // CSS px/s of fluid velocity per CSS px the pointer moved in one frame
  DYE_SPEED: 0.25,       // the ink moves at this share of the fluid velocity (a heavier ink than the water)
  RADIUS: 0.003,         // splat size: the Gaussian's |d|² scale, d in units of REF_LEN
  REF_DIV: 1.6,          // REF_LEN = long side of the section / REF_DIV (= the height of a 16:10 landscape section)
  INK: 5.2,              // ink added at the centre of a splat
  THRESHOLD: 1,          // ink above this is drawn
  VEL_KEEP: 0.95,        // velocity kept per 1/60 s
  INK_KEEP: 0.95,        // ink kept per 1/60 s
  DT_MAX: 1 / 60,        // s, step cap (a slow frame slows the fluid instead of making it unstable)
  SETTLE_MS: 1800,       // ms after the last splat when the ink is gone and the loop stops
  IDLE_FIRST: 2000,      // ms after start before the demonstration stroke (0 = never; never on a software renderer)
  IDLE_FPS: 30,          // frame rate cap while only the demonstration is drawing
  IDLE_STROKE: 2800,     // ms one demonstration stroke lasts
  IDLE_REST: 1700,       // ms between two strokes (the ink fades and the loop stops)
  IDLE_LOOP: 6000,       // ms the demonstration path takes for one full figure eight
  IDLE_X: 0.36,          // half width of the figure eight, share of the section width
  IDLE_Y: 0.26,          // half height, share of the section height
  REAL_MOVE: 120,        // px a mouse must travel from where it was first seen before it counts as real input
  SHADOW_FROM: 0.18,     // ink level where the grey edge shadow starts (it reaches full strength at THRESHOLD)
  SHADOW: 0.16,          // opacity of the grey edge shadow at its strongest
  SHADOW_TINT: [0.16, 0.18, 0.28], // colour of the shadow (a cool dark grey; on #f2f2f2 it reads #d5d6da)
  TEXT_DPR_MAX: 2,       // pixel ratio cap of the headline mask
  VIDEO_URL: '',         // looping colour video shown inside the ink ('' = the drawn swirl); <section data-fluid-video> overrides it
};

const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 outColor;
`;

const FRAG = {
  splat: `${HEAD}
uniform sampler2D uField;
uniform vec2 uPoint;      // uv of the pointer
uniform vec3 uValue;
uniform float uRadius;
uniform vec2 uScale;      // section size / REF_LEN (both axes in the same length unit)
void main() {
  vec2 d = (vUv - uPoint) * uScale;
  outColor = vec4(texture(uField, vUv).xyz + exp(-dot(d, d) / uRadius) * uValue, 1.0);
}`,
  advect: `${HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uSize;       // section size in CSS px
uniform float uDt;
uniform float uSpeed;
uniform float uKeep;
void main() {
  vec2 back = vUv - uDt * uSpeed * texture(uVelocity, vUv).xy / uSize;
  outColor = vec4(uKeep * texture(uSource, back).xyz, 1.0);
}`,
  curl: `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float l = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
  float r = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
  float b = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
  outColor = vec4(0.5 * ((r - l) - (t - b)), 0.0, 0.0, 1.0);
}`,
  confine: `${HEAD}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uStrength;
uniform float uDt;
void main() {
  float l = abs(texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x);
  float r = abs(texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x);
  float b = abs(texture(uCurl, vUv - vec2(0.0, uTexel.y)).x);
  float t = abs(texture(uCurl, vUv + vec2(0.0, uTexel.y)).x);
  float w = texture(uCurl, vUv).x;
  vec2 g = vec2(r - l, t - b);
  vec2 f = vec2(g.y, -g.x) / (length(g) + 1e-5) * uStrength * w;
  outColor = vec4(texture(uVelocity, vUv).xy + f * uDt, 0.0, 1.0);
}`,
  diverge: `${HEAD}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  vec2 c = texture(uVelocity, vUv).xy;
  vec2 lu = vUv - vec2(uTexel.x, 0.0), ru = vUv + vec2(uTexel.x, 0.0);
  vec2 bu = vUv - vec2(0.0, uTexel.y), tu = vUv + vec2(0.0, uTexel.y);
  float l = lu.x < 0.0 ? -c.x : texture(uVelocity, lu).x;
  float r = ru.x > 1.0 ? -c.x : texture(uVelocity, ru).x;
  float b = bu.y < 0.0 ? -c.y : texture(uVelocity, bu).y;
  float t = tu.y > 1.0 ? -c.y : texture(uVelocity, tu).y;
  outColor = vec4(0.5 * ((r - l) + (t - b)), 0.0, 0.0, 1.0);
}`,
  jacobi: `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
void main() {
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  outColor = vec4((l + r + b + t - texture(uDivergence, vUv).x) * 0.25, 0.0, 0.0, 1.0);
}`,
  project: `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
void main() {
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  outColor = vec4(texture(uVelocity, vUv).xy - 0.5 * vec2(r - l, t - b), 0.0, 1.0);
}`,
  scale: `${HEAD}
uniform sampler2D uField;
uniform float uKeep;
void main() { outColor = vec4(uKeep * texture(uField, vUv).xyz, 1.0); }`,
  draw: `${HEAD}
uniform sampler2D uInk;
uniform sampler2D uVideo;
uniform sampler2D uText;
uniform float uHasVideo;    // 1 once the video has a frame
uniform vec2 uCover;        // share of the video shown on each axis (object-fit: cover)
uniform float uTime;        // s, drives the drawn swirl
uniform float uThreshold;
uniform float uShadowFrom;
uniform float uShadow;
uniform vec3 uTint;

// the drawn swirl shown until the video has a frame: two warps of value noise mapped to the video's colours
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }
vec3 swirl(vec2 uv) {
  vec2 p = uv * vec2(3.2, 2.0);
  vec2 q = vec2(fbm(p + uTime * 0.05), fbm(p + 5.2 - uTime * 0.04));
  float n = fbm(p + 3.0 * q + uTime * 0.03);
  vec3 blue = vec3(0.10, 0.18, 0.95), magenta = vec3(0.90, 0.10, 0.55), orange = vec3(1.0, 0.48, 0.08), navy = vec3(0.05, 0.05, 0.30);
  vec3 c = mix(navy, blue, smoothstep(0.2, 0.5, n));
  c = mix(c, magenta, smoothstep(0.45, 0.65, n + 0.25 * q.x));
  return mix(c, orange, smoothstep(0.6, 0.8, n + 0.3 * q.y));
}

void main() {
  float d = texture(uInk, vUv).x;
  float w = max(fwidth(d), 1e-4);
  float core = smoothstep(uThreshold - w, uThreshold + w, d);
  float shade = smoothstep(uShadowFrom, uThreshold, d) * (1.0 - core) * uShadow;
  if (core + shade <= 0.0) { outColor = vec4(0.0); return; }
  vec2 tuv = vec2(vUv.x, 1.0 - vUv.y);                         // textures from the DOM are top-down
  vec3 col = uHasVideo > 0.5 ? texture(uVideo, 0.5 + (tuv - 0.5) * uCover).rgb : swirl(vUv);
  col = mix(col, vec3(1.0), texture(uText, tuv).a);            // the headline turns white inside the ink
  outColor = vec4(col * core + uTint * shade, core + shade);   // premultiplied
}`,
};

export function startFluid(section, options = {}) {
  const C = { ...DEFAULTS, ...options };
  const canvas = document.createElement('canvas');
  canvas.className = 'ft-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  if (!gl) throw new Error('no WebGL2');
  // a software renderer (SwiftShader, llvmpipe: no GPU) cannot afford the solver on its own: build nothing and
  // show no demonstration; the fluid starts on the first real pointer input. The library's flip-book recorder
  // (window.__vt, a frozen clock) runs as on a GPU.
  const vt = !!window.__vt;
  if (!vt && !options._wake) {
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
    if (/swiftshader|llvmpipe|software/i.test(name)) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      let started = null;
      const go = (e) => {
        if (e.type === 'pointermove' && e.pointerType === 'touch') return;
        off(); started = startFluid(section, { ...options, _wake: true, IDLE_FIRST: 0 });
      };
      const kinds = ['pointermove', 'pointerdown', 'touchstart'];
      const off = () => kinds.forEach((k) => removeEventListener(k, go));
      kinds.forEach((k) => addEventListener(k, go, { passive: true }));
      return { get idle() { return false; }, stop() { off(); started?.stop(); } };
    }
  }
  // float render targets: RGBA16F needs one of these two
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float render targets');
  gl.getExtension('OES_texture_float_linear');

  // --- programs ----------------------------------------------------------------------------------------------
  const compile = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const programs = {};
  for (const [name, src] of Object.entries(FRAG)) {
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, src)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name);
    }
    programs[name] = { p, u };
  }
  gl.bindVertexArray(gl.createVertexArray());
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);

  // --- render targets ----------------------------------------------------------------------------------------
  const target = (w, h) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('float target not renderable');
    return { tex, fb, w, h, free() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); } };
  };
  const pair = (w, h) => {
    const o = { read: target(w, h), write: target(w, h), w, h };
    o.swap = () => { [o.read, o.write] = [o.write, o.read]; };
    o.free = () => { o.read.free(); o.write.free(); };
    return o;
  };

  let W = 0, H = 0, sim, dye, vel, pres, div, curl, simTexel = [0, 0];
  const grid = (max) => (W >= H ? [max, Math.max(1, Math.round(max * H / W))] : [Math.max(1, Math.round(max * W / H)), max]);
  const allocate = () => {
    for (const t of [vel, pres, div, curl, dye]) t?.free();
    const [sw, sh] = grid(C.SIM_MAX), [dw, dh] = grid(C.DYE_MAX);
    sim = [sw, sh]; simTexel = [1 / sw, 1 / sh];
    vel = pair(sw, sh); pres = pair(sw, sh); div = target(sw, sh); curl = target(sw, sh); dye = pair(dw, dh);
    clearAll();
  };
  const clearAll = () => {
    gl.clearColor(0, 0, 0, 0);
    for (const t of [vel.read, vel.write, pres.read, pres.write, div, curl, dye.read, dye.write]) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.clear(gl.COLOR_BUFFER_BIT); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT);
  };

  // one full-screen pass: bind textures to units in the order given, set uniforms, draw into `out` (null = canvas)
  const pass = (name, out, textures, uniforms = {}) => {
    const { p, u } = programs[name];
    gl.useProgram(p);
    let unit = 0;
    for (const [k, tex] of Object.entries(textures)) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u[k], unit++); }
    for (const [k, v] of Object.entries(uniforms)) {
      if (!u[k]) continue;
      if (typeof v === 'number') gl.uniform1f(u[k], v);
      else if (v.length === 2) gl.uniform2f(u[k], v[0], v[1]);
      else gl.uniform3f(u[k], v[0], v[1], v[2]);
    }
    if (out) { gl.bindFramebuffer(gl.FRAMEBUFFER, out.fb); gl.viewport(0, 0, out.w, out.h); }
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const splat = (x, y, vx, vy) => {
    const L = Math.max(W, H) / C.REF_DIV;   // 900 px at 1440 wide, 527 px at 844 tall
    const common = { uPoint: [x, y], uRadius: C.RADIUS, uScale: [W / L, H / L] };
    pass('splat', vel.write, { uField: vel.read.tex }, { ...common, uValue: [vx, vy, 0] }); vel.swap();
    pass('splat', dye.write, { uField: dye.read.tex }, { ...common, uValue: [C.INK, 0, 0] }); dye.swap();
  };

  const step = (dt) => {
    const k60 = dt * 60;
    pass('curl', curl, { uVelocity: vel.read.tex }, { uTexel: simTexel });
    pass('confine', vel.write, { uVelocity: vel.read.tex, uCurl: curl.tex }, { uTexel: simTexel, uStrength: C.CURL, uDt: dt }); vel.swap();
    pass('diverge', div, { uVelocity: vel.read.tex }, { uTexel: simTexel });
    pass('scale', pres.write, { uField: pres.read.tex }, { uKeep: C.PRESSURE_KEEP }); pres.swap();
    for (let i = 0; i < C.JACOBI; i++) { pass('jacobi', pres.write, { uPressure: pres.read.tex, uDivergence: div.tex }, { uTexel: simTexel }); pres.swap(); }
    pass('project', vel.write, { uPressure: pres.read.tex, uVelocity: vel.read.tex }, { uTexel: simTexel }); vel.swap();
    pass('advect', vel.write, { uVelocity: vel.read.tex, uSource: vel.read.tex }, { uSize: [W, H], uDt: dt, uSpeed: 1, uKeep: C.VEL_KEEP ** k60 }); vel.swap();
    pass('advect', dye.write, { uVelocity: vel.read.tex, uSource: dye.read.tex }, { uSize: [W, H], uDt: dt, uSpeed: C.DYE_SPEED, uKeep: C.INK_KEEP ** k60 }); dye.swap();
  };
  // --- the picture inside the ink: a looping video texture, and the headline mask -----------------------------
  const plainTex = () => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return t;
  };
  const videoTex = plainTex(), textTex = plainTex();
  const videoSrc = section.dataset.fluidVideo || C.VIDEO_URL;
  const video = document.createElement('video');
  let videoReady = false, videoFresh = false, videoWanted = false;
  if (videoSrc) {
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous' });
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    const onFrame = () => { videoFresh = true; video.requestVideoFrameCallback(onFrame); };
    if ('requestVideoFrameCallback' in video) video.requestVideoFrameCallback(onFrame);
    video.addEventListener('loadeddata', () => { videoReady = true; videoFresh = true; });
    video.src = videoSrc;
  }
  const playVideo = (on) => {
    videoWanted = on;
    if (!videoSrc) return;
    if (on && video.paused) video.play().catch(() => {});
    else if (!on && !video.paused) video.pause();
  };
  const uploadVideo = () => {
    if (!videoReady || video.readyState < 2) return;
    if ('requestVideoFrameCallback' in video && !videoFresh) return;   // no new frame since the last upload
    videoFresh = false;
    gl.bindTexture(gl.TEXTURE_2D, videoTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
  };
  const cover = () => {
    const va = (video.videoWidth || 16) / (video.videoHeight || 9), sa = W / H;
    return sa > va ? [1, va / sa] : [sa / va, 1];
  };

  // the headline is drawn glyph by glyph into a 2D canvas at the places its own layout gives (Range boxes), in
  // white, so it can turn white inside the ink while the DOM text stays black outside it
  const textCanvas = document.createElement('canvas');
  const tctx = textCanvas.getContext('2d');
  const paintText = () => {
    const box = section.getBoundingClientRect();
    const k = Math.min(devicePixelRatio || 1, C.TEXT_DPR_MAX);
    textCanvas.width = Math.max(1, Math.round(box.width * k)); textCanvas.height = Math.max(1, Math.round(box.height * k));
    tctx.setTransform(k, 0, 0, k, 0, 0); tctx.clearRect(0, 0, box.width, box.height);
    tctx.fillStyle = '#fff'; tctx.textBaseline = 'alphabetic';
    const range = document.createRange();
    for (const el of section.querySelectorAll('[data-fluid-text]')) {
      const cs = getComputedStyle(el);
      tctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = tctx.measureText('H'), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      const upper = cs.textTransform === 'uppercase';
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.nodeValue;
        for (let i = 0; i < text.length; i++) {
          const ch = upper ? text[i].toUpperCase() : text[i];
          if (ch.trim() === '') continue;
          range.setStart(node, i); range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (!r.width) continue;
          tctx.fillText(ch, r.left - box.left, r.top - box.top + (r.height - (asc + desc)) / 2 + asc);
        }
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
  };

  const t0 = performance.now();
  const draw = (now) => {
    uploadVideo();
    pass('draw', null, { uInk: dye.read.tex, uVideo: videoTex, uText: textTex }, {
      uHasVideo: videoReady ? 1 : 0, uCover: cover(), uTime: (now - t0) / 1000,
      uThreshold: C.THRESHOLD, uShadowFrom: C.SHADOW_FROM, uShadow: C.SHADOW, uTint: C.SHADOW_TINT,
    });
  };

  // --- size --------------------------------------------------------------------------------------------------
  let rect = section.getBoundingClientRect();
  const resize = () => {
    rect = section.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, C.DPR_MAX);
    const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    if (w !== W || h !== H) { W = w; H = h; allocate(); }
    if (typeof paintText === 'function') paintText();
  };
  section.appendChild(canvas);
  resize();
  // the headline mask must use the same font as the page: draw it again whenever a web font finishes loading
  const onFonts = () => paintText();
  document.fonts?.addEventListener?.('loadingdone', onFonts);
  document.fonts?.ready.then(onFonts);

  // --- pointer -----------------------------------------------------------------------------------------------
  // moves are summed per frame; one splat per frame at the latest point, velocity = summed move · FORCE
  const ptr = { x: 0, y: 0, dx: 0, dy: 0, has: false, moved: false };
  const feed = (cx, cy, fresh) => {
    if (fresh || !ptr.has) { ptr.x = cx; ptr.y = cy; ptr.has = true; return; }
    ptr.dx += cx - ptr.x; ptr.dy += cy - ptr.y; ptr.x = cx; ptr.y = cy; ptr.moved = true;
    wake();
  };

  // --- loop: runs only while there is ink to move -----------------------------------------------------------
  let raf = 0, last = 0, lastSplat = -Infinity, inView = true, alive = true;
  const tick = (now) => {
    raf = 0;
    // while only the demonstration draws, hold the frame rate at IDLE_FPS (a longer step keeps its speed)
    const demoOnly = idleOn && !vt;
    if (demoOnly && now - last < 1000 / C.IDLE_FPS - 2) { raf = requestAnimationFrame(tick); return; }
    const dt = Math.min(Math.max((now - last) / 1000, 0), demoOnly ? 1 / C.IDLE_FPS : C.DT_MAX);
    last = now;
    idleFrame(now);
    if (ptr.moved) {
      rect = section.getBoundingClientRect();
      const x = (ptr.x - rect.left) / rect.width, y = 1 - (ptr.y - rect.top) / rect.height;
      if (x >= -0.05 && x <= 1.05 && y >= -0.05 && y <= 1.05) { splat(x, y, ptr.dx * C.FORCE, -ptr.dy * C.FORCE); lastSplat = now; }
      ptr.dx = ptr.dy = 0; ptr.moved = false;
    }
    if (now - lastSplat > C.SETTLE_MS && !idleDrawing) { cancelAnimationFrame(raf); raf = 0; clearAll(); playVideo(false); return; }   // settled: stop drawing and decoding
    step(dt);
    draw(now);
    if (!raf && alive && inView && !document.hidden) raf = requestAnimationFrame(tick);   // feed() may have queued it already
    if (!raf) playVideo(false);   // off screen or hidden: the video waits too
  };
  const wake = () => {
    if (raf || !alive || !inView || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
    playVideo(true);
  };

  // --- demonstration: a figure eight drawn in strokes until the first real input -----------------------------
  let idleOn = C.IDLE_FIRST > 0, idleDrawing = false, idleT = 0, idleFrom = 0, idleTimer = 0;
  const idlePoint = (t) => {
    const a = (t / C.IDLE_LOOP) * Math.PI * 2;
    return [rect.left + rect.width * (0.5 + C.IDLE_X * Math.sin(a)), rect.top + rect.height * (0.5 + C.IDLE_Y * Math.sin(2 * a))];
  };
  const idleStroke = () => {
    if (!idleOn) return;
    if (!inView || document.hidden) { idleTimer = setTimeout(idleStroke, 400); return; }
    idleDrawing = true; idleFrom = performance.now();
    const [x, y] = idlePoint(idleT); feed(x, y, true);
    wake();
  };
  const idleFrame = (now) => {
    if (!idleOn || !idleDrawing) return;
    const s = now - idleFrom;
    const [x, y] = idlePoint(idleT + Math.min(s, C.IDLE_STROKE));
    feed(x, y, false);
    if (s >= C.IDLE_STROKE) { idleDrawing = false; idleT += C.IDLE_STROKE; idleTimer = setTimeout(idleStroke, C.IDLE_REST); }
  };
  if (idleOn) idleTimer = setTimeout(idleStroke, C.IDLE_FIRST);
  const stopIdle = () => {
    if (!idleOn) return;
    idleOn = false; idleDrawing = false; clearTimeout(idleTimer);
    ptr.has = false;   // the next real move starts a fresh stroke instead of jumping from the demo point
  };

  // mouse / pen: every move stirs the ink; it ends the demonstration only after REAL_MOVE px from where the
  // mouse was first seen (recorders jitter the mouse), or on any press, wheel, key or focus
  let home = null;
  const onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (idleOn) {
      if (!home) home = [e.clientX, e.clientY];
      if (Math.hypot(e.clientX - home[0], e.clientY - home[1]) >= C.REAL_MOVE) stopIdle();
      else return;   // a resting or jittering mouse does not draw over the demonstration
    }
    feed(e.clientX, e.clientY, false);
  };
  const onDown = () => stopIdle();
  // touch: touch events keep coming while the browser pans (pointer events would be cancelled)
  const onTouchStart = (e) => { stopIdle(); const t = e.touches[0]; if (t) feed(t.clientX, t.clientY, true); };
  const onTouchMove = (e) => { const t = e.touches[0]; if (t) feed(t.clientX, t.clientY, false); };
  addEventListener('pointermove', onPointerMove, { passive: true });
  addEventListener('pointerdown', onDown, { passive: true });
  addEventListener('wheel', onDown, { passive: true });
  addEventListener('keydown', onDown);
  section.addEventListener('focusin', onDown);
  section.addEventListener('touchstart', onTouchStart, { passive: true });
  section.addEventListener('touchmove', onTouchMove, { passive: true });

  const ro = new ResizeObserver(() => { resize(); wake(); });
  ro.observe(section);
  const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) wake(); }, { threshold: 0 });
  io.observe(section);
  const onVis = () => { if (!document.hidden) wake(); };
  document.addEventListener('visibilitychange', onVis);
  const onLost = (e) => { e.preventDefault(); alive = false; canvas.remove(); };
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    get idle() { return idleOn; },
    stop() {
      alive = false; stopIdle(); cancelAnimationFrame(raf); raf = 0;
      removeEventListener('pointermove', onPointerMove); removeEventListener('pointerdown', onDown);
      removeEventListener('wheel', onDown); removeEventListener('keydown', onDown);
      section.removeEventListener('focusin', onDown); section.removeEventListener('touchstart', onTouchStart);
      section.removeEventListener('touchmove', onTouchMove); document.removeEventListener('visibilitychange', onVis);
      document.fonts?.removeEventListener?.('loadingdone', onFonts); video.pause(); video.removeAttribute('src'); video.load();
      ro.disconnect(); io.disconnect(); canvas.remove();
    },
  };
}
