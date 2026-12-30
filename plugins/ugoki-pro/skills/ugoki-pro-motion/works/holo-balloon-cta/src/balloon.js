// The balloon button: a box of cloth (cloth.js) dropped onto a dark glossy floor and drawn with three.js.
// Inspired by "Balloon Button" by Joshua Guo on Codrops (https://github.com/codrops/BalloonButton, MIT): same camera,
// floor, light and 6 s once-only clip that replays on click. Own code: the cloth runs live here instead of a Blender
// bake, the studio light is made of glowing panels, and the "holo" look adds a thin-film shimmer.
import * as THREE from './vendor/three/build/three.module.min.js';
import { createCloth } from './cloth.js';

export const LOOKS = {
  // the demo as it is (used to check the cloth and the camera against it)
  demo: {
    fit: false,
    FOV: 18, CAM: [-8, 30, 20],
    LABEL: { text: 'Get started', font: '500 {px}px "Helvetica Neue", Helvetica, Arial, sans-serif', bg: '#cc0000', ink: '#ffffff', width: 0.5, y: 0.42 },
    MAT: { metalness: 1, roughness: 0.3, clearcoat: 0.2, clearcoatRoughness: 0.2 },
    GROUND: { color: '#1e1818', metalness: 0.2, roughness: 0.2, opacity: 0.9, env: 0.4 },
    SHADOW: 0.5,
    ENV: 'studio',
    holo: false,
    orbit: true,
  },
  // the CTA: pearl foil with a thin-film shimmer
  holo: {
    fit: true,
    FOV: 18, CAM: [-8, 30, 20],
    LABEL: { text: 'お取り寄せする', font: '500 {px}px "Zen Kaku Gothic New", "Hiragino Sans", sans-serif', bg: '#f4f2fb', ink: '#3a2c7a', width: 0.52, y: 0.47 },
    MAT: { metalness: 0.9, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.07, iridescence: 1, iridescenceIOR: 1.38, iridescenceThicknessRange: [260, 780] },
    GROUND: { color: '#0d0b16', metalness: 0.3, roughness: 0.22, opacity: 0.84, env: 0.6 },
    SHADOW: 0.55,
    ENV: 'prism',
    holo: true,
    TINT: 0.7,           // how much the cyan → violet → pink → gold film tints the foil (0 = plain pearl)
    DRIFT: 0.045,        // turns of the colour band per second
    POINTER_SHIFT: 0.42, // turns of the colour band across the width of the section
    TILT: [0.35, 0.12],  // camera swing (rad) at the edges of the section: azimuth, polar
    DRAG_PHI: [0.32, 1.05], // dragging turns the camera all the way round; it looks down between these polar angles (rad)
    SWEEP_S: 1.1,        // s for the glint to cross the label on hover
  },
};

const ACTIVE_MS = 6000; // shimmer keeps moving this long after the last input, then the loop stops
const SHIMMER_FPS = 30;

// ---------- studio light, made of glowing panels (baked once into an environment map) ----------
function studioEnvironment(renderer, kind) {
  const scene = new THREE.Scene();
  const dark = kind === 'prism' ? [0.05, 0.045, 0.07] : [0.16, 0.155, 0.15];
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: new THREE.Color(...dark) })));
  const panel = (w, h, at, rgb, power) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(rgb[0] * power, rgb[1] * power, rgb[2] * power), side: THREE.DoubleSide }));
    p.position.set(...at); p.lookAt(0, 0, 0); scene.add(p);
  };
  if (kind === 'prism') {
    panel(14, 4, [0, 9, 0], [1, 1, 1], 3.4);            // overhead softbox
    panel(3.2, 12, [-8, 2, 5], [0.55, 0.95, 1], 5.5);   // cyan strip, front left
    panel(3.2, 12, [8, 2, 4], [1, 0.55, 0.85], 5.0);    // pink strip, front right
    panel(12, 2.4, [0, 1.5, -9], [0.72, 0.58, 1], 4.0); // violet band behind
    panel(10, 2.4, [0, 2, 10], [1, 0.84, 0.52], 3.0);    // warm gold bounce, low front
    panel(0.7, 0.7, [3, 6, 7], [1, 1, 1], 36);          // two hot spots for the glint
    panel(0.45, 0.45, [-3.5, 3, 8], [1, 1, 1], 30);
  } else {
    // a bright grey photo studio, like the demo's "studio" preset
    panel(16, 6, [0, 10, 0], [1, 1, 1], 3.2);           // overhead
    panel(3, 12, [-9, 3, 2], [1, 1, 1], 4.5);           // left strip
    panel(3, 12, [9, 3, -2], [1, 1, 1], 3.6);           // right strip
    panel(12, 3, [0, 3, 10], [1, 1, 1], 2.0);           // front fill
    panel(12, 3, [0, 3, -10], [1, 1, 1], 1.4);          // back fill
    panel(0.8, 0.8, [2.5, 6, 7], [1, 1, 1], 24);
    panel(0.5, 0.5, [-3, 4, 8], [1, 1, 1], 20);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(scene, 0.02);
  pmrem.dispose();
  scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return rt.texture;
}

