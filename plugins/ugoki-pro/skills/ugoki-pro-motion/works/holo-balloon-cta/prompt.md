---
title: NACRELLE — a one-screen CTA where a pearl-foil cloth balloon drops onto a mirror floor and becomes the button
industry: 真珠層のように色が移る塗料のアトリエ（架空ブランド）
tags: [黒地, CTA, セクション, ボタン, three.js, WebGL, 布のシミュレーション, 薄膜干渉, iridescence, 虹色, ホバー, ドラッグ, クリック, pointer, raf-loop, 画像なし, holo-balloon-cta]
source: Codrops「Exporting a Cloth Simulation from Blender to an Interactive Three.js Scene」（Joshua Guo、MIT、https://github.com/codrops/BalloonButton）を参考に、布の計算から書き直した。
added: 2026-11-13
---

# Prompt: holographic balloon CTA ("NACRELLE")

Build **one near-black call-to-action section, 100svh tall (min 640 px, max 1040 px)**, for a fictional pearl-film paint brand, NACRELLE, in plain HTML, CSS and 2 ES modules with no build step: `index.html` (about 9 462 bytes, CSS and a 40-line start-up script inline), `balloon.js` (about 22 956 bytes, the three.js scene) and `cloth.js` (about 13 588 bytes, a cloth solver with 0 dependencies) — sizes are for orientation only, not targets. The only library is **three.js r170** (`three.module.min.js` 0.170.0, 691.6 KB, MIT), imported as `import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'` (the original keeps the same file plus its `LICENSE` in `./vendor/three/build/` and imports `'./vendor/three/build/three.module.min.js'`; either path gives the same page). A centred headline, one lead line and a CSS pill button paint at 0 s with 0 image files. When the section comes within 300 px of the screen, a closed box of cloth (4.93 × 0.72 × 2.07 units, 3594 vertices) is let go at height 5 above a dark mirror floor, puffs up with air pressure while it falls, lands at 1.19 s, squashes at 1.34 s, hops at 1.64 s, settles as a 1.35-unit-tall pillow by about 3.5 s and freezes at 6.0 s. Its surface is white pearl foil with a cyan → violet → pink → gold film whose colour shifts with the view angle, the place on the foil, time (0.045 turns/s) and the pointer (0.42 turns across the section). The settled pillow is drawn 518 px wide at 1440×900 with 「お取り寄せする」 printed on its top; the real `<a>` link is laid invisibly over it. Mouse position swings the camera ±0.35 rad, hovering the link sends 1 white glint across the foil in 1.1 s, dragging turns the camera round the box, pressing dents the cloth, and a click drops the box again from height 5.

## Media

None: 0 image, video, model or data files. Everything visible is drawn:
- the background is 4 CSS gradients (see Scale and structure);
- the balloon, its mirror copy, the floor and the contact shadow are three.js meshes;
- the studio light is a scene of 7 glowing planes baked once into an environment map (`PMREMGenerator.fromScene`);
- the label 「お取り寄せする」 is drawn at run time on a 2048 × 859 canvas (see The foil);
- the only inline SVG is the 14 × 14 arrow of the secondary link: `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 7h11M8 3l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`.

## Type and colour

- One Google Fonts link: `family=Instrument+Serif:ital@0;1&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap`, with 2 `preconnect`s (`fonts.googleapis.com`, and `fonts.gstatic.com` with `crossorigin`).
- `body { font-family: "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic", sans-serif; color: #f3f1fb; -webkit-font-smoothing: antialiased }`. Instrument Serif italic is used in 1 place (the eyebrow).
- Reset: `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0 }`; `a { color: inherit; text-decoration: none }`. The h2 gets an explicit `font-weight: 500` (overrides the UA bold 700). `html { background: #07060d }`.

| Role | Element | Font | Size at 1440 (≤ 640) | Line-height | Tracking | Weight / colour |
|---|---|---|---|---|---|---|
| Eyebrow | `p.holo-eyebrow` | Instrument Serif italic, fallback Georgia | 19 px (17 px) | normal (25 px box) | 0.04em | 400, gradient text (below) |
| Title | `h2.holo-title` | Zen Kaku Gothic New | `clamp(30px, 4.1vw, 60px)` = 59.04 px (`clamp(27px, 8vw, 34px)` = 31.2 px at 390) | 1.32 (77.9 px) | 0.04em (2.36 px) | 500, `#f3f1fb` |
| Lead | `p.holo-lead` | Zen Kaku | `clamp(14px, 1.1vw, 16px)` = 15.84 px (13 px) | 1.9 (1.85 at ≤ 640) | 0 | 400, `rgba(243,241,251,0.64)` |
| Pill button | `a.holo-btn` | Zen Kaku | 17 px (16 px) | normal | 0.08em | 700, `#211a47` |
| Secondary link | `a.holo-more` | Zen Kaku | 14 px | normal | 0.06em | 400, `#f3f1fb` |
| Note | `p.holo-note` | Zen Kaku | 12 px | normal | 0.05em | 400, `rgba(243,241,251,0.64)` |
| Hint | `p.holo-hint` | Zen Kaku | 11 px | normal | 0.08em | 400, `rgba(243,241,251,0.42)` |
| Foil label (canvas) | — | `500 {px}px "Zen Kaku Gothic New", "Hiragino Sans", sans-serif` | 152 px on the 2048-px canvas | — | 0 | 500, `#3a2c7a` on `#f4f2fb` |

Colour tokens on `:root`:

