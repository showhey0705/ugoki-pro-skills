// Sticky card stack. The cards are `position: sticky` in CSS and already cover each other; this module adds what
// follows the scroll: each card that is already pinned shrinks, lifts and loses its text while the later ones arrive.
//
//   depth_i = n − 1 − i                              (cards still to come after card i; the last card has 0 and never moves)
//   start_i = top_i − pin                            (scroll position where card i reaches its sticky line)
//   end     = top_(n−1) − pin                        (… where the LAST card reaches it; the same for every card)
//   p_i     = clamp((scrollY − start_i) / (end − start_i), 0, 1)        linear, no easing, no delay
//   card i  : transform = translateY(−LIFT · depth_i · p_i px) scale(1 − SHRINK · depth_i · p_i)   origin: center top
//   face i  : opacity   = 1 − p_i
//
// top_i is the card's place in the document with no sticky shift and no transform, so it is worked out from the
// track (track top + the heights and gaps before the card), not read from the card itself.
const SHRINK = 0.1;   // scale lost per card of depth          (4 cards → 0.7, 0.8, 0.9, 1)
const LIFT = 20;      // px lifted per card of depth           (4 cards → −60, −40, −20, 0)

export function startStack(section, { shrink = SHRINK, lift = LIFT } = {}) {
  const cards = [...section.querySelectorAll('[data-stack-card]')];
  const n = cards.length;
  if (n < 2) return { refresh() {}, stop() {} };
  const track = cards[0].parentElement;
  const faces = cards.map((c) => c.firstElementChild);
  let starts = [], end = 0, last = [];

  const measure = () => {
    const pin = parseFloat(getComputedStyle(cards[0]).top) || 0;
    const cs = getComputedStyle(track);
    const gap = parseFloat(cs.rowGap) || 0;
    let top = track.getBoundingClientRect().top + scrollY + (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.borderTopWidth) || 0);
    starts = cards.map((c) => { const s = top - pin; top += c.offsetHeight + gap; return s; });
    end = starts[n - 1];
    last = [];
    place();
  };

  const place = () => {
    const y = scrollY;
    for (let i = 0; i < n - 1; i++) {
      const depth = n - 1 - i;
      const len = end - starts[i];
      const p = len > 0 ? Math.min(1, Math.max(0, (y - starts[i]) / len)) : 0;
      if (p === last[i]) continue;
      last[i] = p;
      cards[i].style.transform = p ? `translateY(${(-lift * depth * p).toFixed(2)}px) scale(${(1 - shrink * depth * p).toFixed(4)})` : '';
      faces[i].style.opacity = p ? (1 - p).toFixed(3) : '';
    }
  };

  addEventListener('scroll', place, { passive: true });
  addEventListener('resize', measure);
  const ro = new ResizeObserver(measure);          // fonts arriving, the column changing width
  ro.observe(track);
  measure();

  return {
    refresh: measure,
    stop() {
      removeEventListener('scroll', place); removeEventListener('resize', measure); ro.disconnect();
      cards.forEach((c, i) => { c.style.transform = ''; faces[i].style.opacity = ''; });
    },
  };
}
