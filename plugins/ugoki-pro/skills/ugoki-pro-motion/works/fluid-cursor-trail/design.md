# Mizumon Studio — Fluid Cursor Trail — design.md

> 2 章 = 変えてよいもの / 3〜5 章 = 変えないもの（芯）。数字は実測。


## 1. 筋書き

薄い灰色（#f2f2f2）の一画面に 3 行の黒い大見出し（144 px、左・右・中央）と上端のロゴ・リンク 4 つ。カーソル（タッチではなぞった指）が動くと、自前の 2D 流体（WebGL2、Stable Fluids の手法）の中に墨が落ちる。墨はしきい値 1 で切った硬い輪郭の窓になり、窓の中には青・赤紫・橙の色の渦（ループする動画のテクスチャ。動画が届くまでは同じ色の描いた渦）が見え、見出しは窓の中だけ白に変わる。窓の外側の薄い墨（0.18〜1）は不透明度 16% までの灰色の影として残る。墨は 1/60 秒ごとに 5% ずつ薄くなり、止まって 0.5〜0.7 秒で消え、最後のはねから 1.8 秒で描画が止まる。操作がない間は 2 秒後から（GPU のときだけ、30 フレーム／秒）、8 の字の道筋を 2.8 秒描いて 1.7 秒休む見本をくり返し、最初の操作で止まる。

以下の 3〜5 章の値はそのまま再現し、2 章の値だけを差し替える。

## 2. 変えてよいもの

### 2.1 色

| Token | Value | Role | Literal uses in CSS |
|---|---|---|---|
| `--paper` | `#f2f2f2` | background | 1 |
| `--ink` | `#000` | text | 1 |

- `--paper`（#f2f2f2）：セクションの地と `html, body` の地。墨の影（`SHADOW_TINT` #292e47 を不透明度 16% まで）はこの上で #d5d6da 前後の灰色に見える。
- `--ink`（#000）：見出し、ロゴ、リンク、リンクの下線（`currentColor`）、フォーカスの枠。墨の窓の中では見出しだけが #fff に変わる（ロゴとリンクは窓に隠れる）。
- 墨の窓の中の色は動画（2.4）が運ぶ。CSS にある色は上の 2 つだけで、fluid.js に影の色 `SHADOW_TINT`（[0.16, 0.18, 0.28] = #292e47）と、動画が届くまでの渦の 4 色（#1a2ef2 青、#e61a8c 赤紫、#ff7a14 橙、#0d0d4d 濃紺）がある。
- 差し替えるときは、地を明度 90% 以上の淡い色にし、文字は地との明度差 15:1 以上の濃い色にする。窓の中の白い文字が読めるよう、動画は明度 60% 以下の濃い色が画面の 7 割以上を占めるものにする（白っぽい動画では白い文字が消える）。

### 2.2 書体

| Family | Weights / axes | Declarations |
|---|---|---|
| Inter | wght@900 | 2 |
| Zen Kaku Gothic New | wght@500 | 1 |

- Inter 900：見出し（144 px = 10vw、行の高さ 0.9、字間 −0.04em、大文字）とロゴ（16 px、字間 −0.02em、大文字）。見出しの 3 行の幅は 1440×900 で 1146.9 / 1028.5 / 1125.4 px。墨の太さ（126.6 px）が字の高さ（大文字で約 104 px）と同じくらいなので、字の途中が黒と白（窓の中）に割れて見える。差し替えるときも太さ 800〜900 の詰まったサンセリフにする（細い書体では墨の中の白い字が読めない）。候補：Archivo Black、Anton（幅が狭いので 11vw に）。
- Zen Kaku Gothic New 500：リンク 4 つ（13 px、行の高さ 1.4、字間 0.06em）。大文字にしない。差し替え候補：Noto Sans JP 500、IBM Plex Sans JP 500。
- 2 つとも `media="print" onload="this.media='all'"` で後回しに読み、届くまでは見出しが "Arial Black"、リンクが "Hiragino Kaku Gothic ProN" で出る（`display=swap`）。
- 見出しを日本語にするなら、Zen Kaku Gothic New 900 か Dela Gothic One で 1 行 8 文字以内、字間 0。