| Token | Value | Used for |
|---|---|---|
| `--night` | `#07060d` | `html` ground, middle stop of the section gradient |
| `--ink` | `#f3f1fb` | title and links |
| `--mute` | `rgba(243, 241, 251, 0.64)` | lead, note |
| `--line` | `rgba(196, 184, 255, 0.34)` | 1 px underline of the secondary link |
| `--cyan` | `#8eeeff` | eyebrow gradient stop 0% |
| `--violet` | `#b49bff` | eyebrow stop 36%, focus rings |
| `--pink` | `#ff9bd8` | eyebrow stop 66%, link-hover underline |
| `--gold` | `#ffd98a` | eyebrow stop 100% |
| `--pad` | `clamp(20px, 4.4vw, 68px)` | side inset of the copy and foot (63.36 px at 1440, 20 px at 390) |

Other literal colours: section gradient `#05040a`, `#0b0914`; glows `rgba(150,120,255,0.16)`, `rgba(110,230,255,0.08)`, `rgba(255,140,210,0.08)`; pill `#c9f6ff`, `#ddd0ff`, `#ffd3ee`, `#ffeccb`, text `#211a47`; pill shadows `rgba(255,255,255,0.8)`, `rgba(120,90,200,0.28)`, `rgba(120,90,220,0.3)`, hover `rgba(140,100,240,0.45)`. 3D: floor `#0d0b16`, label ground `#f4f2fb`, label ink `#3a2c7a`.

Eyebrow gradient: `background: linear-gradient(90deg, #8eeeff, #b49bff 36%, #ff9bd8 66%, #ffd98a); -webkit-background-clip: text; background-clip: text; color: transparent`. Because the `<p>` is 1313 px wide at 1440 and the text only about 210 px in its middle, the visible letters fall in the 36–66% band: they read violet `#b49bff` shading toward pink at the right end. At 390 (350 px box, text about 187 px) they run violet-blue → pink.

## Scale and structure

- Units: px and `vw`/`svh` as written; check frame 1440×900; no root font-size change (16 px).
- Head: `<html lang="ja" data-ready-marker="html.ready">`, `<title>NACRELLE｜色見本をお取り寄せする</title>`, `<meta name="description" content="見る角度で色が移ろう真珠層の塗料 NACRELLE。色見本 3 枚を送料無料でお届けします。">`, viewport `width=device-width, initial-scale=1`.
- DOM (inside `body > main`):

```html
<section class="holo" data-section="holo-cta" data-holo aria-labelledby="holo-title">
  <canvas class="holo-canvas" data-holo-canvas aria-hidden="true"></canvas>
  <div class="holo-copy">
    <p class="holo-eyebrow">Nacrelle — pearl-film paint</p>
    <h2 class="holo-title" id="holo-title">見る角度で、<span class="holo-br">色が移ろう。</span></h2>
    <p class="holo-lead">真珠層の塗料の色見本 3 枚を、送料無料でお届けします。</p>
  </div>
  <a class="holo-btn" href="#" draggable="false" data-holo-hit aria-label="色見本を無料でお取り寄せする">お取り寄せする</a>
  <div class="holo-foot">
    <a class="holo-more" href="#">全 24 色の一覧を見る<svg …arrow…></svg></a>
    <p class="holo-note">登録不要｜3 営業日以内に発送</p>
    <p class="holo-hint" aria-hidden="true"><span class="holo-hint-mouse">ドラッグで回り、押すとへこみ、離すと落ち直します</span><span class="holo-hint-touch">横になぞると回り、たたくと落ち直します</span></p>
  </div>
</section>
```

- `section.holo`: `position: relative; height: 100vh; height: 100svh; min-height: 640px; max-height: 1040px; overflow: hidden; touch-action: pan-y; isolation: isolate`. Background, top layer first:
  `radial-gradient(ellipse 46% 30% at 50% 62%, rgba(150,120,255,0.16), rgba(150,120,255,0) 100%)`,
  `radial-gradient(ellipse 30% 22% at 34% 58%, rgba(110,230,255,0.08), rgba(110,230,255,0) 100%)`,
  `radial-gradient(ellipse 30% 22% at 66% 64%, rgba(255,140,210,0.08), rgba(255,140,210,0) 100%)`,
  `linear-gradient(180deg, #05040a 0%, #07060d 46%, #0b0914 100%)`. Before the 3D starts, the centre reads `#181227` at (720, 690) and `#07060d` at the edges.
- Layers inside the section: CSS ground → `canvas.holo-canvas` (`position: absolute; inset: 0; width: 100%; height: 100%; display: block; opacity: 0; transition: opacity 0.6s ease`, `.is-live` → opacity 1; z auto) → `.holo-copy` and `.holo-foot` (`z-index: 2`) → `a.holo-btn` (`z-index: 3`). No page scroll inside; the window is the scroller and the section is just one screen.
- Scroll width 1440 / 390: 0 px horizontal overflow at both frames.

## Copy column (`.holo-copy`)

- `position: absolute; z-index: 2; left: var(--pad); right: var(--pad); top: clamp(56px, 11vh, 120px); text-align: center; pointer-events: none`. At 1440×900: top 99 px, box 63.4–1376.7 × 99–268.
- Eyebrow: y 99–124, `margin-bottom: 18px`.
- Title: y 142–220, 1 line 「見る角度で、色が移ろう。」 (`span.holo-br` stays inline above 640 px), `margin-bottom: 18px`.
- Lead: y 238–268, 1 line.

## Main button (`a.holo-btn`)

Two states on the same element.

