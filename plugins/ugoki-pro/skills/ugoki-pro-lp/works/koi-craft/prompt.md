---
title: Kohaku — koi that chases the cursor over a red hero
industry: ブランディング・アイデンティティのスタジオ（架空ブランド）
tags: [朱赤, 錦鯉, three, webgl, cursor-follow, menu]
source: 画面全体は Ugoki Pro の自作コード。メニューの動きは CodeGrid のメニューデモを参考に、素の CSS と JS で書き直した。鯉の写真は AI で生成。
added: 2026-11-11
---

# Prompt: koi over the title ("Drift")

Build a **one-screen red hero** in plain HTML, CSS and JS modules, with no build step. three.js r170 is the only library (vendored, ~680 KB). A huge cream word sits in the centre, and an ornamental koi seen from straight above swims after the mouse cursor over the word. It is lit as a body with a rounded back and thin fins, and it is partly cut off when it follows the cursor past an edge. A cream pill at the top right opens a full-screen menu: the page folds into the centre and the menu comes forward out of a blur. Nothing scrolls.

## Media

- **Koi photo** (the only media file): 1319×707 WebP with alpha, 136 KB. `src/koi.webp`
  - It shows one long-finned koi from straight above, body straight and horizontal, head at the left edge, tail tip at the right edge, cut tight to its outline.
  - The body is pearly white with vermilion patches and gold scale patches (a red patch on the head). Two long white barbels curl forwards. The rounded pectoral fins spread to both sides, a dorsal fin runs along the back, and the long silky tail fans to the right. The body is opaque; the fins are see-through (alpha 0.3–0.95).
  - It was generated on flat green #00FF00 (GPT Image 2.6) and keyed. Alpha comes from greenness: `a = 1 − clamp((g − max(r,b) − 18) / (bg_spill − 18))`. Colour is un-mixed as `c = (p − (1 − a)·bg) / a`. Then green never exceeds red, blue is pulled 70 % towards green, and see-through pixels are warmed (`r·1.02 + 4`, `g·0.95`, `b·0.86`). It is cropped to the alpha > 0.1 box plus 4 px.
  - Load it with `crossOrigin = 'anonymous'` if it comes from another host.

## Type and colour

- **Title:** Outfit 700, 23.8vw, line-height 0.8, letter-spacing −0.035em, no wrapping, cream `#f5f0e6`.
- **Tagline:** Outfit 300 at max(14px, 1.5vw), line-height 1.38, opacity 0.95.
- **Wordmark:** "KOHAKU®" in Anton 400 at max(28px, 3.3vw); ® is Outfit 600 at 0.28em.
- **Nav pill:** Outfit 600 at max(11px, 1.15vw), uppercase, tracking 0.02em, ink `#222` on cream.
- **Menu:** links in Anton 400 at clamp(2.4rem, 8.4vw, 14rem), line-height 1.08. Small links and footer in Outfit 600 at max(12px, 1.04vw) and max(11px, 0.9vw), uppercase.
- Fonts come from `https://fonts.googleapis.com/css2?family=Anton&family=Outfit:wght@300;600;700&display=swap`, loaded with `media="print" onload="this.media='all'"` so they never block the first paint.
- **Colours:** red `#be0112`, red edge `#a9000a`, mid red `#b5000f`, menu field `#5e0008`, cream `#f5f0e6`, ink `#222`.

## Scale and structure (measured at 1250×924; vw = /1250, vh = /924)