### 2.3 文言

| # | Section | Element | Text |
|---|---|---|---|
| 1 | fluid-trail | section[aria-label] | 水紋工房の紹介 |
| 2 | fluid-trail | nav[aria-label] | サイト内の案内 |
| 3 | fluid-trail | a[aria-label] | 水紋工房 トップ |
| 4 | fluid-trail | a | Mizumon |
| 5 | fluid-trail | a | 作品 |
| 6 | fluid-trail | a | 工房について |
| 7 | fluid-trail | a | お知らせ |
| 8 | fluid-trail | a | 体験を予約する |
| 9 | fluid-trail | h1[aria-label] | Paper marbled with sumi ink on still water |
| 10 | fluid-trail | span | Paper marbled |
| 11 | fluid-trail | span | with sumi ink |
| 12 | fluid-trail | span | on still water |

- 見出し（h1、英語の表示文字。`lang="en"`、3 つの `<span>` が 1 行ずつ）：3 行で 1 文。1 行 12〜15 文字（空白込み）。1440 幅で 1 行の幅が画面の 72〜80%（1040〜1150 px）になる長さがよい。15 文字を超えると 1 行目が右端（1408 px）に届く。390 幅では 10vw（39 px）で 1 行 310 px 以内に収まる長さ（15 文字まで）。`aria-label` には 3 行をつないだ文を入れる。
- ロゴ（`a.ft-logo`）：英字 1 語、10 文字以内（大文字で表示）。`aria-label` は「ブランド名 トップ」。
- リンク 4 つ：1 つ 2〜7 文字。1440 幅では間が 4rem（64 px）で横に並び、4 つ合わせて 454 px。390 幅では縦に 4 行、右寄せ（行の高さ 24 px、合計 96 px）。5 つ以上にしない（390 幅で見出しの上端 369 px に近づく）。
- セクションの `aria-label`：10 文字前後で「何の紹介か」。nav の `aria-label`：「サイト内の案内」のまま。

### 2.4 素材

_(none found in src/)_

Used in: —

素材は動画 1 本（墨の窓の中に見える色の渦）。`<section data-fluid-video="URL">` で渡し、空なら fluid.js が同じ色の渦を描く（いまは空：動画はまだ無く、描いた渦で出している。fluid.js の `VIDEO_URL` に URL を 1 つ入れれば差し替わる）。

- 役割：画面いっぱいに続く、濃い色のインクが水の中で広がって渦を巻く抽象的な動き。青・赤紫・橙の 3 色以上、明度 60% 以下の色が 7 割以上。白い背景・白い余白・文字・ロゴ・人・物の形が入らないこと（窓の形は流体が決めるので、動画に輪郭のある主役がいると切れて見える）。
- 向きと比：横 16:9、1280×720 で十分（セクションには cover で貼るので、1440×900 では左右の 4% ずつ、390×844 では左右の 37% ずつが切れる）。透過なし、音なし、5〜8 秒のループ。つなぎ目は最後の 0.5 秒を最初へ重ねて消す。
- 作り：H.264（MP4）、`-crf 28〜32`、`-movflags +faststart`、1.5 MB 以下。`crossorigin="anonymous"` で読める置き場に置く。
- 窓の中の動画は毎フレームの描画で 1 回だけテクスチャに写す（`requestVideoFrameCallback` のある環境では新しいフレームが来たときだけ）。墨が消えたら、またはセクションが画面の外なら、動画は止める。

### 2.5 名札つきの値

fluid.js の先頭の定数（`startFluid(section, { 名札: 値 })` でも渡せる）と、CSS の変数。