**Before the 3D is live (the pill).** `position: absolute; z-index: 3; left: 50%; top: 60%; transform: translate(-50%, -50%); display: inline-flex; align-items: center; justify-content: center; min-width: 260px; padding: 22px 40px; border-radius: 999px`; background `linear-gradient(115deg, #c9f6ff 0%, #ddd0ff 32%, #ffd3ee 62%, #ffeccb 100%)`; `box-shadow: inset 0 2px 0 rgba(255,255,255,0.8), inset 0 -6px 14px rgba(120,90,200,0.28), 0 18px 40px rgba(120,90,220,0.3)`; `transition: box-shadow 0.25s, transform 0.25s` (default `ease`). Box at 1440×900: x 590, y 505.5, 260 × 69 (centre y 540 = 60%). Hover (only `@media (hover: hover)` and only while not live, selector `.holo:not(.is-live) .holo-btn:hover`): `transform: translate(-50%, calc(-50% - 2px))`, last shadow → `0 22px 54px rgba(140,100,240,0.45)`. Focus: `.holo-btn:focus-visible { outline: 2px solid #b49bff; outline-offset: 6px }` (`:focus-visible`, not `:focus`). 0 extra properties: no `white-space`, no `user-select`, no `-webkit-user-drag` (the 7 glyphs fit on 1 line at 260 px anyway).

**When live (`.holo.is-live .holo-btn`).** `transform: none; min-width: 0; padding: 0; border-radius: 40%; background: none; box-shadow: none; color: transparent; cursor: pointer`. `balloon.js` writes `left/top/width/height` in px so it covers the settled box on screen. The transform change still runs its 0.25 s transition (the cover is invisible, so 0 visible effect; measure the box after 0.25 s). Settled cover at 1440×900: **(425.4, 292.6) 589.3 × 413.0**; at 390×844: (27.4, 338.0) 335.3 × 237.3. Focus ring stays the 2 px violet outline, now on a 40% rounded box around the balloon.

Cover box formula (`placeHit`): project the 8 points `(±(HX − 0.12), {0, 1.35}, ±(HZ − 0.08))` = `(±2.3428, 0 or 1.35, ±0.9533)` with the camera, take min/max of `x = (ndc.x·0.5 + 0.5)·w`, `y = (0.5 − ndc.y·0.5)·h`. Re-run on every resize and on every frame in which the camera is turning or the tilt springs are moving.

## Foot (`.holo-foot`)

- `position: absolute; z-index: 2; left/right: var(--pad); bottom: clamp(28px, 7vh, 72px)` (63 px at 900 high); `display: grid; justify-items: center; gap: 12px; text-align: center`. At 1440×900: secondary link y 747–780 (171 × 33), note y 792–809, hint y 821–837.
- `a.holo-more`: `display: inline-flex; align-items: center; gap: 10px; padding: 6px 2px; border-bottom: 1px solid rgba(196,184,255,0.34); transition: border-color 0.2s, color 0.2s`; `.holo-more svg { width: 14px; height: 14px; transition: transform 0.25s }` (no `flex` rule). Hover (`hover: hover`): border `#ff9bd8`, svg `translateX(3px)`. Focus: `.holo-more:focus-visible { outline: 2px solid #b49bff; outline-offset: 4px }`.
- `p.holo-hint`: `opacity: 0; transition: opacity 0.8s ease 1.4s`; `.is-live` → 1 (fully shown 2.2 s after the class lands). `.holo-hint-touch { display: none }`; under `@media (hover: none)` the mouse span is hidden and the touch span shown inline.

## The 3D scene (balloon.js)

Renderer: `new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })`, `setClearColor(0x000000, 0)` (transparent: the CSS ground shows through wherever the floor is not opaque), `toneMapping = ACESFilmicToneMapping`, `outputColorSpace = SRGBColorSpace`. Pixel ratio `min(devicePixelRatio, 2, √(2 600 000 / (w·h)))` (cap 600 000 px instead when the renderer is a software one) → 1.416 on a 2× screen at 1440×900, 2 at 390×844. `setSize(w, h, false)` from the section's rect; a `ResizeObserver` on the section re-runs layout and draws 1 frame.

**Studio environment** (built once, then `PMREMGenerator.fromScene(scene, 0.02)`; dispose the source scene): a 30 × 30 × 30 `BoxGeometry` with `BackSide` basic colour `(0.05, 0.045, 0.07)`, plus `PlaneGeometry` panels, `MeshBasicMaterial({ side: DoubleSide, color: Color(r·power, g·power, b·power) })` (linear values), each `lookAt(0, 0, 0)`:

| Panel | w × h | Position | RGB | Power |
|---|---|---|---|---|
| overhead softbox | 14 × 4 | (0, 9, 0) | (1, 1, 1) | 3.4 |
| cyan strip, front left | 3.2 × 12 | (−8, 2, 5) | (0.55, 0.95, 1) | 5.5 |
| pink strip, front right | 3.2 × 12 | (8, 2, 4) | (1, 0.55, 0.85) | 5.0 |
| violet band behind | 12 × 2.4 | (0, 1.5, −9) | (0.72, 0.58, 1) | 4.0 |
| gold bounce, low front | 10 × 2.4 | (0, 2, 10) | (1, 0.84, 0.52) | 3.0 |
| hot spot 1 | 0.7 × 0.7 | (3, 6, 7) | (1, 1, 1) | 36 |
| hot spot 2 | 0.45 × 0.45 | (−3.5, 3, 8) | (1, 1, 1) | 30 |

`scene.environment = that texture; scene.environmentRotation.set(0, −π/2, 0)`. Plus one `DirectionalLight(0xffffff, 1)` at (0, 15, 0) aimed at the origin.

