# Kohaku — Koi Hero — design.md

> 2 章 = 変えてよいもの / 3〜5 章 = 変えないもの（芯）。数字は実測。


## 1. 筋書き

真上から見た鯉 1 匹が、赤い一画面の中央の大きな見出しの上を、マウスカーソルを追って泳ぐ。体は背骨に沿ってしなり、カーソルが画面の端へ行けば鯉も端で見切れる。右上の丸いボタンを押すと、ページ全体が中央の 1 点へ畳まれ、奥から全画面メニューが出てくる。スクロールはしない。

以下の 3〜5 章の値はそのまま再現し、2 章の値だけを差し替える。

## 2. 変えてよいもの

### 2.1 色

| Token | Value | Role | Literal uses in CSS |
|---|---|---|---|
| `--red` | `#be0112` | background | 1 |
| `--red-edge` | `#a9000a` | background | 1 |
| `--deep` | `#5e0008` | surface | 1 |
| `--cream` | `#f5f0e6` | text | 1 |
| `--ink` | `#222` | on-accent | 1 |

- `--red`／`--red-edge`：背景の放射グラデーション（中心 → 端）。中間に `#b5000f` を 55% の位置で挟む。
- `--deep`：メニューを開いたときの面の色。背景より暗い同系色にする。
- `--cream`：見出し・本文・ボタンの面の色。
- `--ink`：クリーム色のボタンの上の文字。

差し替えの条件：背景と `--cream` の明度差を保つこと。主役（鯉）の体の色が背景に埋もれないこと（赤い背景に赤い主役は置かない）。影の色（`rgba(60, 0, 6, 0.42)`）は背景の暗い同系色にそろえる。

### 2.2 書体

| Family | Weights / axes | Declarations |
|---|---|---|
| Anton | — | 0 |
| Outfit | wght@300;600;700 | 1 |
| Zen Old Mincho | wght@500 | 0 |

- Outfit 700：見出し。幾何学的なサンセリフで、字面が大きい。差し替えるなら、同じく太く幅の広い書体にする（見出しは画面幅の約半分を占める）。
- Outfit 300／600：タグライン／ボタンとメニューの小さい文字。
- Anton 400：ワードマークとメニューの大きいリンク。縦長で太い書体。

日本語にするとき：見出しは太い角ゴシック（Noto Sans JP 900、Zen Kaku Gothic New 900）で 2〜4 文字。ワードマークは欧文のままが収まりやすい。

### 2.3 文言

| # | Section | Element | Text |
|---|---|---|---|
| 1 | — | span | Menu |
| 2 | — | span | Close |
| 3 | — | div[aria-label] | Menu |
| 4 | — | nav[aria-label] | Primary |
| 5 | — | a | Work |
| 6 | — | a | Studio |
| 7 | — | a | Contact |
| 8 | — | a | Journal |
| 9 | — | a | Careers |
| 10 | — | a | Privacy |
| 11 | — | p | © 2026 Kohaku |
| 12 | — | p | Identity studio |
| 13 | — | p | Kohaku |
| 14 | — | sup | ® |
| 15 | — | p | Tokyo — Kyoto |
| 16 | hero | section[aria-label] | Kohaku |
| 17 | hero | h1 | Drift |
| 18 | hero | p | ゆらゆらしても、芯はぶれない |
| 19 | hero | p | 長く使えて、事業とともに育つ |
| 20 | hero | p | ブランドの仕組みをつくります |
| 21 | hero | p | Kohaku |
| 22 | hero | sup | ® |

- 見出し：1 語、4〜6 文字。画面幅の 48% 前後を占める長さにする（「Drift」で 1250 px 幅のうち約 600 px）。
- タグライン：2 行、1 行 30 文字以内。
- ワードマーク：1 語、大文字、6 文字前後。® は無くてもよい。
- ボタンのラベル：閉じているとき／開いているとき、各 1 語（Menu／Close）。
- メニュー：大きいリンク 3 つ（2〜5 つまで）、小さいリンク 3 つ、フッター 3 か所。

