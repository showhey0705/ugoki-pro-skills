---
title: TIDE LINE — dawn surf school LP with a counter loader, rising title letters, a pinned sideways lesson track and a word-by-word quote
industry: サーフスクール（架空ブランド）
tags: [LP, サーフスクール, 夜明け, 海, 大きな文字, ローダー, 横スクロール, sticky, 語の表示, マーキー, scroll-driven, raf-loop, css, tide-line]
source: 参照元なし。Ugoki Pro の自作。素材は仮の絵（グラデーション）。
added: 2026-11-13
---

# Prompt: dawn surf school LP ("TIDE LINE")

Build a **6-part landing page for a fictional dawn surf school, TIDE LINE**, in plain HTML, CSS and one ES module, with no framework, no build step and 0 libraries: 3 files (`index.html` 4.5 KB, `style.css` 6.6 KB, `main.js` 3.6 KB, about 80 lines) plus 7 media files. A 1.6 s loader counts 0 → 100 on a sand screen and slides up in 0.8 s; under it 8 Anton letters ("TIDE / LINE", 220 px) rise one by one over a looping 6 s video while a coral board on the right tilts from −8° to 6° as you scroll the hero. Then the page pins for 200vh while 4 lesson cards slide 856 px left and shrink to 0.88 away from the centre, pins for 100vh while a 7-word Japanese quote darkens word by word from opacity 0.15 to 1, runs a 24 s partner marquee, and ends on a full coral booking screen. Every scroll-linked value is computed each frame straight from `scrollY` (no smoothing, no inertia, 0 scroll events); the page is 6640 px tall at 1440×900 and 6076 px at 390×844.

## Media

7 files, 151 KB in total. All are placeholder pictures made of flat gradients (no photos); keep them as they are for a faithful rebuild.

| Key | File | Size | Bytes | Fit | Shows |
|---|---|---|---|---|---|
| `hero` (video) | `src/assets/hero.mp4` | 1280×720, 24 fps, 6.0 s, H.264, no audio | 61,571 | `object-fit: cover`, centre, `opacity: 0.85` over `#0b1d33` | Near-black field `#06121e` with one soft blue radial glow (brightest ring about `#2e6d8e`, darker core) centred about 640 px down the 720 px frame, drifting left from x ≈ 880 to x ≈ 370 over the 6 s and jumping back at the loop. No objects. |
| `hero-poster` | `src/assets/hero-poster.jpg` | 1280×720 | 17,839 | `poster` of the video (same box) | Centred radial glow: dark core `#0c1e34` at (615, 415), bright ring `#2e6d8e` about 150 px out, glow fading to `#09131f` by about 470 px; corners `#09131f`. |
| `board` | `src/assets/board.png` | 1200×360 (10:3), transparent | 4,821 | `<img width="600" height="180">`, shown 400×120 at 1440 (`height: auto`) | One coral ellipse about 1180×300 (x 10–1190, y 30–330), vertical gradient `#f7674d` (top) → `#c6524d` (bottom). Stands in for a surfboard seen from the side. |
| `lesson-1` | `src/assets/lesson-1.jpg` | 960×1200 (4:5) | 18,562 | `aspect-ratio: 4/5; object-fit: cover`, 360×450 at 1440 | Horizontal gradient: coral `#ec644c` at the left edge → ink `#0b1d33`, flat ink from x ≈ 750. |
| `lesson-2` | `src/assets/lesson-2.jpg` | 960×1200 | 16,682 | same | Diagonal gradient: tide blue `#2f7090` top-left → sand `#eee6d1` bottom-right (sand fills about the lower-right 55%). |
| `lesson-3` | `src/assets/lesson-3.jpg` | 960×1200 | 16,754 | same | Diagonal gradient: sand `#eee6d3` top-left → deep blue `#16466c` bottom-right. |
| `lesson-4` | `src/assets/lesson-4.jpg` | 960×1200 | 18,988 | same | Diagonal gradient: ink `#0c1c33` top-left → coral `#ff6a4c` bottom-right (coral fills about the lower 50%). |

