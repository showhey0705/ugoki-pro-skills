# NACRELLE — Holographic Balloon CTA — design.md

> 2 章 = 変えてよいもの / 3〜5 章 = 変えないもの（芯）。数字は実測。


## 1. 筋書き

黒に近い 1 画面の CTA セクションで、真珠色の布の箱（4.93 × 0.72 × 2.07、角の丸い枕）が高さ 5 から鏡のような床へ落ち、落ちながら中の空気でふくらみ、1.19 秒で着地して 1.34 秒につぶれ、1.64 秒に小さく跳ね、約 3.5 秒で高さ 1.36 の枕に落ち着き、6 秒で動きを止める。表面は見る角度・場所・時間・ポインタの位置でシアン→紫→ピンク→金に色が移る薄膜の箔で、マウスを載せると光の帯が 1.1 秒で横切り、押すとその場所がへこみ、離す（クリック）と最初から落ち直す。以下の 3〜5 章の値はそのまま再現し、2 章の値だけを差し替える。

Inspired by "Balloon Button" by Joshua Guo（Codrops、GitHub の codrops/BalloonButton、MIT ― © Joshua Guo / Codrops の表記を残す。URL は meta.json の reference）。参照元は Blender で焼いた 200 枚のシェイプキー（inflation.glb、21.9 MB）を再生するが、ここでは同じ箱の布を cloth.js がページの中で動かす（4.1）。glb・Blender・drei の HDR は使わない。

## 2. 変えてよいもの

### 2.1 色

| Token | Value | Role | Literal uses in CSS |
|---|---|---|---|
| `--night` | `#07060d` | background (page ground) | 1 |
| `--ink` | `#f3f1fb` | text | 1 |
| `--mute` | `rgba(243, 241, 251, 0.64)` | muted text (lead, note) | 1 |
| `--line` | `rgba(196, 184, 255, 0.34)` | underline of the secondary link | 1 |
| `--cyan` | `#8eeeff` | film colour 1 (eyebrow gradient, pill fallback) | 1 |
| `--violet` | `#b49bff` | film colour 2, focus ring | 1 |
| `--pink` | `#ff9bd8` | film colour 3, link hover underline | 1 |
| `--gold` | `#ffd98a` | film colour 4 | 1 |

- `--night` #07060d：地。描画の床（`#0d0b16`、不透明度 0.84）と地続きに見える暗さにする。明度 8% を超える色にすると床の映り込みが消える。
- `--ink` #f3f1fb：見出し。地とのコントラスト比 18:1。4.5:1 未満にしない。
- `--mute`：本文と添え書き（不透明度 0.64）。案内はさらに 0.42。
- `--cyan` `--violet` `--pink` `--gold`：薄膜の 4 色。上の小見出しのグラデーション（0 / 36 / 66 / 100%）と、描画の前に出る錠剤形のボタンの地に使う。balloon.js の `filmPalette()` の 4 色（線形の値 (0.50, 0.93, 1.00)・(0.70, 0.56, 1.00)・(1.00, 0.58, 0.86)・(1.00, 0.86, 0.52)）と同じ順番・同じ色相にそろえて変える。
- 箔の地 `LABEL.bg` #f4f2fb と文字 `LABEL.ink` #3a2c7a（balloon.js の LOOKS.holo）：地は明度 94% 以上の白に近い色にする（色帯が乗る土台なので、色をつけると 4 色が濁る）。文字は地とのコントラスト比 7:1 以上の濃い色。

### 2.2 書体

| Family | Weights / axes | Declarations |
|---|---|---|
| Instrument Serif | ital@0;1 | 1 |
| Zen Kaku Gothic New | wght@400;500;700 | 1 |

- Zen Kaku Gothic New：見出し 500（1440 で 59.04 px、390 で 31.2 px）、本文 400、箔の上の文字 500（canvas に描くので `document.fonts.load` で読み込みを待つ）。差し替えは字面が四角く、500 が出る日本語ゴシック（例：Noto Sans JP、M PLUS 1p）。
- Instrument Serif イタリック：上の小見出し 19 px（390 で 17 px）だけ。差し替えは細いイタリックのセリフ（例：Cormorant Garamond Italic、Playfair Display Italic）。
- 箔の上の文字は、箱の長さの `LABEL.width` 0.52 に合うように大きさを計算する。文字数が増えると小さくなるので、5〜7 字まで。

### 2.3 文言