- `main.page` is `position: fixed; inset: 0`. Inside it, `section.hero` is 100svh with a background of `radial-gradient(ellipse 70% 75% at 50% 45%, #be0112 0%, #b5000f 55%, #a9000a 100%)`.
- **Layers inside the hero, bottom to top:**
  1. **Sparkles:** four 4-point stars with a cream fill and `drop-shadow(0 0 0.8vw rgba(255,230,210,.7))`, twinkling over 3.2 s (scale to 0.85 and opacity to 0.55 at 50 %). Two are 2.9vw, at (21.3vw, 13.4vh) and (83.6vw, 76.8vh); two are 1vw, at (30.7vw, 22.9vh) and (74.9vw, 30.4vh). Twelve 0.3–0.4vw dots sit at opacity 0.55.
  2. **Title** "Drift": centred at (50 %, 43.55 %). Its cap is 209 px high at 1250 wide.
  3. **Koi canvas:** full screen, opacity 0.95, `filter: drop-shadow(0 1.4vw 1.6vw rgba(60,0,6,.42))` so it shades the letters it passes over.
  4. **Foot:** the tagline "Identity systems built to last / and grow with your business", with "KOHAKU®" 3.3vh below it, at left 2.88vw, bottom 5vh.
- **Nav pill:** fixed at top 3.35vh, right 2.64vw. It is max(40px, 5.84vh) tall with padding 0 1.9vw 0 1.6vw and a full radius. Inside: a 3-line burger max(16px, 1.6vw) wide, a 1 px divider at 35 % black, and the label "Menu".
- **≤ 720px:** the title is 26vw at top 44 %, the foot sits at 6vw / 6vh, and the pill at right 5vw, top 3vh. The menu's small links stack, and its footer keeps only the centre column.

## Koi: swimming (swim.js, shared by both renderers)

- **Spine:** N = 48 links, total length L = min(0.72·vh, 0.72·vw).
- **Head:** steers straight at the target. Its turn rate is capped at min(3.2 rad/s, v / (0.4·L)), so its tightest circle is 0.4 L. The change per frame is clamp(0.9·d, ±cap·dt), where d is the angle to the target.
- **Speed:** v → clamp(1.8·distance, 0.32 L/s, 2.4 L/s), ×0.6 while |d| > 2 rad. It eases at rate 2.2/s, so the koi never stops.
- **Target:** the cursor. With no pointer, or 5 s without a move, the target circles the title clockwise instead: centre (50 %, 45 %), radii 0.3 W × 0.3 H, one lap per 6.4 s. The cursor target is not held inside the screen, so the koi follows it past an edge and is cut off.
- **Body:** each link keeps length L/N. Each joint may bend at most jointMax[i] = 1.9 rad · k_i / Σk, where k = 0.35 for the first 25 % (stiff head) and k = 0.6 + 0.8·s further back. The whole body bends at most 110°, so it never folds.
- **Tail beat:**
  - effort = min(1, v / 1.2 L + |ω| / 3); beat eases to effort at rate 2/s.
  - phase += dt · 2π · (0.7 + 1.5·beat).
  - The drawn spine is offset sideways by w = L·(0.018 + 0.03·beat) · (0.12 + s²) · sin(phase − 5.2·s), so the head counter-sways slightly and the tail swings most.
- **Warm-up:** 90 steps of 1/60 s run before the first frame. The koi starts at (0.42 W, 0.66 H) heading 0.8π.

## Koi: drawing (koi3d.js)

- **Relief from the photo:** draw the photo into a 220 × 118 grid and read its alpha.
  - Take the chamfer distance to the outline (alpha < 0.5).
  - Height h = body · 0.075 L · √(1 − (1 − t)²) + 0.006 L · min(1, d/6), where body = clamp((a − 0.9)/0.08) and t = d / (max d inside the opaque body).
  - Blur it with three 3×3 box passes.
