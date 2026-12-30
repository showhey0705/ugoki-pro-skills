# Kagari Bindery — Sticky Card Stack — design.md

> 2 章 = 変えてよいもの / 3〜5 章 = 変えないもの（芯）。数字は実測。


## 1. 筋書き

4 枚の札が、スクロールに連動して、画面の上から 10rem（160 px）の線に 1 枚ずつ貼りつき、後ろの札が来るあいだ、先に貼りついた札は 1 枚ぶんにつき 10% 縮み、20 px 上がり、中の文字が消えていく。4 枚目が線に着いたとき、上に 3 枚のふちだけが 20 px おきに見える山になり、ページはそこで終わる（その先のスクロールは 0 px。締めの画面はない）。

以下の 3〜5 章の値はそのまま再現し、2 章の値だけを差し替える。

## 2. 変えてよいもの

### 2.1 色

| Token | Value | Role | Literal uses in CSS |
|---|---|---|---|
| `--paper` | `#f0ece3` | background | 1 |
| `--ink` | `#1d1a16` | text | 1 |
| `--accent` | `#b83d22` | accent | 1 |
| `--line` | `#cfc8b8` | border | 1 |

- `--paper`（#f0ece3）：ページの地と、1〜3 枚目の札の面。札は地と同じ色で、1.5 px の枠線だけで形が見える。地と札の色を別にしない（重なったふちが枠線 1 本で見える作りが崩れる）。
- `--ink`（#1d1a16）：見出しと札の文字。地との明度差は 4.5:1 以上を保つ（現状 14.7:1）。
- `--accent`（#b83d22）：番号（01〜03）、最後の札の面と枠、矢印。最後の札の上の文字と矢印の丸は `--paper`。差し替えるときは `--paper` の文字が 4.5:1 以上で読める濃さの 1 色にする（現状 4.8:1）。
- `--line`（#cfc8b8）：1〜3 枚目の札の枠線。地より 10〜15% 暗い同系色。これより濃くすると、縮んだ札のふち 3 本が線の束に見える。

### 2.2 書体

| Family | Weights / axes | Declarations |
|---|---|---|
| Outfit | wght@700 | 1 |
| Zen Kaku Gothic New | wght@700 | 1 |

- Zen Kaku Gothic New 700：見出し 1 か所（`.display`、札の横の `<h1>`）と札の文（`.stack-face p`）。すべて 700 の 1 ウェイト。差し替えるなら、太さ 700 前後の角ゴシック（Noto Sans JP 700、M PLUS 1p 700、LINE Seed JP 700）。明朝にする場合は Shippori Mincho 700 以上の太さにする（見出しは最大 80 px、札の文は 18〜22 px で、細いと札の枠線に負ける）。
- Outfit 700：番号 01〜03 だけ（`.stack-index`）。幅の広い幾何学的な数字で、札の右下の 1 点になる。差し替えるなら数字の幅が広いもの（Sora 700、Manrope 800）。なくてもよく、その場合は本文の書体の数字になる。
- 欧文で作る場合は、見出しに `letter-spacing: -0.03em; line-height: 1.05` を当てる（日本語では 0 と 1.2）。

### 2.3 文言

| # | Section | Element | Text |
|---|---|---|---|
| 1 | steps | section[aria-label] | かがり製本室：ご相談から納品までの四つの工程 |
| 2 | steps | p | まず、原稿を見せてください |
| 3 | steps | span | 01 |
| 4 | steps | p | 紙を選び、束見本をつくります |
| 5 | steps | span | 02 |
| 6 | steps | p | 糸でかがり、表紙でくるみます |
| 7 | steps | span | 03 |
| 8 | steps | p | 仕上げた本をお届けします |
| 9 | steps | span | ご相談から |
| 10 | steps | span | 納品まで、 |
| 11 | steps | span | 四つの工程。 |