| # | Section | Element | Text |
|---|---|---|---|
| 1 | holo-cta | p | Nacrelle — pearl-film paint |
| 2 | holo-cta | h2 | 見る角度で、 |
| 3 | holo-cta | span | 色が移ろう。 |
| 4 | holo-cta | p | 真珠層の塗料の色見本 3 枚を、送料無料でお届けします。 |
| 5 | holo-cta | a[aria-label] | 色見本を無料でお取り寄せする |
| 6 | holo-cta | a | お取り寄せする |
| 7 | holo-cta | a | 全 24 色の一覧を見る |
| 8 | holo-cta | p | 登録不要｜3 営業日以内に発送 |
| 9 | holo-cta | span | ドラッグで回り、押すとへこみ、離すと落ち直します |
| 10 | holo-cta | span | 横になぞると回り、たたくと落ち直します |

| # | 役割 | 上限 |
|---|---|---|
| 1 | 小見出し（ブランド名 — 何の会社か、英字） | 32 字、1 行 |
| 2–3 | 見出し（2 句。390 では `span.holo-br` で 2 行） | 各 8 字 |
| 4 | 本文 1 行（何がもらえるか） | 28 字（390 で 2 行まで） |
| 5 | 主ボタンの読み上げ名（`aria-label`、目に見えない） | 20 字 |
| 6 | 主ボタンの文字。描画の前は錠剤形のボタン、描画のあとは箔の上（`LABEL.text` も同じ文字にする） | 7 字 |
| 7 | 2 つめの小さなリンク | 16 字 |
| 8 | 添え書き（条件） | 20 字 |
| 9–10 | 案内（マウス用／指用） | 各 24 字 |

### 2.4 素材

_(none found in src/)_

Used in: —

画像・動画・3D モデルは無い。箔の文字は canvas（2048 × 860、箱の上面の縦横比 2.38）に毎回描く。光はコードの中の光る板（4.3）。素材を足すなら背景ではなく、本文の下の小さな色見本の写真（横長、透過なし）くらいにとどめる（7 章）。

### 2.5 名札つきの値

| 名札 | 意味 | 既定 | 変えてよい範囲 |
|---|---|---|---|
| `LOOKS.holo.LABEL.text` | 箔の上の文字 | お取り寄せする | 5〜7 字 |
| `LOOKS.holo.LABEL.width` / `.y` | 文字の幅（箱の長さに対する割合）／奥からの位置 | 0.52 / 0.47 | 0.4〜0.56 / 0.42〜0.52 |
| `LOOKS.holo.TINT` | 4 色の帯の強さ（0 = ただの真珠色） | 0.7 | 0.5〜0.8 |
| `LOOKS.holo.DRIFT` | 色の帯が時間で回る速さ（周/秒） | 0.045 | 0.02〜0.08 |
| `LOOKS.holo.POINTER_SHIFT` | 画面の端から端までポインタを動かしたときに帯が回る量（周） | 0.42 | 0.2〜0.6 |
| `LOOKS.holo.TILT` | ポインタでカメラが振れる角（rad、横・縦） | 0.35 / 0.12 | 0.2〜0.45 / 0.06〜0.16 |
| `LOOKS.holo.DRAG_PHI` | ドラッグで見下ろす角の範囲（rad、真上からの角） | 0.32 / 1.05 | 0.2〜0.5 / 0.9〜1.2 |
| `LOOKS.holo.SWEEP_S` | ホバーの光の帯が横切る時間（秒） | 1.1 | 0.8〜1.6 |
| `LOOKS.holo.MAT.iridescenceThicknessRange` | 薄膜の厚さ（nm、最小・最大） | 260 / 780 | 200〜400 / 600〜900 |
| `centerY`（index.html） | 箱の中心の高さ（セクションの高さに対する割合） | 0.6（640 px 以下 0.57） | 錠剤形のボタンの `top` と同じ値にする |

組で変わる値：`centerY` と `.holo-btn { top }`（60% / 57%）。`LABEL.text` と `.holo-btn` の文字。

## 3. 変えないもの：構造と寸法

| Variable | Value | Defined on |
|---|---|---|
| `--pad` | `clamp(20px, 4.4vw, 68px)` | :root |

**Breakpoints** (`@media`, count)

| Query | Blocks |
|---|---|
| `(hover: hover)` | 2 |
| `(hover: none)` | 1 |
| `(max-width: 640px)` | 1 |
| `(prefers-reduced-motion: reduce)` | 1 |