| 名札 | 場所 | 意味 | 既定 | 変えてよい範囲 |
|---|---|---|---|---|
| `SIM_MAX` | fluid.js | 速度と圧力の格子の長辺のマス数 | 128 | 96〜192（大きいと重い） |
| `DYE_MAX` | fluid.js | 墨の格子の長辺のマス数 | 640 | 512〜1024 |
| `DPR_MAX` | fluid.js | canvas の画素密度の上限 | 2 | 1〜2 |
| `JACOBI` | fluid.js | 圧力の解き直しの回数／フレーム | 20 | 12〜40 |
| `PRESSURE_KEEP` | fluid.js | 前のフレームの圧力を残す割合 | 0.75 | 0.6〜0.9 |
| `CURL` | fluid.js | 渦を保つ強さ（1/秒） | 30 | 0〜50（0 で縁がなめらかな楕円に、50 で縁がぎざぎざに） |
| `FORCE` | fluid.js | 1 フレームの移動 1 px あたりの流れの速さ（px/秒） | 96 | 60〜140 |
| `DYE_SPEED` | fluid.js | 墨が流れについていく割合 | 0.25 | 0.15〜0.5 |
| `RADIUS` | fluid.js | はねの大きさ（ガウスの幅、`REF_LEN` 単位の 2 乗） | 0.003 | 0.002〜0.005 |
| `REF_DIV` | fluid.js | `REF_LEN` = 長辺 ÷ この値 | 1.6 | 1.4〜2 |
| `INK` | fluid.js | はねの中心に足す墨の量 | 5.2 | 3〜8 |
| `THRESHOLD` | fluid.js | 描く墨の量の下限 | 1 | 0.5〜2 |
| `VEL_KEEP` | fluid.js | 1/60 秒で残る流れ | 0.95 | 0.9〜0.98 |
| `INK_KEEP` | fluid.js | 1/60 秒で残る墨 | 0.95 | 0.92〜0.97（0.97 で消えるまで約 1 秒） |
| `DT_MAX` | fluid.js | 1 回の計算の時間の上限（秒） | 1/60 | 1/60〜1/30 |
| `SETTLE_MS` | fluid.js | 最後のはねから描画を止めるまで（ms） | 1800 | `INK_KEEP` を上げたら伸ばす（0.97 で 3000） |
| `IDLE_FIRST` | fluid.js | 見本が始まるまで（ms、0 で見本なし） | 2000 | 1000〜3000 |
| `IDLE_FPS` | fluid.js | 見本だけが描いている間の描画の上限（フレーム／秒） | 30 | 20〜60 |
| `IDLE_STROKE` / `IDLE_REST` | fluid.js | 見本の 1 筆／休み（ms） | 2800 / 1700 | 1500〜4000 / 1000〜3000 |
| `IDLE_LOOP` | fluid.js | 8 の字 1 周の時間（ms） | 6000 | 4000〜9000 |
| `IDLE_X` / `IDLE_Y` | fluid.js | 8 の字の半幅 ÷ 幅／半高 ÷ 高さ | 0.36 / 0.26 | 0.2〜0.4 / 0.15〜0.3 |
| `REAL_MOVE` | fluid.js | 見本を止めるマウスの移動（px） | 120 | 80〜200 |
| `SHADOW_FROM` | fluid.js | 影が始まる墨の量 | 0.18 | 0.1〜0.5（上げると影が細くなる） |
| `SHADOW` | fluid.js | 影の不透明度の上限 | 0.16 | 0〜0.3（0 で影なし） |
| `SHADOW_TINT` | fluid.js | 影の色（0〜1 の RGB） | [0.16, 0.18, 0.28] | 地より暗い無彩色か寒色 |
| `TEXT_DPR_MAX` | fluid.js | 見出しの型の画素密度の上限 | 2 | 1〜2 |
| `data-fluid-video` | HTML | 窓の中の動画の URL（空なら描いた渦） | `''`（fluid.js の `VIDEO_URL`） | 2.4 の条件の動画 |
| `--paper` / `--ink` | CSS | 地／文字 | #f2f2f2 / #000 | 2.1 の条件の範囲 |

`INK`、`RADIUS`、`INK_KEEP` は一緒に動く：はね 1 つの見える直径 = 2 × √(RADIUS × ln(INK ÷ THRESHOLD)) × REF_LEN（既定で 126.6 px）、中心が消えるまで = ln(INK ÷ THRESHOLD) ÷ (−ln INK_KEEP) フレーム（既定で 32.1 フレーム = 0.54 秒）。太さを保ったまま長く残したいときは `INK_KEEP` だけを上げ、`SETTLE_MS` を伸ばす。

## 3. 変えないもの：構造と寸法

_(none found in src/)_

**Breakpoints** (`@media`, count)