### 2.4 素材

| Key | URL (own storage) | Kind | Pixel size | Alpha | KB | Crop (x,y,w,h) | Must show |
|---|---|---|---|---|---|---|---|
| `koi` | `./koi.webp` | image | ? | ? | ? | none | 主役の生き物 1 匹を真上から見た写真、透過、体をまっすぐ水平に伸ばした姿勢（頭が左端・尾の先が右端、外形ぴったりに切り抜き、およそ 15:8）。左右対称で、胴の中央は不透明、ひれは半透明。背骨に沿って曲げて使うので、曲げても破綻しない柄 |

Used in: `koi` → koi3d.js:js, script.js:js

素材は主役の写真 1 枚だけ。背景・星・文字は CSS で描く。

- 役割：真上から見た主役 1 体。体をまっすぐ水平に伸ばし、頭が左端、尾の先が右端。外形ぴったりに切り抜いた透過画像（現在は 1319×707、およそ 15:8）。
- 透過の使い分け：胴は不透明、ひれは半透明（透明度 0.3〜0.95）。不透明な部分が「厚みのある胴」として盛り上がり、半透明な部分は薄いままになる。
- 柄：背骨に沿って曲げるので、曲げても破綻しない柄にする（頭から尾へ流れる模様はよい。文字や直線の柄は曲がって見える）。
- 作り方：平らな緑 #00FF00 の背景で生成（GPT Image 2.6、16:9）→ 緑を抜く（`a = 1 − clamp((g − max(r,b) − 18) / (背景の緑の強さ − 18))`、色は `c = (p − (1 − a)·bg) / a`、緑は赤を超えない）→ 透明度 0.1 以上の範囲 +4 px で切り抜き → 透過 WebP（品質 86）。`crossOrigin = 'anonymous'` で読む。

### 2.5 名札つきの値

| 名札 | 場所 | 意味 | 既定 | 範囲 |
|---|---|---|---|---|
| `LEN_VH` | swim.js | 主役の長さ（画面の高さ比） | 0.72 | 0.3〜0.9 |
| `LEN_VW_MAX` | swim.js | 長さの上限（画面の幅比） | 0.72 | 0.4〜0.9 |
| `V_MIN` / `V_MAX` | swim.js | 速さの下限／上限（体長/秒） | 0.32 / 2.4 | 0〜4 |
| `MIN_RADIUS` | swim.js | いちばん小さい回転半径（体長比） | 0.4 | 0.3〜1.0 |
| `IDLE_MS` | swim.js | 待ちの動きに入るまで | 5000 ms | 2000〜10000 |
| `LAP_S` | swim.js | 待ちの動きの 1 周 | 6.4 秒 | 4〜12 |
| `BODY_H` | koi3d.js | 胴の盛り上がり（体長比） | 0.075 | 0.02〜0.1 |
| `.koi` の `opacity` | CSS | 見出しの透け具合 | 0.95 | 0.8〜1 |
| `STAGGER` | menu.js | メニューの文字の転がりの広がり | 0.2 秒 | 0〜0.4 |

主役の差し替え（魚 → 車など）は、写真・しなり・待ちの動きを 1 組で変える。車にする場合：しなり 0（硬い 1 枚）、尾の波なし、前輪がカーソルへ向かい後輪が体長の 0.58 倍うしろをついていく、カーソルに着いたら止まる。

## 3. 変えないもの：構造と寸法

| Variable | Value | Defined on |
|---|---|---|
| `--io` | `cubic-bezier(0.65, 0, 0.35, 1)` | :root |
| `--out` | `cubic-bezier(0.215, 0.61, 0.355, 1)` | :root |
| `--s` | `2.9vw` | [style-svg] |
| `--s` | `2.9vw` | [style-svg] |
| `--d` | `-1.4s` | [style-svg] |
| `--s` | `1vw` | [style-svg] |
| `--d` | `-0.6s` | [style-svg] |
| `--s` | `1vw` | [style-svg] |
| `--d` | `-2.2s` | [style-svg] |
| `--s` | `0.4vw` | [style-i] |
| `--s` | `0.4vw` | [style-i] |