下から：`section.holo`（100svh、最小 640、最大 1040 px、`overflow: hidden`、`touch-action: pan-y`）の CSS の地（上から下へ #05040a → #07060d（46%）→ #0b0914 と、箱の後ろの紫・左のシアン・右のピンクのにじみ 3 つ）→ `canvas.holo-canvas`（inset 0、描画が出ると 0.6 秒で不透明に）→ z 2 の `div.holo-copy`（上）と `div.holo-foot`（下）→ z 3 の `a.holo-btn`（本物のリンク）。

1440×900 の実測：小見出し y 99（25 px 高）、見出し y 142〜220（1 行）、本文 y 238〜268、箱の中心 y 540（60%）・幅 518 px（画面幅の 36%）、リンクの覆い (425, 293, 589 × 413)、2 つめのリンク y 747、添え書き y 792、案内 y 821。

描画の中（three.js、単位は参照元の 1 = Blender の 1 m）：
- カメラは参照元と同じ方向 (−8, 30, 20)・画角 18°（縦）で原点を見る。距離だけを変え、箱が `target = min(幅×0.8, max(幅×0.36, 300), 高さ×0.62)` px の幅に見えるように `距離 = 高さ / (2 tan 9° × target / 4.65)`。`setViewOffset` で原点を `centerY` の高さに置く。
- 床：100 × 100 の板、y −0.01、`#0d0b16`、金属 0.3、粗さ 0.22、不透明度 0.84、環境の強さ 0.6。その下に同じ布を上下さかさに（y −0.02）描いて映り込みにする（参照元の MeshReflectorMaterial の代わり）。
- 接地の影：10 × 10 の板（y −0.005）に角丸 0.8 の四角い影、濃さ 0.55 ×（1 − 下端の高さ / 10）²。
- 光：真上 (0, 15, 0) の平行光 1.0 と、光る板の環境（4.3）を y 軸で −90° 回して使う（参照元の environmentRotation と同じ）。

## 4. 変えないもの：動き

**CSS transitions**

| Selector | Property | Duration | Easing | Delay | Media |
|---|---|---|---|---|---|
| `.holo-canvas` | opacity | 0.6s | `ease` | — | — |
| `.holo-btn` | box-shadow | 0.25s | — | — | — |
| `.holo-btn` | transform | 0.25s | — | — | — |
| `.holo-more` | border-color | 0.2s | — | — | — |
| `.holo-more` | color | 0.2s | — | — | — |
| `.holo-more svg` | transform | 0.25s | — | — | — |
| `.holo-hint` | opacity | 0.8s | `ease` | 1.4s | — |
| `.holo-canvas, .holo-btn, .holo-hint` | none | — | — | — | (prefers-reduced-motion: reduce) |

**CSS animations**

_(none found in src/)_

**@keyframes**

_(none found in src/)_

**Web Animations (`element.animate`)**

_(none found in src/)_

**Named constants in JS**

| Name | Value | File:line |
|---|---|---|
| `ACTIVE_MS` | `6000` | balloon.js:40 |
| `SHIMMER_FPS` | `30` | balloon.js:41 |

**Totals** — durations: 0.25s ×3, 0.2s ×2, 0.6s ×1, 0.8s ×1 / easings: `ease` ×2

### 4.1 布（cloth.js、毎 1/60 秒を 12 の小さな段に分ける：h = 1/720 秒）

- 網：箱 4.9256 × 0.72 × 2.0666 の表面を x 54・y 8・z 22 に切った 3594 頂点・7184 三角形。角は半径 (1.0, 0.36, 1.0) の 4 分の 1 楕円体に丸める（参照元の、細分化した立方体の丸みの代わり）。
- 1 段の中身：①空気の力 a = PRESSURE 200 × (静止の体積 / 今の体積)^GAMMA 0.3 を各頂点の面の向きに（最初の 0.06 秒で 0 → 1）②重力 12.2 ③空気の抵抗 v ← v × (1 − 1.9 h) ④伸び（K_STRETCH 1）と縮み（K_COMPRESS 0.05）の辺 ⑤輪の綱：箱を x・y・z のまわりに一周する頂点の列で、3 と 9 頂点離れた組を「布に沿った長さより離れない」⑥折れ（K_BEND 0.01）⑦床 y ≥ 0.03、床の上では横の動きを 55% 消す。
- 6 秒（`CLIP`）で止めて最後の形を保つ（参照元の LoopOnce + clampWhenFinished）。1 回分の計算は M4 Pro の Chromium で 1 コマ 4.3 ms。

