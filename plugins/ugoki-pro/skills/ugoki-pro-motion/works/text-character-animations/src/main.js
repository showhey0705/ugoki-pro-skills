// Wires the page: each section [data-tc] loads its own effect module (./tc/<data-tc>.js) when it comes within
// 1.5 screens, builds one effect per [data-tc-block] once the fonts are in, and plays a block when its top passes
// 80% down the screen. A block plays again only after it has left the screen, on a click on it, or from the
// section's Replay button. Until the visitor's first real input (pointerdown, touchstart, wheel, keydown, focus)
// a block that is still on screen replays IDLE_GAP ms after it ends, so a page left alone keeps moving.

const IDLE_GAP = 1600; // ms between the end of a play and the idle replay
const NEAR = '150% 0px'; // load and build a section this far ahead of the screen
const PLAY_ZONE = '0px 0px -20% 0px'; // a block plays once its top is above 80% of the screen height

const root = document.documentElement;
const sections = [...document.querySelectorAll('[data-tc]')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const effects = [];

// The idle replay stops at the first real input
let idle = true;
const stopIdle = () => {
  idle = false;
  for (const ev of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin']) removeEventListener(ev, stopIdle, true);
};
for (const ev of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin']) addEventListener(ev, stopIdle, { capture: true, passive: true });

// The web fonts' stylesheet is loaded without blocking the first paint; the effects measure letters, so they wait for it
const fontsSheet = new Promise((resolve) => {
  const link = document.getElementById('tc-fonts');
  if (!link || link.media === 'all') return resolve();
  link.addEventListener('load', () => setTimeout(resolve, 0), { once: true });
  setTimeout(resolve, 4000);
});
const loadFonts = async (block) => {
  await fontsSheet;
  const lines = [...block.querySelectorAll('[data-line]')];
  const style = getComputedStyle(lines[0] || block);
  const text = block.textContent + lines.map((l) => l.dataset.from || '').join('');
  const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  await Promise.race([document.fonts.load(font, text).catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
};

// Screen readers get each text as one plain paragraph; the animated letters are hidden from them
const addReadableCopy = (block) => {
  const copy = document.createElement('p');
  copy.className = 'visually-hidden';
  copy.textContent = [...block.querySelectorAll('[data-line]')].map((l) => l.textContent.trim()).join(' ');
  if (block.lang) copy.lang = block.lang;
  block.before(copy);
  block.setAttribute('aria-hidden', 'true');
};

const setUpBlock = (Effect, block) => {
  addReadableCopy(block);
  const effect = new Effect(block);
  effects.push(effect);
  let armed = true;
  let inView = false;
  let timer = 0;

  effect.replay = () => {
    armed = false;
    clearTimeout(timer);
    effect.play();
  };
  effect.onend = () => {
    clearTimeout(timer);
    if (!idle) return;
    timer = setTimeout(() => { if (idle && inView && !document.hidden) effect.replay(); }, IDLE_GAP);
  };

  new IntersectionObserver(([e]) => { if (e.isIntersecting && armed) effect.replay(); }, { rootMargin: PLAY_ZONE }).observe(block);
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView) return;
    // gone from the screen: hidden again, ready to play when it comes back; WebGL is given back
    clearTimeout(timer);
    armed = true;
    effect.reset();
    effect.sleep?.();
  }).observe(block);

  block.addEventListener('click', effect.replay);
  return effect;
};

const build = async (section) => {
  if (section.dataset.built !== undefined) return;
  section.dataset.built = '';
  const { default: Effect } = await import(`./tc/${section.dataset.tc}.js`);
  const blocks = [...section.querySelectorAll('[data-tc-block]')];
  for (const block of blocks) await loadFonts(block);
  const built = blocks.map((block) => setUpBlock(Effect, block));
  section.querySelector('.tc__replay')?.addEventListener('click', () => built.forEach((e) => e.replay()));
};

if (reduced) {
  // the plain text, no modules
  root.classList.add('ready');
} else {
  const near = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      near.unobserve(e.target);
      build(e.target).catch((err) => console.warn(`${e.target.dataset.tc}:`, err));
    }
  }, { rootMargin: NEAR });
  sections.forEach((s) => near.observe(s));

  // ready once the first section is built (or after 4 s)
  const first = sections[0];
  const ready = () => root.classList.add('ready');
  const wait = setTimeout(ready, 4000);
  build(first).then(() => { clearTimeout(wait); ready(); }, ready);

  let resizeTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => effects.forEach((e) => e.refresh()), 200);
  });
}
