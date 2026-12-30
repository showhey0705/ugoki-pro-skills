---
title: うきぐもFM — 一文字ずつ現れる文字の動き 19 種（番号つき）
industry: コミュニティ放送局の一日（架空ブランド）・文字の動きの見本帳
tags: [黒地, タイポグラフィ, 一文字ずつ, 番号つき, text-char-anim, WebGL, セクション]
source: Codrops「TextCharacterAnimations」（MIT、https://github.com/codrops/TextCharacterAnimations）を参考に、GSAP なしで書き直した。
added: 2026-11-11
---

# Prompt: text character animations, numbered No.01–No.19

## 番号の一覧（「No.07 を使って」のように呼ぶ）

| 番号 | 名前 | 何をするか | ファイル（src/tc/） | 入力 |
|---|---|---|---|---|
| No.01 | Cursor Scramble | 四角いカーソルが一行ずつ打ち込み、先にでたらめな字が走る | `01-cursor-scramble.js` | 行（日本語・英語） |
| No.02 | Proofread | 打ち間違いのまま速く書き、カーソルが戻って直す（入れ替え・重複・抜け・打ち違い） | `02-proofread.js` | 行（日本語・英語） |
| No.03 | Telegram | 中身の語だけ先に詰めて出し、助詞・小さな語と句読点があとから入る | `03-telegram.js` | 行（日本語は助詞も <wbr> で区切る） |
| No.04 | Loupe | 見えないレンズが行をなぞり、中の字が膨らんで色づく | `04-loupe.js` | 行 |
| No.05 | Overtype | 前の文の上に上書きで打ち、古い字が傾いて落ちる | `05-overtype.js` | 行＋各行の data-from（古い文） |
| No.06 | Autocomplete | 予測入力の候補が先に出て、合えば語が埋まる | `06-autocomplete.js` | 行（英語のみ） |
| No.07 | Multi-cursor | 語の頭すべてにカーソルが立ち、同時に打つ | `07-multi-cursor.js` | 行（日本語は <wbr> で語を区切る） |
| No.08 | Swipe | なぞり入力の軌跡が一語ずつ走る | `08-swipe.js` | 行（英語のみ） |
| No.09 | T9 | 数字キーの予測入力。反転表示の語が候補を送る | `09-t9.js` | 行（英語のみ） |
| No.10 | Find All | 同じ字の場所が一度に光り、多い字から埋まる | `10-find-all.js` | 行 |
| No.11 | Collaborators | 3 人が色つきのカーソルで同時に別の行を書く | `11-collaborators.js` | 行（3 行以上が向く） |
| No.12 | Live Captions | 生字幕のように一、二語ずつ出て、行が繰り上がる | `12-live-captions.js` | 行（日本語は <wbr>） |
| No.13 | Voice Note | 波形の棒が伸び、遅れて字に変わる | `13-voice-note.js` | 行 |
| No.14 | Speed Reader | 語が右の一点に一つずつ出て、自分の位置へ飛ぶ | `14-speed-reader.js` | 行（日本語は <wbr>） |
| No.15 | Screen Reader | 読み上げの枠が一語ずつ進み、伸び縮みする | `15-screen-reader.js` | 行（日本語は <wbr>） |
| No.16 | Filament | WebGL。字がフィラメントのように赤→白に灯って冷める | `16-filament.js` | 行（WebGL2） |
| No.17 | Photocopy | WebGL。コピーを重ねた字が一段ずつきれいに戻る | `17-photocopy.js` | 行（WebGL2） |
| No.18 | Photon | WebGL。暗所のノイズから字が浮かぶ | `18-photon.js` | 行（WebGL2） |
| No.19 | Caustics | WebGL。水面の光の網が静まって字に集まる | `19-caustics.js` | 行（WebGL2） |

Build **one dark page of 19 numbered sections**, one character-by-character text animation each, in the order above, in plain HTML, CSS and ES modules with no build step and no library (no GSAP, SplitText, Flip, ScrollTrigger or ScrollSmoother). Each section has a big number label "No.01" in the accent colour, the English name, a short Japanese description and a "もう一度" (replay) button, then a small text of 5 lines and a big English text of 1–2 lines; both play the section's effect when their top passes 80 % of the screen height, again after leaving the screen, on a click, or from the button. Until the visitor's first pointerdown / touchstart / wheel / keydown / focus, a block still on screen replays 1.6 s after it ends.

## Media

None. The grain is an inline SVG (feTurbulence, baseFrequency .85, alpha × 7 − 4.2, 256 px tile) at opacity 0.3; the light is two radial gradients.

## Type and colour

- Host Grotesk 300 (number label, big texts; −0.03em), Plus Jakarta Sans 400/500 (Latin in small texts, English names), Zen Kaku Gothic New 400 (Japanese). One Google Fonts link, `media="print" onload="this.media='all'"`. Wait for `document.fonts.load(font, text)` (≤ 3 s) before splitting.
- `--color-bg #0b0b0b`, `--color-strong` white 88 % (animated text), `--color-text` white 50 %, `--color-guess` white 40 %, `--color-accent #ee4b2b`, `--color-line` white 12 %, `--color-person-1..3 #ff5d8f #4aa3ff #ffb020`.

## Structure (1440×900)