参照元の glb を測った値と、この布の値（下端 / 上端 / 半分の長さ / 半分の奥行き）：

| 秒 | 参照元 | cloth.js |
|---|---|---|
| 0.15 | 3.91 / 5.86 / 2.32 / 0.90 | 3.91 / 5.84 / 2.14 / 0.71 |
| 0.6 | 2.76 / 4.36 / 2.32 / 0.94 | 2.66 / 4.23 / 2.29 / 0.84 |
| 1.19（着地） | 0.03 / 1.39 / 2.32 / 0.93 | 0.03 / 1.19 / 2.31 / 0.89 |
| 1.34（つぶれ） | 0.03 / 0.88 / 2.45 / 1.06 | 0.03 / 1.12 / 2.37 / 0.94 |
| 1.64（跳ね） | 0.16 / 1.79 / 2.33 / 0.94 | 0.30 / 1.77 / 2.28 / 0.88 |
| 3.0 | 0.03 / 1.42 / 2.34 / 0.96 | 0.03 / 1.40 / 2.30 / 0.92 |
| 5.9 | 0.03 / 1.44 / 2.34 / 0.96 | 0.03 / 1.36 / 2.31 / 0.93 |

### 4.2 入力

| 入力 | 動き |
|---|---|
| セクションが画面の 300 px 手前に来る | three.js を読み、箱を高さ 5 から落とす（6 秒） |
| マウスの位置 nx, ny（セクションの中で −1〜1） | カメラの横の角 = −nx × 0.35、縦の角 = −ny × 0.12 にばね（k 40、c 12）で追う。色の帯が nx × 0.42 周ずれる |
| ドラッグ（マウス、セクションのどこでも） | 参照元の OrbitControls と同じ：横 Δx・縦 Δy px で、横の角 −2π Δx / 高さ、縦の角 −2π Δy / 高さ を 0.05 ずつ足し、残りに 0.95 を掛ける（止まるまで約 1 秒）。横は一周でき、縦は 0.32〜1.05 rad（真上からの角、最初は 0.62）。6 px 動いたらドラッグ扱いで、離してもクリックにしない。リンクの覆いは回るあいだ毎コマ箱に合わせて置き直す。リンクの `draggable` は false |
| 指で横になぞる | 横の角だけ同じ式で回る（390 × 844 で 240 px なぞると 1.78 rad）。縦は `touch-action: pan-y` でページのスクロールに残す |
| マウスがリンクの覆いに入る | 光の帯が x = −1.4 → 1.4（箱の半分の長さ単位）を 1.1 秒で横切る（強さ 0.32、幅は exp(−(7Δ)²)） |
| 押す（pointerdown、落ち着いたあと） | 押した点から半径 0.7 の頂点を下へ 6 /秒 押し、布をさらに 2.5 秒動かす |
| 離す（click、Enter キーでも同じ） | 布を最初に戻して落とし直す（参照元の handleClick = reset + play）。`href` が "#" 以外なら移動もする |
| 指（`hover: none`） | カメラは振れない。色の帯が sin(t × 0.55) × 0.18 周ゆれる |

### 4.3 箔の色（MeshPhysicalMaterial に足した式）

- 金属 0.9、粗さ 0.2、クリアコート 1（粗さ 0.07）、薄膜 1（屈折率 1.38）。
- 位相 φ = (1 − n·v) × 1.35 + x × 0.11 + z × 0.23 + y × 0.18 + t × 0.045 + ポインタ。
- 地の色 ×= mix(1, filmPalette(φ), 0.7)。filmPalette は φ 1 周で シアン→紫→ピンク→金→シアン を 4 区間のなめらかな補間で回る。
- 薄膜の厚さ = mix(260, 780, 0.5 + 0.5 sin(2π(0.8φ + 0.15))) nm。角度で変わる薄膜の干渉色が、地の色帯の上にさらに乗る。
- 光る板（holo）：真上 14 × 4（強さ 3.4）、左前のシアン 3.2 × 12（5.5）、右前のピンク 3.2 × 12（5.0）、奥の紫 12 × 2.4（4.0）、手前の金 10 × 2.4（3.0）、小さな点 2 つ（36、30）、部屋の地 (0.05, 0.045, 0.07)。