**Breakpoints** (`@media`, count)

| Query | Blocks |
|---|---|
| `(max-width: 720px)` | 1 |
| `(prefers-reduced-motion: reduce)` | 1 |

1250×924 の画面で測った値。横は画面幅比（vw）、縦は画面の高さ比（vh）で書く。

層（下から上）：

1. `.hero`：高さ 100svh。背景は `radial-gradient(ellipse 70% 75% at 50% 45%, …)`。
2. `.sky`（z 1）：4 つの星（幅 2.9vw が 2 つ、1vw が 2 つ）と、12 個の点（0.3〜0.4vw）。星の位置は (21.3vw, 13.4vh)、(83.6vw, 76.8vh)、(30.7vw, 22.9vh)、(74.9vw, 30.4vh)。
3. `.title`（z 2）：中心が (50%, 43.55%)。文字の大きさ 23.8vw、行の高さ 0.8、字間 −0.035em。1250 px 幅で大文字の高さ 209 px。
4. `.koi`（z 3）：画面全体の canvas。`pointer-events: none`。
5. `.foot`（z 4）：左 2.88vw、下 5vh。タグライン（max(14px, 1.5vw)、行の高さ 1.38）の 3.3vh 下にワードマーク（max(28px, 3.3vw)）。
6. `.nav`（fixed、z 20）：上 3.35vh、右 2.64vw、高さ max(40px, 5.84vh)、角は全丸。中は 3 本線（幅 max(16px, 1.6vw)）、1 px の仕切り、ラベル。

点 12 個の位置（左 vw, 上 vh）：(9, 29)、(15, 50.3)、(8.6, 65.4)、(29.9, 67.6)、(50, 81.2)、(57.1, 85.5)、(62.5, 60.9)、(79.2, 26.3)、(81, 34.4)、(65, 86.6)、(31, 87.9)、(90.5, 40)。6 番目と 11 番目だけ 0.4vw、ほかは 0.3vw。色は `--cream`、不透明度 0.55。星には `drop-shadow(0 0 0.8vw rgba(255, 230, 210, 0.7))` を付ける。星と点の座標は、要素の中心（`translate: -50% -50%`）。

ボタンの中身：左右の余白は 0 1.9vw 0 1.6vw、要素の間 1.1vw。ラベルは Outfit 600、max(11px, 1.15vw)、字間 0.02em、大文字（`text-transform: uppercase`）。仕切りは幅 1 px、`rgba(0, 0, 0, 0.35)`、上下 1.6vh 空ける。3 本線は高さ max(11px, 1.1vw) の中に 2 px の線 3 本。

メニューのための包み：`main.page` を `position: fixed; inset: 0`（z 10）にして、その外に `.menu`（z 5、`perspective: 1000px`、背景 `--deep`）を置く。

要素の入れ子（上から）：

```
html（開いている間 class="menu-open"）
└ body
  ├ button.nav（span.burger > i×3、span.sep、span.label > span「Menu」+ span「Close」）
  ├ div.menu#menu（閉じている間 inert）
  │ └ div.menu-content
  │   ├ nav.menu-links
  │   │ ├ div.menu-link > a ×3
  │   │ └ div.menu-secondary-links > div.menu-secondary-link > a ×3   ← 小さいリンクの行も .menu-links の中
  │   └ div.menu-footer（p、div.mid > p + p.mark、p.end）
  └ main.page > section.hero（div.sky、h1.title、canvas.koi、div.foot > p.tagline + p.mark）
```

index.html が読むスクリプトは 2 本：koi3d.js（module、`load` のあと）と menu.js（通常の script、すぐ）。