| Query | Blocks |
|---|---|
| `(hover: hover)` | 1 |
| `(max-width: 1000px)` | 1 |
| `(prefers-reduced-motion: reduce)` | 1 |

層（下から上）。セクション `section.ft[data-section="fluid-trail"][data-fluid]` は `position: relative; isolation: isolate; height: 100svh; padding: 2rem; display: flex; flex-direction: column; justify-content: center; overflow: hidden; background: var(--paper); touch-action: pan-y`（1440×900 で 1440×900 px）。

| z | 要素 | 位置と大きさ（1440×900） |
|---|---|---|
| auto | セクションの薄い灰色（#f2f2f2）の地 | 0, 0, 1440×900 |
| 1 | `div.ft-head > h1`（`display: flex; flex-direction: column`、`lang="en"`） | 32, 255.6, 1376×388.8。中の `span` 3 つは `display: block; white-space: nowrap`、1 行の高さ 129.6 px。1 行目 `align-self: flex-start`（x 32、幅 1146.9）、2 行目 `flex-end`（x 379.5、幅 1028.5、右端 1408）、3 行目 `center`（x 157.3、幅 1125.4） |
| 2 | `nav.ft-nav`（`position: absolute; top: 0; left: 0; width: 100%; padding: 2rem; display: flex; justify-content: space-between; align-items: flex-start`） | ロゴ 32, 32, 80.4×24。`ul.ft-links`（`display: flex; gap: 4rem`）のリンク 4 つは y 37、高さ 18.2、x 954.2 / 1045.7 / 1192.4 / 1311.5、右端 1408 |
| 3 | `canvas.ft-canvas`（fluid.js が足す。`position: absolute; inset 0; width/height 100%; pointer-events: none`、混ぜ方は通常、`aria-hidden="true"`） | 0, 0, 1440×900。画素は 1440×900 × min(devicePixelRatio, 2) |

入れ子：`main > section.ft > (nav.ft-nav > (a.ft-logo, ul.ft-links > li × 4 > a)), (div.ft-head > h1 > span × 3)`、その後ろに canvas。

効いている CSS（全文）：

```css
:root { --paper: #f2f2f2; --ink: #000; }
.ft-nav a { display: inline-block; position: relative; color: var(--ink); text-decoration: none; font-size: .8125rem; line-height: 1.4; letter-spacing: .06em; }
.ft-logo { font-family: Inter, "Arial Black", "Helvetica Neue", Arial, sans-serif; font-weight: 900; font-size: 1rem; letter-spacing: -.02em; text-transform: uppercase; }
.ft-links { display: flex; gap: 4rem; list-style: none; }
.ft-nav a::after { content: ""; position: absolute; left: 0; right: 0; bottom: -4px; height: 2px; background: currentColor; transform: scaleX(0); transform-origin: right; transition: transform .25s cubic-bezier(.3, 0, .2, 1); }
@media (hover: hover) { .ft-nav a:hover::after { transform: scaleX(1); transform-origin: left; } }
.ft-nav a:focus-visible { outline: 2px solid var(--ink); outline-offset: 6px; }
.ft-head h1 { font-family: Inter, …; font-weight: 900; font-size: clamp(3rem, 10vw, 15rem); line-height: .9; letter-spacing: -.04em; text-transform: uppercase; }
```

`isolation: isolate` で canvas の z-index 3 がセクションの中（1440×900 の 1 枚）だけで効く（別のページに置いても、上や下のセクションの要素と重なり順を争わない）。h1 には `data-fluid-text` が付き、fluid.js はこの要素の文字を型に写す。

流体の格子（セクションの大きさから毎回決まる。長辺が上限、短辺は比で丸める）：1440×900 で速度・圧力 128×80、墨 640×400。390×844 で速度・圧力 59×128、墨 296×640。どれも RGBA16F、線形補間、端は CLAMP_TO_EDGE。速度・圧力・墨は 2 枚ずつ（読む用と書く用を入れ替える）、発散と渦は 1 枚ずつで、合わせて 8 枚。ほかに RGBA8 が 2 枚：動画のフレーム（1280×720）と見出しの型（セクションの大きさ × min(devicePixelRatio, 2)、1440×900 で 1440×900〜2880×1800）。

