---
title: Kagari Bindery — four sticky cards that pile up
industry: 製本工房・注文の流れ（架空ブランド）
tags: [生成り, 朱, 札, sticky, スクロール連動, 手順, 日本語, セクション]
source: CodeGrid のデモ「sticky cards」の構成と動きを参考に、ライブラリなしで書き直した。
added: 2026-11-11
---

# Prompt: sticky card stack ("ご相談から納品まで、四つの工程。")

Build **a "how it works" section of 4 sticky cards** in plain HTML, CSS and two small JS modules (`stack.js` 3.1 KB, `ease-scroll.js` 1.8 KB), with no build step and no library. A two-column layout: on the left 4 cards scroll up and stick 10rem from the top, one on top of the other; on the right a 3-line headline sticks beside them. While later cards arrive, every card already stuck shrinks by 10 % and lifts by 20 px per card still to come, and its text fades out — all tied linearly to the scroll position. When the 4th card (solid accent colour) reaches the line, three card rims show above it at 20 px steps, and the page ends there. The page **is this one section**: no intro screen (at scroll 0 the headline and card 1 are already in place) and no outro screen (the last scroll position is exactly the finished pile; below it only empty paper inside the same section). All visible copy is Japanese (`<html lang="ja">`).

## Media

None: 0 images, 0 videos. The only drawing is one inline SVG arrow in the 4th card: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12M11 5l5 5-5 5"/></svg>`, shown at 1.25rem.

## Type and colour

- **Japanese text:** Zen Kaku Gothic New 700 (headlines and card text). **Digits 01–03:** Outfit 700. One request, non-blocking: `https://fonts.googleapis.com/css2?family=Outfit:wght@700&family=Zen+Kaku+Gothic+New:wght@700&display=swap` with `media="print" onload="this.media='all'"` (plus a `<noscript>` copy). Fallback `"Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif`.
- **Headline** (`.display`, 1: the `<h1>` beside the cards): `font-size: clamp(2.5rem, 4.5vw, 5rem)` (64.8 px at 1440), weight 700, `letter-spacing: 0`, `line-height: 1.2`, `font-feature-settings: "palt"`; inner `<span>`s are `inline-block` so a line only breaks between phrases.
- **Colours:** `--paper: #f0ece3` (page and cards 1–3), `--ink: #1d1a16` (text, 14.7:1 on paper), `--accent: #b83d22` (digits, 4th card, arrow; paper text on it is 4.8:1), `--line: #cfc8b8` (card border). 4 colours, no gradients, no shadows.

## Structure (1440×900)

`*` has margin 0, padding 0, border-box. `html` and `body` have the paper background.

```html
<main>
  <section class="stack" data-section="steps" data-stack>
    <div class="stack-layout">
      <ol class="stack-track">
        <li class="stack-card" data-stack-card><div class="stack-face"><p>まず、原稿を見せてください</p><span class="stack-index" aria-hidden="true">01</span></div></li>
        <li …><div class="stack-face"><p>紙を選び、束見本をつくります</p><span class="stack-index">02</span></div></li>
        <li …><div class="stack-face"><p>糸でかがり、表紙でくるみます</p><span class="stack-index">03</span></div></li>
        <li …><div class="stack-face"><p>仕上げた本をお届けします</p><span class="stack-arrow" aria-hidden="true"><svg …/></span></div></li>
      </ol>
      <h1 class="display stack-headline"><span>ご相談から</span><br><span>納品まで、</span><br><span>四つの工程。</span></h1>
    </div>
  </section>
</main>
```

```css
/* top padding = the sticky line; bottom padding = one screen − line − card, so max scroll = the finished pile. Never overflow: hidden here or on any ancestor */
.stack { --pin-top: 10rem; --card-h: clamp(220px, 34svh, 340px); position: relative; padding: var(--pin-top) 0 calc(100lvh - var(--pin-top) - var(--card-h)); }   /* with vh / 34vh fallbacks declared first */
.stack-layout { max-width: 1200px; margin: 0 auto; padding: 0 2rem; display: grid; grid-template-columns: 1fr 1fr; column-gap: clamp(3rem, 5vw, 6rem); align-items: start; }
.stack-track { list-style: none; display: flex; flex-direction: column; gap: .75rem; }
.stack-card { position: sticky; top: var(--pin-top); height: var(--card-h); transform-origin: center top; background: var(--paper); border: 1.5px solid var(--line); border-radius: 1rem; }
.stack-face { display: flex; flex-direction: column; justify-content: space-between; height: 100%; padding: 1.75rem; }
.stack-face p { font-size: clamp(1.125rem, 1.5vw, 1.375rem); font-weight: 700; line-height: 1.4; max-width: 14em; }
.stack-index { align-self: flex-end; font-family: "Outfit", "Zen Kaku Gothic New", sans-serif; font-size: clamp(2.5rem, 4vw, 4.5rem); font-weight: 700; line-height: 1; letter-spacing: -.03em; color: var(--accent); }
.stack-card:last-child { background: var(--accent); border-color: var(--accent); }
.stack-card:last-child .stack-face p { color: var(--paper); }
.stack-arrow { align-self: flex-end; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 50%; background: var(--paper); color: var(--accent); }
.stack-headline { position: sticky; top: calc(var(--pin-top) + 4vh); text-align: right; }
```

