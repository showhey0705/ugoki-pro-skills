// A closed box of cloth with air pressure inside, dropped onto the floor. Our own small-step position-based cloth
// (no library). The shape and the timings follow the Codrops "Balloon Button" demo (Joshua Guo, MIT): a 4.93 × 0.72 ×
// 2.07 box let go at height 5, puffed up by pressure while it falls, squashed by the floor and settled in about 3.5 s
// of its 6 s clip. That demo bakes the cloth in Blender and plays it as 200 shape keys; here the same cloth runs live.
// Plain JS, no three.js: the page reads `pos` (Float32Array, x y z per vertex) after each step.

export const CLOTH = {
  HX: 2.4628, HY: 0.36, HZ: 1.0333, // half size of the box at rest (the demo's mesh)
  NX: 54, NY: 8, NZ: 22,            // grid cuts along x, y, z (3594 vertices, 7184 triangles)
  START_Y: 5,                       // centre height when let go (the demo's <Model position={[0, 5, 0]}>)
  CLIP: 6,                          // s: the clip runs once, then holds its last pose (LoopOnce + clamp)
  SUB: 12,                          // small steps per 1/60 s
  G: 12.2,                          // gravity, units/s² (9.81 played back 6.7 → 6 s)
  DRAG: 1.9,                        // air drag, 1/s
  PRESSURE: 200,                    // push of the air at rest volume (acceleration of an average vertex, units/s²)
  GAMMA: 0.3,                       // how fast the push grows when squashed
  PRESSURE_RAMP: 0.06,              // s for the pressure to come on
  K_STRETCH: 1,                     // share of stretch fixed per step
  K_COMPRESS: 0.05,                 // share of squeeze fixed per step: lower = more creases
  K_BEND: 0.01,                     // resistance to folding
  FLOOR: 0.03,                      // the floor sits 0.03 below the cloth's lowest point (collision distance)
  FRICTION: 0.55,                   // share of sliding removed while on the floor
  ROUND: [1.0, 0.36, 1.0],          // radii of the rounded edges (x, y, z)
  TETHERS: [3, 9],                  // cells between tethered vertices on each ring
};