- #2、4、6、8（札の文）：1 行、全角 14 字まで（`max-width: 14em`）。2 行になってもよいが、札の高さ 200 px（スマホ）で番号と重ならないのは 3 行まで。
- #3、5、7（番号）：2 桁。最後の札は番号の代わりに矢印の丸（直径 2.5rem）。札の枚数を変えるなら 3〜6 枚（2.5 章）。
- #9〜11（札の横の見出し、ページの `<h1>`）：3 行、各行は全角 7 字まで（1440 px 幅で列 532 px ÷ 字 64.8 px = 8.2 字）。行は `<br>` で切ってある。最初に描かれる文字なので、ブランドの一言ではなく、この区間の中身を言う 1 文にする。
- #1 は読み上げ用の名前（`aria-label`）。

### 2.4 素材

_(none found in src/)_

Used in: —

写真・動画・3D はない。絵は矢印 1 つだけで、HTML に直接書いた SVG（付録 C、20×20 の枠に線幅 2、丸い線端）。線の色は `currentColor`（`--accent`）。別の印（＋、✓）に替えてよい。札に写真を入れる差し替えをする場合は、`.stack-face` の後ろに `<img>` を `position: absolute; inset: 0; object-fit: cover; border-radius: inherit` で置き、札 1 枚あたり横 532×縦 306（1440×900）の比 1.74:1、主役は中央、上端 30% に文字が乗っても読める暗さか明るさの 1 枚にする。

### 2.5 名札つきの値

| 名札 | 意味 | 既定 | 変えてよい範囲 |
|---|---|---|---|
| `SHRINK`（stack.js、`startStack(el, { shrink })`） | 後ろに来る札 1 枚ぶんにつき縮む割合 | 0.1 | 0.04〜0.12（枚数 × 値が 0.5 を超えない） |
| `LIFT`（stack.js、`{ lift }`） | 後ろに来る札 1 枚ぶんにつき上がる量 | 20 px | 10〜28 px（枚数 × 値が `--pin-top` より小さいこと） |
| `--pin-top`（`.stack-layout`） | 札が貼りつく線（画面の上から） | 10rem（768 px 以下は 5rem）。`.stack` に付け、上の余白と下の余白の式にも同じ値を使う | 4rem〜12rem。置き先に固定ヘッダーがあれば、その高さ ＋ (枚数 − 1) × `LIFT` ＋ 1rem 以上 |
| `--card-h`（`.stack`。札の高さと下の余白の式で使う） | 札 1 枚の高さ | `clamp(220px, 34svh, 340px)`（768 px 以下は 200px） | `--pin-top` ＋ 高さ が画面の高さの 85% 以下 |
| 札の間（`.stack-track` の `gap`） | 流れてくるときの札のすき間 | 0.75rem | 0.5rem〜2rem |
| 札の枚数 | `li.stack-card[data-stack-card]` の数 | 4 | 3〜6（式は枚数から決まる。5 枚なら 1 枚目は 0.6 倍、−80 px） |
| `RATE`（ease-scroll.js） | ホイールに追いつく速さ | 6.3 /s | 4〜10 /s |

枚数を変えると一緒に変わる値：1 枚目の最後の倍率 = 1 − `SHRINK` × (枚数 − 1)、1 枚目の最後の位置 = −`LIFT` × (枚数 − 1) px。

## 3. 変えないもの：構造と寸法

| Variable | Value | Defined on |
|---|---|---|
| `--pin-top` | `10rem` | .stack |
| `--card-h` | `clamp(220px, 34vh, 340px)` | .stack |
| `--card-h` | `clamp(220px, 34svh, 340px)` | .stack |
| `--pin-top` | `5rem` | .stack @media (max-width: 768px) |
| `--card-h` | `200px` | .stack @media (max-width: 768px) |

**Breakpoints** (`@media`, count)

| Query | Blocks |
|---|---|
| `(max-width: 768px)` | 1 |

