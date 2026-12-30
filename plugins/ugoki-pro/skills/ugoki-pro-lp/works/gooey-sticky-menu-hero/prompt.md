---
title: Yamabuki Apiary — a honey shop page whose liquid menu pulls strands from photos and headings as you scroll
industry: 長野・伊那谷の小さな養蜂場のはちみつ（架空のブランド）
tags: [ヒーロー, 販売ページ, 液体, メニュー, スクロール, はちみつ, 食品, 通販, Ken Burns, WebGL2, GSAP, ScrollSmoother, codrops, button-kit]
source: Codrops「Gooey Sticky Menu」（MIT、https://github.com/codrops/GooeyStickyMenu）のコードを土台に、架空の養蜂場へ作り替えた。写真 8 枚は Unsplash。
added: 2026-11-15
---

# Prompt: gooey sticky menu honey shop ("Acacia Honey")

Build **a one-product shop page for a small honey farm** on top of Codrops' **Gooey Sticky Menu** (MIT, https://github.com/codrops/GooeyStickyMenu), variation 02 Honey, in the same order as that page: hero, statement, three chapters (Origin, Taste, Order), footer. A capsule menu made of amber liquid sits fixed 30 px above the bottom of the screen, drawn in WebGL2. As the page scrolls, every photo's edge and every chapter heading's letter feet that pass the menu pull honey strands out of it. A strand thins, snaps about 210 px later near its top, and both halves sink back without bouncing. The hero photo drifts slowly closer (Ken Burns). The big Latin product name drips in letter by letter on load. The menu labels answer the mouse with a small lift, a falling drop and a wobble of the liquid. Hand-drawn honey illustrations (SVG) hang over the photos' edges, and a cartoon bee follows the mouse, looping a figure-eight around it when the mouse rests.

Take the repository's `js/` (goo.js, strands.js, letters.js, materials.js, index.js), the vendored GSAP 3.15 files (gsap, ScrollTrigger, ScrollSmoother, SplitText), `fonts/HostGrotesk-Latin.woff2`, `css/base.css`, `css/shop.css` and `css/honey.css` **unchanged in what they draw**, and keep the MIT licence beside them. Remove the Codrops frame (title, links, tags, variations), the "More variations" band and its `--color-others`, the settings panel (`panel.js`; pass a stand-in `Object.assign(new EventTarget(), { sync() {} })` where `createPanel()` was), and the jelly, aloe and caramel colour rules. Keep `<body data-material="honey">`.

Changes in `index.js`:
- Two guards, so the page also draws under a paused clock (flip-book recorders): `dt = Number.isFinite(gsap.ticker.deltaRatio(60)) ? Math.min(ratio / 60, 1 / 30) : 0`, and `speed = Number.isFinite(smoother.getVelocity()) ? Math.abs(v) : 0`. Without them the strand radius turns NaN and the canvas fills the screen with grey.
- Ken Burns on the hero's box (after its parallax tween): `gsap.to(box, { zoom: 1.4, focusX: focusX + 0.1, duration: 18, ease: 'sine.inOut', yoyo: true, repeat: -1 })`, paused by a ScrollTrigger (`top bottom` to `bottom top`) while the hero is off the screen, not run with reduced motion. Only what shows inside the box moves; the box stays, so the strands meet the same edge.
- `menuLinks.forEach((l) => l.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') motion.kick += 0.35; }))`, a small wobble of the liquid (a snap gives 0.5).

After `body.loading` comes off, add `ready` to `<html>` (`data-ready-marker="html.ready"`).

## Media

All from Unsplash (free licence), WebP, no alpha. The page loads them from `assets/`; the files:

