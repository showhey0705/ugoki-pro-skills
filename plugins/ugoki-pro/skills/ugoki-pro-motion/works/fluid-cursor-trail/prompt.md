---
title: Mizumon Studio — ink that follows the cursor (fluid simulation)
industry: 墨流しの工房・作品と体験の予約（架空ブランド）
tags: [淡い灰色の地, 大見出し, 流体, カーソル, WebGL2, 色の渦, fluid-trail, セクション]
source: CodeGrid のデモの構成と動きを参考に、流体の計算（Stable Fluids、Jos Stam 1999）から自前で書き直した。
added: 2026-11-11
---

# Prompt: fluid cursor trail ("Paper marbled with sumi ink on still water")

Build **one light grey (#f2f2f2) screen with a three-line black headline, and ink that follows the pointer and opens a window onto a colour swirl** in plain HTML, CSS and one JS module (`fluid.js`), with no build step and no library. The pointer stirs a small 2D fluid written by hand in WebGL2 after the Stable Fluids method (semi-Lagrangian advection, a Jacobi pressure solve, vorticity confinement) and drops ink into it. The ink is cut at a threshold of 1 into a hard-edged window drawn on a canvas over the section (normal blending). Inside the window a blue / magenta / orange swirl shows (a looping video texture when `VIDEO_URL` is set, otherwise a swirl drawn in the shader with the same colours), and the headline turns white there, because the headline is also drawn into a texture from its own layout. Thin ink outside the window (0.18–1) leaves a soft grey shadow of at most 16 % opacity. Ink fades 5 % per 1/60 s and is gone 0.5–0.7 s after the pointer stops; 1.8 s after the last splat the loop stops drawing. Until the first real input (on a GPU, from 2 s after load), an invisible cursor draws a figure eight in 2.8 s strokes with 1.7 s rests.

## Media

One optional slot: a 5–8 s, 1280×720 H.264 loop of dark blue / magenta / orange ink blooming in water (no white background, no text, logos, people or outlined subjects), ≤ 1.5 MB, served with CORS, set in `VIDEO_URL` in fluid.js or `<section data-fluid-video="…">`. It is empty in this build : the shader swirl is shown instead. The logo is the word "Mizumon" set in Inter 900.

## Type and colour

- **Headline and logo:** Inter 900. Headline `clamp(3rem, 10vw, 15rem)` (144 px at 1440 wide), line-height 0.9, letter-spacing −0.04em, uppercase. Logo 1rem, letter-spacing −0.02em, uppercase.
- **Links:** Zen Kaku Gothic New 500, 0.8125rem (13 px), line-height 1.4, letter-spacing 0.06em.
- Both from `https://fonts.googleapis.com/css2?family=Inter:wght@900&family=Zen+Kaku+Gothic+New:wght@500&display=swap`, loaded with `media="print" onload="this.media='all'"`. Fallbacks: `"Arial Black", "Helvetica Neue", Arial, sans-serif` and `"Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic", Meiryo, sans-serif`.
- **Colours:** `--paper: #f2f2f2`, `--ink: #000`. In fluid.js: shadow tint `SHADOW_TINT = [0.16, 0.18, 0.28]` (#292e47) and the swirl's four colours #0d0d4d navy, #1a2ef2 blue, #e61a8c magenta, #ff7a14 orange.
- `<html lang="ja">`; the headline is English display lettering (`<h1 lang="en">`), every label and aria text is Japanese.

## Structure (1440×900)

- `*` margin 0, padding 0, border-box. `html, body { background: var(--paper) }`.
- `section.ft[data-section="fluid-trail"][data-fluid][aria-label="水紋工房の紹介"]` — `position: relative; isolation: isolate; height: 100svh; padding: 2rem; display: flex; flex-direction: column; justify-content: center; overflow: hidden; background: var(--paper); touch-action: pan-y`. `isolation` keeps the blend inside the section.
- `nav.ft-nav[aria-label="サイト内の案内"]` — absolute, top 0, left 0, width 100 %, padding 2rem, flex `space-between`, `align-items: flex-start`, z-index 2. Left: `a.ft-logo` "Mizumon" (`aria-label="水紋工房 トップ"`, 80.4×24 at 32, 32). Right: `ul.ft-links` (flex, gap 4rem, no bullets) with four links 作品 / 工房について / お知らせ / 体験を予約する at y 37, x 954.2 / 1045.7 / 1192.4 / 1311.5, right edge 1408.
- Links: `a::after` is a 2 px `currentColor` line 4 px below the label, `scaleX(0)` from the right; on `:hover` (inside `@media (hover: hover)`) and `:focus-visible` it is `scaleX(1)` from the left in 0.25 s `cubic-bezier(.3, 0, .2, 1)`. `:focus-visible` also gets `outline: 2px solid var(--ink); outline-offset: 6px`.
- `div.ft-head` (z-index 1) > `h1[data-fluid-text]` (flex column) > three `span`s (`display: block; white-space: nowrap`): "Paper marbled" (`align-self: flex-start`, x 32, 1146.9 wide), "with sumi ink" (`flex-end`, x 379.5, 1028.5 wide), "on still water" (`center`, x 157.3, 1125.4 wide). Each line 129.6 px; the block is 32, 255.6, 1376×388.8. `aria-label` on the h1 joins the three lines.
- `canvas.ft-canvas` (added by fluid.js, `aria-hidden`) — absolute, 0, 0, 100 %×100 %, z-index 3, `pointer-events: none`, normal blending; pixels = CSS size × min(devicePixelRatio, 2).

## Motion (fluid.js)

Constants: `SIM_MAX = 128`, `DYE_MAX = 640`, `DPR_MAX = 2`, `JACOBI = 20`, `PRESSURE_KEEP = 0.75`, `CURL = 30`, `FORCE = 96`, `DYE_SPEED = 0.25`, `RADIUS = 0.003`, `REF_DIV = 1.6`, `INK = 5.2`, `THRESHOLD = 1`, `VEL_KEEP = 0.95`, `INK_KEEP = 0.95`, `DT_MAX = 1/60`, `SETTLE_MS = 1800`, `IDLE_FIRST = 2000`, `IDLE_FPS = 30`, `IDLE_STROKE = 2800`, `IDLE_REST = 1700`, `IDLE_LOOP = 6000`, `IDLE_X = 0.36`, `IDLE_Y = 0.26`, `REAL_MOVE = 120`.

- **Grids:** long side capped, short side by the section's ratio: velocity and pressure 128×80, ink 640×400 at 1440×900 (59×128 and 296×640 at 390×844). All RGBA16F, linear, clamp to edge; needs `EXT_color_buffer_float` or `EXT_color_buffer_half_float`, otherwise no ink. Velocity is stored in CSS px per second. One full-screen triangle from `gl_VertexID`, no buffers.
- **Splat** (at most one per frame): `(dx, dy)` = sum of the pointer moves since the last frame. `p` = section uv (y up). `L = max(W, H) / 1.6` (900 px at 1440×900). `d = (uv − p) · (W, H) / L`. `v += exp(−|d|² / 0.003) · (dx, −dy) · 96`; `ink += exp(−|d|² / 0.003) · 5.2`. One splat shows as a 126.6 px disc (74.2 px at 390×844).
- **Step** (`dt = min(frame time, 1/60)`, `k = dt · 60`, neighbour differences in grid cells):
  1. `ω = ½((vR.y − vL.y) − (vT.x − vB.x))`
  2. `g = (|ωR| − |ωL|, |ωT| − |ωB|)`; `v += dt · 30 · ω · (g.y, −g.x) / (|g| + 1e−5)`
  3. `div = ½((vR.x − vL.x) + (vT.y − vB.y))`; a neighbour outside the grid gives the centre value negated (walls reflect)
  4. `p ·= 0.75`, then 20 × `p = (pL + pR + pB + pT − div) / 4`
  5. `v −= ½(pR − pL, pT − pB)`
  6. `v(uv) = v(uv − dt · v / (W, H)) · 0.95^k`
  7. `ink(uv) = ink(uv − dt · 0.25 · v / (W, H)) · 0.95^k`
  8. draw: `core = smoothstep(1 − w, 1 + w, ink)`, `w = max(fwidth(ink), 1e−4)`; `shade = smoothstep(0.18, 1, ink) · (1 − core) · 0.16`; pixels with `core + shade = 0` stay clear. `uvT = (uv.x, 1 − uv.y)`; colour = video at `0.5 + (uvT − 0.5) · cover` (cover = (1, va/sa) when the section is wider than the video, else (sa/va, 1)) or the swirl (two warps of a 4-octave value-noise fbm, mapped navy → blue at 0.2–0.5 → magenta at 0.45–0.65 → orange at 0.6–0.8, drifting 0.03–0.05 per s); `colour = mix(colour, white, headlineMask(uvT).a)`; output premultiplied `(colour · core + tint · shade, core + shade)`.
- **Headline mask:** every glyph of `[data-fluid-text]` is wrapped in a Range; its box gives x and the baseline `top + (height − (ascent + descent)) / 2 + ascent`; it is drawn white with `fillText` in the element's computed font (uppercased if `text-transform: uppercase`) into a 2D canvas of the section size × min(dpr, 2), uploaded as a texture. Redrawn on resize and on `document.fonts` `loadingdone` / `ready`. Off by ≤ 1 px from the DOM text.
- **Video:** created only when a URL is set (`muted`, `playsinline`, `loop`, `crossOrigin = "anonymous"`); `play()` when the loop wakes, `pause()` when the ink has settled, the section is off screen or the tab is hidden; a frame is uploaded only when `requestVideoFrameCallback` reports a new one.
- **Stop:** when 1800 ms have passed since the last splat (and no demo stroke is running), clear all eight targets and the canvas and stop requestAnimationFrame; the next move starts it again. Also paused while the section is off screen (IntersectionObserver) or the tab is hidden. Exactly one rAF is queued at a time.
- **Software renderer:** if `UNMASKED_RENDERER_WEBGL` matches swiftshader / llvmpipe / software (and `window.__vt`, the recorder's frozen clock, is absent), build nothing and show no demo; the first real pointermove (not touch), pointerdown or touchstart calls `startFluid` again, without a demo.
- **Demo:** 2000 ms after start, a stroke (drawn at ≤ 30 fps, step cap 1/30 s, while only the demo draws): `a = 2π t / 6000`, `x = left + W (0.5 + 0.36 sin a)`, `y = top + H (0.5 + 0.26 sin 2a)`, fed as pointer moves every frame for 2800 ms, then a 1700 ms rest; `t` only advances during strokes. It stops for good on pointerdown, touchstart, wheel, keydown, focusin inside the section, or a mouse that is ≥ 120 px from where it was first seen; smaller mouse moves are ignored while the demo runs. After it stops, the next move starts a fresh stroke.
- **Input:** `pointermove` on window for mouse and pen (passive); `touchstart` / `touchmove` on the section (passive, no `preventDefault`), because they keep arriving while the browser pans.

## Loading

The headline, logo and links are plain HTML and paint first. On `load` → `setTimeout(0)` → `import('./fluid.js')` (28.0 KB) → `startFluid(section)`, then `<html data-ready-marker="html.ready">` gets `ready`. With `prefers-reduced-motion: reduce`, fluid.js is not loaded and the link lines appear without a transition. If WebGL2 or a float render target is missing, the page stays as it is.

## Portrait (≤ 1000 px)

- Headline `font-size: 10vw` (39 px at 390), all three lines centred (`align-self: center; text-align: center`), widths 310.6 / 278.6 / 304.8 px, block at y 369.4, 105.3 tall.
- Links stack in a right-aligned column, gap 0, at y 37 / 61 / 85 / 109.
- No sideways scroll (`scrollWidth` 390), page height 844.

## Acceptance checks

1. 2 s after load a demo stroke starts at the centre (720, 450); a stroke is 100–130 px thick at 1440×900.
2. Inside the ink a blue / magenta / orange swirl shows and the black headline turns white there (edges within 1 px); outside the window a 10–30 px pale grey (#d5d6da) shadow follows the edge.
3. A stroke lasts 2.8 s, then 1.7 s of rest in which the ink fades within 0.5–1.3 s; 1.8 s after the last splat nothing is drawn.
4. Moving the mouse ≥ 120 px stops the demo; from then on ink only follows the cursor, with no line jumping from the demo point.
5. A fast sweep gives ragged, curling edges and a tail that thins to a point; a stopped cursor's 126.6 px disc is gone in 0.54 s.
6. Hovering a link draws a 2 px line from the left in 0.25 s; Tab focus shows the line and a 2 px outline.
7. At 390×844 the headline fits on three centred lines at 39 px, a finger stroke leaves a 74 px wide trail, and there is no sideways scroll.