文字の変形：見出し（h1）は変形なし（「Drift」のまま）。ワードマークは大文字。® はワードマークの 0.28 倍の大きさ（Outfit 600、`vertical-align: 1.9em`、左に 0.15em）。星の塗りは `--cream`。

メニューの中（`.menu-content`、縦に並べて下ぞろえ）：

- リンクの束（`.menu-links`）：残りの高さ全部を使い、上に 10svh 空けて、縦横とも中央。間は 2rem。
- 大きいリンク 3 つ：Anton 400、clamp(2.4rem, 8.4vw, 14rem)、行の高さ 1.08、字間 0.005em、大文字。1250 px 幅で文字の大きさ 105 px。
- 小さいリンク 3 つ：横に並べて間 4rem、上下の余白 2rem。Outfit 600、max(12px, 1.04vw)、行の高さ 1.1、字間 0.06em、大文字。
- フッター：余白 2.5rem 2.88vw、3 列を等分（各 `flex: 1`）、下ぞろえ。Outfit 600、max(11px, 0.9vw)、字間 0.04em、大文字。左「© 2026 Kohaku」（不透明度 0.5）、中央は縦に「Identity studio」（0.5）とワードマーク（max(22px, 2vw)、間 0.5rem）、右「Tokyo — Kyoto」（0.5、右ぞろえ）。
- メニューの文字は 1 色（`--cream`）。リンクは `display: block; overflow: hidden`。

## 4. 変えないもの：動き

**CSS transitions**

| Selector | Property | Duration | Easing | Delay | Media |
|---|---|---|---|---|---|
| `.nav .burger i` | transform | 0.5s | — | — | — |
| `.nav .burger i` | opacity | 0.3s | — | — | — |
| `.nav .label span` | transform | 0.6s | — | — | — |
| `.page` | clip-path | 1s | — | 0.2s | — |
| `.page` | transform | 1s | — | 0.2s | — |
| `.menu-open .page` | transition-delay | 0s | — | — | — |
| `.menu` | visibility | 0s | — | 1.2s | — |
| `.menu-open .menu` | transition-delay | 0s | — | — | — |
| `.menu-content` | transform | 1s | — | — | — |
| `.menu-content` | filter | 1s | — | — | — |
| `.menu-content` | opacity | 1s | — | — | — |
| `.menu-open .menu-content` | transition-delay | 0.2s | — | — | — |
| `.menu a .ch` | transform | 0.5s | — | — | — |
| `.menu a .ch` | transition-delay | var(--dl) | — | — | — |
| `.menu a:hover .ch, .menu a:focus-visible .ch` | transition-delay | var(--de) | — | — | — |
| `.page, .menu-content, .menu a .ch` | transition-duration | 0.01s | — | — | (prefers-reduced-motion: reduce) |
| `.page, .menu-content, .menu a .ch` | transition-delay | 0s | — | — | (prefers-reduced-motion: reduce) |

**CSS animations**

| Selector | Name | Duration | Easing | Delay | Flags |
|---|---|---|---|---|---|
| `.star` | twinkle | 3.2s | `ease-in-out` | — | infinite |
| `.star` | animation-delay | var(--d, 0s) | — | — | — |

**@keyframes**

| Name | Steps |
|---|---|
| `twinkle` | 50% { opacity:0.55;scale:0.85 } |

**Web Animations (`element.animate`)**

_(none found in src/)_

**Named constants in JS**

| Name | Value | File:line |
|---|---|---|
| `SRC` | `'./koi.webp'` | koi3d.js:12 |
| `BODY_H` | `0.075` | koi3d.js:14 |
| `FIN_H` | `0.006` | koi3d.js:15 |
| `STAGGER` | `0.2` | menu.js:9 |
| `SRC` | `'./koi.webp'` | script.js:5 |
| `LEN_VH` | `0.72` | swim.js:12 |
| `LEN_VW_MAX` | `0.72` | swim.js:13 |
| `MIN_RADIUS` | `0.4` | swim.js:14 |
| `TURN` | `3.2` | swim.js:15 |
| `BEND` | `1.9` | swim.js:16 |
| `V_MIN` | `0.32` | swim.js:17 |
| `V_MAX` | `2.4` | swim.js:18 |
| `ACCEL` | `2.2` | swim.js:19 |
| `IDLE_MS` | `5000` | swim.js:20 |
| `LAP_S` | `6.4` | swim.js:21 |