**Meshes** (all `frustumCulled = false` for the two cloth meshes):
1. `balloon`: the cloth geometry (below) with the foil material.
2. `mirror`: the same geometry and material, `scale.y = −1`, `position.y = −0.02` — the reflection.
3. `ground`: `PlaneGeometry(100, 100)`, `rotation.x = −π/2`, `y = −0.01`, `renderOrder = 1`, `MeshStandardMaterial({ color: #0d0b16, metalness: 0.3, roughness: 0.22, transparent: true, opacity: 0.84, envMapIntensity: 0.6 })` with `envMap` set to the same studio texture and `envMapRotation` copied from the scene (the explicit `envMap` is needed for `envMapIntensity` to apply). Visible result at 1440×900 (approximate, read off one GPU screenshot; not a target): the floor reads grey `#242328` at (100, 450) to `#343338` at (100, 850) on the left (the cyan strip's reflection), and near-black `#030206`–`#060409` on the right; the mirrored pillow shows faintly under the real one (about 16% through the 0.84 floor).
4. `shadow`: `PlaneGeometry(10, 10)`, `rotation.x = −π/2`, `y = −0.005`, `renderOrder = 2`, `ShaderMaterial({ transparent: true, depthWrite: false })`, a rounded-rectangle signed distance:

```glsl
varying vec2 vP; uniform vec2 uHalf; uniform float uOpacity;   // vP = position.xy of the plane
float r = 0.8; vec2 q = abs(vP) - (uHalf - r);
float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
gl_FragColor = vec4(0.0, 0.0, 0.0, uOpacity * (1.0 - smoothstep(-0.55, 0.65, d)));
```

   Every frame the cloth moves: `uHalf = (max|x|·0.96, max|z|·0.92)`, `near = clamp(1 − minY / 10, 0, 1)`, `uOpacity = 0.55 · near²` (0.158 at the drop, 0.547 when resting at y 0.03).

**Camera and fit.** `PerspectiveCamera(18, aspect, 0.1, 400)`, always looking at (0, 0, 0). Its direction is fixed at the reference's (−8, 30, 20): spherical `phi0 = acos(30 / 36.932) = 0.6230 rad` from straight up, `theta0 = atan2(−8, 20) = −0.3805 rad`. Only the distance is fitted so the settled box (about 4.65 units long) is `target` px wide:
`target = min(0.8·w, max(0.36·w, 300), 0.62·h)`; `pxPerUnit = target / 4.65`; `dist = h / (2·tan(9°)·pxPerUnit)`. 1440×900 → target 518.4 px, dist 25.49; 390×844 → 300 px, dist 41.30. Then `camera.setViewOffset(w, h, 0, round((0.5 − centerY)·h), w, h)` so the origin sits at `centerY` of the height: `centerY = 0.6` (0.57 when `w ≤ 640`) — the same as the pill's `top`. Origin on screen: (720, 540) at 1440×900, (195, 481) at 390×844. Position each frame: `setFromSphericalCoords(dist, clamp(phi + tiltY, 0.05, π/2 − 0.05), theta + tiltX)`.

## The foil

**Label texture.** Canvas `2048 × round(2048 / (HX / HZ))` = 2048 × 859. Fill `#f4f2fb`. Await `document.fonts.load('500 200px "Zen Kaku Gothic New", "Hiragino Sans", sans-serif', 'お取り寄せする')`, measure the text at 200 px, set `px = round(200 · 2048·0.52 / measuredWidth)` (= 152 px; the 7 full-width glyphs then span 52% of the canvas, 1064 px), draw it `#3a2c7a`, `textAlign: center; textBaseline: middle` at (1024, 0.47·859 = 403.7). `CanvasTexture`, `colorSpace = SRGBColorSpace`, `flipY = false` (canvas top row = the far side z = −HZ, so the words read upright from the camera), `anisotropy = 8`. On screen at 1440×900 the words run along the pillow's long axis, tilted about 20° up to the right.

**Material.** `MeshPhysicalMaterial({ map, side: DoubleSide, metalness: 0.9, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.07, iridescence: 1, iridescenceIOR: 1.38, iridescenceThicknessRange: [260, 780] })`, `customProgramCacheKey = () => 'foil-holo'`, patched in `onBeforeCompile` (uniforms `uShift`, `uTint = 0.7`, `uSweep = −9`, `uLabelBg = #f4f2fb` converted to linear):

- Vertex: add `attribute float aTop; varying float vTop; varying vec3 vFoil;` after `#include <common>`, and `vTop = aTop; vFoil = position;` after `#include <begin_vertex>` (object-space cloth position, the same for the mirror).
- `#include <map_fragment>` becomes: sample the map, then `sampledDiffuseColor.rgb = mix(uLabelBg, sampledDiffuseColor.rgb, smoothstep(0.6, 1.0, vTop)); diffuseColor *= sampledDiffuseColor;` — the words appear only on the top face (`aTop = 1` on vertices of the lattice layer j = NY), the other 5 faces are plain `#f4f2fb`.
- After `#include <emissivemap_fragment>`:

```glsl
vec3 filmPalette(float t) {            // 1 turn = cyan → violet → pink → gold → cyan
  t = fract(t) * 4.0;
  vec3 c0 = vec3(0.50, 0.93, 1.00), c1 = vec3(0.70, 0.56, 1.00), c2 = vec3(1.00, 0.58, 0.86), c3 = vec3(1.00, 0.86, 0.52);
  float f = fract(t); f = f * f * (3.0 - 2.0 * f);
  if (t < 1.0) return mix(c0, c1, f); if (t < 2.0) return mix(c1, c2, f);
  if (t < 3.0) return mix(c2, c3, f); return mix(c3, c0, f);
}
// in main, after emissivemap_fragment:
vec3 Vv = normalize(vViewPosition);
float ndv = clamp(dot(normal, Vv), 0.0, 1.0);
float filmPhase = (1.0 - ndv) * 1.35 + dot(vFoil.xz, vec2(0.11, 0.23)) + vFoil.y * 0.18 + uShift;
diffuseColor.rgb *= mix(vec3(1.0), filmPalette(filmPhase), uTint);
float band = exp(-pow((vFoil.x / 2.4 - uSweep) * 7.0 + vFoil.z * 0.9, 2.0));
totalEmissiveRadiance += vec3(1.0, 0.98, 1.0) * band * 0.32 * step(-1.5, uSweep) * step(uSweep, 1.5);
```

- In `lights_physical_fragment` (three r170 chunk) replace the line `material.iridescenceThickness = iridescenceThicknessMaximum;` with
  `float filmT = 0.5 + 0.5 * sin(6.2831853 * (filmPhase * 0.8 + 0.15)); material.iridescenceThickness = mix(iridescenceThicknessMinimum, iridescenceThicknessMaximum, filmT);` — the thin-film thickness swings 260–780 nm with the same phase, so the physical interference colours ride on top of the painted band.

Visible result settled at 1440×900 (approximate GPU-screenshot readings; the shader above is the source of truth): a white-pearl pillow with violet `#6c2f65`-ish shading at its centre (720, 540), near-white highlights `#faf5fb` on the left shoulder (600, 520) where the hot spots reflect, gold-brown `#776249` at the far right top (880, 430), cyan and pink rims on the long edges.

## The cloth (cloth.js)

Constants:

```js
HX 2.4628, HY 0.36, HZ 1.0333   // half size at rest
NX 54, NY 8, NZ 22              // lattice cuts → 3594 surface vertices, 7184 triangles
START_Y 5, CLIP 6, SUB 12       // drop height, s of motion, sub-steps per 1/60 s (h = 1/720 s)
G 12.2, DRAG 1.9                // gravity units/s², air drag 1/s
PRESSURE 200, GAMMA 0.3, PRESSURE_RAMP 0.06
K_STRETCH 1, K_COMPRESS 0.05, K_BEND 0.01
FLOOR 0.03, FRICTION 0.55
ROUND [1.0, 0.36, 1.0]          // corner radii x, y, z
TETHERS [3, 9]
```

**Mesh.** Lattice point (i, j, k) = `(−HX + 2HX·i/NX, −HY + 2HY·j/NY, −HZ + 2HZ·k/NZ)`; rounded: per axis `q = clamp(p, −(H − R), H − R)`, `e = (p − q)/R`, `el = |e|` (1 if 0), rest position `q + R·e/el`. Only lattice points on the 6 faces become vertices (welded, numbered in first-use order). UV `(i/NX, k/NZ)`; `aTop = 1` when `j = NY`. Faces, in this order, each a grid `(a, b)` of quads, **a the outer loop `0…na−1`, b the inner loop `0…nb−1`**; per quad the 4 corners are fetched (and so numbered on first use) in the order `v00 = at(a, b)`, `v10 = at(a+1, b)`, `v01 = at(a, b+1)`, `v11 = at(a+1, b+1)`, split on alternating diagonals (`(a+b) & 1` ? `[v00,v10,v11, v00,v11,v01]` : `[v00,v10,v01, v10,v11,v01]`, in each of the 2 triangles the 2nd/3rd corner swapped when "flip"): top `(a, NY, b)` flip, bottom `(a, 0, b)`, front `(a, b, NZ)`, back `(a, b, 0)` flip, right `(NX, b, a)` flip, left `(0, b, a)` — na = NX/NX/NX/NX/NZ/NZ, nb = NZ/NZ/NY/NY/NY/NY. Then flip any triangle whose normal points toward the centre: `n = (B − A) × (C − A)` on rest positions, if `n · A < 0` swap its 2nd and 3rd index.
- **Edges**: walk triangles t = 0…T−1 and, in each, its edges (corner 0→1, 1→2, 2→0); key = (min, max) index; the first time a key is seen it is stored as `[min, max, opposite corner]`, a second time the opposite corner is appended. Edges are kept in that first-seen order (10 776), stored as `eA = min, eB = max`, rest length from the rest shape. **Bend pairs**: in the same order, for each edge with 2 opposite corners, the pair (first-seen corner, second corner) (10 776).
- **Tethers** (15 040): rings of surface vertices that walk the rectangle boundary of every lattice slice, built in this order — k = 0…22 (`at(a, b) = (a, b, k)`, na NX, nb NY), then i = 0…54 (`(i, b, a)`, na NZ, nb NY), then j = 0…8 (`(a, j, b)`, na NX, nb NZ). Ring walk: start at `at(0, 0)`; a = 0…na−1 at b = 0; b = 0…nb−1 at a = na; a = na…1 (descending) at b = nb; b = nb…1 at a = 0 — P = 2(na + nb) points, no repeat. `arc[0] = 0`, `arc[m] = arc[m−1] + |P[m−1] − P[m mod P]|` for m = 1…P, `per = arc[P]`. For s = 3 then s = 9, for m = 0…P−1: pair P[m] with P[(m + s) mod P], `d = (arc[(m+s) mod P] − arc[m] + per) mod per`, rest `min(d, per − d)`. They only pull (act when longer than rest).
- Rest volume 5.006, rest area 21.581, `shareArea = area / N = 0.006005`.

**Reset**: x = rest + (0, 5, 0), v = 0, t = 0, `budget = 6`, `carry = 0`. Position arrays are Float64; the drawn copy is a Float32 array.

**One sub-step (h = 1/720 s):**
1. Pressure: for each triangle, `n = (b − a) × (c − a)`; add `n` to all 3 corners' force `f` (cleared to 0 first); volume `V += (ax, ay − 5, az)·n / 6` (corner a shifted down by START_Y, so the sum stays well-conditioned at height 5). `k = 200·min(1, t/0.06) · (V0 / max(V, 0.2·V0))^0.3 / 6 / shareArea`.
2. Integrate each vertex: `v = (v + h·(f·k − (0, 12.2, 0))) · (1 − 1.9h)`; store `p = x`; `x += h·v`.
3. Edges (Gauss–Seidel, in order): `c = l − L`; `s = (c > 0 ? 1 : 0.05) · 0.5·c / l`; `xa += d·s`, `xb −= d·s` (d = xb − xa).
4. Tethers: if `l > L`: `s = 0.5(l − L)/l`, same update.
5. Bend pairs: only if `c = l − L < 0`: `s = 0.01·0.5·c/l`.
6. Floor: if `y < 0.03`: `y = 0.03`, `x = px + (x − px)·0.45`, `z = pz + (z − pz)·0.45`.
7. `v = (x − p)/h`; `t += h`; `budget −= h`.

`advance(dt)`: if `budget ≤ 0` return; `carry += min(dt, 0.1)`; run sub-steps while `carry ≥ 0.999h` and `budget > 0`; copy to the Float32 array if any ran. After 6 s the pose is held. The full 6 s costs about 1.4 s of CPU in Node on an M-class Mac (≈ 4 ms per drawn frame).

`poke(px, pz, 0.7, 6)`: for every vertex with `y ≥ 0.4`, `w = exp(−((x−px)² + (z−pz)²)/0.49)`; if `w ≥ 0.02`, `vy −= 6w`; then `budget = max(budget, 2.5)`.

Per drawn frame with cloth motion: `position.needsUpdate = true`, `computeVertexNormals()`, `computeBoundingSphere()`, update the shadow uniforms.

## Motion

**Time origins.** (a) Page: the window `load` event. (b) 3D: the moment `startBalloon()` resolves, which is the moment `.is-live` is added. Order inside `startBalloon`: renderer + environment → `createCloth()` (resets at height 5, clip time 0) → `await` label font → meshes → `resize(); updateCloth(); render()` → `await` 1 `requestAnimationFrame` → `wake()` (sets `last = performance.now()` and requests the first tick) → return. The clip clock is the cloth's own time `t` (= sub-steps run × 1/720 s); it only advances inside drawn ticks, by that tick's `dt` (below). On a slow first frame (shader compile) the clip lags real time by up to about 0.5 s.

**Start-up (inline module script).** `recorder = !!window.__vt` (the library's flip-book recorder with a frozen clock). With the recorder present, `start()` runs right at `load` — no IntersectionObserver, no software-renderer wait (software GL is fine there), so the balloon is live and `html.ready` set in the recorder's frames. Otherwise: after `load` (or at once if already complete), an `IntersectionObserver` on the section with `rootMargin: '300px 0px'`; on the first intersection: disconnect, probe WebGL2 once (`getContext('webgl2')`; renderer name from `WEBGL_debug_renderer_info` matching `/swiftshader|llvmpipe|software|basic render/i` = software; then `WEBGL_lose_context`). No WebGL2 or `prefers-reduced-motion: reduce` → add `html.ready`, keep the pill, load nothing. Software renderer → add `html.ready` now and wait for the first of `pointerdown, touchstart, keydown, wheel, pointermove` on `window` (passive) before starting. GPU → start: `await import('./balloon.js')`, `await startBalloon(section, canvas, { look: ?look=demo ? 'demo' : 'holo', hit: a.holo-btn, software, centerY: (w) => w <= 640 ? 0.57 : 0.6 })` (it awaits the label font and 1 animation frame after the first draw), then `section.classList.add('is-live')`, then `html.ready`. Any error → `console.warn('balloon off:', e.message)`, pill stays, `html.ready` is still added. `start()` runs at most once.

**CSS transitions** (from `.is-live`): canvas opacity 0 → 1 in 0.6 s `ease`; hint opacity 0 → 1 in 0.8 s `ease` after 1.4 s; pill → invisible cover (0.25 s transform, invisible).

**Cloth drop** (clip time; values are min y / max y / max |x| / max |z| of the cloth, deterministic):

| t (s) | bottom / top / half-length / half-depth | note |
|---|---|---|
| 0 | 4.640 / 5.360 / 2.463 / 1.033 | let go |
| 0.15 | 3.910 / 5.841 / 2.139 / 0.707 | puffing up, volume 1.20× rest |
| 0.6 | 2.663 / 4.228 / 2.291 / 0.844 | volume 1.39× |
| 1.0 | 0.748 / 2.165 / 2.317 / 0.883 | |
| 1.18 | 0.030 / 1.187 / 2.311 / 0.894 | lands |
| 1.33 | 0.030 / 1.117 / 2.371 / 0.944 | squashed flattest |
| 1.63 | 0.302 / 1.768 / 2.280 / 0.883 | top of the hop |
| 2.0 | 0.030 / 1.191 / 2.331 / 0.954 | second touch |
| 3.0 | 0.030 / 1.401 / 2.296 / 0.915 | |
| 3.5 | 0.030 / 1.395 / 2.301 / 0.913 | settled within 0.05 |
| 6.0 | 0.030 / 1.354 / 2.305 / 0.925 | frozen (`done`) |

**Pointer tilt (mouse only, `pointermove` on the section, passive).** `nx = 2(clientX − left)/width − 1`, `ny = 2(clientY − top)/height − 1`; `tiltX.to = −0.35·nx`, `tiltY.to = −0.12·ny` (rad); `uShift.base = 0.42·nx` (turns). `pointerleave` sets both targets to 0 (the base shift stays). Springs per frame: `acc = 40·(to − v) − 12·vel; vel += acc·dt; v += vel·dt`; "moving" while `|vel| > 0.001` or `|to − v| > 0.001`. Moving the mouse from the left edge to the right edge turns the view 0.70 rad and shifts the film 0.84 turns.

**Film phase.** Film time `t` starts at 0 inside `startBalloon` and is never reset (not by replay). Each drawn tick: `t += dt`, the same `dt` handed to `cloth.advance(dt)` (s since the previous drawn tick, capped 0.1; skipped 30-fps ticks and a sleeping loop add nothing, since `wake()` resets `last`); `uShift = 0.045·t + base + drift`, `drift = (hover: none) ? 0.18·sin(0.55·t) : 0`.

**Glint.** Starts (`sweepT = 0`) on mouse `pointerenter` of the cover link, on any non-mouse `pointerdown` on it, and on every click. Each frame `sweepT += dt / 1.1`, `uSweep = −1.4 + 2.8·sweepT`; past 1 → `sweepT = −1`, `uSweep = −9` (off). One white band (`#fffaff`, peak emissive 0.32, Gaussian width about 1/7 of the half-length, slanted by `0.9·z`) crosses from the left end to the right end in 1.1 s, once per trigger.

**Drag (anywhere in the section).** `pointerdown` on the section with `button ≤ 0`, ignored when `target.closest('a')` is a link other than the cover; it stores the press point and last point, sets `dragged = false`. On each `pointermove` of that pointer: if not yet dragged and the distance from the press point is `> 6` px → `dragged = true` (mouse: `section.setPointerCapture` only then, so a plain click still reaches the link). **Every** move of a held pointer turns the camera, the first 6 px included (Δ = change since the last move, last point always updated): `dTheta −= 2π·Δx / h`; mouse only: `dPhi −= 2π·Δy / h` (fingers turn sideways only; vertical swipes scroll the page via `touch-action: pan-y`). Per frame: `theta += 0.05·dTheta; phi += 0.05·dPhi; dTheta *= 0.95; dPhi *= 0.95; phi = clamp(phi, 0.32, 1.05)`. The total turn equals `2π·Δx/h`: 300 px at 900 high → 2.09 rad; 240 px at 844 → 1.79 rad; it coasts to rest in about 1 s (0.95⁶⁰ = 0.046). `pointerup`/`pointercancel` on the section clear the held pointer (they do not reset `dragged`). The link has `draggable=false` and its `dragstart` is prevented.

**Press.** `pointerdown` on the cover link (listener on the link itself, in addition to the section's): raycast the `balloon` mesh (not the mirror) from that point. A dent is made only when all 3 hold: the ray hits, the 6 s clip has already finished (`cloth.done`; during the drop a press does nothing to the cloth), and `button ≤ 0` → `cloth.poke(hit.point.x, hit.point.z, 0.7, 6)` — a dent about 0.7 units across where pressed, rebounding over the next 2.5 s. A non-mouse `pointerdown` here also starts the glint.

**Click / Enter** (on the cover link). If `dragged` is true → `preventDefault`, set `dragged = false`, no replay. Otherwise `preventDefault` when `href` is missing or `#`, then **replay** (cloth reset to height 5, same 6 s drop from the top; film time not reset) and the glint starts.

**Render loop.** One `requestAnimationFrame` loop. Every input calls `poke()` = `lastInput = now` + wake the loop. Per tick: stop if the section is off screen (`IntersectionObserver`, threshold 0) or the tab is hidden; `moving` = cloth not done, a tilt spring moving, `|dTheta| + |dPhi| > 1e-4`, glint running, or a pointer held. If `now − lastInput > 6000 ms` and not moving → the loop sleeps (0 frames) until the next input, visibility change or re-entry. If not moving (only the film is drifting) draw at most every `1000/30 − 2 = 31.3 ms` (30 fps); while moving draw every display frame. `dt = min(now − last, 100)/1000`.

Exposed for testing: `section.balloon = { replay(), settle() (calls `advance(0.1)` until done, then updates and draws), info(), stop() (cancels the frame, marks hidden, disconnects both observers) }`. `info()` returns exactly these keys (numbers rounded to 3 decimals):
- `vertices` 3594, `triangles` 7184;
- `clip`: the cloth's own time in s (6 when the drop is over; keeps counting during a press rebound), `done`: no motion budget left;
- `bottom`, `top`, `halfX`, `halfZ`: min y, max y, max |x|, max |z| of the cloth;
- `turn`: `orbit.theta − theta0` in rad, signed (dragging right gives a negative turn: −2.07 after a 300 px drag at 900 high); tilt springs are not included;
- `look`: **a number**, the camera's polar angle `orbit.phi` in rad (0.623 at rest; tilt not included) — not the look's name;
- `render`: `[w, h]`, the section size in CSS px used for the canvas (`[1440, 900]`);
- `dpr`: `renderer.getPixelRatio()` (1.416 / 2);
- `layout`: `{ centerY, width }` = `{ 0.6, 518.4 }` at 1440×900, `{ 0.57, 300 }` at 390×844 (`{ centerY: 0.5, width: 0 }` with `?look=demo`, which does not fit);
- `looping`: whether a frame is requested.

Optional `?look=demo` (a check mode, not shown by default; the start-up script passes `look: 'demo'` and the same `hit`): same camera without fitting (distance 36.93, centred), label 「Get started」 `500 {px}px "Helvetica Neue", Helvetica, Arial` white on `#cc0000` (width 0.5, y 0.42), material metalness 1 / roughness 0.3 / clearcoat 0.2 / clearcoatRoughness 0.2 with 0 film, floor `#1e1818` metalness 0.2 roughness 0.2 opacity 0.9 env 0.4, shadow 0.5, a grey studio (room `(0.16, 0.155, 0.15)`; panels 16×6 at (0,10,0) ×3.2, 3×12 at (−9,3,2) ×4.5, 3×12 at (9,3,−2) ×3.6, 12×3 at (0,3,10) ×2.0, 12×3 at (0,3,−10) ×1.4, 0.8×0.8 at (2.5,6,7) ×24, 0.5×0.5 at (−3,4,8) ×20, all white), and the camera's polar angle clamped to 0.01…π−0.01 by drag (still 0.05…π/2−0.05 when placed). Input in this mode lives on the canvas only (canvas `touch-action: none`): `pointerdown` stores the point and captures the pointer; `pointermove` while held turns `dTheta`/`dPhi` by `2π·Δ/h` (both axes, any pointer type), otherwise raycasts and sets the canvas cursor to `pointer` over the box; `pointerup` replays when the pointer moved `< 6` px and is over the box. No tilt, glint or press dent. The cover link is still placed over the box by `placeHit` (z 3, transparent, `.is-live`), with 0 listeners in this mode — so over the box the canvas gets no events: a click there follows the link (`#`), and the canvas drag/replay only works around the box. Keep that as is (it is a check mode).

## Portrait (≤ 640px; values at 390×844)

One breakpoint `@media (max-width: 640px)`; the 3D formulas are unchanged.

| Element | 1440×900 | 390×844 |
|---|---|---|
| `.holo-copy` top | `clamp(56px, 11vh, 120px)` = 99 | `clamp(48px, 9vh, 88px)` = 76 |
| Eyebrow | 19 px, `margin-bottom: 18px`, y 99 | 17 px, 14 px, y 76–98 |
| Title | 59.04 px, 1 line, y 142–220 | `clamp(27px, 8vw, 34px)` = 31.2 px, `margin-bottom: 14px`, `.holo-br { display: block }` → 2 lines 「見る角度で、」/「色が移ろう。」, y 112–194 |
| Lead | 15.84 px / 1.9 | 13 px / 1.85, 1 line, y 208–232 |
| Pill (before live) | top 60%, min 260, 22 × 40 padding, 17 px, 260 × 69 | top 57%, min 230, 20 × 32, 16 px, 230 × 64 at (80, 449) |
| Box on screen | 518 px wide (36%), centre y 540 | 300 px wide (77%), centre y 481 |
| Cover link | 589 × 413 at (425, 293) | 335 × 237 at (27, 338) |
| Secondary link / note / hint | y 747 / 792 / 821 | y 695 / 740 / 769 |
| Hint text | mouse line | touch line 「横になぞると回り、たたくと落ち直します」 when `hover: none` |
| Pixel ratio | ≤ 1.416 | 2 (1 316 640 px) |

On touch (`hover: none`) the camera never tilts; the film instead sways ±0.18 turns at 0.55 rad/s.

## Reduced motion

`@media (prefers-reduced-motion: reduce) { .holo-canvas, .holo-btn, .holo-hint { transition: none } }`, and the start-up script never loads three.js: the page stays the copy plus the 260 × 69 gradient pill at 60% height, with `html.ready` set right after the section is seen.

## Acceptance checks

At 1440×900 (3D time from `.is-live`):

1. Before the 3D starts: eyebrow y 99, title 59.04 px in 1 line y 142–220, lead y 238–268, pill 260 × 69 at (590, 505.5) with the 4-stop pastel gradient and `#211a47` bold text; hover lifts it 2 px.
2. 0–0.6 s: the canvas fades in over 0.6 s; a white-pearl box falls from the top of the frame, rounding out as it falls.
3. ≈ 1.2 s it touches the floor, flattest at ≈ 1.33 s, hops to bottom y 0.30 at ≈ 1.63 s, lands again at ≈ 2.0 s, and is still by 4 s; `section.balloon.info()` at the end: `clip 6, done true, bottom 0.03, top 1.354, halfX 2.305, halfZ 0.925`.
4. Settled: the pillow is 518 px wide centred at (720, 540); 「お取り寄せする」 in `#3a2c7a` spans about half its length on the top face; a faint upside-down copy and a soft dark shadow lie under it; the floor is grey on the left, black on the right.
5. The cover link measures (425.4, 292.6) 589.3 × 413.0, is transparent, shows `cursor: pointer`, and Tab focuses it with a 2 px `#b49bff` ring.
6. Mouse from the left edge to the right edge: the view swings 0.70 rad in total and the foil colours slide through cyan → violet → pink → gold; entering the link sends one white glint left → right in 1.1 s.
7. Dragging 300 px sideways turns the camera 2.09 rad and the release does not replay; pressing the settled pillow dents it; a plain click drops it again from height 5. The hint has faded in by 2.2 s.
8. 6 s after the last input with nothing moving, `info().looping` is `false`.

At 390×844:

9. Title on 2 lines y 112–194; pill 230 × 64 at (80, 449) before the 3D; settled box 300 px wide centred at (195, 481); cover 335 × 237 at (27, 338); hint shows the touch line; horizontal overflow 0 px.
10. A 240 px horizontal finger swipe turns the view 1.79 rad; a vertical swipe scrolls the page; a tap drops the box again.