層は 1 つで、z-index は 1 つも使わない（0 個）。重なりは HTML の順番だけで決まり、4 枚の札は後のものが上に来る。

要素の入れ子（1 セクションだけ。ページは札の区間で始まり、札の区間で終わる）：

```html
<main>
  <section class="stack" data-section="steps" data-stack>      <div class="stack-layout">                                   <ol class="stack-track">                                     <li class="stack-card" data-stack-card>                      <div class="stack-face"><p>…</p><span class="stack-index">01</span></div>
        </li>                                                    </ol>
      <h1 class="display stack-headline">…<br>…<br>…</h1>      </div>
  </section>
</main>
```

要る CSS の全部（`*` は margin 0、padding 0、border-box）：

```css
.display { font-size: clamp(2.5rem, 4.5vw, 5rem); font-weight: 700; letter-spacing: 0; line-height: 1.2; font-feature-settings: "palt"; }
.display span { display: inline-block; }

.stack { --pin-top: 10rem; --card-h: clamp(220px, 34svh, 340px); position: relative;
  padding: var(--pin-top) 0 calc(100lvh - var(--pin-top) - var(--card-h)); }   /* overflow は付けない（0 個）。上の余白 = 貼りつく線、下の余白 = 1 画面 − 線 − 札 */
.stack-layout { max-width: 1200px; margin: 0 auto; padding: 0 2rem; display: grid; grid-template-columns: 1fr 1fr; column-gap: clamp(3rem, 5vw, 6rem); align-items: start; }
.stack-track { list-style: none; display: flex; flex-direction: column; gap: .75rem; }
.stack-card { position: sticky; top: var(--pin-top); height: var(--card-h); transform-origin: center top; background: var(--paper); border: 1.5px solid var(--line); border-radius: 1rem; }
.stack-face { display: flex; flex-direction: column; justify-content: space-between; height: 100%; padding: 1.75rem; }
.stack-face p { font-size: clamp(1.125rem, 1.5vw, 1.375rem); font-weight: 700; line-height: 1.4; max-width: 14em; }
.stack-index { align-self: flex-end; font-family: "Outfit", …; font-size: clamp(2.5rem, 4vw, 4.5rem); font-weight: 700; line-height: 1; letter-spacing: -.03em; color: var(--accent); }
.stack-card:last-child { background: var(--accent); border-color: var(--accent); }
.stack-card:last-child .stack-face p { color: var(--paper); }
.stack-arrow { align-self: flex-end; display: grid; place-items: center; width: 2.5rem; height: 2.5rem; border-radius: 50%; background: var(--paper); color: var(--accent); }
.stack-arrow svg { display: block; width: 1.25rem; height: 1.25rem; }
.stack-headline { position: sticky; top: calc(var(--pin-top) + 4vh); text-align: right; }
```

1440×900 での実測（ページの上端からの px）：

| 要素 | 左 | 上 | 幅 | 高さ |
|---|---|---|---|---|
| `.stack` | 0 | 0 | 1440 | 1854（上の余白 160 ＋ 札 4 × 306 ＋ 間 3 × 12 ＋ 下の余白 434） |
| `.stack-layout` の中身 | 152 | 160 | 1136（列 532 ＋ 間 72 ＋ 列 532） | 1260 |
| 札 1〜4 | 152 | 160、478、796、1114（318 おき） | 532 | 306（34svh） |
| `.stack-headline` | 756 | 196（流れの中の位置は 160。sticky が 36 px 押し下げる） | 532 | 233（64.8 px × 1.2 × 3 行）、右揃え |

