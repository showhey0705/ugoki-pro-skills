// Kohaku hero: the koi in 3D, seen from straight above like the reference.
// Our top-down koi photo is the skin; a relief mesh is built from its own outline (thick, rounded body along
// the middle, near-flat see-through fins) so it is lit as a real body: the scales catch the light and the
// shading moves as it turns. The mesh is bent in the vertex shader along the swimming spine from swim.js
// (s = 0 at the snout, 1 at the tail tip) — the approach of the koi in Dioramas
// (github.com/blendi-remade/dioramas, MIT): a follow-the-leader chain with a travelling body wave.
// (A model made by image-to-3D read the top-down photo as a side view, so it showed a fish lying on its side;
// building the relief from the photo keeps the top view exact.) Without WebGL2, script.js draws the flat photo.
import * as THREE from 'three';
import { N, createSwimmer } from './swim.js';

const SRC = './koi.webp';   // 1319×707, alpha, cut tight to the koi
const COLS = 170, ROWS = 76;   // relief mesh resolution (along × across)
const BODY_H = 0.075;          // body height above the midline at its thickest, in koi lengths
const FIN_H = 0.006;           // fins: almost flat, a slight camber

const canvas = document.querySelector('.koi');
const ready = () => document.documentElement.classList.add('ready');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const flat = () => import('./script.js').then((m) => m.start2d(canvas, ready));

const img = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.crossOrigin = 'anonymous'; i.src = SRC; });
// start after the first paint, when the main thread is idle: the title, nav and text never wait for WebGL
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 200));
if (!img || !document.createElement('canvas').getContext('webgl2')) flat();
else idle(() => start(img));

// height above the midline for every cell of a small grid laid over the photo, from its alpha:
// distance to the outline → rounded profile; opaque body cells rise high, see-through fins stay low
function reliefMap(img, gw, gh) {
  const c = document.createElement('canvas'); c.width = gw; c.height = gh;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, gw, gh);
  const px = g.getImageData(0, 0, gw, gh).data;
  const a = new Float32Array(gw * gh); for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3] / 255;
  // chamfer distance to the outside (alpha < 0.5), in cells
  const INF = 1e6, d = new Float32Array(gw * gh);
  for (let i = 0; i < d.length; i++) d[i] = a[i] < 0.5 ? 0 : INF;
  const at = (x, y) => (x < 0 || y < 0 || x >= gw || y >= gh ? 0 : d[y * gw + x]);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const k = y * gw + x; if (d[k]) d[k] = Math.min(d[k], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414); }
  for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) { const k = y * gw + x; if (d[k]) d[k] = Math.min(d[k], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414); }
  // body: opaque cells; its half-width at the thickest point sets the profile
  let dBody = 1; for (let i = 0; i < d.length; i++) if (a[i] > 0.97) dBody = Math.max(dBody, d[i]);
  let h = new Float32Array(gw * gh);
  for (let i = 0; i < h.length; i++) {
    if (a[i] < 0.5) continue;
    const body = Math.max(0, Math.min(1, (a[i] - 0.9) / 0.08));      // 0 in see-through fins, 1 in the body
    const t = Math.min(1, d[i] / dBody);
    h[i] = body * BODY_H * Math.sqrt(1 - (1 - t) * (1 - t)) + FIN_H * Math.min(1, d[i] / 6);
  }
  // soften the body/fin step so the light rolls over it
  for (let pass = 0; pass < 3; pass++) {
    const o = new Float32Array(h.length);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
      let s = 0, n = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < gw && yy < gh) { s += h[yy * gw + xx]; n++; } }
      o[y * gw + x] = s / n;
    }
    h = o;
  }
  return { h, a };
}