// ---------- the label: one canvas, drawn on the top face only ----------
async function labelTexture(look, aspect) {
  const L = look.LABEL;
  const W = 2048, H = Math.round(W / aspect);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = L.bg; g.fillRect(0, 0, W, H);
  let px = 200;
  const font = () => L.font.replace('{px}', String(px));
  try { await document.fonts.load(font(), L.text); } catch { /* falls back */ }
  g.font = font();
  px = Math.round(px * (W * L.width) / g.measureText(L.text).width);
  g.font = font();
  g.fillStyle = L.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(L.text, W / 2, H * L.y);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false; // canvas top = far side of the box, so the words read upright from the camera
  tex.anisotropy = 8;
  return tex;
}

// ---------- the foil: MeshPhysicalMaterial + label only on top + (holo) thin film that moves ----------
function foilMaterial(look, map, uniforms) {
  const m = new THREE.MeshPhysicalMaterial({ map, side: THREE.DoubleSide, ...look.MAT });
  const bg = new THREE.Color(look.LABEL.bg).convertSRGBToLinear();
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { uLabelBg: { value: bg } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aTop;\nvarying float vTop;\nvarying vec3 vFoil;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTop = aTop;\nvFoil = position;');
    let frag = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying float vTop;
varying vec3 vFoil;
uniform vec3 uLabelBg;
uniform float uShift;
uniform float uTint;
uniform float uSweep;
// cyan → violet → pink → gold → cyan, one turn per 1.0
vec3 filmPalette(float t) {
  t = fract(t) * 4.0;
  vec3 c0 = vec3(0.50, 0.93, 1.00), c1 = vec3(0.70, 0.56, 1.00), c2 = vec3(1.00, 0.58, 0.86), c3 = vec3(1.00, 0.86, 0.52);
  float f = fract(t); f = f * f * (3.0 - 2.0 * f);
  if (t < 1.0) return mix(c0, c1, f);
  if (t < 2.0) return mix(c1, c2, f);
  if (t < 3.0) return mix(c2, c3, f);
  return mix(c3, c0, f);
}`)
      .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  sampledDiffuseColor.rgb = mix( uLabelBg, sampledDiffuseColor.rgb, smoothstep( 0.6, 1.0, vTop ) );
  diffuseColor *= sampledDiffuseColor;
#endif`);
    if (look.holo) {
      frag = frag
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  // the film colour depends on the viewing angle, the place on the foil, the time and the pointer
  vec3 Vv = normalize( vViewPosition );
  float ndv = clamp( dot( normal, Vv ), 0.0, 1.0 );
  float filmPhase = ( 1.0 - ndv ) * 1.35 + dot( vFoil.xz, vec2( 0.11, 0.23 ) ) + vFoil.y * 0.18 + uShift;
  diffuseColor.rgb *= mix( vec3( 1.0 ), filmPalette( filmPhase ), uTint );
  // a glint band that crosses the foil along x when the pointer comes over it
  float band = exp( -pow( ( vFoil.x / 2.4 - uSweep ) * 7.0 + vFoil.z * 0.9, 2.0 ) );
  totalEmissiveRadiance += vec3( 1.0, 0.98, 1.0 ) * band * 0.32 * step( -1.5, uSweep ) * step( uSweep, 1.5 );`)
        .replace('#include <lights_physical_fragment>', THREE.ShaderChunk.lights_physical_fragment.replace(
          'material.iridescenceThickness = iridescenceThicknessMaximum;',
          `float filmT = 0.5 + 0.5 * sin( 6.2831853 * ( filmPhase * 0.8 + 0.15 ) );
		material.iridescenceThickness = mix( iridescenceThicknessMinimum, iridescenceThicknessMaximum, filmT );`));
    }
    shader.fragmentShader = frag;
  };
  m.customProgramCacheKey = () => (look.holo ? 'foil-holo' : 'foil');
  return m;
}

// ---------- the contact shadow under the box (a soft rounded rectangle, darker when the box is low) ----------
function contactShadow() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uHalf: { value: new THREE.Vector2(2.3, 0.95) }, uOpacity: { value: 0.5 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform vec2 uHalf; uniform float uOpacity;
void main() {
  float r = 0.8;
  vec2 q = abs(vP) - (uHalf - r);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  gl_FragColor = vec4(0.0, 0.0, 0.0, uOpacity * (1.0 - smoothstep(-0.55, 0.65, d)));
}`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = -0.005;
  m.renderOrder = 2;
  return m;
}

function spring(value, k, c) {
  return { v: value, vel: 0, to: value, k, c, step(dt) { const a = this.k * (this.to - this.v) - this.c * this.vel; this.vel += a * dt; this.v += this.vel * dt; }, moving() { return Math.abs(this.vel) > 1e-3 || Math.abs(this.to - this.v) > 1e-3; } };
}

/**
 * Start the balloon in `root`, drawing into `canvas`.
 * opts.look: 'holo' (default) or 'demo'; opts.hit: an element laid over the box (the real link), moved to cover it;
 * opts.software: a software renderer (the library's recorder): fewer pixels.
 */
export async function startBalloon(root, canvas, opts = {}) {
  const look = LOOKS[opts.look || 'holo'];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer, look.ENV);
  scene.environmentRotation.set(0, -Math.PI / 2, 0); // the demo turns its studio a quarter turn
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(0, 15, 0);
  scene.add(light);

  const cloth = createCloth(opts.cloth);
  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(cloth.pos, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('uv', new THREE.BufferAttribute(cloth.uv, 2));
  geo.setAttribute('aTop', new THREE.BufferAttribute(Float32Array.from(cloth.top), 1));
  geo.setIndex(new THREE.BufferAttribute(cloth.index, 1));
  geo.computeVertexNormals();

  const uniforms = { uShift: { value: 0 }, uTint: { value: look.TINT || 0 }, uSweep: { value: -9 } };
  const map = await labelTexture(look, cloth.C.HX / cloth.C.HZ);
  const material = foilMaterial(look, map, uniforms);
  const balloon = new THREE.Mesh(geo, material);
  balloon.frustumCulled = false;
  scene.add(balloon);
  // the reflection: the same cloth upside down under a see-through floor
  const mirror = new THREE.Mesh(geo, material);
  mirror.scale.y = -1; mirror.position.y = -0.02; mirror.frustumCulled = false;
  scene.add(mirror);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({
    color: look.GROUND.color, metalness: look.GROUND.metalness, roughness: look.GROUND.roughness, transparent: true, opacity: look.GROUND.opacity, envMapIntensity: look.GROUND.env,
  }));
  ground.material.envMap = scene.environment; // own map, so its envMapIntensity counts (scene.environment ignores it)
  ground.material.envMapRotation.copy(scene.environmentRotation);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; ground.renderOrder = 1;
  scene.add(ground);
  const shadow = contactShadow();
  scene.add(shadow);

  // camera: the demo's position and lens; "fit" moves it along the same line so the box has a set width on screen
  const camera = new THREE.PerspectiveCamera(look.FOV, 1, 0.1, 400);
  const camDir = new THREE.Vector3(...look.CAM).normalize();
  const camDist0 = new THREE.Vector3(...look.CAM).length();
  const sph = new THREE.Spherical().setFromVector3(new THREE.Vector3(...look.CAM));
  const orbit = { theta: sph.theta, phi: sph.phi, dTheta: 0, dPhi: 0, dist: camDist0 };
  const tiltX = spring(0, 40, 12), tiltY = spring(0, 40, 12);
  let size = { w: 1, h: 1 }, layout = { centerY: 0.5, width: 0 };

  function resize() {
    const r = root.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    size = { w, h };
    const cap = opts.software ? 0.6e6 : 2.6e6; // pixels
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(cap / (w * h)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (look.fit) {
      // the box (≈ 4.65 units long when settled) is drawn this many px wide, centred at this height
      const target = Math.min(w * 0.8, Math.max(w * 0.36, 300), h * 0.62);
      const pxPerUnit = target / 4.65;
      orbit.dist = h / (2 * Math.tan(THREE.MathUtils.degToRad(look.FOV / 2)) * pxPerUnit);
      layout = { centerY: opts.centerY ? opts.centerY(w, h) : 0.6, width: target };
      camera.setViewOffset(w, h, 0, Math.round((0.5 - layout.centerY) * h), w, h);
    }
    camera.updateProjectionMatrix();
    placeCamera();
    placeHit();
  }

  function placeCamera() {
    const v = new THREE.Vector3().setFromSphericalCoords(orbit.dist, THREE.MathUtils.clamp(orbit.phi + tiltY.v, 0.05, Math.PI / 2 - 0.05), orbit.theta + tiltX.v);
    camera.position.copy(v);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
  }

  // the real link covers the settled box on screen (so focus, keyboard and the hover cursor match the drawing)
  function placeHit() {
    if (!opts.hit) return;
    const C = cloth.C;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const p = new THREE.Vector3();
    for (const sx of [-1, 1]) for (const sy of [0, 1.35]) for (const sz of [-1, 1]) {
      p.set(sx * (C.HX - 0.12), sy, sz * (C.HZ - 0.08)).project(camera);
      const x = (p.x * 0.5 + 0.5) * size.w, y = (0.5 - p.y * 0.5) * size.h;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    Object.assign(opts.hit.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
  }

  function updateCloth() {
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    let lo = 1e9, mx = 0, mz = 0;
    const P = cloth.pos;
    for (let i = 0; i < P.length; i += 3) { if (P[i + 1] < lo) lo = P[i + 1]; mx = Math.max(mx, Math.abs(P[i])); mz = Math.max(mz, Math.abs(P[i + 2])); }
    shadow.material.uniforms.uHalf.value.set(mx * 0.96, mz * 0.92);
    const near = THREE.MathUtils.clamp(1 - lo / 10, 0, 1); // ContactShadows far = 10
    shadow.material.uniforms.uOpacity.value = look.SHADOW * near * near;
  }

  // ---------- input ----------
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let lastInput = performance.now(), pressed = null, sweepT = -1, hovering = false, t = 0;
  const hitBalloon = (x, y) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObject(balloon, false)[0] || null;
  };
  const poke = () => { lastInput = performance.now(); wake(); };
  function replay() { cloth.reset(); updateCloth(); poke(); }

  const target = opts.hit || canvas;
  if (look.orbit) {
    // the demo: drag anywhere to turn around the box (damping 0.05), click the box to play the drop again
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (e) => { pressed = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); poke(); });
    canvas.addEventListener('pointermove', (e) => {
      if (pressed && e.pointerId === pressed.id) {
        orbit.dTheta -= (2 * Math.PI * (e.clientX - pressed.lx)) / size.h;
        orbit.dPhi -= (2 * Math.PI * (e.clientY - pressed.ly)) / size.h;
        pressed.lx = e.clientX; pressed.ly = e.clientY; poke();
      } else {
        const over = !!hitBalloon(e.clientX, e.clientY);
        if (over !== hovering) { hovering = over; canvas.style.cursor = over ? 'pointer' : 'auto'; }
      }
    });
    canvas.addEventListener('pointerup', (e) => {
      if (!pressed) return;
      const moved = Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y);
      pressed = null;
      if (moved < 6 && hitBalloon(e.clientX, e.clientY)) replay();
    });
    canvas.addEventListener('pointercancel', () => { pressed = null; });
  } else {
    // the CTA: the pointer swings the camera a little (the film colours move with the viewing angle), pressing the
    // box dents the cloth where it was pressed, letting go (a click on the link) drops it again
    root.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = root.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      tiltX.to = -nx * look.TILT[0]; tiltY.to = -ny * look.TILT[1];
      uniforms.uShift.base = nx * look.POINTER_SHIFT;
      poke();
    }, { passive: true });
    root.addEventListener('pointerleave', () => { tiltX.to = 0; tiltY.to = 0; poke(); });
    // drag anywhere in the section to turn round the box (the demo's OrbitControls: 2π per section height, damping
    // 0.05). Fingers turn it sideways only, so an up-and-down swipe still scrolls the page (touch-action: pan-y).
    let dragged = false;
    if (opts.hit) { opts.hit.draggable = false; opts.hit.addEventListener('dragstart', (e) => e.preventDefault()); } // a link would start the browser's own drag
    root.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || (e.target.closest('a') && e.target !== opts.hit)) return;
      pressed = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId, mouse: e.pointerType === 'mouse' };
      dragged = false;
      poke();
    });
    root.addEventListener('pointermove', (e) => {
      if (!pressed || e.pointerId !== pressed.id) return;
      if (!dragged && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > 6) {
        dragged = true;
        if (pressed.mouse) root.setPointerCapture(e.pointerId); // only once it is a drag, so a plain click still reaches the link
      }
      orbit.dTheta -= (2 * Math.PI * (e.clientX - pressed.lx)) / size.h;
      if (pressed.mouse) orbit.dPhi -= (2 * Math.PI * (e.clientY - pressed.ly)) / size.h;
      pressed.lx = e.clientX; pressed.ly = e.clientY;
      poke();
    }, { passive: true });
    const release = () => { pressed = null; poke(); };
    root.addEventListener('pointerup', release);
    root.addEventListener('pointercancel', release);
    target.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { sweepT = 0; poke(); } });
    target.addEventListener('pointerdown', (e) => {
      const hit = hitBalloon(e.clientX, e.clientY);
      if (hit && cloth.done && e.button <= 0) cloth.poke(hit.point.x, hit.point.z, 0.7, 6);
      if (e.pointerType !== 'mouse') sweepT = 0;
      poke();
    });
    target.addEventListener('click', (e) => {
      if (dragged) { e.preventDefault(); dragged = false; return; } // the end of a drag is not a click
      const href = opts.hit?.getAttribute('href');
      if (!href || href === '#') e.preventDefault();
      replay();
      sweepT = 0;
    });
  }

  // ---------- loop: runs while the cloth moves, the camera swings or the film shimmers; stops off screen ----------
  let visible = true, raf = 0, last = performance.now(), lastDraw = 0;
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) poke(); }, { threshold: 0 });
  io.observe(root);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poke(); });
  const ro = new ResizeObserver(() => { resize(); render(); });
  ro.observe(root);

  function render() { renderer.render(scene, camera); }

  function tick(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const idle = now - lastInput > ACTIVE_MS;
    const moving = !cloth.done || tiltX.moving() || tiltY.moving() || Math.abs(orbit.dTheta) + Math.abs(orbit.dPhi) > 1e-4 || sweepT >= 0 || pressed;
    if (idle && !moving) return; // nothing left to draw: the loop sleeps until the next input
    raf = requestAnimationFrame(tick);
    const fast = moving;
    if (!fast && now - lastDraw < 1000 / SHIMMER_FPS - 2) return;
    const dt = Math.min(now - last, 100) / 1000;
    last = now; lastDraw = now;
    t += dt;
    if (cloth.advance(dt)) updateCloth();
    // camera
    orbit.theta += orbit.dTheta * 0.05; orbit.phi += orbit.dPhi * 0.05;
    orbit.dTheta *= 0.95; orbit.dPhi *= 0.95;
    orbit.phi = THREE.MathUtils.clamp(orbit.phi, ...(look.DRAG_PHI || [0.01, Math.PI - 0.01]));
    const turning = Math.abs(orbit.dTheta) + Math.abs(orbit.dPhi) > 1e-4;
    tiltX.step(dt); tiltY.step(dt);
    placeCamera();
    if (turning || tiltX.moving() || tiltY.moving()) placeHit(); // keep the link over the box as it turns
    // film
    if (look.holo) {
      const drift = matchMedia('(hover: none)').matches ? Math.sin(t * 0.55) * 0.18 : 0;
      uniforms.uShift.value = t * look.DRIFT + (uniforms.uShift.base || 0) + drift;
      if (sweepT >= 0) { sweepT += dt / look.SWEEP_S; uniforms.uSweep.value = -1.4 + sweepT * 2.8; if (sweepT > 1) { sweepT = -1; uniforms.uSweep.value = -9; } }
    } else sweepT = -1;
    render();
  }
  function wake() {
    if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  resize();
  updateCloth();
  render();
  await new Promise((r) => requestAnimationFrame(r));
  wake();

  const control = {
    replay,
    /** jump the clip to its end (a still of the settled box) */
    settle() { while (!cloth.done) cloth.advance(0.1); updateCloth(); render(); },
    info() { const s = cloth.stats(); return { vertices: cloth.N, triangles: cloth.T, clip: +cloth.time.toFixed(3), done: cloth.done, bottom: +s[0].toFixed(3), top: +s[1].toFixed(3), halfX: +s[2].toFixed(3), halfZ: +s[3].toFixed(3), turn: +(orbit.theta - sph.theta).toFixed(3), look: +(orbit.phi).toFixed(3), render: [size.w, size.h], dpr: renderer.getPixelRatio(), layout, looping: !!raf }; },
    stop() { cancelAnimationFrame(raf); raf = 0; visible = false; ro.disconnect(); io.disconnect(); },
  };
  root.balloon = control;
  return control;
}