- ページ全体の高さは 1854 px、スクロールできる量は 954 px。この 954 は 4 枚目が線に着く位置（4 章の `end`）と同じ値で、いちばん下までスクロールしたところが山の完成になる。
- 下の余白は `100lvh − --pin-top − --card-h` = 900 − 160 − 306 = 434 px。完成した山（4 枚目の下端 466 px）の下に、地と同じ色の空きが 434 px 残る。別のセクションは 0 個。
- `scrollY = 0` で 1 枚目はすでに線の上（上から 160 px）にある。`.stack` の上の余白を `--pin-top` と同じ 160 px にしてあるからで、この 2 つの値を別にしない（余白が小さいと sticky が 1 枚目を押し下げて 2 枚目に重なり、大きいと最初の画面で札が線より下にずれる）。
- 札の中：余白は四方 28 px（1.75rem）。文は左上で 21.6 px（1.5vw）、番号は右下で 57.6 px（4vw）。4 枚目の丸は直径 40 px、中の矢印は 20 px。
- 見出し（`.display`、1 か所）は 64.8 px（4.5vw）。画面幅 1778 px 以上で 80 px に止まり、889 px 以下で 40 px に止まる。
- 貼りつく線：札は上から 160 px、右の見出しは 160 ＋ 4vh = 196 px。
- `position: sticky` は、祖先に `overflow: hidden / auto / clip` が 1 つでもあると効かない。`.stack` とその外側には付けない（このページでは 0 個）。

## 4. 変えないもの：動き

**CSS transitions**

_(none found in src/)_

**CSS animations**

_(none found in src/)_

**@keyframes**

_(none found in src/)_

**Web Animations (`element.animate`)**

_(none found in src/)_

**Named constants in JS**

| Name | Value | File:line |
|---|---|---|
| `RATE` | `6.3` | ease-scroll.js:4 |
| `LINE` | `40` | ease-scroll.js:5 |
| `REST` | `0.5` | ease-scroll.js:6 |
| `SHRINK` | `0.1` | stack.js:13 |
| `LIFT` | `20` | stack.js:14 |

**Totals** — durations: — / easings: —

時間で動くものは 0 個（CSS の transition も animation もない）。動きは 2 つで、どちらもスクロール位置 `scrollY` だけから決まる。

### 4.1 貼りつき（CSS だけ、スクリプトなしでも動く）

- 札は `position: sticky; top: 160px`。札 i（0〜3）は `scrollY = start_i` で線に着く。1440×900 で `start = 0、318、636、954`（札の上端 160、478、796、1114 から 160 を引いた値）。1 枚目は `scrollY = 0` で着いている。
- 4 枚とも、同じ `scrollY = 954` で貼りつきが終わる（`.stack-track` の下端 1420 − 札の高さ 306 − 160 = 954）。このページはその 954 がスクロールの終点なので、山は完成した形のまま画面に残る。後ろに別のセクションが続くページに入れた場合は、954 から先で 4 枚が同じ速さで一緒に上へ流れる（ふちの間隔は 20 px のまま）。
- 右の見出しは `scrollY = 0` から終点の 954 まで、上から 196 px に貼りついたまま動かない（外れる位置 991 = 1420 − 233 − 196 には届かない）。

### 4.2 縮む・上がる・消える（stack.js、`startStack(section, { shrink, lift })`）

式（n = 札の枚数 = 4、i = 0〜3）：

```
depth_i = n − 1 − i                                  あとから来る札の枚数：3、2、1、0
start_i = top_i − pin                                top_i = 貼りつきも変形もない札の上端、pin = 160
end     = top_(n−1) − pin                            最後の札が線に着く位置。4 枚とも同じ値（954）
p_i     = clamp((scrollY − start_i) / (end − start_i), 0, 1)       直線。カーブなし、遅れ 0 ms
札 i    : transform = translateY(−LIFT × depth_i × p_i px) scale(1 − SHRINK × depth_i × p_i)
          transform-origin = center top               LIFT = 20、SHRINK = 0.1
面 i    : opacity = 1 − p_i                           面 = 札の中の div.stack-face（文と番号）
```