function start(img) {
  const aspect = img.height / img.width;
  const gw = 220, gh = Math.round(gw * aspect);   // enough for a smooth relief, light on the main thread
  const { h } = reliefMap(img, gw, gh);
  const sample = (u, v) => {   // bilinear height at photo coords u (0 head → 1 tail), v (0 top → 1 bottom)
    const x = Math.min(gw - 1.001, u * (gw - 1)), y = Math.min(gh - 1.001, v * (gh - 1));
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, k = y0 * gw + x0;
    return (h[k] * (1 - fx) + h[k + 1] * fx) * (1 - fy) + (h[k + gw] * (1 - fx) + h[k + gw + 1] * fx) * fy;
  };

  // relief mesh in koi lengths: x along the body (= s, towards the tail), y across, z up towards the viewer
  const nv = (COLS + 1) * (ROWS + 1);
  const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), aS = new Float32Array(nv);
  for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) {
    const i = r * (COLS + 1) + c, u = c / COLS, v = r / ROWS;
    pos.set([u, (0.5 - v) * aspect, sample(u, v)], i * 3);
    uv.set([u, 1 - v], i * 2); aS[i] = u;
  }
  const idx = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * (COLS + 1) + c;
    idx.push(i, i + COLS + 1, i + 1, i + 1, i + COLS + 1, i + COLS + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();   // normals point up (+z) in this frame
  // on screen y is mirrored (world y up), which turns the winding over: reverse it so the lit top stays the
  // front face
  for (let t = 0; t < idx.length; t += 3) { const k = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = k; }
  geo.setIndex(idx);

  const map = new THREE.Texture(img);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true;

  // spine uniforms: x, y (world units = CSS px, y up) and heading angle per cross-section
  const uSp = { value: Array.from({ length: N + 1 }, () => new THREE.Vector3()) };
  const uLen = { value: 1 };
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.42, metalness: 0.04, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uSp = uSp; sh.uniforms.uLen = uLen;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aS; uniform vec3 uSp[${N + 1}]; uniform float uLen;
        vec3 spineAt(float s) { float f = clamp(s, 0.0, 1.0) * ${N}.0; int i = int(min(floor(f), ${N - 1}.0)); float t = f - float(i);
          return mix(uSp[i], uSp[i + 1], t); }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        { vec3 c = spineAt(aS); vec2 fw = vec2(cos(c.z), sin(c.z)), side = vec2(-fw.y, fw.x);
          objectNormal = vec3(-fw * objectNormal.x + side * objectNormal.y, objectNormal.z); }`)
      .replace('#include <begin_vertex>', `
        vec3 c = spineAt(aS); vec2 fw = vec2(cos(c.z), sin(c.z)), side = vec2(-fw.y, fw.x);
        vec3 transformed = vec3(c.xy + side * position.y * uLen, position.z * uLen);`);
  };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;   // keeps the vermilion and gold saturated (ACES greys them)
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  // a sky/ground light stands in for an environment map (no PMREM pre-pass at start-up)
  scene.add(new THREE.HemisphereLight(0xfff4ea, 0x5a0a08, 0.9));
  const key = new THREE.DirectionalLight(0xfff1e6, 2.2); key.position.set(-0.6, 0.8, 1.4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd2c4, 0.6); rim.position.set(0.8, -0.6, 0.6); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  scene.add(mesh);
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -5000, 5000);
  camera.position.z = 1000;

  const koi = createSwimmer();
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.right = r.width; camera.bottom = -r.height; camera.updateProjectionMatrix();
    uLen.value = koi.resize(r.width, r.height);
  };
  resize(); addEventListener('resize', resize);

  const draw = () => {
    const sp = koi.spine();
    // screen y runs down, world y runs up: mirror y and the angle
    for (let i = 0; i <= N; i++) uSp.value[i].set(sp[i].x, -sp[i].y, -sp[i].a);
    renderer.render(scene, camera);
  };
  for (let k = 0; k < 90; k++) koi.step(1 / 60, -Infinity);
  draw(); ready();
  window.__koi3d = { mode: 'relief', verts: nv };
  if (reduced) return;
  let prev = performance.now();
  const frame = (now) => { koi.step(Math.min(0.05, (now - prev) / 1000), now); prev = now; draw(); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}