Measured: `.stack` starts at y 0 and is 1854 px tall (160 + 4 × 306 + 3 × 12 + 434); layout content from x 152, columns 532 + 72 + 532; cards 532×306 with tops at 160, 478, 796, 1114 (318 apart), so card 1 sits on the sticky line at scroll 0; headline at x 756, 532×233, right-aligned, shown at 196 (its flow position is 160, sticky pushes it down 36 px); the page is 1854 px tall with 954 px of scroll — the same 954 at which card 4 reaches the line, so the bottom of the page is the finished pile with 434 px of empty paper under it. Top padding = `--pin-top` and bottom padding = `100lvh − --pin-top − --card-h` on purpose; no other section exists. No z-index anywhere: later cards cover earlier ones by source order.

## Motion

Nothing runs on time: 0 transitions, 0 animations. Two things follow `scrollY`.

**1. Sticking (CSS only).** Card i reaches the line at `start_i` = top_i − 160 → 0, 318, 636, 954. All four would un-stick at the same 954 (track bottom 1420 − card 306 − 160), which is also the last scroll position, so the page stops on the finished pile (on a host page with a following section the pile leaves as one from there). The headline stays at 196 px (160 + 4vh) for the whole 0–954.

**2. Shrink, lift, fade (`stack.js`, `export function startStack(section, { shrink = 0.1, lift = 20 } = {})`).** Constants `SHRINK = 0.1`, `LIFT = 20`. With n cards (`[data-stack-card]`), i = 0…n−1:

```
depth_i = n − 1 − i                                   3, 2, 1, 0
start_i = top_i − pin                                 pin = computed `top` of card 0 (160)
end     = top_(n−1) − pin                             954, the same for every card
p_i     = clamp((scrollY − start_i) / (end − start_i), 0, 1)       linear
card i  : transform = translateY(−LIFT·depth_i·p_i px) scale(1 − SHRINK·depth_i·p_i)
face i  : opacity   = 1 − p_i                         (.stack-face, the card's first child)
```

- The last card is never touched. At p = 1: scales 0.7 / 0.8 / 0.9, offsets −60 / −40 / −20 px, faces at 0. On screen: card 4's top at 160, rims at 140, 120, 100, widths 478.8, 425.6, 372.4 px.
- `top_i` is NOT read from the card (sticky and transforms move it): `track.getBoundingClientRect().top + scrollY`, plus the `offsetHeight` of the cards before it and the track's `row-gap` (12 px).
- Write inside the `scroll` listener itself (passive), not in a later rAF. Skip cards whose p did not change; at p = 0 clear both inline styles.
- Re-measure on `resize` and from one `ResizeObserver` on the track. Return `{ refresh, stop }`.

**3. Wheel easing (`ease-scroll.js`, `startEase()`).** `RATE = 6.3`, `LINE = 40`, `REST = 0.5`. Wheel: `preventDefault`, `target = clamp(target + deltaY × unit, 0, max)` (unit 1 for px, 40 for lines, viewport height for pages); one rAF loop: `y += (target − y) × (1 − e^(−6.3·dt))`, dt capped at 0.1 s, write `scrollTop`; stop within 0.5 px. A 600 px wheel is at 278 px after 0.1 s and 540 px after 0.37 s. Ignore wheels with `ctrlKey` and wheels that are more sideways than vertical. Any `scroll` more than 1.5 px away from the last value written re-seats `y` and `target` (touch, keys, scroll bar and `scrollTo` stay native).

## Loading

- The headline and four cards are plain HTML + inline CSS and paint first; without any script the cards still stick and cover each other.
- An inline module: on `load` → `setTimeout(0)` → `Promise.all([import('./stack.js'), import('./ease-scroll.js')])` → `startEase()`, `startStack(document.querySelector('[data-stack]'))` → add `ready` to `<html data-ready-marker="html.ready">`. If the import fails, warn once and still add `ready`.
- **Reduced motion:** neither module is imported; `ready` is added at once. The cards stick at full size (4 cards at 532 px wide, only the 4th visible at `scrollY` 954).

## Portrait (≤ 768 px wide; numbers at 390×844)

- `.stack { --pin-top: 5rem; --card-h: 200px }` (bottom padding becomes 844 − 80 − 200 = 564 px); `.stack-layout { grid-template-columns: 1fr; row-gap: 2rem }`; `.stack-headline { position: relative; top: auto; text-align: left; order: -1 }`.
- Headline 40 px × 3 lines (144 px) from y 80, above the cards; cards 326×200 with tops at 256, 468, 680, 892; starts 176, 388, 600, end 812; page 1656 px tall, max scroll 812; no sideways scroll. At the bottom only the pile shows (card 4 at 80, rims at 60, 40, 20); the headline has scrolled off.

## Acceptance checks (1440×900)

- At `scrollY` 0 (first paint) card 1's top is at 160 and the headline's at 196; card 2's top is at 478. No headline-only screen comes before.
- At 315: card 1 is 479 px wide (scale 0.90), top 140, text opacity 0.67; card 2 untouched at 163.
- At 630: card 1 scale 0.80 at 120, card 2 scale 0.90 at 140, card 3 untouched at 166.
- At 954, which is the bottom of the page (`scrollHeight` 1854): the accent card's top is at 160 with three rims at 140, 120, 100; no text shows on cards 1–3; the headline is still at 196; nothing but paper for 434 px below. No closing headline, no further screen.
- One 600 px wheel reaches 540 px in 0.37 s and stops at 600.
- At 390×844 `scrollWidth` is 390 and at `scrollY` 812 the rims sit at 60, 40, 20 above the card at 80.
