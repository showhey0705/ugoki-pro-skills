// The bee (L-027): the library's own bee (T-020 bee-scroll-path) following the mouse.
// - It flies after the pointer on a spring and stays 46 px left and 40 px above it, never on it.
// - It faces the way it flies (the drawing faces left; flying right flips it in 0.15 s) and tilts with its climb.
// - When the mouse rests for 1.6 s it starts looping a figure-eight (8 の字) around the pointer, 140 × 44 px,
//   one loop every 3.2 s, eased in over 0.8 s; moving the mouse takes it straight back.
// Mouse and trackpad only (a finger scrolls the page), not with reduced motion. It appears on the first move.
const el = document.querySelector('.bee');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (el && fine && !reduced) {
  const body = el.querySelector('.bee__body');
  const shadow = el.querySelector('.bee__shadow');
  const SIZE = 84; // CSS px, the drawing's box
  const OFFSET = { x: -46, y: -40 };
  const SPRING = { k: 26, c: 9 }; // stiffness and damping, per second (under 2√k: a small overshoot, like a wingbeat)
  const LOOP = { w: 70, h: 22, period: 3.2, rest: 1.6, ease: 0.8 };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  let px = innerWidth * 0.62;
  let py = innerHeight * 0.42;
  let x = px;
  let y = py;
  let vx = 0;
  let vy = 0;
  let face = 1; // 1 = facing left as drawn, −1 = flipped
  let still = 0;
  let t = 0;
  let last = performance.now();
  let started = false;

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    px = event.clientX;
    py = event.clientY;
    still = 0;
    if (!started) {
      started = true;
      x = px + OFFSET.x;
      y = py + OFFSET.y;
      el.hidden = false;
      requestAnimationFrame(frame);
    }
  }, { passive: true });

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30) || 0;
    last = now;
    still += dt;
    t += dt;

    // where it heads: beside the pointer, or along the figure-eight once the mouse has rested
    const w = smooth(LOOP.rest, LOOP.rest + LOOP.ease, still);
    const a = (t * 2 * Math.PI) / LOOP.period;
    const tx = px + OFFSET.x * (1 - w) + Math.sin(a) * LOOP.w * w;
    const ty = py + OFFSET.y * (1 - w) + (Math.sin(2 * a) * LOOP.h - 34) * w;

    vx += (SPRING.k * (tx - x) - SPRING.c * vx) * dt;
    vy += (SPRING.k * (ty - y) - SPRING.c * vy) * dt;
    x += vx * dt;
    y += vy * dt;

    // facing: flips once it is clearly flying the other way
    if (Math.abs(vx) > 24) face += ((vx > 0 ? -1 : 1) - face) * Math.min(1, dt / 0.15);
    const tilt = clamp(vy * 0.03, -18, 18) * (face >= 0 ? 1 : -1);

    body.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0) rotate(${tilt}deg) scaleX(${face})`;
    // its shadow on the page, 46 px below, smaller and fainter the higher it climbs
    const lift = clamp(-vy / 600, -0.3, 0.3);
    shadow.style.transform = `translate3d(${x - 22}px, ${y + 46}px, 0) scale(${1 - lift})`;
    shadow.style.opacity = String(0.32 - lift * 0.3);

    requestAnimationFrame(frame);
  }
}