- **Mesh:** a 170 × 76 grid laid over the photo (head u = 0 → tail u = 1). x = u, y = (0.5 − v)·aspect, z = h. The uv is (u, 1 − v) and attribute aS = u. Compute normals, then reverse the winding, because world y is mirrored.
- **Bend in the vertex shader:** uniform `uSp[49]` holds (x, −y, −heading) of the waved spine in CSS px. For s = aS, interpolate c = uSp at s·48, with fw = (cos c.z, sin c.z) and side = (−fw.y, fw.x). Then position = (c.xy + side·y·L, z·L) and normal = (−fw·n.x + side·n.y, n.z).
- **Material:** `MeshStandardMaterial` with the photo as `map` (sRGB, anisotropy 8), roughness 0.42, metalness 0.04, transparent, alphaTest 0.02, DoubleSide.
- **Lights:** key `DirectionalLight(#fff1e6, 2.2)` from (−0.6, 0.8, 1.4); rim `(#ffd2c4, 0.6)` from (0.8, −0.6, 0.6); `HemisphereLight(#fff4ea, #5a0a08, 0.9)`; `AmbientLight(0.45)`.
- **Renderer:** NeutralToneMapping at exposure 1.0, transparent clear, pixel ratio ≤ 2, with an `OrthographicCamera(0, W, 0, −H)` looking down.
- **Loading:**
  - koi3d.js is imported only after `load` (`setTimeout(…, 0)`), and the 3D set-up waits for `requestIdleCallback` (timeout 1.2 s). The title never waits for three.js.
  - Without WebGL2, script.js draws the photo as one bent textured strip instead: 49 cross-sections, the photo resampled to 2048×1024 for mipmaps.
- **Ready marker:** `<html data-ready-marker="html.ready">`; `ready` is added after the first koi frame.

## Menu (menu.js + CSS; the motion of the Codegrid menu, rebuilt without GSAP)

- **Open:** the pill toggles `html.menu-open` and its label rolls from "Menu" to "Close" (0.6 s), while the burger turns into ×.
  - `.page`: clip-path from the full rectangle to `polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)`, and scale 1 → 0.5. This takes 1 s on `cubic-bezier(.65,0,.35,1)` (power3.inOut).
  - `.menu-content` (inside `.menu`, perspective 1000px, background `#5e0008`): translateZ 350px → 0, blur 10px → 0 and opacity 0 → 1, over 1 s with the same curve, starting 0.2 s later.
- **Close** runs the same in reverse: the menu content starts at 0 s and the page at 0.2 s. `inert` swaps between the page and the menu, and Esc closes.
- **Menu content:**
  - Links: "Work", "Studio", "Contact" (gap 2rem, centred).
  - Small links: "Journal", "Careers", "Privacy" (gap 4rem).
  - Footer, at opacity 0.5 except the wordmark: "© 2026 Kohaku" | "Identity studio" over "KOHAKU®" | "Tokyo — Kyoto".
- **Hover roll:** each link holds its text twice, letter by letter; the copy sits at translateY(115 %) under an `overflow: hidden` clip. On hover, letter i of both moves up by 115 % over 0.5 s on `cubic-bezier(.215,.61,.355,1)` (power3.out). Entering, letter i starts at 0.2 s · i/(n − 1); leaving, the order is reversed.
- **Reduced motion:** the transitions take 0.01 s, the menu content has no transform or blur, the stars do not twinkle, and the koi is drawn once and does not move.

## Acceptance checks (1250×924)

- On load only the red field, sparkles, "Drift", the pill and the foot are visible, and the title paints at once (Lighthouse LCP 0.8 s). The koi appears within about 1 s.
- The koi swims after the cursor in arcs no tighter than 0.4 of its length, and never folds. Put the cursor near an edge and the koi is cut off by the frame, then swings back when the cursor moves on.
- With the cursor still for 5 s, the koi circles the title clockwise about every 6.4 s.
- The koi reads from above: two eyes, two curled barbels, two pectoral fins. A highlight runs along its rounded back as it turns, and it shades the letters it crosses.
- Click the pill: the page shrinks into the centre within 1 s and the menu comes forward out of a blur, ending sharp at 1.2 s. Hover "Studio" and its letters roll up left to right within 0.7 s.
- Click again (or press Esc) and it all plays back. There is no sideways scroll at 1250 or 390.