### 4.4 何もしないとき

最後の入力から 6 秒（`ACTIVE_MS` 6000）は色の帯を 30 fps（`SHIMMER_FPS`）で動かし、布・カメラ・光の帯が止まっていれば描画のループを止める。画面外（IntersectionObserver）と隠れたタブでも止まる。次の入力で再開する。

## 5. 変えないもの：読み込みと軽さ

|  | LCP | CLS | TBT | 転送量 | Lighthouse |
|---|---|---|---|---|---|
| 元（参考） | — | — | — | — | — |
| 自前 | 2.1 s | 0.002 | 0 ms | 339 KB | 97 |

計測：lighthouse-mobile (local, simulated throttling)。元の行は、元サイトを計測できた場合だけ入る（meta.json の perf_original）。

- 先に描くもの（0 秒）：見出し・本文・錠剤形の CSS ボタン（`a.holo-btn`、本物のリンク）。画像は 0 枚。
- セクションが画面の 300 px 手前に来たら（`rootMargin: 300px`）WebGL2 を確かめて `balloon.js` を読む。ソフトウェア描画（GPU 0 個）のときは、最初の入力（pointerdown・touchstart・keydown・wheel・pointermove の 5 種）まで読まない。three.js r170（`vendor/three/build/three.module.min.js`、691.6 KB、gzip 171.5 KB、MIT、LICENSE 同梱）、balloon.js（gzip 7.9 KB）、cloth.js（gzip 4.8 KB）。
- 描画の 1 コマ目が出たら `section.is-live`：canvas が 0.6 秒で出て、錠剤形のボタンは見えない覆い（箱の上に JS が置く）に変わる。
- ready の印：`html.ready`（描画の 1 コマ目が出たとき、または WebGL2 が 0 のときにすぐ）。
- 画素の上限 2600000（DPR ≤ 2）、ソフトウェア描画では 600000。
- 動きを減らす設定、WebGL2 が無いとき：three.js を読まず、錠剤形のボタンのまま。

## 6. 画面幅ごとの違い

| 要素 | 1440×900 | 390×844（640 px 以下） |
|---|---|---|
| 小見出し | 19 px、y 99 | 17 px、y 76 |
| 見出し | 59.04 px、1 行（y 142〜220） | 31.2 px、2 行（y 112〜194） |
| 本文 | 15.84 px、1 行 | 13 px、1 行（y 208） |
| 箱 | 幅 518 px（36%）、中心 y 60% | 幅 300 px（77%）、中心 y 57% |
| リンクの覆い | 589 × 413 | 335 × 237（x 27〜362） |
| 錠剤形のボタン（描画の前） | 最小幅 260、上下 22 左右 40、17 px | 最小幅 230、上下 20 左右 32、16 px |
| 2 つめのリンク／添え書き | y 747 / 792 | y 695 / 740 |
| 描画の DPR | 1〜2（画素の上限 2600000） | 2（390 × 844 × 4 = 1316640） |

どちらの幅でも横のはみ出しは 0（scrollWidth 1440 / 390）。

## 7. やってはいけないこと

- 参照元の `inflation.glb`・Blender のファイル・drei の studio HDR を入れない。動きは cloth.js の布だけで出す。焼いた形の再生に戻すと、押してへこむ動きが作れない。
- 布を頂点シェーダの見せかけのふくらみ（sin の波）に替えない。着地 1.19 秒・つぶれ・1.64 秒の跳ね・3.5 秒で落ち着く、の順番は布の計算から出ている。
- 布の網を細かくしない（3594 頂点、1 コマ 12 段）。倍にすると 1 コマ 9 ms を超え、スマートフォンで描画が 30 fps を切る。
- 色の帯を原色・彩度 100% の虹にしない、帯の強さ `TINT` を 0.8 より上げない。真珠の白い地が見えなくなり、箔の文字が読めなくなる。
- 箔の文字を白にしない（地が白に近いので読めない）。文字の濃さはコントラスト比 7:1 以上。
- 床を明るくしない、背景を写真や動画にしない。床の不透明度 0.84 と暗い地で、箱の映り込みと影が見える。
- カメラの方向 (−8, 30, 20)・画角 18° を変えない（距離だけ変える）。見下ろす角度が変わると箔の色の移り方が変わり、文字が斜めに潰れる。
- 主ボタンをキャンバスの中だけのものにしない。`a.holo-btn` は本物のリンクで、Tab・Enter・読み上げはそれで動く。
- 描画のループを止める仕組み（6 秒の休み、画面外、隠れたタブ）を外さない。
- ホバーの光の帯を繰り返し流さない（入ったときに 1 回だけ）。
- 指の縦の動きで回さない（ページがスクロールできなくなる）。ドラッグの終わりをクリックとして扱わない（6 px のしきい）。