## 4. 変えないもの：動き

**CSS transitions**

| Selector | Property | Duration | Easing | Delay | Media |
|---|---|---|---|---|---|
| `.ft-nav a::after` | transform | 0.25s | `cubic-bezier(.3, 0, .2, 1)` | — | — |
| `.ft-nav a::after` | none | — | — | — | (prefers-reduced-motion: reduce) |

**CSS animations**

_(none found in src/)_

**@keyframes**

_(none found in src/)_

**Web Animations (`element.animate`)**

_(none found in src/)_

**Named constants in JS**

_(none found in src/)_

**Totals** — durations: 0.25s ×1 / easings: `cubic-bezier(.3, 0, .2, 1)` ×1

**入力から 1 回のはね（1 フレームに最大 1 回）**

```
移動      (dx, dy) = そのフレームの間に来た pointermove／touchmove の移動の合計（CSS px、y は下向き）
位置      p = ((x − 左端) ÷ 幅, 1 − (y − 上端) ÷ 高さ)       −0.05〜1.05 の外なら はねない
REF_LEN   L = max(幅, 高さ) ÷ REF_DIV(1.6)                   1440×900 で 900 px、390×844 で 527.5 px
距離      d = (uv − p) × (幅 ÷ L, 高さ ÷ L)
速度      v += exp(−|d|² ÷ RADIUS(0.003)) × (dx, −dy) × FORCE(96)      単位は CSS px/秒
墨        ink += exp(−|d|² ÷ 0.003) × INK(5.2)
```

1 フレームに 10 px 動かすと、はねの中心の流れは 960 px/秒、墨はその 0.25 倍（`DYE_SPEED`）の 240 px/秒で運ばれる。はね 1 つの見える直径は 1440×900 で 126.6 px、390×844 で 74.2 px。

**毎フレームの計算（Stable Fluids の手法、Jos Stam 1999。コードは自前）**。`dt = min(前のフレームからの秒, DT_MAX(1/60))`、`k = dt × 60`。格子 1 マスを 1 として差を取る（L/R/B/T は左右下上の隣）：

1. 渦　`ω = ½((v_R.y − v_L.y) − (v_T.x − v_B.x))`
2. 渦を保つ　`g = (|ω_R| − |ω_L|, |ω_T| − |ω_B|)`、`v += dt × CURL(30) × ω × (g.y, −g.x) ÷ (|g| + 0.00001)`
3. 発散　`div = ½((v_R.x − v_L.x) + (v_T.y − v_B.y))`。隣が枠の外なら、その成分は中心の値の符号を反転したもの（壁で跳ね返る）
4. 圧力　`p ×= PRESSURE_KEEP(0.75)`、次に `JACOBI(20)` 回 `p = (p_L + p_R + p_B + p_T − div) ÷ 4`
5. 発散を消す　`v −= ½(p_R − p_L, p_T − p_B)`
6. 流れを運ぶ　`v(uv) = v(uv − dt × v ÷ (幅, 高さ)) × VEL_KEEP(0.95)^k`
7. 墨を運ぶ　`ink(uv) = ink(uv − dt × 0.25 × v ÷ (幅, 高さ)) × INK_KEEP(0.95)^k`
8. 描く（canvas、通常の混ぜ方、事前乗算）：
   - `core = smoothstep(1 − w, 1 + w, ink)`、`w = max(fwidth(ink), 0.0001)`（輪郭のぼけは約 1 画素）
   - `shade = smoothstep(SHADOW_FROM(0.18), 1, ink) × (1 − core) × SHADOW(0.16)`
   - `core + shade = 0` の画素は透明のまま（計算を打ち切る）
   - `uvT = (uv.x, 1 − uv.y)`、動画は `0.5 + (uvT − 0.5) × cover`。`cover` = 画面が動画より横長なら (1, 動画の比 ÷ 画面の比)、縦長なら (画面の比 ÷ 動画の比, 1)
   - `col = 動画 or 渦`、`col = mix(col, (1, 1, 1), 見出しの型(uvT).a)`
   - 出力 `(col × core + SHADOW_TINT × shade, core + shade)`、SHADOW_TINT = (0.16, 0.18, 0.28)
   - 渦（動画が届くまで）：値のノイズ 4 オクターブの fbm を 2 回ずらした `n` を、濃紺 → 青（n 0.2〜0.5）→ 赤紫（0.45〜0.65）→ 橙（0.6〜0.8）に割り当てる。時間で毎秒 0.03〜0.05 ずつずれる