- 最後の札（depth 0）には何も書かない。1〜3 枚目の最後の値（p = 1）は、倍率 0.7、0.8、0.9、位置 −60、−40、−20 px、面の不透明度 0。
- 1440×900 での区間：札 1 は 0→954（954 px）、札 2 は 318→954（636 px）、札 3 は 636→954（318 px）。3 枚とも 1 px あたり同じ速さ（0.0629 px 上がり、0.0314% 縮む）で動き、同じ 954 で終わる。
- p = 1 のときの画面上の見え方：札 4 の上端が 160、その上に札 3 のふちが 140、札 2 が 120、札 1 が 100 に見える。幅は 532、478.8、425.6、372.4 px。枠線だけが見え、文字は 0%。
- `top_i` は札から読まない（貼りつきと変形で値が変わる）。`.stack-track` の `getBoundingClientRect().top + scrollY` に、前の札の `offsetHeight` と `row-gap`（12 px）を足して求める。
- 書き込みは `scroll` イベントの中で直接行う（rAF を 1 回も挟まない。挟むと 1 フレーム = 16.7 ms 遅れて札が線からずれて見える）。p が前回と同じ札は書かない。p = 0 のときは `style.transform` と `style.opacity` を空文字に戻す。
- 測り直し：`resize` と、`.stack-track` への `ResizeObserver` 1 つ（書体が届いて高さが変わったとき）。
- 戻り値は `{ refresh, stop }` の 2 つ。`stop()` は聞き手 2 つと監視 1 つを外し、札の style を消す。

### 4.3 ホイールの慣性（ease-scroll.js、`startEase()`）

```
target = clamp(target + deltaY × unit, 0, 最大)      unit = 1（px）、LINE = 40（行）、画面の高さ（ページ）
y     += (target − y) × (1 − e^(−RATE × dt))         RATE = 6.3 /s、dt は 0.1 s で頭打ち
```

- 1/60 秒のフレームで残りの 10% ずつ進む。ホイール 600 px ぶんは 0.1 秒後に 278 px（46%）、0.37 秒後に 540 px（90%）、1.4 秒以内に 600 px に着く（実測）。
- 残りが `REST = 0.5` px を切ったら target に置いて rAF を止める。
- `ctrlKey` つき（ピンチ）と、横が縦より大きいホイールは受け取らない（2 つの例外）。
- タッチ、キー、スクロールバー、`scrollTo` はブラウザのまま。自分が書いた値から 1.5 px 以上ずれた `scroll` が来たら、y と target をその位置に合わせ直す。

### 4.4 何もしないとき

- 動かない（自分で動くものは 0 個）。スクロールを止めると、その位置の p のまま止まる。

## 5. 変えないもの：読み込みと軽さ

|  | LCP | CLS | TBT | 転送量 | Lighthouse |
|---|---|---|---|---|---|
| 元（参考） | — | — | — | — | — |
| 自前 | 0.6 s | 0.002 | 0 ms | 193 KB | 100 |

計測：lighthouse-mobile (local, simulated throttling)。元の行は、元サイトを計測できた場合だけ入る（meta.json の perf_original）。

- 読み込みの順番（4 段）：① HTML と `<style>`（中に書いてある）で 1 つの見出しと 4 枚の札が出る（最初の画面に入るのは札の横の `<h1>` 3 行と札 1〜3 枚目）。② 書体の CSS 1 本（Outfit 700 と Zen Kaku Gothic New 700）は `media="print" onload="this.media='all'"` で、最初の描画を 0 ms も止めない。③ `load` → `setTimeout(0)` → `import('./stack.js')` と `import('./ease-scroll.js')` を同時に 2 本。④ `startEase()`、`startStack(document.querySelector('[data-stack]'))` のあと、`<html>` に `ready` を付ける。
- `ready` の印は `<html data-ready-marker="html.ready">`。読み込みに失敗しても `console.warn` を 1 回出して `ready` は付ける。
- ライブラリは 0 個。stack.js は 3.1 KB、ease-scroll.js は 1.8 KB、index.html は 6.5 KB。画像は 0 枚。
- スクリプトが動く前と、読めなかったとき：4.1 の貼りつきだけが効く。札は同じ大きさのまま 160 px の線で重なり、後の札が前の札を 100% 隠す。
- 「動きを減らす」設定（`prefers-reduced-motion: reduce`）：2 本とも読まない（0 本）。貼りつきだけの見え方になり、ホイールもブラウザのまま。
- 毎フレームの仕事：`scroll` 1 回につき札 3 枚の `transform` と面 3 つの `opacity` を書くだけ。レイアウトを読むのは測り直しのときの 1 回だけ。