- `main` padding 0 30 px (15 px under 53em), `overflow-x: clip`. `section.tc[data-section="tc-NN"][data-tc="NN-name"]`: grid of 12 columns, gap 30 px, `row-gap: clamp(56px, 11vh, 110px)`, `min-height: 100svh`, padding 18 px 0 clamp(80px, 14vh, 150px), 1 px top line (none on the first; the last has min-height 0).
- Head: `p.tc__num` columns 1–2, 300 clamp(2.75rem, 5.2vw, 5rem)/0.9 (74.9 px); `div.tc__name` columns 3–9 (`h2` 15 px 500 white 88 %, `p` 13 px white 50 %); button column 12 with a 1 px underline that wipes away on hover (0.3 s) and turns white; the button also lights while the pointer is over the section's texts.
- `div.tc__text[data-tc-block]` columns 3–11, 20 px / 1.3 (15 px on phones); `.tc__text--big` columns 3–12, 300 clamp(2.9333rem, 8vw, 8.5333rem)/1, −0.03em (115.2 px at 1440, 44 px at 390). Lines are `<p data-line>`. `.js [data-line]:not(.is-ready) { visibility: hidden }`.
- Measured: section 1380×900, page 16866 px; small text 1028×130 at top 212; big text 1145×115 at top 441.

## Copy

A day at a hill-town community radio station, one time per section (05:30 opening the studio … 02:00 the transmitter check). Japanese small texts except No.06, No.08, No.09 (English: they need an English word list, QWERTY rows, phone keypad letters). Big texts English capitals: ON AIR, FIRST DRAFT, WIND BY NOON, SHOP NEWS, LUNCH HOUR, NEXT SONG, FIVE VOICES, GO ROUND, RICE IS ON, LOST AND FOUND, THREE HANDS, EVERY WORD / ON SCREEN, VOICE MAIL, FAST FORWARD, READ ALOUD, STREETLIGHTS, DAY ONE, DARK SKY, STILL WATER. No.05's lines carry `data-from` = No.04's lines. Japanese word breaks for No.03/07/12/14/15 are `<wbr>` (No.03 also splits particles).

## Motion

Shared: `split.js` splits each line into `span.tc-word` (nowrap) > `span.tc-char` (inline-block), words at spaces / `<wbr>` / `Intl.Segmenter('ja')`, punctuation joins the word before. `timeline.js` places set / to / fromTo / call at seconds on one requestAnimationFrame loop that stops when idle; eases are the GSAP formulas (power1 = quad … expo.out = 1 − 2^(−10t)). Size-dependent values interpolate share = clamp((em − 20) / 60). Every constant per number is in design.md 4.1–4.19 and at the top of each file:

- No.01 letter 0.035 s, 3 guesses re-picked every 0.05 s (katakana for Japanese), brighten over 4 letters, lines 0.18 s apart, 2 blinks of 0.25 s.
- No.02 5 mistakes (swap, double, missing, typo: QWERTY neighbour or next kana in its gojūon row), typed at 0.016 s, caret moves 0.2 s, blinks 0.08 s, mends 0.3–0.38 s with our FLIP for the letters after, accent fades over 0.6 s.
- No.03 content letters 0.35 s expo.out from 40 %, slide 0.65 s power3.inOut, small words 0.45 s from 40 %, punctuation from −60 % 0.1 s apart.
- No.04 lens 0.04 s per letter, scale 1 + 0.9·e^(−d²), push 0.9·r·(√π/2)(1 + erf d), r = 1.6em, lines 0.45 s apart.
- No.05 0.045 s per key, old letters fall 1.3em in 0.75 s, tilt ±7–14°, erase 0.018 s.
- No.06 0.042 s per key, guesses fade in 0.28 s, fill 0.02 s per letter. No.07 carets 0.035 s apart, keys 0.065 s ±35 %. No.08 trail 3 strokes, rows 0.95/0.7/0.42/0.14em. No.09 key 0.04–0.08 s, next 0.12 s. No.10 searches 0.12 → 0.04 s, highlight 0.08 s then 0.45 s fade. No.11 three writers 0/0.12/0.24 s, 0.026–0.075 s per letter, glide 0.4 s. No.12 bursts of 1–3 words, roll 0.22 s. No.13 bars 0.2–0.8em, lag 5 letters. No.14 hold 0.06–0.15 s, fly 0.4–0.5 s expo.out. No.15 box glides 0.035–0.14 s.
- No.16–19 WebGL2 (`gl-text.js`): letters drawn to a 2D canvas, texture (R letters, G blur, B start, A seed or smoothed start) built in a Blob Worker; context started ahead only after 800 ms still and within a screen; drawn only while playing; canvas DPR ≤ 2; ≤ 8 contexts; `loseContext()` when the block leaves the screen; 0.8 s handover to the DOM text. Filament 1 s, halo 24 taps over 0.32em; Photocopy 6 generations × 0.15 s; Photon 1.4 s, noise 7 Hz; Caustics 1.2 s, 6 waves.

## Loading

Headings are plain HTML and paint first. `load` → `setTimeout(0)` → `import('./main.js')`; each section's module is `import()`ed when it comes within 1.5 screens; `html.ready` once No.01 is built (≤ 4 s). Screen readers get a hidden paragraph per block; the animated block is `aria-hidden`. Reduced motion: no modules, plain text, no replay buttons.

## Portrait (390×844)

One column, 15 px margins; number 41.3 px top left, replay top right, name and description below; small text 15 px, big text 44 px; no sideways scroll in any section.

## Acceptance checks

1. Within 1.5 s of load, No.01's five lines type out with a block cursor, 0.18 s apart, with 3 dim katakana running ahead.
2. No.02 shows 5 slips and mends them one by one; the final text equals the source text.
3. No.04's letters swell to about 1.9× in the accent inside the lens and settle behind it.
4. No.16 glows red → orange → white with a halo and settles to white 88 % in about 1 s per letter.
5. At 390×844, `scrollWidth` stays 390 in every section.
6. A click on a text replays it from 0; left alone, each visible block replays 1.6 s after it ends.