**Totals** — durations: 1s ×5, 0.5s ×2, 0.3s ×1, 0.6s ×1, 0s ×1, 3.2s ×1 / easings: `ease-in-out` ×1

入力は 2 つ：マウスの位置（鯉）と、ボタンのクリック（メニュー）。スクロールは使わない。

### 4.1 鯉の追い方（swim.js）

- 背骨は N = 48 区間、全長 `L = min(0.72·vh, 0.72·vw)`。
- 向き：カーソルへの角度を d として、1 フレームの変化は `clamp(0.9·d, ±min(3.2, v / (0.4·L))·dt)`。回転半径は 0.4 L より小さくならない。
- 速さ：`v → clamp(1.8·距離, 0.32 L, 2.4 L)`、|d| > 2 rad のときは ×0.6。毎秒 2.2 の割合で追従するので、止まらない。
- 体：各区間の長さは L/48 で固定。関節 i の曲がりは `1.9 rad · k_i / Σk` まで（頭側 25% は k = 0.35、その後ろは k = 0.6 + 0.8·s）。体全体で最大 110°。
- 尾の波：`effort = min(1, v / 1.2L + |ω| / 3)`、`beat` は毎秒 2 の割合で effort に寄る。`phase += dt · 2π · (0.7 + 1.5·beat)`。描く背骨を横へ `L·(0.018 + 0.03·beat)·(0.12 + s²)·sin(phase − 5.2·s)` ずらす（s = 0 が頭、1 が尾）。
- 端：カーソルの位置を画面内に丸めない（余白 0 px）。鯉は画面の外へ見切れてよい。
- 何もしないとき：ポインターが無いか 5 秒動かなければ、目標が (50%, 45%) を中心に半径 0.3 W × 0.3 H を時計回りに 6.4 秒で 1 周する。
- 座標：画面の座標（x は右、y は下が正、単位は CSS px）。角度は `atan2(dy, dx)` で、0 が右向き、π/2 が下向き。
- 最初：1/60 秒を 90 回進めてから 1 コマ目を描く。開始位置は頭が (0.42 W, 0.66 H)、向き 0.8π（左下向き）。体はその後ろへ 1 直線に並べておく。待ちの動きの目標は、角度 −π/2（真上）から始めて時計回りに進む。
- 速さの追従の形：`v += (目標の速さ − v) · min(1, 2.2·dt)`。向きの変化を dt で割った値を ω とする。
- 体の解き方（48 回、i = 1〜48）：点 i−1 は今フレームの新しい位置、点 i は前フレームの位置を使い、「点 i から点 i−1 へ向かう角度」を出す。それを「1 つ前の区間の向き ± 関節 i の上限」に丸め、点 i−1 からその向きの逆へ L/48 進んだ所を点 i の新しい位置にする。区間 1 の「1 つ前の向き」は、頭の向き（ang）を使う。
- 細部：最初の速さは 0.32 L/秒。×0.6 の減速は、速さを下限と上限に丸めたあとに掛ける。1 フレームの dt は 0.05 秒まで。待ちの動きの時計は止めずに進め続ける（0 に戻さない）。

### 4.2 鯉の描き方（koi3d.js）

