// Kohaku hero: how the koi swims (shared by the 3D koi in koi3d.js and the flat-photo fallback in script.js).
// - Head: steers straight at the cursor, as fast as a minimum turning circle (which grows with speed)
//   allows, so it swings round in arcs; faster when the cursor is far, slower when it must turn right round.
// - Body: a chain of fixed links behind the head. Each joint may bend only a little (stiff near the head,
//   supple towards the tail; about 110° for the whole body), so the koi never folds or crumples.
// - Tail beat: an undulation runs from the head to the tail; it beats faster and wider when swimming fast
//   or turning hard, and slows to a gentle wave when cruising.
// - Edges: nothing holds it in. It chases the cursor past the edges and is cut off by the frame, then swings
//   back as the cursor moves on.
// With no pointer (or 5 s without a move) the koi circles the title, as the reference does (≈ 6.4 s a lap).
export const N = 48;          // spine segments
const LEN_VH = 0.72;          // koi length: 72 % of the viewport height (reference koi ≈ 70–90 %)
const LEN_VW_MAX = 0.72;      // …but never more than 72 % of the width (phones)
const MIN_RADIUS = 0.4;       // tightest turning circle, in koi lengths
const TURN = 3.2;             // absolute cap on the turn rate, rad/s
const BEND = 1.9;             // the whole body may bend this much, rad (≈ 110°)
const V_MIN = 0.32;           // cruising speed, koi lengths per second (it never stops)
const V_MAX = 2.4;            // top speed when the cursor is far away
const ACCEL = 2.2;            // how fast the speed follows the wanted one, 1/s
const IDLE_MS = 5000;         // no pointer move for this long → circle the title again
const LAP_S = 6.4;            // wander lap, as in the reference

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createSwimmer() {
  // how far each joint may bend: stiff head (first 25 %), supple tail; the limits add up to BEND
  const stiff = Array.from({ length: N + 1 }, (_, i) => (i / N < 0.25 ? 0.35 : 0.6 + 0.8 * (i / N)));
  const stiffSum = stiff.slice(1).reduce((a, b) => a + b, 0);
  const jointMax = stiff.map((k) => (BEND * k) / stiffSum);

  const pts = Array.from({ length: N + 1 }, () => ({ x: 0, y: 0 }));
  const head = { x: 0, y: 0 }, target = { x: 0, y: 0 };
  let W = 0, H = 0, L = 0, seg = 0;
  let ang = Math.PI * 0.8, omega = 0, speed = 0, phase = 0, lap = 0, beat = 0;
  let pointer = null, lastMove = -Infinity;

  addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY }; lastMove = performance.now(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer = null; });

  function resize(w, h) {
    const first = !W, sx = first ? 1 : w / W, sy = first ? 1 : h / H;
    W = w; H = h; L = Math.min(H * LEN_VH, W * LEN_VW_MAX); seg = L / N;
    if (first) {   // start over the title, swimming down-left like the reference's first frame
      speed = V_MIN * L;
      head.x = W * 0.42; head.y = H * 0.66;
      for (let i = 0; i <= N; i++) { pts[i].x = head.x - Math.cos(ang) * seg * i; pts[i].y = head.y - Math.sin(ang) * seg * i; }
    } else for (const p of [head, ...pts]) { p.x *= sx; p.y *= sy; }
    return L;
  }

  function step(dt, now) {
    const R = MIN_RADIUS * L;
    lap += dt / LAP_S;
    if (pointer && now - lastMove < IDLE_MS) { target.x = pointer.x; target.y = pointer.y; }
    else { const a = lap * Math.PI * 2 - Math.PI / 2; target.x = W / 2 + Math.cos(a) * W * 0.3; target.y = H * 0.45 + Math.sin(a) * H * 0.3; }

    // turning: straight at the target, as fast as the turning circle at this speed allows
    const dx = target.x - head.x, dy = target.y - head.y, dist = Math.hypot(dx, dy) || 1;
    const d = wrap(Math.atan2(dy, dx) - ang);
    const turn = Math.min(TURN, speed / R) * dt;
    const da = clamp(d * 0.9, -turn, turn);
    ang = wrap(ang + da); omega = da / dt;

    // speed: faster when far, slower when it has to turn right round
    const want = clamp(dist * 1.8, V_MIN * L, V_MAX * L) * (Math.abs(d) > 2 ? 0.6 : 1);
    speed += (want - speed) * Math.min(1, dt * ACCEL);
    head.x += Math.cos(ang) * speed * dt; head.y += Math.sin(ang) * speed * dt;

    // body: fixed-length links; each joint bends at most jointMax[i] from the link in front of it
    pts[0].x = head.x; pts[0].y = head.y;
    let prevA = ang;
    for (let i = 1; i <= N; i++) {
      const a = pts[i - 1], b = pts[i];
      let la = Math.atan2(a.y - b.y, a.x - b.x);
      la = prevA + clamp(wrap(la - prevA), -jointMax[i], jointMax[i]);
      b.x = a.x - Math.cos(la) * seg; b.y = a.y - Math.sin(la) * seg;
      prevA = la;
    }

    // tail beat: frequency and width follow speed and how hard it turns
    const effort = Math.min(1, speed / (1.2 * L) + Math.abs(omega) / 3);
    beat += (effort - beat) * Math.min(1, dt * 2);
    phase += dt * Math.PI * 2 * (0.7 + 1.5 * beat);
  }

  // the drawn spine: chain points plus the travelling wave (slight counter-sway at the head, growing to the
  // tail), with the forward direction at each point. out[i] = { x, y, a } (a = heading angle, rad, unwrapped
  // along the body so it can be interpolated)
  const out = Array.from({ length: N + 1 }, () => ({ x: 0, y: 0, a: 0 }));
  function spine() {
    const amp = L * (0.018 + 0.03 * beat);
    for (let i = 0; i <= N; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
      const t = Math.atan2(a.y - b.y, a.x - b.x), s = i / N;
      const w = amp * (0.12 + s * s) * Math.sin(phase - s * 5.2);
      out[i].x = pts[i].x - Math.sin(t) * w; out[i].y = pts[i].y + Math.cos(t) * w; out[i].a = t;
    }
    // heading of the drawn (waved) curve, unwrapped
    for (let i = 0; i <= N; i++) {
      const a = out[Math.max(0, i - 1)], b = out[Math.min(N, i + 1)];
      let t = Math.atan2(a.y - b.y, a.x - b.x);
      if (i) t = out[i - 1].a + wrap(t - out[i - 1].a);
      out[i].a = t;
    }
    return out;
  }

  return { resize, step, spine, get L() { return L; } };
}