| key | size | file | what |
|---|---|---|---|
| hero | 1376×768 | `src/assets/hero.webp` | Honey running off a wooden dipper into a dark jar; left third and bottom sixth dark. BFcxw2j-KgY (Ava Tyler), mirrored and warmed: `hflip, crop=1920:1072:0:120, scale=1376:768, eq=gamma=0.96:saturation=1.12, colorbalance=rs=0.06:gs=0.01:bs=-0.08:rm=0.05:bm=-0.06`, quality 84. |
| hillside | 1100×614 | `src/assets/hillside.webp` | Misty mountains over a meadow with flowers. bqF2_RUmqFA (Joanna). |
| hives | 1100×614 | `src/assets/hives.webp` | A row of wooden hives at the edge of a wood. IeRTGrMPS6g (micheile henderson), quality 72. |
| flowers | 1100×614 | `src/assets/flowers.webp` | Hanging white black-locust (acacia) blossoms, soft background. cz2v6rmfVLU (Bartosz Kwitkowski). |
| pour | 1100×614 | `src/assets/pour.webp` | Honey dripping from a dipper into a jar on amber. Rcj302Npzis (Benyamin Bohlouli). |
| pairing | 1100×614 | `src/assets/pairing.webp` | A cheese plate with a small bowl of honey on dark wood, from above. 6X8fwhQMHls (Husien Bisky). |
| jar-small | 1024×762 | `src/assets/jar-small.webp` | One jar of honey on a wooden table, dark background. 0em3k8ebFCs (Jonathan Pielmayer). |
| jar-large | 1024×762 | `src/assets/jar-large.webp` | One jar with a wooden dipper on white boards. 8SGKhWXzlKQ (Art Rachen). |

Chapter and product photos: `scale=W:H:force_original_aspect_ratio=increase, crop=W:H`, quality 82.

## Type and colour

- Host Grotesk (bundled) for the product name, the chapter headings, the menu and the numbers. Zen Kaku Gothic New 400/500/700 for all Japanese (`--font-text: 'Host Grotesk', 'Zen Kaku Gothic New', system-ui, sans-serif`). Shippori Mincho B1 600 only for the shop name in the logo (19 px, letter-spacing .08em) and in the footer (38 px).
- Ground fixed to the screen `#ead9b6` → `#c99c4f` (halfway at 65 %). Text `#24190b` (6.9:1), muted `#40311b` (5.0:1), chapter headings `#1e1b16`, rule `rgb(74 58 34 / 38%)`, accent `--honey-deep #8a4f12`. Menu labels `#f6e2b8`, hover/current `#fffaf0`; without WebGL the menu is a `#c8892c` capsule.
- The liquid is the demo's `honey` material as it is (`tint [0.78, 0.42, 0.07]`, `veil 0.36`, `gloss 70`, `caustic 1.4`; strands `length 7`, `waist [0.24, 0.035]`, `breakAt 0.18`, `bead 0.09`, `level 0.6`, `tip [130, 23]`, `grip 0.12`, `lean 0.1`, `wobble 0.5`; unit = the menu's half height, 30 px).

## Page (1440 × 900; 5375 px tall) — the demo's honey page, same layout