1 フレームの描画は 31 回（動画のフレームの転送 1 回を足す）（はね 2、渦、渦を保つ、発散、圧力の縮小、圧力 20、発散を消す、運ぶ 2、描く 1）。

**消え方と止まり方**：中心の墨 5.2 は 32.1 フレーム（0.54 秒）で 1 を切る。同じ所に何回もはねが重なる（ゆっくり動かす）と量が増え、長く太く残る（10 回重なると 52 → 77 フレーム = 1.28 秒）。最後のはねから `SETTLE_MS`（1800 ms）たつと、8 枚の格子と canvas を 0 にして requestAnimationFrame を止める。次の移動でまた始まる。セクションが画面の外（IntersectionObserver）かタブが隠れている間も止まる。

**見本（何もしないときの動き）**：開始 `IDLE_FIRST`（2000 ms）後から、見えないカーソルが 8 の字を描く。見本だけが描いている間は `IDLE_FPS`（30）フレーム／秒に抑え、1 回の計算の時間の上限を 1/30 秒にする（動きの速さは同じ）。ソフトウェアの描画（`UNMASKED_RENDERER_WEBGL` が swiftshader／llvmpipe／software）では、格子もシェーダーも作らず見本も出さない。最初の本当の入力（pointermove（タッチ以外）・pointerdown・touchstart）で `startFluid` をやり直し、そこから墨が出る（見本なし）。録画の道具（`window.__vt`）は GPU と同じに動く。

```
a = 2π × t ÷ IDLE_LOOP(6000)
x = 左端 + 幅 × (0.5 + IDLE_X(0.36) × sin a)       1440 幅で ±518.4 px
y = 上端 + 高さ × (0.5 + IDLE_Y(0.26) × sin 2a)    900 高で ±234 px
```

1 筆は `IDLE_STROKE`（2800 ms）、そのあと `IDLE_REST`（1700 ms）休む（墨が消えて描画が止まる）。t は筆の間だけ進み、次の筆は前の筆の終わりから続く（4.5 秒ごとに 1 筆、8 の字 1 周は 2.14 筆）。横の速さは最大 543 px/秒。止まる条件：pointerdown、touchstart、wheel、keydown、セクション内の focusin、または最初に見えた位置から `REAL_MOVE`（120 px）以上離れたマウス。120 px 未満のマウスの動きははねも起こさない（録画の道具がマウスを小さく回しても見本が消えない）。止まったあとの最初の移動は、新しい筆として始まる（見本の位置から線が飛ばない）。

**見出しの型**：`[data-fluid-text]` の文字を 1 文字ずつ Range で囲み、その箱（`getBoundingClientRect`）の左端と、`箱の上端 + (箱の高さ − (ascent + descent)) ÷ 2 + ascent` の基線に、同じ書体（`font-style font-weight font-size font-family` を computed style から）で白く `fillText` する。`text-transform: uppercase` なら大文字にして描く。描き直すのはセクションの大きさが変わったときと、書体の読み込みが終わったとき（`document.fonts` の `loadingdone` と `ready`）。1440×900 で DOM の文字とのずれは 1 px 以下。

**動画**（1280×720、1 本）：最初に墨が動くとき `play()`、墨が消えて描画が止まるとき、セクションが画面の外に出たとき、タブが隠れたときに `pause()`。`muted`、`playsinline`、`loop`、`preload="auto"`、`crossOrigin = "anonymous"`。

**リンク**：ふれる（`hover: hover` の環境だけ）かフォーカスで、2 px の下線が左から 0.25 秒（`cubic-bezier(.3, 0, .2, 1)`）で伸び、離れると右へ縮む。フォーカスにはさらに 2 px の枠（外側 6 px）。

## 5. 変えないもの：読み込みと軽さ