- 写真を 220 列の格子に描いて透明度を読み、外形までの距離 d から高さを作る：`h = body · 0.075 L · √(1 − (1 − t)²) + 0.006 L · min(1, d/6)`、`body = clamp((a − 0.9) / 0.08)`、t = d ÷（不透明部分の最大 d）。3×3 の平均を 3 回かける。
- 網は 170 × 76。頂点シェーダーが、背骨の点 `uSp[49]`（x, −y, −向き）を s·48 で補間して c とする。`fw = (cos c.z, sin c.z)`（尾から頭へ向かう向き）、`side = (−fw.y, fw.x)` として、`位置 = (c.xy + side·y·L, z·L)`、`法線 = (−fw·n.x + side·n.y, n.z)`。
- 面の順：格子の 1 マスを (i, i+列+1, i+1) と (i+1, i+列+1, i+列+2) の 2 枚で張って法線を計算し（法線は +z 向き）、そのあと各三角形の 2 番目と 3 番目の頂点を入れ替える。格子の外は「外形の外」（高さ 0）として扱う。
- 高さの式でいう「外形」は透明度 0.5 未満の画素、「不透明部分」は透明度 0.97 を超える画素。距離は 8 方向の面取り距離（縦横 1、斜め 1.414）を格子の 1 マス単位で測る。
- 材質は `MeshStandardMaterial`（写真を `map` に、sRGB、異方性 8、粗さ 0.42、金属 0.04、透過、alphaTest 0.02、両面）。
- 光は 4 つ。主の平行光：色 `#fff1e6`、強さ 2.2、位置 (−0.6, 0.8, 1.4)（画面の左上・手前から）。補助の平行光：`#ffd2c4`、0.6、位置 (0.8, −0.6, 0.6)（右下から）。半球光：空 `#fff4ea`、地 `#5a0a08`、0.9。環境光：白、0.45。位置は three.js の座標（x 右、y 上、z 手前）。
- 描画の設定：`NeutralToneMapping`、露出 1.0、出力は sRGB、背景は透明、画素比は 2 まで。カメラは `OrthographicCamera(0, W, 0, −H)` を z = 1000 に置いて真下を見る（1 単位 = 1 CSS px、y は上が正なので、背骨の y と角度は符号を反転して渡す）。
- 網の頂点：x = u（頭 0 → 尾 1）、y = (0.5 − v)·縦横比、z = 高さ。法線を計算してから、面の頂点の順を逆にする（y を反転するため）。
- canvas に `drop-shadow(0 1.4vw 1.6vw rgba(60, 0, 6, 0.42))` を付け、鯉が見出しの上を通るとき文字に影を落とす。

### 4.3 メニュー（menu.js と CSS）

- 開く：`.page` の `clip-path` を全面 → `polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)`、`scale(1 → 0.5)`、1 秒、`cubic-bezier(0.65, 0, 0.35, 1)`。
- `.menu-content`：`translateZ(350px → 0)`、`blur(10px → 0)`、`opacity 0 → 1`、1 秒、同じカーブ、0.2 秒遅れ。
- 閉じる：逆の順。メニューが 0 秒から、ページが 0.2 秒から。Esc でも閉じる。
- ボタン：ラベルは 2 つの span を同じマスに重ね、「Close」を 110% 下に置く。開くと「Menu」が −110%、「Close」が 0 へ動く（0.6 秒、`cubic-bezier(0.65, 0, 0.35, 1)`）。3 本線は、1 本目と 3 本目が中央へ寄って ±45° 回り、2 本目が不透明度 0 になる（0.5 秒、同じカーブ。不透明度は 0.3 秒）。
- `.menu` は閉じている間 `visibility: hidden`（閉じ終わる 1.2 秒後に切り替える）。
- リンクの文字：同じ文字をもう 1 組、115% 下に置く。乗せると両方が −115% 動く（0.5 秒、`cubic-bezier(0.215, 0.61, 0.355, 1)`）。i 文字目の遅れは `0.2 秒 · i / (n − 1)`、離すと逆順。

星は 3.2 秒周期で、50% の時点に不透明度 0.55、大きさ 0.85 倍になる。4 つの開始を 0〜2.2 秒ずらす。

