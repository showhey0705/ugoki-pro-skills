// やまぶき蜂蜜舎: the parts added around the demo's honey page.
// - The name drips in: each letter comes down from above, stretched long and soft at first, then gathers
//   to its shape, slowly, one after another. Rebuilt from the library's T-114 text-reveal-component
//   (letters come in one by one from an offset, tilt and opacity, 0.05 s apart): here the offset is
//   upward, the tilt is a vertical stretch hung from the letter's top, with a blur, and the timing is
//   slower (1.6 s, 0.07 s apart), the way honey falls.
// - After it, the brand row, the about lines and the buy line rise into place, 90 ms apart.
// - The button-kit B03's refraction and light that follows the pointer (liquid.js).
import { initLiquid } from './liquid.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
initLiquid();

// The honey illustrations over the photos' edges (L-027): each pops in once, when 20 % of its photo is on the screen
const decos = document.querySelectorAll('.deco');
if (!reduced && 'IntersectionObserver' in window && decos.length) {
  root.classList.add('js-deco');
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.querySelector('.deco')?.classList.add('is-in');
      seen.unobserve(entry.target);
    }
  }, { threshold: 0.2 });
  decos.forEach((deco) => seen.observe(deco.parentElement));
}

if (!reduced) root.classList.add('is-entering');

// the page shows once js/index.js takes "loading" off the body (fonts and images ready)
function whenShown() {
  return new Promise((resolve) => {
    if (!document.body.classList.contains('loading')) return resolve();
    const watch = new MutationObserver(() => {
      if (document.body.classList.contains('loading')) return;
      watch.disconnect();
      resolve();
    });
    watch.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  });
}

async function enter() {
  await whenShown();
  if (reduced) return;
  const name = document.querySelector('[data-drip]');
  const split = SplitText.create(name, { type: 'chars', charsClass: 'char' });
  gsap.set(name, { visibility: 'visible' });
  root.classList.remove('is-entering');

  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.from(split.chars, {
    yPercent: -55,
    scaleY: 1.6,
    scaleX: 0.86,
    transformOrigin: '50% 0%',
    opacity: 0,
    filter: 'blur(10px)',
    duration: 1.6,
    stagger: 0.07,
    clearProps: 'filter,transform,opacity',
  });
  tl.from(['.brand', '.hero__about', '.hero__buy'], {
    y: 18,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.09,
    clearProps: 'transform,opacity',
  }, 0.55);
}

enter();