|  | LCP | CLS | TBT | 転送量 | Lighthouse |
|---|---|---|---|---|---|
| 元（参考） | — | — | — | — | — |
| 自前 | 0.6 s | 0.004 | 0 ms | 149 KB | 100 |

計測：lighthouse-mobile (local, simulated throttling)。元の行は、元サイトを計測できた場合だけ入る（meta.json の perf_original）。

1. 最初の描画：HTML の見出し・ロゴ・リンクだけ（文字は system の太字で出て、Inter と Zen Kaku Gothic New が届くと差し替わる。CSS は `<head>` の中に 1 つ、外部の CSS はフォントの 1 本だけで、描画を止めない）。画像は 0 枚。
2. `load` → `setTimeout(0)` → `import('./fluid.js')`（28.0 KB、ライブラリ 0）→ `startFluid(section)`。canvas を作り、8 枚の格子と 2 枚の絵（動画、見出しの型）を用意し、見出しの型を描く（書体の読み込みが終わるとまた描く）。動画は `VIDEO_URL` があるときだけ `<video>` を作って読み始める（いまは空なので読まない）。そのあと `<html>` に `ready` を付ける（`data-ready-marker="html.ready"`）。最初の描画は見本が始まる 2000 ms 後（ソフトウェアの描画では最初の入力まで何も作らない）。
3. WebGL2 が無い、または RGBA16F に描けない（`EXT_color_buffer_float` も `EXT_color_buffer_half_float` も無い）とき、`startFluid` は例外を投げ、ページは墨の無い同じ見出しのまま（`console.warn('fluid off: …')`、`ready` は付く）。WebGL の文脈が失われたら canvas を外す。
4. 動きを減らす設定（`prefers-reduced-motion: reduce`）：fluid.js を読まない。墨も見本も無く、リンクの下線は伸びずに一度に出る。
5. 重さの上限：格子は長辺 128 マス／墨は 640（デモは 256／1024）、圧力の解き直しは 20 回（デモは 40 回）、canvas は devicePixelRatio 2 まで。墨が消えたら描画しない。見本は 4.5 秒のうち 2.8 秒＋消えるまでの 1.8 秒だけ描く。描画が止まると動画も `pause()` し、デコードしない。窓の外の画素は描画の計算を最初の 3 行で打ち切る。

## 6. 画面幅ごとの違い

区切りは 1 つ（`max-width: 1000px`）。

| 要素 | 1440×900 | 390×844（1000 px 以下） |
|---|---|---|
| 見出しの大きさ | clamp(3rem, 10vw, 15rem) = 144 px、1 行 129.6 px | 10vw = 39 px、1 行 35.1 px、h1 は 32, 369.4, 326×105.3 |
| 見出しの行の並び | 左・右・中央 | 3 行とも中央（`align-self: center`、`text-align: center`）。幅 310.6 / 278.6 / 304.8 px |
| リンク | 横 1 列、間 64 px、y 37 | 縦 4 行、右寄せ（右端 358）、間 0、y 37 / 61 / 85 / 109 |
| 格子 | 128×80、墨 640×400 | 59×128、墨 296×640 |
| `REF_LEN`、はねの直径 | 900 px、126.6 px | 527.5 px、74.2 px |
| 見本の 8 の字 | ±518.4 × ±234 px | ±140.4 × ±219.4 px |
| 入力 | pointermove（マウス・ペン） | touchstart／touchmove（passive、ブラウザが縦に動かしている間も届く）。`touch-action: pan-y` |

横のはみ出しは 0（`scrollWidth` が 1440 と 390）。390×844 でページの高さは 844 px（縦にもスクロールしない）。

## 7. やってはいけないこと