## 5. 変えないもの：読み込みと軽さ

|  | LCP | CLS | TBT | 転送量 | Lighthouse |
|---|---|---|---|---|---|
| 元（参考） | — | — | — | — | — |
| 自前 | 0.8 s | 0.002 | 2136 ms | 882 KB | 72 |

計測：lighthouse-mobile (local, simulated throttling)。元の行は、元サイトを計測できた場合だけ入る（meta.json の perf_original）。

- 順番：1）HTML と CSS だけで、背景・星・見出し・ボタン・フッターを描く。2）`load` のあと `setTimeout(0)` で koi3d.js を読み込む。3）その中で `requestIdleCallback`（上限 1200 ms）を待ってから WebGL を用意する。見出しは three.js を待たない（LCP が 4.8 秒 → 0.8 秒になった）。
- 書体：Google Fonts の CSS 1 本を `media="print" onload="this.media='all'"` で読み、描画を止めない。
- ready の印：鯉の 1 コマ目を描いたあと、`<html>` に `ready` を付ける（`data-ready-marker="html.ready"`）。
- 同梱：three.js r170（約 680 KB、`vendor/three/`）。ほかのライブラリは 0 個。写真は 136 KB。
- 切り替え：鯉のために `index.html` が読むのは koi3d.js の 1 本。koi3d.js が写真を読み、WebGL2 が無ければ script.js を読み込んで任せる（判定は 1 か所）。写真が読めなかったときは、どちらも描かずに `ready` だけ付ける。
- WebGL2 が無いとき：script.js が、写真を 49 本の断面でつないだ 1 枚の帯として描く（厚みと光は無し、動きは同じ）。写真が読めないときは、鯉なしで 1 画面が成り立つ（`ready` は 1 回付ける）。
- 動きを減らす設定：鯉を 1 コマ描いて止める。星は点滅しない。メニューの時間は 0.01 秒、奥行きとぼかしは 0。

## 6. 画面幅ごとの違い

| 要素 | 1250 px 幅 | 720 px 以下 |
|---|---|---|
| 見出しの大きさ／位置 | 23.8vw ／ 上から 43.55% | 26vw ／ 44% |
| フッターの位置 | 左 2.88vw、下 5vh | 左 6vw、下 6vh |
| ボタンの位置 | 右 2.64vw、上 3.35vh | 右 5vw、上 3vh |
| 鯉の長さ | 画面の高さの 72% | 画面の幅の 72% まで |
| メニューの小さいリンク | 横に 3 つ（間 4rem） | 縦に 3 つ（間 1rem） |
| メニューのフッター | 3 列 | 中央の 1 列だけ |

## 7. やってはいけないこと

- 鯉を画面の中に閉じ込めない。頭を端で止めると、体が後ろから詰まって折れる。
- 回転半径（`MIN_RADIUS`）と関節の上限（1.9 rad）を外さない。外すと、その場で回り、体が丸まる。
- 斜めから撮った写真を主役に使わない。真上からの絵でないと、向きを変えたときに破綻する。
- 写真 1 枚を 3D 化の道具に通さない。真上の写真を横向きの魚として立体にしてしまう（実際に失敗した）。厚みは写真の透明度から作る。
- 見出しを鯉の読み込みの後ろに回さない。three.js は必ず表示のあとに読む。
- 色を足さない。赤 3 段・クリーム・墨の 5 色だけ。角丸はボタンの全丸だけ、影は鯉の 1 つだけ。
- メニューに GSAP などのライブラリを足さない。CSS の遷移 2 つと、文字を分ける数十行で足りる。
- スクロールを足さない。この作品は 1 画面で完結する。足すなら、鯉の canvas を `position: fixed` に変える。

## 8. 確認

1250×924 の画面で確かめる。