export function createCloth(opt = {}) {
  const C = { ...CLOTH, ...opt };
  const { NX, NY, NZ, HX, HY, HZ } = C;
  // vertices on the surface of the (NX+1)(NY+1)(NZ+1) lattice, welded
  const id = new Int32Array((NX + 1) * (NY + 1) * (NZ + 1)).fill(-1);
  const key = (i, j, k) => (i * (NY + 1) + j) * (NZ + 1) + k;
  const rest = [];
  const uvs = [];
  const top = [];
  const vert = (i, j, k) => {
    const q = key(i, j, k);
    if (id[q] < 0) {
      id[q] = rest.length / 3;
      const x = -HX + (2 * HX * i) / NX, y = -HY + (2 * HY * j) / NY, z = -HZ + (2 * HZ * k) / NZ;
      // rounded like a subdivided cube: the box corner region becomes a quarter ellipsoid of radii ROUND
      const R = C.ROUND;
      const qx = Math.max(-(HX - R[0]), Math.min(HX - R[0], x)), qy = Math.max(-(HY - R[1]), Math.min(HY - R[1], y)), qz = Math.max(-(HZ - R[2]), Math.min(HZ - R[2], z));
      const ex = (x - qx) / R[0], ey = (y - qy) / R[1], ez = (z - qz) / R[2];
      const el = Math.hypot(ex, ey, ez) || 1;
      rest.push(qx + (R[0] * ex) / el, qy + (R[1] * ey) / el, qz + (R[2] * ez) / el);
      // the label lives on the top face: u along x, v along z (far side v 0)
      uvs.push(i / NX, k / NZ);
      top.push(j === NY ? 1 : 0);
    }
    return id[q];
  };
  const tris = [];
  // a face = grid (a, b) with a lattice map; quads split on alternating diagonals so the cloth has no grain
  const face = (na, nb, at, flip) => {
    for (let a = 0; a < na; a++) for (let b = 0; b < nb; b++) {
      const v00 = vert(...at(a, b)), v10 = vert(...at(a + 1, b)), v01 = vert(...at(a, b + 1)), v11 = vert(...at(a + 1, b + 1));
      const alt = (a + b) & 1;
      const t = alt ? [v00, v10, v11, v00, v11, v01] : [v00, v10, v01, v10, v11, v01];
      if (flip) for (let n = 0; n < 6; n += 3) { const s = t[n + 1]; t[n + 1] = t[n + 2]; t[n + 2] = s; }
      tris.push(...t);
    }
  };
  face(NX, NZ, (a, b) => [a, NY, b], true);   // top (+y)
  face(NX, NZ, (a, b) => [a, 0, b], false);   // bottom
  face(NX, NY, (a, b) => [a, b, NZ], false);  // front (+z)
  face(NX, NY, (a, b) => [a, b, 0], true);    // back
  face(NZ, NY, (a, b) => [NX, b, a], true);   // right (+x)
  face(NZ, NY, (a, b) => [0, b, a], false);   // left

  const N = rest.length / 3;
  const T = tris.length / 3;
  const index = Uint32Array.from(tris);
  // make every triangle face outwards (checked against the centre)
  for (let t = 0; t < T; t++) {
    const a = index[3 * t], b = index[3 * t + 1], c = index[3 * t + 2];
    const ax = rest[3 * a], ay = rest[3 * a + 1], az = rest[3 * a + 2];
    const ux = rest[3 * b] - ax, uy = rest[3 * b + 1] - ay, uz = rest[3 * b + 2] - az;
    const vx = rest[3 * c] - ax, vy = rest[3 * c + 1] - ay, vz = rest[3 * c + 2] - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * ax + ny * ay + nz * az < 0) { index[3 * t + 1] = c; index[3 * t + 2] = b; }
  }

  // edges (stretch + shear) and the far corners of each pair of triangles (bending)
  const edgeMap = new Map();
  for (let t = 0; t < T; t++) for (let e = 0; e < 3; e++) {
    const a = index[3 * t + e], b = index[3 * t + ((e + 1) % 3)], c = index[3 * t + ((e + 2) % 3)];
    const k = a < b ? a * N + b : b * N + a;
    const m = edgeMap.get(k);
    if (m) m.push(c); else edgeMap.set(k, [Math.min(a, b), Math.max(a, b), c]);
  }
  const E = edgeMap.size;
  const eA = new Uint32Array(E), eB = new Uint32Array(E), eL = new Float64Array(E);
  const bA = [], bB = [];
  let n = 0;
  for (const m of edgeMap.values()) {
    eA[n] = m[0]; eB[n] = m[1]; n++;
    if (m.length === 4) { bA.push(m[2]); bB.push(m[3]); }
  }
  const B = bA.length;
  const bI = Uint32Array.from(bA), bJ = Uint32Array.from(bB), bL = new Float64Array(B);
  const len = (P, a, b) => Math.hypot(P[3 * a] - P[3 * b], P[3 * a + 1] - P[3 * b + 1], P[3 * a + 2] - P[3 * b + 2]);
  for (let e = 0; e < E; e++) eL[e] = len(rest, eA[e], eB[e]);
  for (let e = 0; e < B; e++) bL[e] = len(rest, bI[e], bJ[e]);

  // tethers: one step of a small-step solver only reaches the next vertex, so a big sheet under pressure creeps
  // outwards. Rings of vertices around the box (around x, y and z) get extra "no further apart than along the cloth"
  // limits 3 and 9 cells apart. They only pull, so the cloth can still crease.
  const tA = [], tB = [], tL = [];
  const ring = (list) => {
    const P = list.map(([i, j, k]) => id[key(i, j, k)]);
    const arc = [0];
    for (let m = 1; m <= P.length; m++) arc.push(arc[m - 1] + len(rest, P[m - 1], P[m % P.length]));
    const per = arc[P.length];
    for (const s of C.TETHERS) for (let m = 0; m < P.length; m++) {
      const d = arc[(m + s) % P.length] - arc[m];
      tA.push(P[m]); tB.push(P[(m + s) % P.length]); tL.push(Math.min((d + per) % per, per - ((d + per) % per)));
    }
  };
  const loop = (na, nb, at) => { // walk the rectangle (0..na) × (0..nb) edge, mapped onto the lattice
    const out = [];
    for (let a = 0; a < na; a++) out.push(at(a, 0));
    for (let b = 0; b < nb; b++) out.push(at(na, b));
    for (let a = na; a > 0; a--) out.push(at(a, nb));
    for (let b = nb; b > 0; b--) out.push(at(0, b));
    return out;
  };
  for (let k = 0; k <= NZ; k++) ring(loop(NX, NY, (a, b) => [a, b, k]));
  for (let i = 0; i <= NX; i++) ring(loop(NZ, NY, (a, b) => [i, b, a]));
  for (let j = 0; j <= NY; j++) ring(loop(NX, NZ, (a, b) => [a, j, b]));
  const R = tA.length;
  const rI = Uint32Array.from(tA), rJ = Uint32Array.from(tB), rL = Float64Array.from(tL);
  let restArea = 0, restVolume = 0;
  for (let q = 0; q < T; q++) {
    const a = 3 * index[3 * q], b = 3 * index[3 * q + 1], c = 3 * index[3 * q + 2];
    const ux = rest[b] - rest[a], uy = rest[b + 1] - rest[a + 1], uz = rest[b + 2] - rest[a + 2];
    const vx = rest[c] - rest[a], vy = rest[c + 1] - rest[a + 1], vz = rest[c + 2] - rest[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    restArea += Math.hypot(nx, ny, nz) / 2;
    restVolume += (rest[a] * nx + rest[a + 1] * ny + rest[a + 2] * nz) / 6;
  }
  const shareArea = restArea / N;

  const x = new Float64Array(3 * N), p = new Float64Array(3 * N), v = new Float64Array(3 * N), f = new Float64Array(3 * N);
  const pos = new Float32Array(3 * N);
  const h = 1 / 60 / C.SUB;
  let t = 0;      // clip time, s
  let budget = 0; // s of motion left (the clip, or a while after a press)
  let carry = 0;  // time not yet stepped

  function reset() {
    for (let i = 0; i < N; i++) { x[3 * i] = rest[3 * i]; x[3 * i + 1] = rest[3 * i + 1] + C.START_Y; x[3 * i + 2] = rest[3 * i + 2]; }
    v.fill(0); t = 0; budget = C.CLIP; carry = 0; publish();
  }

  // air inside: an ideal gas, so the push grows as the box is squashed (P = PRESSURE × (rest volume / volume)^GAMMA)
  let volume = restVolume;
  function pressureForces(P) {
    f.fill(0);
    let vol = 0;
    for (let q = 0; q < T; q++) {
      const a = 3 * index[3 * q], b = 3 * index[3 * q + 1], c = 3 * index[3 * q + 2];
      const ux = x[b] - x[a], uy = x[b + 1] - x[a + 1], uz = x[b + 2] - x[a + 2];
      const vx = x[c] - x[a], vy = x[c + 1] - x[a + 1], vz = x[c + 2] - x[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; // 2 × area × normal
      vol += (x[a] * nx + (x[a + 1] - C.START_Y) * ny + x[a + 2] * nz) / 6;
      f[a] += nx; f[a + 1] += ny; f[a + 2] += nz;
      f[b] += nx; f[b + 1] += ny; f[b + 2] += nz;
      f[c] += nx; f[c + 1] += ny; f[c + 2] += nz;
    }
    volume = vol;
    // each corner gets a third of half the cross product; divided by a vertex's share of the cloth
    return (P * Math.pow(restVolume / Math.max(vol, restVolume * 0.2), C.GAMMA)) / 6 / shareArea;
  }

  function step() {
    const ramp = Math.min(1, t / C.PRESSURE_RAMP);
    const k = pressureForces(C.PRESSURE * ramp);
    const damp = 1 - C.DRAG * h;
    for (let i = 0; i < 3 * N; i += 3) {
      v[i] = (v[i] + h * f[i] * k) * damp;
      v[i + 1] = (v[i + 1] + h * (f[i + 1] * k - C.G)) * damp;
      v[i + 2] = (v[i + 2] + h * f[i + 2] * k) * damp;
      p[i] = x[i]; p[i + 1] = x[i + 1]; p[i + 2] = x[i + 2];
      x[i] += h * v[i]; x[i + 1] += h * v[i + 1]; x[i + 2] += h * v[i + 2];
    }
    // stretch and squeeze
    for (let e = 0; e < E; e++) {
      const a = 3 * eA[e], b = 3 * eB[e];
      const dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2];
      const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9;
      const c = l - eL[e];
      const s = (c > 0 ? C.K_STRETCH : C.K_COMPRESS) * 0.5 * c / l;
      x[a] += dx * s; x[a + 1] += dy * s; x[a + 2] += dz * s;
      x[b] -= dx * s; x[b + 1] -= dy * s; x[b + 2] -= dz * s;
    }
    // tethers: never further apart than along the cloth
    for (let e = 0; e < R; e++) {
      const a = 3 * rI[e], b = 3 * rJ[e];
      const dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2];
      const l2 = dx * dx + dy * dy + dz * dz;
      if (l2 <= rL[e] * rL[e]) continue;
      const l = Math.sqrt(l2);
      const s = 0.5 * (l - rL[e]) / l;
      x[a] += dx * s; x[a + 1] += dy * s; x[a + 2] += dz * s;
      x[b] -= dx * s; x[b + 1] -= dy * s; x[b + 2] -= dz * s;
    }
    // folding: keep the far corners of neighbouring triangles from closing in
    for (let e = 0; e < B; e++) {
      const a = 3 * bI[e], b = 3 * bJ[e];
      const dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2];
      const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9;
      const c = l - bL[e];
      if (c >= 0) continue;
      const s = C.K_BEND * 0.5 * c / l;
      x[a] += dx * s; x[a + 1] += dy * s; x[a + 2] += dz * s;
      x[b] -= dx * s; x[b + 1] -= dy * s; x[b + 2] -= dz * s;
    }
    // floor
    for (let i = 0; i < 3 * N; i += 3) {
      if (x[i + 1] < C.FLOOR) {
        x[i + 1] = C.FLOOR;
        x[i] = p[i] + (x[i] - p[i]) * (1 - C.FRICTION);
        x[i + 2] = p[i + 2] + (x[i + 2] - p[i + 2]) * (1 - C.FRICTION);
      }
    }
    for (let i = 0; i < 3 * N; i++) v[i] = (x[i] - p[i]) / h;
    t += h; budget -= h;
  }

  function publish() { for (let i = 0; i < 3 * N; i++) pos[i] = x[i]; }

  /** run `dt` s of the clip in whole small steps; once its time is used up the pose is held (LoopOnce + clamp) */
  function advance(dt) {
    if (budget <= 0) return false;
    carry += Math.min(dt, 0.1); // a stalled tab does not run a second of cloth at once
    let n = 0;
    while (carry >= h * 0.999 && budget > 0) { step(); carry -= h; n++; }
    if (n) publish();
    return n > 0;
  }

  /** push the cloth near (px, pz) on the top down by `depth` (a press) */
  function poke(px, pz, radius, speed) {
    for (let i = 0; i < N; i++) {
      const dx = x[3 * i] - px, dz = x[3 * i + 2] - pz;
      const w = Math.exp(-(dx * dx + dz * dz) / (radius * radius));
      if (w < 0.02 || x[3 * i + 1] < 0.4) continue;
      v[3 * i + 1] -= speed * w;
    }
    budget = Math.max(budget, 2.5); // let the cloth move again for a while
  }

  function stats() {
    let mnY = 1e9, mxY = -1e9, mxX = 0, mxZ = 0;
    for (let i = 0; i < N; i++) {
      mnY = Math.min(mnY, x[3 * i + 1]); mxY = Math.max(mxY, x[3 * i + 1]);
      mxX = Math.max(mxX, Math.abs(x[3 * i])); mxZ = Math.max(mxZ, Math.abs(x[3 * i + 2]));
    }
    return [mnY, mxY, mxX, mxZ];
  }

  reset();
  return {
    N, T, index, uv: Float32Array.from(uvs), top: Uint8Array.from(top), pos, reset, advance, poke, stats, get volume() { return volume / restVolume; },
    get time() { return t; }, get done() { return budget <= 0; }, C,
  };
}