- 墨の窓を半透明にしない、ぼかさない、輪郭をやわらげない（`THRESHOLD` で切った 1 画素の輪郭がこの作品の形）。やわらかいのは窓の外の影（0.18〜1、不透明度 16% まで）だけ。影を 30% より濃くすると、窓が汚れた灰色の縁取りに見える。
- 見出しの型（`data-fluid-text`）を外さない。窓の中で見出しが白に変わるのが芯。canvas を見出しの下（z-index 1 未満）に置かない（窓の中で文字が黒のまま動画に乗る）。`mix-blend-mode: difference` に戻さない（動画の色まで反転する）。
- 窓の中を単色にしない。動画か、動画が届くまでの 4 色の渦にする。動画には白い背景や輪郭のある主役を入れない。
- 動画を墨が消えたあとも再生し続けない、画面の外で再生しない（デコードを止めるのが TBT の対策の一部）。
- セクションの `isolation: isolate` を外さない（外すと、canvas の z-index 3 が置いた先のページの要素と重なり順を争う）。
- 墨に色を付けない（白 1 色）。地と文字を 2 色以外にしない。影・角丸・枠・グラデーションを足さない。
- 見出しを細い書体（太さ 700 未満）や小さい字（1440 幅で 100 px 未満）にしない。墨の太さ 126.6 px に対して字が細いと、墨の中で白く抜けた字が読めない。
- 流体を three.js や他人の流体のコードに置き換えない。格子の上限（128／640）と、墨が消えたら止まる仕組みを外さない（毎フレーム 31 回描き続けると、スマホで重くなり、Lighthouse の TBT が増える）。
- 見本を止める条件を「マウスが少しでも動いたら」にしない（録画の道具がマウスを 40 px 回すので、見本が消えて録画が止まった画面になる）。
- `touchmove` で `preventDefault` しない（置いた先のページの縦スクロールが止まる）。
- 画面を固定（`position: fixed`）の canvas にしない。セクションの中の absolute で、セクションと一緒にスクロールする。
- 見出しだけの最初の画面や、締めの画面を足さない。ページは効果のセクション 1 つで終わる。

## 8. 確認

1. 開いて 2 秒：見本の墨が画面の中央（720, 450 付近）から描き始まる。1 筆の太さは 1440×900 で 100〜130 px。
2. 墨の窓の中に青・赤紫・橙の渦が見え、黒い見出しは窓の中だけ白になる（文字の縁のずれは 1 px 以下）。窓の外の縁に幅 10〜30 px の淡い灰色（#d5d6da 前後）の影が出る。
3. 見本は 2.8 秒描いて 1.7 秒休む。休みの間に墨は 0.5〜1.3 秒で消え、最後のはねから 1.8 秒で何も描かれない #f2f2f2 の画面に戻る。
4. マウスを 120 px 以上動かすと見本が止まり、以後はカーソルの通った所にだけ墨が出る。止めた直後に、見本の位置からカーソルへ線が飛ばない。
5. 速く横に払うと、墨の縁は渦でぎざぎざになり（`CURL` 30）、しっぽは先が細くなって消える。カーソルが止まると 0.54 秒で中心の 126.6 px の丸が消える。
6. リンクにふれると 2 px の下線が 0.25 秒で左から伸びる。Tab でフォーカスすると下線と 2 px の枠が出る。
7. 390×844：見出しは中央の 3 行（39 px、どれも 1 行で収まる）、リンクは右上に縦 4 行。指でなぞると直径 74.2 px のはねの線が出て、横のはみ出しは 0。
8. 動きを減らす設定にすると、墨は出ず、#f2f2f2 の地に見出しとリンクだけになる。

## 付録 A：読み込んでいる書体

**Loaded**

| Source | Family | Weights / axes | URL |
|---|---|---|---|
| Google Fonts | Inter | wght@900 | https://fonts.googleapis.com/css2?family=Inter:wght@900&family=Zen+Kaku+Gothic+New:wght@500&display=swap |
| Google Fonts | Zen Kaku Gothic New | wght@500 | https://fonts.googleapis.com/css2?family=Inter:wght@900&family=Zen+Kaku+Gothic+New:wght@500&display=swap |

**Used by font-family declarations** (count)

| Family | Declarations |
|---|---|
| Inter | 2 |
| Zen Kaku Gothic New | 1 |

## 付録 B：色の全一覧

| Variable | Value | Defined on | Role |
|---|---|---|---|
| `--paper` | `#f2f2f2` | :root | background |
| `--ink` | `#000` | :root | text |

**Literal colors in CSS** (count): `#000` ×1, `#f2f2f2` ×1

## 付録 C：SVG

_(no inline SVG)_
