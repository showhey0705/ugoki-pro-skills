// TIDE LINE — loader, nav, pinned lesson track, word reveal.
const LOADER_MS = 1600;            // counter 0 → 100
const NAV_HIDE_AFTER = 120;        // px scrolled before the nav may hide
const CARD_SCALE_DROP = 0.12;      // scale lost at 50vw from viewport center
const BOARD_ROT = [-8, 6];         // deg at hero top / hero bottom
const WORD_FLOOR = 0.15;           // opacity of unrevealed words

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// stagger index for hero letters
document.querySelectorAll('.hero__title .ch').forEach((el, i) => el.style.setProperty('--i', i));

// split the quote into words (Japanese: per character group separated by 、。 and spaces)
const quoteP = document.querySelector('.voice__quote p');
const words = quoteP.textContent.match(/[^、。\s]+[、。]?/g) || [];
quoteP.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join('');
const wordEls = [...quoteP.querySelectorAll('.w')];

// ---- loader: count = round(100 * easeOutCubic(t)), t = elapsed / LOADER_MS ----
const count = document.querySelector('.loader__count');
const bar = document.querySelector('.loader__bar');
const t0 = performance.now();
function loaderTick(now) {
  const t = reduce ? 1 : clamp((now - t0) / LOADER_MS);
  const p = easeOutCubic(t);
  count.textContent = String(Math.round(p * 100));
  bar.style.transform = `scaleX(${p})`;
  if (t < 1) requestAnimationFrame(loaderTick);
  else root.classList.add('ready'); // ready
}
requestAnimationFrame(loaderTick);

// ---- scroll loop ----
const nav = document.querySelector('.nav');
const hero = document.querySelector('.hero');
const board = document.querySelector('.hero__board');
const lessons = document.querySelector('.lessons');
const track = document.querySelector('.lessons__track');
const cards = [...track.children];
const voice = document.querySelector('.voice');

let lastY = 0, vw = 0, vh = 0, lessonsTop = 0, lessonsLen = 0, trackTravel = 0, voiceTop = 0, voiceLen = 0, heroH = 0;
function measure() {
  vw = innerWidth; vh = innerHeight;
  heroH = hero.offsetHeight;
  lessonsTop = lessons.offsetTop; lessonsLen = lessons.offsetHeight - vh;
  trackTravel = Math.max(0, track.scrollWidth - vw);
  voiceTop = voice.offsetTop; voiceLen = voice.offsetHeight - vh;
}
addEventListener('resize', measure);
measure();

function frame() {
  const y = scrollY;
  // nav hides when scrolling down past NAV_HIDE_AFTER
  nav.classList.toggle('is-hidden', y > NAV_HIDE_AFTER && y > lastY);
  lastY = y;

  // board: rot = lerp(BOARD_ROT[0], BOARD_ROT[1], clamp(y / heroH))
  const hp = clamp(y / heroH);
  board.style.setProperty('--board-rot', `${BOARD_ROT[0] + (BOARD_ROT[1] - BOARD_ROT[0]) * hp}deg`);

  // lessons: p = clamp((y - lessonsTop) / lessonsLen); x = -p * trackTravel
  const p = clamp((y - lessonsTop) / lessonsLen);
  track.style.transform = `translate3d(${-p * trackTravel}px,0,0)`;
  for (const c of cards) {
    const r = c.getBoundingClientRect();
    const d = Math.min(1, Math.abs(r.left + r.width / 2 - vw / 2) / (vw / 2));
    c.style.transform = `scale(${1 - CARD_SCALE_DROP * d})`;
  }

  // quote: word i opacity = WORD_FLOOR + (1 - WORD_FLOOR) * clamp(q * N - i)
  if (!reduce) {
    const q = clamp((y - voiceTop) / voiceLen);
    const n = wordEls.length;
    wordEls.forEach((w, i) => { w.style.opacity = String(WORD_FLOOR + (1 - WORD_FLOOR) * clamp(q * n - i)); });
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