## 6. 画面幅ごとの違い

区切りは 768 px の 1 つ。

| 要素 | 1440×900 | 768 px 以下（390×844 での値） |
|---|---|---|
| `--pin-top`（`.stack`） | 10rem（160 px） | 5rem（80 px） |
| `.stack` の余白 | 上 160 px（= `--pin-top`）、下 434 px（900 − 160 − 306） | 上 80 px（= `--pin-top`）、下 564 px（844 − 80 − 200） |
| `.stack-layout` | 2 列（532 ＋ 72 ＋ 532） | 1 列（326 px）、`row-gap: 2rem` |
| `.stack-headline` | 右の列、sticky（上から 196 px）、右揃え | `order: -1` で札の上（上端 80）、`position: relative; top: auto`、左揃え、40 px × 3 行 = 144 px |
| 札の高さ（`--card-h`） | 306 px（34svh） | 200 px |
| 札の上端 | 160、478、796、1114 | 256、468、680、892（212 おき） |
| `scrollY = 0` での 1 枚目 | 線の上（160） | 線より 176 px 下（256）。見出しの下に 1 枚目の全体と 2 枚目が見える |
| start / end | 0、318、636 / 954 | 176、388、600 / 812 |
| 見出しの大きさ | 64.8 px | 40 px |
| 終点（いちばん下）での見え方 | 山（上端 160）と、その右に見出し（上端 196） | 山（上端 80）だけ。見出しは上へ流れて見えない。山の下に 564 px の空き |
| 札の文、番号 | 21.6 px、57.6 px | 18 px、40 px |
| ページの高さ／スクロール量 | 1854 px ／ 954 px | 1656 px ／ 812 px |

`SHRINK` と `LIFT` は同じ（0.1、20 px）。390 px 幅で p = 1 のとき、札 1 のふちは上から 20 px、幅 228 px。横スクロールは 0 px。

## 7. やってはいけないこと

- 札や `.stack`、その祖先に `overflow: hidden`・`overflow: auto`・`contain: paint` を付けない。貼りつきが効かなくなり、札が重ならずに流れるだけになる。
- 動きにカーブや遅れ（`transition`、慣性つきの追従）を足さない。札は線に貼りついているので、変形だけが遅れると線からずれて揺れて見える。慣性はホイールの側（ease-scroll.js）にだけある。
- `transform-origin` を中央にしない。上の中央（`center top`）だから、縮んだ札のふちが 20 px おきに上へ並ぶ。
- 札に影を付けない。札の面を地と別の色にしない（最後の 1 枚を除く）。重なりは枠線 1.5 px だけで見せる。
- 面（`.stack-face`）ではなく札ごと `opacity` を下げない。枠線まで消えると、山のふちがなくなる。
- 最後の札を縮めたり止めたりしない（`depth = 0`）。全員が同じ位置（end）で終わることで、山が 1 つの形に決まる。
- 札の高さを画面より高くしない（`--pin-top` ＋ 高さ ≤ 画面の 85%）。次の札が来る前に前の札の下が見切れる。
- 札の `top_i` を札自身の `getBoundingClientRect()` から測らない（貼りつきと変形が混ざる）。
- 札の区間の前にも後ろにも、見出しだけの 1 画面を足さない。ページは札の区間から始まり（`scrollY = 0` で見出しと 1 枚目が見えている）、山が完成した位置で終わる。
- `.stack` の下の余白を固定の値（10rem など）にしない。`100lvh − --pin-top − --card-h` でないと、終点が山の完成より手前（最後の札が線に届かない）か、先（山が流れて空の画面が出る）になる。
- `.stack` の上の余白と `--pin-top` を別の値にしない（1440 px 幅で 160 px どうし）。
- 最初の描画をスクリプトや書体で待たせない。見出しと札は HTML と CSS だけで出る。
- 置き先がすでにホイールを動かしている（Lenis など）なら ease-scroll.js を入れない。二重にかかる。
- 色を増やさない。地・墨・差し色・枠の 4 色だけ。グラデーション、ぼかし、角丸の変更（1rem）も足さない。