- Video tag: `<video class="hero__video" src="…mp4" poster="…jpg" autoplay muted loop playsinline width="1280" height="720">`.
- Cards: `<img … width="960" height="1200" loading="lazy">` with alt texts `波打ち際のレッスン`, `パドリングの練習`, `テイクオフの瞬間`, `朝日の中の休憩` (cards 1–4). Board: `alt=""`, not lazy.
- The logo is not a file: inline this SVG (120×24 px, `currentColor`):

```html
<svg class="logo" viewBox="0 0 120 24" width="120" height="24" aria-hidden="true"><path d="M0 14 C10 4 20 4 30 14 S50 24 60 14 S80 4 90 14 S110 24 120 14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="6" r="4" fill="currentColor"/></svg>
```

- When re-skinning with real media keep the slots: `hero` a 6 s seamless loop with nothing in it and the lower-left third dark (the title sits there); `board` one hero object, sideways, transparent, 10:3, mostly coral; 4 lesson pictures 4:5 in the order first step → second step → the most active moment → a quiet ending.

## Type and colour

- One Google Fonts link: `family=Anton&family=Inter+Tight:wght@400;600&family=Noto+Sans+JP:wght@400;700&display=swap`, plus 2 `preconnect`s (`fonts.googleapis.com`, `fonts.gstatic.com` with `crossorigin`).
- `--display: 'Anton', 'Noto Sans JP', sans-serif` (always uppercase, weight 400). `--body: 'Inter Tight', 'Noto Sans JP', sans-serif`. Japanese characters fall through to Noto Sans JP; the quote (weight 700) renders its kana in Noto Sans JP 700 and its digits in Inter Tight 600.
- Headings: `.hero__title` (h1), `.lessons__title` (h2), `.card h3` and `.closing__title` (h2) each get an explicit `font-weight: 400` (resets the browser's default bold of 700 on h1–h3; without it Anton would be faux-bolded). `.loader__count` and `.partners__row li` are not headings and need no weight rule (400 by default). `.partners__title` (h2) is the one heading left with 0 weight rule, so it keeps the default 700.
- `html` font-size is left at 16 px; `line-height` is set in only 4 places (below), everything else stays `normal`.

| Role | Font | Size at 1440 (u = 10 px) | Line-height | Tracking | Weight / case |
|---|---|---|---|---|---|
| Loader number | Anton | 24u = 240 px | 1 | 0 | 400 |
| Nav links | Inter Tight | 1.4u = 14 px | normal | 0.08em | 600, uppercase |
| Hero eyebrow | Inter Tight | 1.4u = 14 px | normal | 0.2em | 400, uppercase, `#efe6d2` |
| Hero title | Anton | 22u = 220 px | 0.86 (189.2 px) | −0.01em | 400, uppercase |
| Hero lead | Inter Tight / Noto | 2u = 20 px | normal | 0 | 400 |
| Lessons title | Anton | 7u = 70 px | normal (105 px box) | 0 | 400, uppercase |
| Card heading | Anton | 3.2u = 32 px | normal | 0 | 400, uppercase |
| Card text | Inter Tight / Noto | 1.6u = 16 px | normal | 0 | 400 |
| Quote | Inter Tight / Noto | 6u = 60 px | 1.25 (75 px) | 0 | 700 |
| Quote cite | Inter Tight | 1.6u = 16 px | normal | 0 | 400, `font-style: normal`, `#ff6a4d` |
| Partners label (h2) | Inter Tight | 1.4u = 14 px | normal | 0.2em | no `font-weight` rule (h2 default 700, same as writing 700); Inter Tight is loaded only at 400 and 600, so the 600 file is the one drawn; uppercase |
| Partner names | Anton | 6u = 60 px | normal (91 px row) | 0 | 400, uppercase |
| Closing title | Anton | 12u = 120 px | 0.9 (108 px) | 0 | 400, uppercase |
| Closing meta | Inter Tight / Noto | 2u = 20 px | normal | 0 | 400 |
| Closing button | Inter Tight / Noto | 1.6u = 16 px | normal | 0 | 600 |
| Closing note | Inter Tight | 1.2u = 12 px | normal | 0 | 400 |

Colours: exactly 5, as `:root` variables. No gradients in CSS, no shadows, no filters, no borders, 0 px radius everywhere, no `#fff`/`#000`.

| Token | Hex | Used for |
|---|---|---|
| `--ink` | `#0b1d33` | `html` background (shows under the 0.85 video), quote section, closing button, text on light grounds |
| `--tide` | `#2f6f8f` | partners band, button hover |
| `--sand` | `#efe6d2` | loader ground, lessons ground, hero eyebrow text |
| `--foam` | `#f8f5ee` | text on dark grounds, nav (via `mix-blend-mode: difference`, see Nav for the resulting colours) |
| `--coral` | `#ff6a4d` | loader bar, nav "Book", quote cite, closing ground |

Curves: `--ease-out: cubic-bezier(0.2, 0.8, 0.2, 1)`, `--ease-inout: cubic-bezier(0.7, 0, 0.2, 1)`, plus `linear` for the marquee. JS helpers: `clamp(v, a=0, b=1) = min(b, max(a, v))`, `easeOutCubic(t) = 1 − (1 − t)³`.

## Scale and structure

- Unit: `--u: calc(100vw / 144)` (10 px at 1440); every size is `calc(n * var(--u))`. Only the logo (120×24) is in fixed px. Check frame: 1440×900.
- Reset: `* { box-sizing: border-box; margin: 0; padding: 0 }`. `html { background: var(--ink); color: var(--foam); font-family: var(--body) }`, `body { overflow-x: hidden }`, `html:not(.ready) body { overflow: hidden }` (no scrolling for the first 1.6 s), `a { color: inherit; text-decoration: none }`. Never give `main`, `body` or `.hero` a background (it would hide the `z-index: −1` video).
- `<html lang="ja" data-ready-marker="html.ready">`; `<title>TIDE LINE — 夜明けのサーフスクール</title>`; `<meta name="description" content="日の出前の 90 分だけ開く、少人数のサーフスクール。">`; viewport `width=device-width, initial-scale=1`; `<script type="module" src="main.js">` as the last child of `body`.
- DOM, top to bottom (class names as written):

```html
<div class="loader" aria-hidden="true"><span class="loader__count">0</span><span class="loader__bar"></span></div>
<header class="nav"><a class="nav__logo" href="#top" aria-label="TIDE LINE ホーム">svg.logo</a>
  <nav class="nav__menu"><a href="#lessons">Lessons</a><a href="#voice">Voice</a><a class="nav__cta" href="#book">Book</a></nav></header>
<main id="top">
  <section class="hero">video.hero__video, p.hero__eyebrow, h1.hero__title[aria-label="TIDE LINE"] > span.hero__line ×2 > span.ch ×4, p.hero__lead, img.hero__board</section>
  <section class="lessons" id="lessons"><div class="lessons__sticky">h2.lessons__title, div.lessons__track > article.card ×4 (img, h3, p)</div></section>
  <section class="voice" id="voice"><blockquote class="voice__quote"><p>…</p><cite>…</cite></blockquote></section>
  <section class="partners">h2.partners__title, div.partners__marquee > ul.partners__row > li ×8</section>
</main>
<footer class="closing" id="book">h2.closing__title, p.closing__meta, a.closing__cta, small.closing__note</footer>
```

- Write the 4 `span.ch` of each line with 0 whitespace between them (any space widens the letter gaps).
- Page map at 1440×900 (page y): hero 0–900, lessons 900–3600 (300vh, pinned 1800 px), voice 3600–5400 (200vh, pinned 900 px), partners 5400–5740 (340 px), closing 5740–6640. Total 6640 px.
- Scroller: the window. 2 `position: sticky; top: 0; height: 100vh` stages (`.lessons__sticky`, `.voice__quote`); no JS pinning.
- Layers: hero video `z-index: −1` (absolute inside `.hero`); content `auto`; nav `fixed`, `z-index: 40`; loader `fixed; inset: 0`, `z-index: 50`.

## Loader

- `.loader`: full screen 1440×900, background `#efe6d2`, text `#0b1d33`, `display: grid; place-items: center`, `transition: transform 0.8s var(--ease-inout)`; `html.ready .loader { transform: translateY(-100%) }`. It is never removed from the DOM.
- `.loader__count`: Anton 240 px, `line-height: 1`, starts as text `0`, centred.
- `.loader__bar`: `position: absolute; left: 0; bottom: 0; width: 100%; height: 0.6u (6 px)`, `#ff6a4d`, `transform-origin: 0 50%`, starts `scaleX(0)`.

## Nav

- `.nav`: `position: fixed; top: 0; left: 0; right: 0; z-index: 40; display: flex; justify-content: space-between; align-items: center; padding: 2.4u 4u` (24 px 40 px), height 76 px (the logo link is 28 px tall from the 16 px line), `mix-blend-mode: difference`, colour `#f8f5ee`, no background, `transition: transform 0.4s var(--ease-out)`. `.nav.is-hidden { transform: translateY(-100%) }`.
- Logo at x 40–160, y 24–48 (the SVG stays inline).
- `.nav__menu`: `display: flex; gap: 3.2u` (32 px), 14 px, 600, 0.08em, uppercase, right edge at x 1400, text top at y 29.5. `.nav__cta` ("Book") is `#ff6a4d` (shown through the blend).
- Resulting nav colours (difference = |nav − ground| per channel), logo and Lessons/Voice (foam) / Book (coral): over the hero video ≈ light cream / orange (over flat ink `#edd8bb` / `#f44d1a`); over the sand lessons `#090f1c` (near-black) / `#107c85` (teal); over the ink quote `#edd8bb` / `#f44d1a`; over the tide partners band `#c9865f` / `#d00542`; over the coral closing `#078ba1` / `#000000` (Book disappears). Do not hand-code these: they come from the blend alone.

## Hero

- `.hero`: `position: relative; height: 100vh; overflow: hidden; display: grid; align-content: end; padding: 0 4u 6u` (40 px sides, 60 px bottom). Contents stack at the bottom.
- `.hero__video`: `position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; opacity: 0.85`.
- Copy, verbatim: eyebrow `Dawn surf school — Shonan` (y 392–409); title `TIDE` / `LINE`, 2 lines of 189.2 px, y 409–787, left x 40; lead `日の出前の 90 分だけ開く、6 人までのサーフスクール。` with `margin-top: 2.4u` (24 px), `max-width: 60u` (600 px), y 811–840, starts `opacity: 0`.
- `.hero__line`: `display: block; overflow: hidden` (the reveal window). `.ch`: `display: inline-block; transform: translateY(110%)` at rest.
- `.hero__board`: `position: absolute; right: 4u; top: 38vh; width: 40u; height: auto` → box x 1000–1400, y 342–462 (400×120), `transform: rotate(var(--board-rot, -8deg))` around its centre (1200, 402). The x/y box above is the layout box before rotation; at −8° the drawn bounding box is about x 994–1406, y 315–489 (413×175). JS writes `--board-rot` as an inline custom property on the `.hero__board` element itself (`board.style.setProperty('--board-rot', … + 'deg')`), not on `.hero` or `:root`.

## Lessons (pinned sideways track)

- `.lessons`: `height: 300vh` (2700 px), background `#efe6d2`, text `#0b1d33`.
- `.lessons__sticky`: `position: sticky; top: 0; height: 100vh; overflow: hidden; display: grid; align-content: center`. On screen: title top y 108, track top y 245, card bottoms y 792.
- `.lessons__title`: `4 lessons, one tide`, 70 px Anton, `padding: 0 4u`, `margin-bottom: 3.2u` (32 px), 105 px tall.
- `.lessons__track`: `display: flex; gap: 3.2u` (32 px); `padding: 0 4u 0 50vw` (card 1 starts at x 720); `will-change: transform`. `scrollWidth` = 720 + 4 × 360 + 3 × 32 + 40 = 2296 px.
- `.card`: `flex: 0 0 36u` (360 px), `transform-origin: 50% 100%` (shrinks toward its bottom centre, so all 4 bottoms stay at y 792), 547 px tall. `img`: `display: block; width: 100%; aspect-ratio: 4/5; height: auto; object-fit: cover` (360×450). `h3`: `margin-top: 1.6u` (16 px). `p`: `margin-top: 0.8u` (8 px).
- Cards, verbatim (h3 / p): `01 First Light` / `4:50 集合。砂浜で 20 分。`; `02 Paddle` / `腰の深さで 30 分。`; `03 Take Off` / `1 人 8 本まで。`; `04 Coffee` / `6:20 解散。`.
- No hover, no click on cards (0 pointer effects).

## Voice (pinned quote)

- `.voice`: `height: 200vh` (1800 px), background `#0b1d33`.
- `.voice__quote`: `position: sticky; top: 0; height: 100vh; display: grid; align-content: center; padding: 0 12u` (120 px sides).
- Quote text, verbatim in the HTML: `波は毎朝ちがう。だから 6 人で、同じ 1 本を見る。` — 60 px, 700, `line-height: 1.25`, 1200 px wide, 2 lines, on screen y 349–499. After word-splitting the 3 half-width spaces disappear, so it renders as 「波は毎朝ちがう。だから6人で、同じ1本を見る。」.
- `.voice__quote .w { display: inline-block; opacity: 0.15 }` at rest, and `text-wrap: balance` on the paragraph, so a line never breaks inside a word or leaves 1–2 characters alone.
- Cite `— Head coach, Mio`: `margin-top: 3.2u` (32 px), 16 px, `#ff6a4d`, on screen y 531–551.

## Partners (marquee)

- `.partners`: `padding: 10u 0` (100 px top and bottom), background `#2f6f8f`, 340 px tall.
- `.partners__title`: `Supported by`, `padding: 0 4u`, `margin-bottom: 3.2u` (32 px).
- `.partners__marquee { overflow: hidden }`; `.partners__row { display: flex; width: max-content; list-style: none; animation: marquee 24s linear infinite }`; `li` Anton 60 px uppercase, `padding-right: 8u` (80 px), `white-space` left at `normal` (0 rules): `width: max-content` on the row already keeps every name on one line.
- 8 items: `Kaigan Coffee`, `Nami Wax`, `Shonan Board Works`, `Asa Radio`, then the same 4 again each with `aria-hidden="true"`. Row 3230 × 91 px (one set = 1615 px, wider than the 1440 screen).

## Closing

- `footer.closing`: `min-height: 100vh; display: grid; align-content: center; justify-items: start; gap: 2.4u` (24 px); `padding: 0 4u`; background `#ff6a4d`; text `#0b1d33`.
- `Book a dawn session` (120 px, 0.9, on screen y 310–418, 995 px wide, 1 line); `土日 4:50–6:20 / 1 回 ¥6,600 / 道具込み` (20 px, y 442–471); button `予約する` → `mailto:hello@example.com` (`display: inline-block; padding: 1.6u 4u` = 16 px 40 px, `#0b1d33` ground, `#f8f5ee` text, 600, 16 px, 144×56, y 495–551, `transition: background-color 0.3s var(--ease-out)`, `:hover { background-color: #2f6f8f }`); `© TIDE LINE` as `<small>` 12 px, y 575–590.

## Motion

Inputs: time since the script started (loader, entrance), `scrollY` read every frame, and hover on 1 button. Pointer position is used 0 times. Named constants at the top of `main.js`:

```js
const LOADER_MS = 1600, NAV_HIDE_AFTER = 120, CARD_SCALE_DROP = 0.12, BOARD_ROT = [-8, 6], WORD_FLOOR = 0.15;
```

Start-up order (once): set `--i` = 0…7 on the 8 `.ch`; split the quote into words; start the loader clock; `measure()`; start `frame()`.

**Word split.** `words = p.textContent.match(/[^、。\s]+[、。]?/g)`, then `p.innerHTML = words.map(w => '<span class="w">' + w + '</span>').join('')`. 7 words: 「波は毎朝ちがう。」「だから」「6」「人で、」「同じ」「1」「本を見る。」.

**Loader (time).** `t0 = performance.now()` read once when `main.js` (a deferred module, so after HTML parsing) first runs, not navigation start; every time in this prompt is measured from that `t0` (on a local server it lands about 50–200 ms after navigation); each rAF: `t = clamp((now − t0) / 1600)`, `p = easeOutCubic(t)`, count text = `round(100·p)`, bar `scaleX(p)`. At 0.8 s the count is 88 and the bar 87.5%. On the frame where `t = 1` (1.6 s) add class `ready` to `<html>` and stop this loop. The loader then moves `translateY(−100%)` in 0.8 s on `--ease-inout`, gone at 2.4 s; scrolling unlocks at 1.6 s. Readiness does not wait for fonts or media (0 waits).

**Entrance (0 = `ready`).** `html.ready .ch { transform: translateY(0); transition: transform 0.6s var(--ease-out); transition-delay: calc(var(--i) * 0.06s) }` — letter i (T=0, I=1, D=2, E=3, L=4, I=5, N=6, E=7) starts at i × 60 ms; the last starts at 420 ms and lands at 1020 ms. `html.ready .hero__lead { opacity: 1; transition: opacity 0.6s var(--ease-out) 0.5s }` — done at 1100 ms. The letters rise while the loader is still leaving (0–800 ms overlap). Put the transitions on the `html.ready …` rules only (0 on bare `.ch`).

**`measure()`** (on load and every `resize`): `vw = innerWidth`, `vh = innerHeight`, `heroH = hero.offsetHeight`, `lessonsTop = lessons.offsetTop`, `lessonsLen = lessons.offsetHeight − vh`, `trackTravel = max(0, track.scrollWidth − vw)`, `voiceTop = voice.offsetTop`, `voiceLen = voice.offsetHeight − vh`. At 1440×900: 900, 1800, 856, 3600, 900.

**`frame()`** — a second rAF loop that starts with the script and never stops; 0 scroll listeners. Per frame, in this order, with `y = scrollY`:

1. Nav: `nav.classList.toggle('is-hidden', y > 120 && y > lastY); lastY = y` (`lastY` starts at 0). It hides only on frames moving down below 120 px and starts coming back on the first still frame; 0.4 s each way.
2. Board: `hp = clamp(y / heroH)`, `--board-rot = −8 + 14·hp` deg → −8° at y 0, −1° at 450, 6° at ≥ 900.
3. Track: `p = clamp((y − lessonsTop) / lessonsLen)`, `track.style.transform = translate3d(−p·trackTravel px, 0, 0)` → 0 at y 900, −428 at 1800, −856 at ≥ 2700.
4. Card scale (after 3, via `getBoundingClientRect()`): `d = min(1, |rect.left + rect.width/2 − vw/2| / (vw/2))`, `card.style.transform = scale(1 − 0.12·d)` → 1 at the centre, 0.88 at or beyond an edge. The bottom-centre origin keeps the centre x unchanged by the scale.
5. Quote (skipped when reduced motion): `q = clamp((y − voiceTop) / voiceLen)`, word i of N = 7: `opacity = 0.15 + 0.85·clamp(q·N − i)`. At y 4050 (q 0.5): words 0–2 → 1, word 3 → 0.575, words 4–6 → 0.15. At y ≥ 4500 all 1.

Card positions at 1440×900 (left x, scale; cards 1–4):

| scrollY | track x | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 900 | 0 | 725, 0.970 | 1129, 0.905 | 1526, 0.880 | 1918, 0.880 |
| 1800 | −428 | 299, 0.959 | 688, 0.976 | 1092, 0.911 | 1490, 0.880 |
| 2700 | −856 | −116, 0.887 | 265, 0.953 | 651, 0.982 | 1055, 0.917 |

**Time-only loops.** Marquee `@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`, 24 s linear infinite → 1615 px per 24 s = 67 px/s at 1440, seamless because the second half repeats the first. Hero video 6 s loop.

**Hover.** Only `.closing__cta`: background `#0b1d33` → `#2f6f8f` in 0.3 s `--ease-out`. 0 other hover states.

Do not add: smooth-scroll libraries or lerp, scroll events, JS pinning, 3D rotation, overshoot/bounce curves, parallax at other speeds, any non-looping motion longer than 0.8 s.

## Portrait (≤ 820px; values at 390×844)

One breakpoint, `@media (max-width: 820px)`, 11 rule blocks in this order: `:root` (`--u`), `.nav__menu a:not(.nav__cta)`, `.hero__title`, `.hero__lead`, `.hero__board`, `.card`, `.card h3`, one combined `.card p, .nav__menu, .hero__eyebrow, .partners__title, .closing__cta` (font-size 2.6u), `.voice__quote`, `.voice__quote p`, `.lessons__title`. Formulas and constants do not change.

| Element | 1440 | ≤ 820 (at 390, u = 100vw/82 = 4.76 px) |
|---|---|---|
| `--u` | 100vw / 144 | `calc(100vw / 82)` |
| Nav links | 3 | `.nav__menu a:not(.nav__cta) { display: none }` → only "Book"; nav 50.8 px tall |
| Nav, eyebrow, partners label, button, card text | 1.4u / 1.4u / 1.4u / 1.6u / 1.6u | all 2.6u = 12.4 px |
| Hero title | 22u | 17u = 80.9 px, 2 lines, y 621–760 |
| Hero lead | 2u, max 60u | 3.2u = 15.2 px, `max-width: none`, 2 lines, y 772–816 |
| Board | top 38vh, width 40u | top 22vh (186 px), width 48u (228×68) |
| Card | 36u (360 px) | `flex-basis: 56u` (266 px) |
| Card heading | 3.2u | 4.4u = 20.9 px |
| Lessons title | 7u | 9u = 42.8 px |
| Quote padding / size | 12u / 6u | 4u (19 px) / 7u = 33.3 px, 3 lines |
| Track travel | 856 px | 935 px (1325 − 390) |
| Page height | 6640 px | 6076 px |

Unchanged multipliers shrink with u: cite 7.6 px, meta 9.5 px, note 5.7 px, partner names 28.5 px (row 1536 px, 32 px/s), closing title 57 px on 2 lines (103 px tall). Horizontal overflow 0 px.

## Reduced motion

`reduce = matchMedia('(prefers-reduced-motion: reduce)').matches`, read once. Loader: `t = 1` on frame 1, so the count shows 100 and `ready` is set at once. CSS: `.loader, .nav, html.ready .ch, html.ready .hero__lead { transition-duration: 0s !important; transition-delay: 0s !important }`; `.partners__row { animation-play-state: paused }` (held at x 0); `.voice__quote .w { opacity: 1 }` and step 5 of `frame()` is skipped. Track movement, card scale and board rotation stay (they are 1:1 with scroll).

## Acceptance checks

At 1440×900 (times from `t0`, the moment `main.js` runs):

1. 0.8 s: sand screen, centred "88" at 240 px, coral bar 6 px tall across 87.5% of the width.
2. 2.4 s: loader gone; "TIDE"/"LINE" 220 px at x 40, y 409–787; lead y 811–840 at opacity 1; coral board box at x 1000, y 342, 400×120, rotated −8°; video playing at 0.85.
3. Scrolling down past 120 px hides the nav (76 px slides up in 0.4 s); stopping brings it back in 0.4 s; scrolling up never hides it.
4. scrollY 450: board at −1°. scrollY 900: sand screen, title top y 108, card 1 left x 725 at scale 0.970, card bottoms at y 792.
5. scrollY 1800: track −428 px, cards at x 299 / 688 / 1092 / 1490; scrollY 2700: −856 px, card 4 at x 1055, scale 0.917.
6. scrollY 4050: quote words 1–3 at opacity 1, word 4 at 0.575, words 5–7 at 0.15; scrollY 4500: all 7 at 1.
7. Partners band (page y 5400–5740) moves left 67 px/s with no jump at the 24 s wrap; closing title y 310–418, button 144×56 turns `#2f6f8f` within 0.3 s on hover; page height 6640 px.

At 390×844:

8. Nav shows the logo and only "Book"; title 80.9 px at y 621–760; board 228 px wide at top 186 px.
9. Cards 266 px wide; the track ends at −935 px; quote is 33.3 px on 3 lines; page height 6076 px; horizontal scroll 0 px.