1. 読み込んだ直後、赤い面・星 4 つ・見出し・ボタン・フッターが見える。鯉は約 1 秒以内に現れる。
2. カーソルを動かすと、鯉が弧を描いて追う。体長の 0.4 倍より小さくは回らず、体は 110° を超えて曲がらない。
3. カーソルを画面の端に置くと、鯉の体の一部が画面の外へ見切れる。
4. カーソルを 5 秒止めると、鯉が見出しの周りを時計回りに約 6.4 秒で 1 周する。
5. 鯉は真上から見た姿で、目 2 つ・ひげ 2 本・胸びれ 2 枚が見える。向きを変えると背の光が動き、見出しの文字に影が落ちる。
6. ボタンを押すと、1 秒でページが中央へ縮み、1.2 秒の時点でメニューがくっきり出る。
7. メニューの「Studio」に乗せると、左から順に文字が転がり、0.7 秒で入れ替わる。
8. もう一度押すか Esc で元に戻る。幅 1250 px でも 390 px でも横スクロールが出ない。

## 付録 A：読み込んでいる書体

**Loaded**

| Source | Family | Weights / axes | URL |
|---|---|---|---|
| Google Fonts | Anton | — | https://fonts.googleapis.com/css2?family=Anton&family=Outfit:wght@300;600;700&display=swap |
| Google Fonts | Outfit | wght@300;600;700 | https://fonts.googleapis.com/css2?family=Anton&family=Outfit:wght@300;600;700&display=swap |
| Google Fonts | Zen Old Mincho | wght@500 | https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500&display=swap&text=%E3%82%86%E3%82%89%E3%81%97%E3%81%A6%E3%82%82%E3%80%81%E8%8A%AF%E3%81%AF%E3%81%B6%E3%82%8C%E3%81%AA%E3%81%84%E9%95%B7%E3%81%8F%E4%BD%BF%E3%81%88%E4%BA%8B%E6%A5%AD%E3%81%A8%E3%81%AB%E8%82%B2%E3%81%A4%E3%83%96%E3%83%A9%E3%83%B3%E3%83%89%E3%81%AE%E4%BB%95%E7%B5%84%E3%81%BF%E3%82%92%E3%82%8A%E3%81%BE%E3%81%99 |

**Used by font-family declarations** (count)

| Family | Declarations |
|---|---|
| Outfit | 1 |

## 付録 B：色の全一覧

| Variable | Value | Defined on | Role |
|---|---|---|---|
| `--red` | `#be0112` | :root | background |
| `--red-edge` | `#a9000a` | :root | background |
| `--deep` | `#5e0008` | :root | surface |
| `--cream` | `#f5f0e6` | :root | text |
| `--ink` | `#222` | :root | on-accent |

**Literal colors in CSS** (count): `#222` ×1, `#5e0008` ×1, `#a9000a` ×1, `#b5000f` ×1, `#be0112` ×1, `#f5f0e6` ×1, `rgba(0, 0, 0, 0.35)` ×1, `rgba(255, 230, 210, 0.7)` ×1, `rgba(60, 0, 6, 0.42)` ×1

## 付録 C：SVG

**star** (section: hero, viewBox `0 0 24 24`)

```svg
<svg class="star" viewBox="0 0 24 24" style="left:21.3vw;top:13.4vh;--s:2.9vw"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z"></path></svg>
```

**star** (section: hero, viewBox `0 0 24 24`)

```svg
<svg class="star" viewBox="0 0 24 24" style="left:83.6vw;top:76.8vh;--s:2.9vw;--d:-1.4s"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z"></path></svg>
```

**star** (section: hero, viewBox `0 0 24 24`)

```svg
<svg class="star" viewBox="0 0 24 24" style="left:30.7vw;top:22.9vh;--s:1vw;--d:-0.6s"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z"></path></svg>
```

**star** (section: hero, viewBox `0 0 24 24`)

```svg
<svg class="star" viewBox="0 0 24 24" style="left:74.9vw;top:30.4vh;--s:1vw;--d:-2.2s"><path d="M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z"></path></svg>
```