- **Hero `#honey`** (100svh, min 600). Logo at top 30, left 30: a 28 px hexagon outline with a drop, 「やまぶき蜂蜜舎」. Bottom-left (left 30, bottom 30, z 16): `h1` 「Acacia<br>Honey」 `clamp(64px, 10.8vw, 240px)`, weight 500, line-height 0.85, letter-spacing −0.04em, white; 45 px below 「五月の十日間だけ採る、<br>伊那谷の生はちみつ · 250 g」 26 px / 1.36; 15 px below a 60 px row level with the menu: 「¥2,600」 17 px, then button-kit **B03** 「カートに入れる」 (152×44, `--btn-accent var(--honey-deep)`, with button-kit's `liquid.js`).
- **Menu** fixed, centred, bottom 30, 360×60: 「はちみつ / 巣箱 / 味わい / ご注文」 → `#honey`, `#origin`, `#taste`, `#order`; 15 px weight 600, 30 px apart.
- **Statement** (180 px top padding): 「巣箱を置いているのは、標高八百メートルの南向きの斜面です。アカシアが咲くのは五月の終わりのおよそ十日間で、そのあいだに溜まった蜜だけを搾ります。熱は通さず、目の粗い布で一度こしてから瓶に詰めます。」 880 px max, 32 px / 1.6, letter-spacing .02em. Facts (210 px each, 30 apart, 60 below, 1 px top rule): 採蜜「五月下旬、年に一度」, 花「アカシア（ニセアカシア）」, つくり「非加熱、こすのは一度だけ」.
- **Chapter 01 `#origin`**: heading 「Origin」 `clamp(96px, 20.8vw, 380px)`, line-height 0.833, letter-spacing −0.05em, centred; 「01」 left and 「伊那谷の南向きの斜面」 right on its baseline. Three 518×291 photos, each with a 15 px caption: hillside centred (「五月の朝、谷に霧が残る斜面」), hives grazing the menu's left end (「巣箱は四十。四月の終わりに斜面へ運びます」), flowers across its right half (「ニセアカシアの花。咲くのは十日ほど」). `--look-w = min(menu width + 180, (100vw − menu width − 45) / 2)`.
- **Chapter 02 `#taste`**: 「Taste」, 「蔵で書きとめた味のメモ」; three notes — 色「淡い麦わら色。冬でも固まりにくく、透きとおったまま」, 味「すっきりした甘さのあとに、花の香りが少し残る」, 合わせる「フレッシュチーズ、焼きたてのパン、ほうじ茶」; then a pair of photos at the two ends: pour (「注ぐと、細い糸になってゆっくり落ちる」) and pairing (「チーズの皿に、ひと匙だけ」).
- **Chapter 03 `#order`**: 「Order」, 「発送は毎週金曜、常温便」; two products 420×315 side by side with name, price and the demo's dark pill button: 「小瓶 · 250 g ¥2,600」, 「大瓶 · 500 g ¥4,800」, 「カートに入れる」.
- **Footer** (180 top, 120 bottom): 「やまぶき蜂蜜舎」 38 px mincho, 「伊那谷の斜面で、年に数百瓶だけつくるはちみつ」, 「ページの上へ」.

## Motion

- Strands: a photo or a letter's foot that touches the menu is gripped in 0.12 s; while they overlap the strand lies inside the menu. As the edge leaves, the strand comes out; it snaps at 210 px (slow scroll; length × clamp(1.2 − speed/5000, 0.6, 1.2)). The hero's strand starts at y = 90 and snaps near y = 300. A quick mouse stroke (≥ 600 px/s) across a strand past 80 % of its stretch cuts it.
- Parallax: hero zoom 1.25, drifting down until it has left; chapter and product photos zoom 1.15 (`LOOK_ZOOM`), `focusY 1 → 0` from entering to leaving.
- Ken Burns: hero zoom 1.25 → 1.4 and focusX 0.52 → 0.62 over 18 s, `sine.inOut`, back and forth; paused off screen. Without WebGL, CSS on the `<img>`: 36 s `scale(1) → scale(1.12) translateX(−2%)` alternate.
- Name (yamabuki.js): when `body.loading` comes off, 11 characters from `yPercent −55, scaleY 1.6, scaleX 0.86` (origin top centre), `opacity 0, blur(10px)` over 1.6 s `power4.out`, 0.07 s apart. From 0.55 s the logo, the two lines and the buy row rise 18 px and fade in, 0.9 s `power3.out`, 0.09 s apart.
- Menu labels (mouse only): lift 2 px in 0.32 s `cubic-bezier(0.3, 1.5, 0.5, 1)`, glow `text-shadow 0 0 14px rgb(255 214 140 / 70%)`; a 5×5 px drop (`border-radius 50% / 60% 60% 40% 40%`) falls from `translateY(−9px) scale(0.4, 1.8)` to rest under the label in 0.42 s `cubic-bezier(0.3, 1.6, 0.5, 1)`; the current section's label keeps its dot at 0.85; pressing gives `translateY(1px) scale(0.94)` in 0.15 s; and the liquid gets a 0.35 kick.
- Statement: the demo's line reveal (`yPercent 100 → 0`, 1.2 s `expo.out`, 0.08 s apart) at 85 % of the screen.
- Other hovers: logo hexagon turns 60° and its drop swells `scale(1.12, 1.22)` (0.6 s); a fact's rule turns `--honey-deep` and its text moves 4 px right.

## Illustrations and the bee

- Seven inline SVGs (stroke `#24190b` 1.6–2.6 px, fills `#f5b301`, `#ffe6a3`, `#fffaf0`, `#93a64c`), each a `<span class="deco">` inside its photo's `.look__img` (`position: relative`; the box the liquid measures does not change), absolute, z 16 (above the canvas, under the menu), `pointer-events: none`: a cluster of six honeycomb cells with a drop (hillside, top right, width 23 %, `top −16%; right −8%`); a dashed flight path ending in a cell (hives, bottom right, 26 %); a black-locust sprig with leaflets and white racemes (flowers, top left, 27 %); a honey glaze with five drips over the top edge (pour, 44 %, gradient `#f8c440 → #e0940f`); a wooden dipper with grooves, honey and a drop (pairing, top right, 36 %, −24°); a dark hexagon badge 「非加熱 / RAW HONEY」 (jar-small, top left, 25 %); a yellow round stamp 「500g」 whose ring text "ACACIA HONEY · INA VALLEY · 2026 · YAMABUKI ·" turns once in 24 s (jar-large, top right, 27 %).
- Each pops in once when 20 % of its photo is on screen: from `scale(0.4) rotate(−14deg)`, opacity 0, 0.8 s `cubic-bezier(0.3, 1.6, 0.5, 1)`. Then it floats (6 s alternate, `translateY −4 → 5 px`, `rotate −2° → 2.5°`); the sprig sways (4.8 s), the glaze stretches `scaleY 1 → 1.07` (3.4 s), drops fall 16 px and fade every 2.6 s.
- The bee is the library's own drawing from bee-scroll-path (T-020): 84 px, a fixed layer at z 25, `pointer-events: none`, wings beating every 0.09 s and the body bobbing 6 px every 1.2 s in CSS. `js/bee.js`: on the first mouse move it appears and chases `pointer + (−46, −40)` on a spring (k 26, c 9 per second); it flips to face the way it flies (0.15 s, past 24 px/s) and tilts `vy × 0.03°` (±18°); after 1.6 s at rest it eases (0.8 s) into a figure-eight around the pointer, `x = sin(a) × 70`, `y = sin(2a) × 22 − 34`, one loop per 3.2 s. A blurred 44×10 px shadow 46 px below. Not on touch screens or with reduced motion.

## Phones (≤ 53em)

Name 18vw; the info block bottom 150 (60 px above the menu); hero lines `clamp(16px, 4.6vw, 20px)`; menu 315 wide, labels 15 apart; statement 20 px; chapter headings 96 px; chapter photos 72vw; the pair and the products in two 158 px columns; facts stacked.

## Acceptance checks

1. At 1440×900 the name's box is at x 20, y 415, 264 px tall; the menu is 360×60, 30 px from the bottom, centred.
2. 2.3 s after the loader goes all 11 letters of the name are in place; at 0.25 s only 4–5.
3. Waiting 9 s at the top, the hero photo is visibly closer and shifted right.
4. Scrolling slowly, a strand rises from the menu to the hero's edge past y 90 and snaps near y 300; the letters of 「Origin」 each pull a thin strand around y 1000–1250.
5. Hovering a menu label lifts it, drops a dot under it and makes the liquid wobble once.
6. Recorded with a paused clock, photos and liquid still draw; nothing is grey.
7. Each photo's illustration pops in as the photo enters, hanging 8–24 % outside its edge; none covers a caption.
8. Moving the mouse brings the bee 46 px left and 40 px above the pointer; resting 1.6 s sends it round a figure-eight.
9. With reduced motion: no smoother, no canvas, no Ken Burns, no entrance, still illustrations, no bee; plain images and a `#c8892c` capsule menu.