## 8. 確認

1440×900、ホイールで上から下へ。

1. `scrollY = 0`：1 枚目の上端が上から 160 px、右の見出し 3 行（64.8 px）の上端が 196 px にある。2 枚目の上端は 478、3 枚目は 796（下が 202 px 見切れる）。見出しだけの画面は 0 枚。
2. `scrollY = 315`：1 枚目は幅 479 px（0.90 倍）、上端 140 px、文字の不透明度 0.67。2 枚目は上端 163 px でまだ変形 0。
3. `scrollY = 630`：1 枚目 0.80 倍・上端 120、2 枚目 0.90 倍・上端 140、3 枚目は上端 166 で変形 0。
4. `scrollY = 954`（いちばん下。これ以上は 0 px も進まない）：朱色の 4 枚目が上端 160 にあり、その上に 3 本のふちが 140、120、100 に見える（幅 479、426、372 px）。1〜3 枚目の文字は 0%。見出しは 196 px のまま。山の下は地の色だけが 434 px。
5. ページの高さは 1854 px で、締めの見出しや別の画面は 0 個。
6. ホイール 1 回（600 px）で、0.37 秒後に 540 px、1.4 秒以内に 600 px に着く。
7. 390×844：横スクロール 0 px、ページの高さ 1656 px。`scrollY = 0` で見出しの上端 80、1 枚目の上端 256。終点の `scrollY = 812` で 4 枚目の上端が 80、ふちが 60、40、20 に見える。
8. 「動きを減らす」設定：終点（`scrollY = 954`）で 4 枚とも同じ幅 532 px のまま上端 160 に重なり、見えるのは 4 枚目だけ（1 枚）。

## 付録 A：読み込んでいる書体

**Loaded**

| Source | Family | Weights / axes | URL |
|---|---|---|---|
| Google Fonts | Outfit | wght@700 | https://fonts.googleapis.com/css2?family=Outfit:wght@700&family=Zen+Kaku+Gothic+New:wght@700&display=swap |
| Google Fonts | Zen Kaku Gothic New | wght@700 | https://fonts.googleapis.com/css2?family=Outfit:wght@700&family=Zen+Kaku+Gothic+New:wght@700&display=swap |

**Used by font-family declarations** (count)

| Family | Declarations |
|---|---|
| Outfit | 1 |
| Zen Kaku Gothic New | 1 |

## 付録 B：色の全一覧

| Variable | Value | Defined on | Role |
|---|---|---|---|
| `--paper` | `#f0ece3` | :root | background |
| `--ink` | `#1d1a16` | :root | text |
| `--accent` | `#b83d22` | :root | accent |
| `--line` | `#cfc8b8` | :root | border |

**Literal colors in CSS** (count): `#1d1a16` ×1, `#b83d22` ×1, `#cfc8b8` ×1, `#f0ece3` ×1

## 付録 C：SVG

**かがり製本室：ご相談から納品までの四つの工程** (section: steps, viewBox `0 0 20 20`)

```svg
<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12M11 5l5 5-5 5"></path></svg>
```