## 8. 確認

1. 1440×900 で開くと、箱が上から落ちてきて約 1.2 秒で床に着き、1 回つぶれて 1.6 秒ごろ小さく跳ね、4 秒までに止まる。落ち着いた箱は幅約 518 px、中心 y 約 540 px。
2. 落ち着いた箱の上面に「お取り寄せする」が箱の長さの約 52% の幅で読め、床に箱の映り込みと影が見える。
3. マウスを左端から右端へ動かすと、箱を見る向きが約 0.7 rad 変わり、表面の色がシアン・紫・ピンク・金の順にずれていく。1440×900 で 300 px 横にドラッグすると約 2.1 rad 回り、離しても落ち直さない。390×844 で指で 240 px 横になぞると約 1.8 rad 回る。
4. 箱の上にマウスを載せると、白い光の帯が 1.1 秒で左から右へ 1 回横切る。
5. 箱を押すと押した場所がへこみ、離すと箱が最初から落ち直す。390×844 で指でたたいても同じ。
6. 390×844 で見出しは 2 行、箱は幅約 300 px で画面の横に収まり、横のはみ出しは 0。
7. 何もしないで 6 秒たつと描画のループが止まる（`section.balloon.info().looping` が false）。
8. 動きを減らす設定では、錠剤形のボタン（幅 260 px 以上、4 色のグラデーション）だけが見え、three.js は読まれない。

## 付録 A：読み込んでいる書体

**Loaded**

| Source | Family | Weights / axes | URL |
|---|---|---|---|
| Google Fonts | Instrument Serif | ital@0;1 | https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap |
| Google Fonts | Zen Kaku Gothic New | wght@400;500;700 | https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap |

**Used by font-family declarations** (count)

| Family | Declarations |
|---|---|
| Instrument Serif | 1 |
| Zen Kaku Gothic New | 1 |

## 付録 B：色の全一覧

| Variable | Value | Defined on | Role |
|---|---|---|---|
| `--night` | `#07060d` | :root | background (page ground) |
| `--ink` | `#f3f1fb` | :root | text |
| `--mute` | `rgba(243, 241, 251, 0.64)` | :root | muted text (lead, note) |
| `--line` | `rgba(196, 184, 255, 0.34)` | :root | underline of the secondary link |
| `--cyan` | `#8eeeff` | :root | film colour 1 (eyebrow gradient, pill fallback) |
| `--violet` | `#b49bff` | :root | film colour 2, focus ring |
| `--pink` | `#ff9bd8` | :root | film colour 3, link hover underline |
| `--gold` | `#ffd98a` | :root | film colour 4 |

**Literal colors in CSS** (count): `rgba(120, 90, 200, 0.28)` ×2, `rgba(255, 255, 255, 0.8)` ×2, `#05040a` ×1, `#07060d` ×1, `#0b0914` ×1, `#211a47` ×1, `#8eeeff` ×1, `#b49bff` ×1, `#c9f6ff` ×1, `#ddd0ff` ×1, `#f3f1fb` ×1, `#ff9bd8` ×1, `#ffd3ee` ×1, `#ffd98a` ×1, `#ffeccb` ×1, `rgba(110, 230, 255, 0)` ×1, `rgba(110, 230, 255, 0.08)` ×1, `rgba(120, 90, 220, 0.3)` ×1, `rgba(140, 100, 240, 0.45)` ×1, `rgba(150, 120, 255, 0)` ×1, `rgba(150, 120, 255, 0.16)` ×1, `rgba(196, 184, 255, 0.34)` ×1, `rgba(243, 241, 251, 0.42)` ×1, `rgba(243, 241, 251, 0.64)` ×1, `rgba(255, 140, 210, 0)` ×1, `rgba(255, 140, 210, 0.08)` ×1

## 付録 C：SVG

**svg-1** (section: holo-cta, viewBox `0 0 14 14`)

```svg
<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 7h11M8 3l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6"></path></svg>
```
