// Wheel easing: the wheel moves a target, and the page follows it by a fixed share per second.
//   y += (target − y) · (1 − e^(−RATE·dt))     RATE = 6.3 /s  →  90 % of a wheel step is covered in 0.37 s
// Touch, keyboard, the scroll bar and scripted scrolling stay native; they only re-seat the target.
const RATE = 6.3;      // 1/s  (= 10 % of the remaining distance per 1/60 s frame)
const LINE = 40;       // px per wheel "line" (Firefox reports lines)
const REST = 0.5;      // px: closer than this, snap and stop

export function startEase() {
  const root = document.scrollingElement;
  let y = root.scrollTop, target = y, last = 0, running = false, ours = NaN;
  const max = () => root.scrollHeight - innerHeight;

  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    y += (target - y) * (1 - Math.exp(-RATE * dt));
    if (Math.abs(target - y) < REST) { y = target; running = false; }
    ours = Math.round(y * 100) / 100;
    root.scrollTop = ours;
    if (running) requestAnimationFrame(frame);
  };

  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.defaultPrevented) return;            // pinch zoom, or someone else took the wheel
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? LINE : e.deltaMode === 2 ? innerHeight : 1;
    target = Math.max(0, Math.min(max(), target + e.deltaY * unit));
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }, { passive: false });

  // any scroll we did not cause (keys, scroll bar, touch, scrollTo) moves the target with it
  addEventListener('scroll', () => {
    if (Math.abs(root.scrollTop - ours) < 1.5) return;
    y = target = root.scrollTop; running = false;
  }, { passive: true });
}
