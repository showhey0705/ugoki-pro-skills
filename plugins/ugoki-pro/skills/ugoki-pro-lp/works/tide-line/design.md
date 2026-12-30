# TIDE LINE — design.md

> 2 章 = 変えてよいもの / 3〜5 章 = 変えないもの（芯）。数字は実測。


## 1. 筋書き

1.6 秒のカウンターつきローダーが上へ抜けると、全画面の動画の上で題字 8 文字が 1 文字ずつ下からせり上がる。そこから縦にスクロールすると、(1) 主役の物 1 つが −8° から 6° へ傾き、(2) 画面が 2 画面ぶん止まって 4 枚のカードの列が左へ 856 px 流れ、(3) 画面が 1 画面ぶん止まって引用文の 7 つの語が左から順に濃くなり、(4) 協賛の名前が 24 秒周期で流れ続け、(5) 全面 1 色の予約の画面で終わる。スクロールに連動する値はすべて 1 本の毎フレームのループが `scrollY` から直接計算し、慣性やならしは 0。

以下の 3〜5 章の値はそのまま再現し、2 章の値だけを差し替える。

## 2. 変えてよいもの

### 2.1 色

| Token | Value | Role | Literal uses in CSS |
|---|---|---|---|
| `--ink` | `#0b1d33` | 地の色（hero・quote・ボタン） | 1 |
| `--tide` | `#2f6f8f` | partners の地・ボタン hover | 1 |
| `--sand` | `#efe6d2` | ローダーと lessons の地 | 1 |
| `--foam` | `#f8f5ee` | 暗い地の上の文字 | 1 |
| `--coral` | `#ff6a4d` | アクセント（CTA・ローダーの進捗・closing の地） | 1 |

- `--ink`：hero の地（動画の下に 15% 透けて見える）、引用の地、予約ボタンの地、明るい地の上の文字。5 色のうち最も暗い色にする。
- `--sand`：ローダーの地と lessons の地、hero の小見出しの文字。`--ink` の文字を載せるので、明度差を大きく取る（今は約 13.7:1）。
- `--foam`：暗い地の上の文字と、ナビ（`mix-blend-mode: difference` で地と反転する）。`--sand` より少し明るい白寄り。
- `--tide`：協賛の帯の地、予約ボタンにマウスを載せたときの地。`--foam` の 60 px の文字が読める濃さにする。
- `--coral`：アクセント。ローダーの下端の棒、ナビの 3 つ目のリンク、引用の署名、最後の画面の地。主役の物（素材 `board`）にも同じ色を入れる。

色は 5 つだけ。面積の目安は `--ink` 45%、`--sand` 25%、`--coral` 15%、`--tide` 10%、`--foam` 5%。差し替えるときも「暗い地 1・明るい地 1・中間の地 1・明るい文字 1・アクセント 1」の役割を保つ。`--foam` の文字を `--sand` に載せない（1.1:1 で読めない）。

### 2.2 書体

| Family | Weights / axes | Declarations |
|---|---|---|
| Anton | — | 6 |
| Inter Tight | wght@400;600 | 2 |
| Noto Sans JP | wght@400;700 | 0 |

- Anton 400：題字、セクションの見出し、カードの見出し、ローダーの数字、協賛の名前、最後の見出し。必ず大文字（`text-transform: uppercase`）。幅が狭く太い見出し用の書体で、4 文字の語を 22u（1440 で 220 px）の 2 行で置ける。差し替えるなら同じく幅の狭い太字（Bebas Neue、Oswald 700 など）。
- Inter Tight 400／600：小見出し、本文、ナビ、ボタンの欧文と数字。
- Noto Sans JP 400／700：上の 2 つの書体に無い日本語の字を受ける（両方の `font-family` の 2 番目に書く。単独の指定は 0 か所）。引用文（太さ 700 指定）の日本語は Noto Sans JP 700、数字は Inter Tight 600 で出る。

日本語の題字にするとき：Anton には日本語の字が無いので、Noto Sans JP 700 か Dela Gothic One に落ちる。字の大きさは欧文の 0.8 倍、1 行 4 文字までにする。

読み込みは Google Fonts の 1 本の `<link>`（付録 A の URL、`display=swap`）と、`fonts.googleapis.com`・`fonts.gstatic.com`（後者は `crossorigin`）への `preconnect` 2 本。

### 2.3 文言

| # | Section | Element | Text |
|---|---|---|---|
| 1 | — | span | 0 |
| 2 | nav | a[aria-label] | TIDE LINE ホーム |
| 3 | nav | a | Lessons |
| 4 | nav | a | Voice |
| 5 | nav | a | Book |
| 6 | hero | p | Dawn surf school — Shonan |
| 7 | hero | h1[aria-label] | TIDE LINE |
| 8 | hero | span | T |
| 9 | hero | span | I |
| 10 | hero | span | D |
| 11 | hero | span | E |
| 12 | hero | span | L |
| 13 | hero | span | I |
| 14 | hero | span | N |
| 15 | hero | span | E |
| 16 | hero | p | 日の出前の 90 分だけ開く、6 人までのサーフスクール。 |
| 17 | lessons | h2 | 4 lessons, one tide |
| 18 | lessons | img[alt] | 波打ち際のレッスン |
| 19 | lessons | h3 | 01 First Light |
| 20 | lessons | p | 4:50 集合。砂浜で 20 分。 |
| 21 | lessons | img[alt] | パドリングの練習 |
| 22 | lessons | h3 | 02 Paddle |
| 23 | lessons | p | 腰の深さで 30 分。 |
| 24 | lessons | img[alt] | テイクオフの瞬間 |
| 25 | lessons | h3 | 03 Take Off |
| 26 | lessons | p | 1 人 8 本まで。 |
| 27 | lessons | img[alt] | 朝日の中の休憩 |
| 28 | lessons | h3 | 04 Coffee |
| 29 | lessons | p | 6:20 解散。 |
| 30 | quote | p | 波は毎朝ちがう。だから 6 人で、同じ 1 本を見る。 |
| 31 | quote | cite | — Head coach, Mio |
| 32 | partners | h2 | Supported by |
| 33 | partners | li | Kaigan Coffee |
| 34 | partners | li | Nami Wax |
| 35 | partners | li | Shonan Board Works |
| 36 | partners | li | Asa Radio |
| 37 | partners | li | Kaigan Coffee |
| 38 | partners | li | Nami Wax |
| 39 | partners | li | Shonan Board Works |
| 40 | partners | li | Asa Radio |
| 41 | closing | h2 | Book a dawn session |
| 42 | closing | p | 土日 4:50–6:20 / 1 回 ¥6,600 / 道具込み |
| 43 | closing | a | 予約する |
| 44 | closing | small | © TIDE LINE |

- 1：ローダーの数字。初期値は `0`、スクリプトが 0〜100 に書き換える。
- 3〜5：ナビのリンク 3 つ。1 語、8 文字以内。3 つ目が予約への入口。リンク先は順に `#lessons`、`#voice`、`#book`。ロゴのリンク先は `#top`。
- 6：小見出し。欧文 30 文字以内、1 行。
- 7〜15：題字。4 文字 × 2 行（1 文字ずつ `span.ch`）。1 行 5 文字までを目安にする（主役の物が右から 40〜440 px にある）。`h1` の `aria-label` に全文を入れる。
- 16：リード。全角 30 文字以内、1440 で 1 行（幅 600 px まで）。
- 17：lessons の見出し。欧文 24 文字以内、1 行。
- 19〜29：カード 4 枚。見出しは「2 桁の番号 + 2 語まで」、説明は全角 16 文字以内の 1 行。
- 30：引用文。全角 24 文字前後、1440 で 2 行。「、」「。」と半角の空白で語に切れる（今は 7 語）。空白は表示から消える。
- 31：署名。欧文 24 文字以内。
- 32：協賛の小見出し。33〜36：協賛の名前 4 つ（37〜40 は同じ 4 つの繰り返しで、`aria-hidden="true"` を付ける）。4 つの合計が 1440 で画面幅 1 つぶん（1440 px）を超える長さにする（今は 1615 px）。
- 41：最後の見出し。欧文 20 文字以内、1440 で 1 行。42：日時と料金、1 行。43：ボタン、全角 6 文字以内（リンク先は `mailto:hello@example.com`）。44：権利表記。
- `<title>` は「TIDE LINE — 夜明けのサーフスクール」、`<meta name="description">` は「日の出前の 90 分だけ開く、少人数のサーフスクール。」。`<html lang="ja">`。

### 2.4 素材

| Key | URL (own storage) | Kind | Pixel size | Alpha | KB | Crop (x,y,w,h) | Must show |
|---|---|---|---|---|---|---|---|
| `board` | `assets/board.png` | image | 1200×360 | yes | 4.7 | full | 主役の道具 1 つを横向きに、背景透過。横:縦 = 10:3、アクセント色（--coral）を含む |
| `hero` | `assets/hero.mp4` | video 6s | 1280×720 | no | 60.1 | object-fit: cover, center | 全面の抽象的な水面/空のグラデーションが 6 秒でループ。左下 1/3 は暗く（文字の背景）、主役の物体は写さない |
| `hero-poster` | `assets/hero-poster.jpg` | poster | 1280×720 | no | 17.4 | full | hero 動画の 1 コマ目と同じ構図・同じ色 |
| `lesson-1` | `assets/lesson-1.jpg` | image | 960×1200 | no | 18.1 | aspect 4/5, center | 1 つ目の工程。人物は胸から下まで、顔は写さなくてよい。縦 4:5 |
| `lesson-2` | `assets/lesson-2.jpg` | image | 960×1200 | no | 16.3 | aspect 4/5, center | 2 つ目の工程。体の動きが見える全身。縦 4:5 |
| `lesson-3` | `assets/lesson-3.jpg` | image | 960×1200 | no | 16.4 | aspect 4/5, center | 3 つ目の工程。一番動きのある瞬間。縦 4:5 |
| `lesson-4` | `assets/lesson-4.jpg` | image | 960×1200 | no | 18.5 | aspect 4/5, center | 最後の工程（休憩・受け取り）。静かな 1 枚。縦 4:5 |

Used in: `board` → index.html:img · `hero` → index.html:video · `hero-poster` → index.html:poster · `lesson-1` → index.html:img · `lesson-2` → index.html:img · `lesson-3` → index.html:img · `lesson-4` → index.html:img

素材は 7 つ。置き場所は `assets/`。今入っているのは ffmpeg で作った仮の絵（グラデーションだけ）で、写真や動画に差し替える前提。

- `hero`（動画）＋ `hero-poster`（その 1 コマ目）：hero の全面に敷く、6 秒でつながる動画。1280×720、24 fps、H.264、音なし。主役の物は写さず、左下 1/3 を暗くする（題字の背景になる）。仮の絵は、紺の地に青い輪が 1 つ光る放射状のグラデーション。生成するなら「夜明け前の水面を真上から、ゆっくりしたうねり、青と紺、6 秒のループ、人や物は写さない」。
- `board`：主役の物 1 つ。横向き、背景は透過、1200×360（10:3）。表示は 400×120。`--coral` を主な色にする。仮の絵はコーラル色の横長の楕円。
- `lesson-1`〜`lesson-4`：工程の写真 4 枚。縦 4:5、960×1200、JPEG。表示は 360×450（`object-fit: cover`）。1 つ目の工程 → 2 つ目 → いちばん動きのある瞬間 → 静かな終わりの 1 枚、の順。仮の絵は 4 枚とも `--coral` と `--ink` の 2 色のグラデーションで、向きだけが違う。
- 並べる順（左から）：`lesson-1`、`lesson-2`、`lesson-3`、`lesson-4`。代替テキストは 2.3 の 18、21、24、27。
- `img` の属性：`board` は `width="600" height="180" alt=""`、カードの写真は `width="960" height="1200" loading="lazy"`。動画は `width="1280" height="720"` と `autoplay muted loop playsinline`、`poster="assets/hero-poster.jpg"`。
- ロゴは素材ではなく、付録 C の SVG をそのまま HTML に書く（120×24 px、色は `currentColor`）。

### 2.5 名札つきの値

| 名札 | 場所 | 意味 | 既定 | 範囲 |
|---|---|---|---|---|
| `LOADER_MS` | main.js | ローダーの数字が 0 から 100 になるまでの時間 | 1600 ms | 800〜2400 |
| `NAV_HIDE_AFTER` | main.js | これより下で、下向きに動いている間だけナビを隠す | 120 px | 60〜300 |
| `CARD_SCALE_DROP` | main.js | カードが画面の中央から画面幅の半分だけ離れたときに失う拡大率 | 0.12 | 0〜0.2 |
| `BOARD_ROT` | main.js | 主役の物の角度。hero の上端のとき／hero を抜けたとき | [−8, 6] 度 | −15〜15 |
| `WORD_FLOOR` | main.js | まだ読まれていない語の不透明度 | 0.15 | 0.1〜0.3 |
| `--u` | style.css | 寸法の単位。画面幅の 1/144（1440 で 10 px）。820 px 以下では 1/82 | 100vw / 144 | 変えない |
| `--ease-out` | style.css | 入ってくる動きと、ナビ・ボタンのカーブ | cubic-bezier(0.2, 0.8, 0.2, 1) | 変えない |
| `--ease-inout` | style.css | ローダーが抜けるカーブ | cubic-bezier(0.7, 0, 0.2, 1) | 変えない |
| lessons の高さ | style.css `.lessons` | 300vh（止まっている長さ = 200vh） | 300vh | 250〜400vh |
| 引用の高さ | style.css `.voice` | 200vh（止まっている長さ = 100vh） | 200vh | 150〜250vh |
| 流れる帯の周期 | style.css `.partners__row` | 4 つの名前が 1 巡する時間 | 24 s | 16〜40 |
| カードの枚数 | index.html | `article.card` の数 | 4 | 3〜6（列の移動距離は自動で変わる） |

主役の物を差し替えると一緒に変わる値：

| 変えるもの | 一緒に直す値 |
|---|---|
| `board` の縦横比（今 10:3） | `img` の `width`／`height` 属性（600／180）。表示の幅 40u は保つ |
| 題字の文字数（今 4 + 4） | `.ch` の数。8 文字を超えたら 1 文字あたりの遅れ 0.06 s を「合計 0.42 s ÷（文字数 − 1）」に縮める |
| 引用文 | 語の数 N は自動（今 7）。N が 12 を超えたら `.voice` を 250vh にする |

## 3. 変えないもの：構造と寸法

| Variable | Value | Defined on |
|---|---|---|
| `--u` | `calc(100vw / 144)` | :root |
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | :root |
| `--ease-inout` | `cubic-bezier(0.7, 0, 0.2, 1)` | :root |
| `--display` | `'Anton', 'Noto Sans JP', sans-serif` | :root |
| `--body` | `'Inter Tight', 'Noto Sans JP', sans-serif` | :root |
| `--u` | `calc(100vw / 82)` | :root @media (max-width: 820px) |

**Breakpoints** (`@media`, count)

| Query | Blocks |
|---|---|
| `(max-width: 820px)` | 1 |
| `(prefers-reduced-motion: reduce)` | 1 |

1u = 画面幅 ÷ 144。以下の px は 1440×900 での実測で、コードでは `calc(n * var(--u))` と書く（40 px = 4u、24 px = 2.4u）。固定の px はロゴの 120×24 だけ。ページ全体の高さは 6640 px（900 + 2700 + 1800 + 340 + 900）。

### 3.1 土台

- リセット：`* { box-sizing: border-box; margin: 0; padding: 0 }`。見出し・段落・リスト・引用も余白 0 から始める。
- `line-height` は、下で値を書いた 4 か所（ローダーの数字 1、題字 0.86、引用文 1.25、最後の見出し 0.9）以外は指定しない（ブラウザの `normal` のまま）。ここを変えると高さが 1 px 単位でずれる。
- `html`：地 `--ink`、文字 `--foam`、書体 `--body`。`body`：`overflow-x: hidden`。`html:not(.ready) body { overflow: hidden }`（ready までの 1.6 秒はスクロール不可）。
- `a`：`color: inherit; text-decoration: none`。下線は 0 本。
- `<head>` に入れるもの 7 つ、この順：`<meta charset="utf-8">`、`<meta name="viewport" content="width=device-width, initial-scale=1">`、`<title>`、`<meta name="description">`、`preconnect` 2 本、Google Fonts の `<link>` 1 本、`style.css` 1 本。
- `html` の `font-size` は指定しない（既定の 16 px。ナビのロゴのリンクが 28 px 高になるのはこの 16 px の行による）。
- `main`・`body`・`.hero` には地の色を付けない（付けると `z-index: -1` の動画が 100% 隠れる）。
- `:root` の変数は 11 個：色 5 つ（2.1）、`--u`、カーブ 2 つ、`--display: 'Anton', 'Noto Sans JP', sans-serif`、`--body: 'Inter Tight', 'Noto Sans JP', sans-serif`。

### 3.2 要素の入れ子（この順で 1 つずつ。クラス名もこのまま）

```html
<html lang="ja" data-ready-marker="html.ready">
<body>
  <div class="loader" aria-hidden="true">
    <span class="loader__count">0</span>
    <span class="loader__bar"></span>
  </div>
  <header class="nav" data-section="nav">
    <a class="nav__logo" href="#top" aria-label="TIDE LINE ホーム">（付録 C の svg.logo）</a>
    <nav class="nav__menu">
      <a href="#lessons">Lessons</a><a href="#voice">Voice</a><a class="nav__cta" href="#book">Book</a>
    </nav>
  </header>
  <main id="top">
    <section class="hero" data-section="hero">
      <video class="hero__video" …></video>
      <p class="hero__eyebrow">…</p>
      <h1 class="hero__title" aria-label="TIDE LINE">
        <span class="hero__line"><span class="ch">T</span><span class="ch">I</span><span class="ch">D</span><span class="ch">E</span></span>
        <span class="hero__line"><span class="ch">L</span><span class="ch">I</span><span class="ch">N</span><span class="ch">E</span></span>
      </h1>
      <p class="hero__lead">…</p>
      <img class="hero__board" …>
    </section>
    <section class="lessons" id="lessons" data-section="lessons">
      <div class="lessons__sticky">
        <h2 class="lessons__title">…</h2>
        <div class="lessons__track">
          <article class="card"><img …><h3>…</h3><p>…</p></article>  ×4
        </div>
      </div>
    </section>
    <section class="voice" id="voice" data-section="quote">
      <blockquote class="voice__quote"><p>…</p><cite>…</cite></blockquote>
    </section>
    <section class="partners" data-section="partners">
      <h2 class="partners__title">…</h2>
      <div class="partners__marquee"><ul class="partners__row"><li>…</li> ×8</ul></div>
    </section>
  </main>
  <footer class="closing" id="book" data-section="closing">
    <h2 class="closing__title">…</h2>
    <p class="closing__meta">…</p>
    <a class="closing__cta" href="mailto:hello@example.com">…</a>
    <small class="closing__note">…</small>
  </footer>
  <script type="module" src="main.js"></script>
</body>
```

`span.ch` の間、`span.hero__line` の中には空白や改行を 0 個にする（空白が入ると字間が開く）。

### 3.3 層（下から上）

| 層 | z-index | 位置 |
|---|---|---|
| hero の動画 | −1 | `.hero` の中で `position: absolute; inset: 0` |
| 各セクションの中身 | 指定なし（0 相当） | 通常の流れ |
| ナビ | 40 | `position: fixed; top: 0; left: 0; right: 0` |
| ローダー | 50 | `position: fixed; inset: 0` |

### 3.4 ローダー（`.loader`）

- 地 `--sand`、文字 `--ink`、`display: grid; place-items: center`、全画面（1440×900）。
- `.loader__count`：Anton、24u = 240 px、`line-height: 1`。画面の中央に 1 つ。
- `.loader__bar`：`position: absolute; left: 0; bottom: 0; width: 100%`、高さ 0.6u = 6 px、地 `--coral`、`transform-origin: 0 50%`、初期値 `transform: scaleX(0)`。

### 3.5 ナビ（`.nav`）

- `display: flex; justify-content: space-between; align-items: center`、余白 2.4u 4u = 24 px 40 px。高さは 76 px になる（ロゴのリンクが 28 px 高。`svg` は `display` を変えずインラインのまま置く）。
- `mix-blend-mode: difference`、文字 `--foam`。暗い地 3 つの上では明るく、明るい地 2 つの上では暗く見える。地の色は 0（透明）。
- 左：ロゴ 120×24 px、x 40〜160、y 24〜48。
- 右：`.nav__menu` は `display: flex`、間 3.2u = 32 px、14 px（1.4u）、太さ 600、字間 0.08em、大文字。右端が x 1400、文字の上端が y 29.5。3 つ目（`.nav__cta`）だけ文字が `--coral`。

### 3.6 hero（`section.hero`）

- `position: relative; height: 100vh; overflow: hidden; display: grid; align-content: end`、余白 `0 4u 6u`（下 60 px、左右 40 px）。中身は下にそろい、上から小見出し → 題字 → リードの順に並ぶ。
- `.hero__video`：`position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; opacity: 0.85`。
- `.hero__eyebrow`：14 px（1.4u）、字間 0.2em、大文字、文字 `--sand`、太さ 400。y 392〜409。
- `.hero__title`：Anton 400、22u = 220 px、`line-height: 0.86`（1 行 189.2 px）、字間 −0.01em、大文字。2 行で y 409〜787、左端 x 40。
- `.hero__line`：`display: block; overflow: hidden`（文字がせり上がるときの窓。2 本、各 189.2 px 高）。
- `.ch`：`display: inline-block`、初期値 `transform: translateY(110%)`。8 個。
- `.hero__lead`：`margin-top` 2.4u = 24 px、20 px（2u）、`max-width` 60u = 600 px、初期値 `opacity: 0`。y 811〜840。
- `.hero__board`：`position: absolute; right: 4u（40 px）; top: 38vh（342 px）; width: 40u（400 px）; height: auto（120 px）`、`transform: rotate(var(--board-rot, -8deg))`（回転の中心は箱の中央、既定の 50% 50%）。

### 3.7 lessons（`section.lessons`）

- `.lessons`：`height: 300vh`（2700 px、ページ内 y 900〜3600）、地 `--sand`、文字 `--ink`。
- `.lessons__sticky`：`position: sticky; top: 0; height: 100vh; overflow: hidden; display: grid; align-content: center`。見出しと列の 2 行が縦の中央にそろう（見出しの上端が画面内 y 108、列の上端が y 245、列の下端が y 792）。
- `.lessons__title`：Anton 400、7u = 70 px、大文字、余白 `0 4u`、`margin-bottom` 3.2u = 32 px。高さ 105 px。
- `.lessons__track`：`display: flex`、間 3.2u = 32 px、余白 `0 4u 0 50vw`（1 枚目の左端が x 720）、`will-change: transform`。列の全長（`scrollWidth`）は 2296 px = 720 + 360 × 4 + 32 × 3 + 40。
- `.card`：`flex: 0 0 36u`（360 px。縮まない）、`transform-origin: 50% 100%`（下辺の中央を軸に縮むので、4 枚の下端は y 792 でそろう）。
- `.card img`：`display: block; width: 100%; aspect-ratio: 4 / 5; height: auto; object-fit: cover`（360×450 px）。
- `.card h3`：Anton 400、3.2u = 32 px、大文字、`margin-top` 1.6u = 16 px。`.card p`：1.6u = 16 px、`margin-top` 0.8u = 8 px。カード 1 枚の高さは 547 px。

### 3.8 引用（`section.voice`）

- `.voice`：`height: 200vh`（1800 px、ページ内 y 3600〜5400）、地 `--ink`。
- `.voice__quote`：`position: sticky; top: 0; height: 100vh; display: grid; align-content: center`、余白 `0 12u`（左右 120 px）。
- `.voice__quote p`：`--body`、太さ 700、6u = 60 px、`line-height: 1.25`（1 行 75 px）、`text-wrap: balance`（最後の行に 1〜2 文字だけ残さない）。幅 1200 px で 2 行、画面内 y 349〜499。
- `.voice__quote .w`（スクリプトが作る語の `span`）：`display: inline-block`（語の途中で折らない）、初期値 `opacity: 0.15`。
- `.voice__quote cite`：`margin-top` 3.2u = 32 px、1.6u = 16 px、`font-style: normal`、文字 `--coral`。画面内 y 531〜551。

### 3.9 協賛（`section.partners`）

- `.partners`：余白 `10u 0`（上下 100 px）、地 `--tide`。高さ 340 px（ページ内 y 5400〜5740）。
- `.partners__title`：余白 `0 4u`、14 px（1.4u）、字間 0.2em、大文字、`margin-bottom` 3.2u = 32 px。`h2` なので太さは既定の 700 のまま（Inter Tight は 600 までしか読んでいないので 600 で出る）。
- `.partners__marquee`：`overflow: hidden`（切り抜きはここ 1 か所）。
- `.partners__row`：`display: flex; width: max-content; list-style: none`。`li` 8 個（4 つの名前 × 2 回。後ろの 4 個それぞれに `aria-hidden="true"`）。全長 3230 px、高さ 91 px。
- `.partners__row li`：Anton、6u = 60 px、大文字、`padding-right` 8u = 80 px。

### 3.10 最後の画面（`footer.closing`）

- `min-height: 100vh; display: grid; align-content: center; justify-items: start`、行の間 2.4u = 24 px、余白 `0 4u`、地 `--coral`、文字 `--ink`。ページ内 y 5740〜6640。
- `.closing__title`：Anton 400、12u = 120 px、`line-height: 0.9`、大文字。画面内 y 310〜418（高さ 108 px）、幅 995 px。
- `.closing__meta`：2u = 20 px。y 442〜471。
- `.closing__cta`：`display: inline-block`、余白 `1.6u 4u`（16 px 40 px）、地 `--ink`、文字 `--foam`、太さ 600、1.6u = 16 px。144×56 px、y 495〜551。角丸 0。
- `.closing__note`：1.2u = 12 px。y 575〜590。

## 4. 変えないもの：動き

**CSS transitions**

| Selector | Property | Duration | Easing | Delay | Media |
|---|---|---|---|---|---|
| `.loader` | transform | 0.8s | `var(--ease-inout) = cubic-bezier(0.7, 0, 0.2, 1)` | — | — |
| `.nav` | transform | 0.4s | `var(--ease-out) = cubic-bezier(0.2, 0.8, 0.2, 1)` | — | — |
| `html.ready .ch` | transform | 0.6s | `var(--ease-out) = cubic-bezier(0.2, 0.8, 0.2, 1)` | — | — |
| `html.ready .ch` | transition-delay | calc(var(--i) * 0.06s) | — | — | — |
| `html.ready .hero__lead` | opacity | 0.6s | `var(--ease-out) = cubic-bezier(0.2, 0.8, 0.2, 1)` | 0.5s | — |
| `.closing__cta` | background-color | 0.3s | `var(--ease-out) = cubic-bezier(0.2, 0.8, 0.2, 1)` | — | — |
| `.loader, .nav, html.ready .ch, html.ready .hero__lead` | transition-duration | 0s | — | — | (prefers-reduced-motion: reduce) |
| `.loader, .nav, html.ready .ch, html.ready .hero__lead` | transition-delay | 0s | — | — | (prefers-reduced-motion: reduce) |

**CSS animations**

| Selector | Name | Duration | Easing | Delay | Flags |
|---|---|---|---|---|---|
| `.partners__row` | marquee | 24s | `linear` | — | infinite |

**@keyframes**

| Name | Steps |
|---|---|
| `marquee` | from { transform:translateX(0) } · to { transform:translateX(-50%) } |

**Web Animations (`element.animate`)**

_(none found in src/)_

**Named constants in JS**

| Name | Value | File:line |
|---|---|---|
| `LOADER_MS` | `1600` | main.js:2 |
| `NAV_HIDE_AFTER` | `120` | main.js:3 |
| `CARD_SCALE_DROP` | `0.12` | main.js:4 |
| `BOARD_ROT` | `[-8, 6]` | main.js:5 |
| `WORD_FLOOR` | `0.15` | main.js:6 |

**Totals** — durations: 0.6s ×2, 0.3s ×1, 0.4s ×1, 0.8s ×1, 24s ×1 / easings: `var(--ease-out) = cubic-bezier(0.2, 0.8, 0.2, 1)` ×4, `linear` ×1, `var(--ease-inout) = cubic-bezier(0.7, 0, 0.2, 1)` ×1

入力は 3 つ：読み込みからの時間（ローダーと登場）、`scrollY`（毎フレーム読む）、マウスを載せる（ボタン 1 か所）。マウスの位置は 0 か所も使わない。

共通の関数は 2 つ：`clamp(v, 0, 1)` と `easeOutCubic(t) = 1 − (1 − t)³`。

### 4.1 ローダー（時間）

- `t = clamp((now − t0) / LOADER_MS)`、`LOADER_MS = 1600`。`t0` はスクリプトが動きはじめた時刻（`performance.now()`）。読み込みの進み具合とは無関係の、1.6 秒の時計。
- `p = easeOutCubic(t)`。数字 = `round(100 · p)`、棒 = `transform: scaleX(p)`。`requestAnimationFrame` で毎フレーム更新する。0.8 秒（t = 0.5）で数字は 88。
- `t = 1` になったフレームで `<html>` に `ready` を付け、このループは止まる（1.6 秒）。
- `html.ready .loader { transform: translateY(-100%) }`。`.loader` の `transition: transform 0.8s var(--ease-inout)`、遅れ 0 秒。数字と棒ごと上へ抜け、2.4 秒で画面から消える。DOM からは消さない（0 個削除）。

### 4.2 登場（`ready` を 0 秒として）

| 開始 | 要素 | 変化 | 時間 | カーブ |
|---|---|---|---|---|
| i × 0.06 秒（i = 0〜7） | `.ch` | `translateY(110%)` → `translateY(0)` | 0.6 秒 | `--ease-out` |
| 0.5 秒 | `.hero__lead` | `opacity` 0 → 1 | 0.6 秒 | `--ease-out` |

- i は 2 行を通した文字の番号（T=0、I=1、D=2、E=3、L=4、I=5、N=6、E=7）。スクリプトが各 `.ch` に `--i` を付け、CSS は `transition-delay: calc(var(--i) * 0.06s)` と書く。
- 終わりの値も同じ規則に書く：`html.ready .ch { transform: translateY(0) }`、`html.ready .hero__lead { opacity: 1 }`。
- `transition` は `html.ready .ch` と `html.ready .hero__lead` の側に書く（`.ch` 単体には 0 個）。最後の文字は 0.42 秒に動きはじめ 1.02 秒に止まる。リードは 1.10 秒に止まる。
- ローダーが抜ける 0.8 秒と重なるので、文字はローダーの下から現れて見える。

### 4.3 毎フレームのループ（`scrollY`）

`frame()` はローダーとは別の 2 本目のループで、スクリプトの開始時（ready の 1.6 秒前）から `requestAnimationFrame` で自分を呼び続け、ページがある間 1 度も止めない。scroll イベントは 0 個。1 フレームの中で次の 5 つをこの順に行う。

1. ナビ（`lastY` の初期値は 0、`y = window.scrollY`）：`nav.classList.toggle('is-hidden', y > NAV_HIDE_AFTER && y > lastY)`、そのあと `lastY = y`。`NAV_HIDE_AFTER = 120`。つまり 120 px より下で、前のフレームより下へ動いたフレームだけ隠れ、止まった次の 1 フレームで戻りはじめる。`.nav.is-hidden { transform: translateY(-100%) }`、`.nav` の `transition: transform 0.4s var(--ease-out)`（出るときも隠れるときも 0.4 秒）。
2. 主役の物：`hp = clamp(y / heroH)`、`rot = −8 + (6 − (−8)) · hp` 度（`BOARD_ROT = [-8, 6]`）。`board.style.setProperty('--board-rot', rot + 'deg')`。y = 0 で −8°、450 で −1°、900 以上で 6°。
3. カードの列：`p = clamp((y − lessonsTop) / lessonsLen)`、`track.style.transform = translate3d(−p · trackTravel px, 0, 0)`。1440×900 では `lessonsTop = 900`、`lessonsLen = 1800`、`trackTravel = 856`。y = 1800 で −428 px、2700 以上で −856 px。
4. カードの大きさ（3 のあとに `getBoundingClientRect()` で読む）：`d = min(1, |カードの中心 x − vw/2| / (vw/2))`、`scale = 1 − CARD_SCALE_DROP · d`（`CARD_SCALE_DROP = 0.12`）を `card.style.transform = scale(…)` で書く。中央で 1、画面の端より外で 0.88。読む箱は前のフレームの縮小がかかったままだが、軸が下辺の中央なので中心 x は 0 px も動かない。
5. 引用：`q = clamp((y − voiceTop) / voiceLen)`、語 i（0〜N−1）の `opacity = WORD_FLOOR + (1 − WORD_FLOOR) · clamp(q · N − i)`。`WORD_FLOOR = 0.15`、N = 7、`voiceTop = 3600`、`voiceLen = 900`。y = 4050（q = 0.5）で語 1〜3 が 1、語 4 が 0.575、語 5〜7 が 0.15。

`measure()` が 8 つの値を取り置く（読み込み時に 1 回と、`resize` のたび）：`vw = innerWidth`、`vh = innerHeight`、`heroH = hero.offsetHeight`、`lessonsTop = lessons.offsetTop`、`lessonsLen = lessons.offsetHeight − vh`、`trackTravel = max(0, track.scrollWidth − vw)`、`voiceTop = voice.offsetTop`、`voiceLen = voice.offsetHeight − vh`。

1440×900 でのカードの実測（左端 x、拡大率。カード 1〜4 の順）：

| scrollY | 列の x | カード 1 | カード 2 | カード 3 | カード 4 |
|---|---|---|---|---|---|
| 900 | 0 | 725、0.970 | 1129、0.905 | 1526、0.880 | 1918、0.880 |
| 1800 | −428 | 299、0.959 | 688、0.976 | 1092、0.911 | 1490、0.880 |
| 2700 | −856 | −116、0.887 | 265、0.953 | 651、0.982 | 1055、0.917 |

### 4.4 語に切る（読み込み時に 1 回）

- 引用文の `textContent` を正規表現 `/[^、。\s]+[、。]?/g` で切り、1 つずつ `<span class="w">` で包んで `innerHTML` に戻す。
- 今の文は 7 語：「波は毎朝ちがう。」「だから」「6」「人で、」「同じ」「1」「本を見る。」。半角の空白 3 つは消え、「だから6人で、同じ1本を見る。」と詰まって表示される。

### 4.5 時間だけで動くもの

- 協賛の帯：`.partners__row { animation: marquee 24s linear infinite }`、`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`。24 秒で全長の半分（1615 px、毎秒 67 px）左へ動き、5 つ目の名前が 1 つ目の元の位置に来た瞬間に 0 へ戻る。
- hero の動画：6 秒のループ、`autoplay muted loop playsinline`。
- 何も触らないとき動いているのはこの 2 つだけ（1440×900 では同じ画面に 2 つ同時には入らない）。

### 4.6 マウスを載せる

- `.closing__cta:hover { background-color: var(--tide) }`、`transition: background-color 0.3s var(--ease-out)`。動きはこの 1 か所だけで、カードやナビのリンクには 0 個。

## 5. 変えないもの：読み込みと軽さ

|  | LCP | CLS | TBT | 転送量 | Lighthouse |
|---|---|---|---|---|---|
| 元（参考） | — | — | — | — | — |
| 自前 | 2 s | 0.005 | 685 ms | 655 KB | 77 |

計測：lighthouse-mobile (local, simulated throttling)。元の行は、元サイトを計測できた場合だけ入る（meta.json の perf_original）。

- 順番：(1) HTML と `style.css` で、ローダー（`--sand` の全面と数字 `0`）を最初に描く。(2) `<head>` の Google Fonts 1 本が 3 書体 5 つの太さを読む（`display=swap` なので待たずに描く）。(3) `</body>` の直前の `<script type="module" src="main.js">` が 1 本（約 80 行）。ライブラリは 0 個。
- スクリプトの最初にやること 3 つ：`.ch` に `--i` を振る → 引用文を語に切る → ローダーの時計を始める。そのあと `measure()` を 1 回、`frame()` を開始。
- ready の印：`<html data-ready-marker="html.ready">`。ローダーが 100 になった 1.6 秒後に `<html>` に `ready` が付く。画像や書体の読み込みは待たない（0 個）。
- `ready` で変わるもの 4 つ：ローダーが抜ける、文字がせり上がる、リードが出る、`body` のスクロールが解ける。
- 素材：動画は `poster` を先に出し、自動再生する（60 KB）。カードの写真 4 枚は `loading="lazy"`（hero の 1 画面下、ページ内 y 900 から先にある）。`board` は遅延なし。全 7 素材で 151 KB。
- 動きを減らす設定（`prefers-reduced-motion: reduce`）：JS は `matchMedia('(prefers-reduced-motion: reduce)').matches` を読み込み時に 1 回だけ読む。ローダーは 1 フレーム目で t = 1 になり、数字 100 のまま 0 秒で抜ける。`.loader`・`.nav`・`html.ready .ch`・`html.ready .hero__lead` は `transition-duration: 0s !important; transition-delay: 0s !important`。協賛の帯は `animation-play-state: paused`（x = 0 で止まる）。語は CSS で全部 `opacity: 1`、ループの 5 番は実行しない。カードの列、カードの大きさ、主役の物の角度（−8°〜6°）は、スクロールに 1:1 なので残す。
- WebGL と canvas は 0 個。代わりの表示は要らない。

## 6. 画面幅ごとの違い

区切りは `max-width: 820px` の 1 つだけ。右の列は 390×844 での実測。

| 要素 | 1440 px 幅 | 820 px 以下（390 での値） |
|---|---|---|
| `--u` | 100vw / 144（10 px） | 100vw / 82（4.76 px） |
| ナビのリンク | 3 つ | `.nav__cta` 以外の 2 つは `display: none`（1 つ残る） |
| ナビの文字 | 1.4u（14 px） | 2.6u（12.4 px） |
| 題字 | 22u（220 px） | 17u（80.9 px）、2 行で y 621〜760 |
| リード | 2u、幅 60u まで | 3.2u（15.2 px）、`max-width: none`、2 行 |
| 主役の物 | `top: 38vh`、幅 40u | `top: 22vh`、幅 48u（228 px） |
| 小見出し・協賛の小見出し・ボタン・カードの説明 | 1.4u／1.4u／1.6u／1.6u | 4 つとも 2.6u（12.4 px） |
| カード | 幅 36u（360 px） | 幅 56u（266 px） |
| カードの見出し | 3.2u | 4.4u（20.9 px） |
| lessons の見出し | 7u | 9u（42.8 px） |
| 引用の余白 | 左右 12u | 左右 4u（19 px） |
| 引用文 | 6u | 7u（33.3 px）、3 行 |
| 列の移動距離 | 856 px | 935 px（列の全長 1325 − 390） |
| ページの高さ | 6640 px | 6076 px |

- 上の表にない 5 つの大きさ（署名 1.6u、日時と料金 2u、権利表記 1.2u、協賛の名前 6u、最後の見出し 12u）は倍率を変えず、4.76 px の u でそのまま小さくなる（署名 7.6 px、権利表記 5.7 px）。元の作りのまま残す。
- 最後の見出しは 390 で 2 行（57 px、高さ 103 px）になる。
- 動きの式と定数は 2 つの幅で 1 つも変えない。
- 上書きを書く相手（`@media (max-width: 820px)` の中の 10 行）：`:root`（`--u`）、`.nav__menu a:not(.nav__cta)`（`display: none`）、`.hero__title`、`.hero__lead`、`.hero__board`、`.card`（`flex-basis` だけ）、`.card h3`、「`.card p, .nav__menu, .hero__eyebrow, .partners__title, .closing__cta`」（2.6u）、`.voice__quote`、`.voice__quote p`、`.lessons__title`。

## 7. やってはいけないこと

- スクロールをならすライブラリ（Lenis など）や慣性を足さない。連動する値は `scrollY` に 1:1。ナビの「止まったら戻る」は、この前提で成り立っている。
- scroll イベントに書き換えない。ナビの判定は「前のフレームより下か」を毎フレーム見ている。
- `position: sticky` の 2 か所を、JS の固定（pin）に置き換えない。
- 影（`box-shadow`、`text-shadow`）、ぼかし、`filter` を使わない。0 個。
- CSS のグラデーションを使わない。グラデーションが出るのは写真と動画の中だけ。
- 角丸を付けない。カード、写真、ボタンすべて 0 px。
- 枠線、区切り線を引かない。セクションの境目は地の色が変わることだけで示す。
- 5 色以外を足さない。グレー、純白（#fff）、純黒（#000）、5 色を薄めた色も使わない。
- 3D の回転、行き過ぎて戻るカーブ（bounce、overshoot）、速度の違う視差を足さない。カーブは `--ease-out`、`--ease-inout`、`linear` の 3 つだけ。
- 繰り返し以外で 0.8 秒より長い動きを作らない。
- Anton を小文字で使わない。Anton を 32 px（1440 での値）より小さく使わない。斜体は使わない。
- `main`、`body`、`.hero` に地の色を付けない（動画が隠れる）。
- ローダーを「本当の読み込みの進み具合」に変えない。1.6 秒の時計のままにする（録画と検査がこの長さを待つ）。
- カードにマウスを載せたときの動き、クリックで開く動きを足さない。カードは流れるだけ。
- 主役の物を 2 つ以上に増やさない。hero で動く物は 1 つ。
- 題字を画像にしない。1 文字ずつの `span` のまま（せり上がりは文字単位）。

## 8. 確認

1440×900 の画面で確かめる（7 だけ 390×844）。時間はスクリプトが動きはじめた時刻（`t0`）から数え、y は 1 px 単位に丸めてある。

1. `t0` から 0.8 秒で、砂色の全面の中央の数字が 88。下端のコーラルの棒は幅の 87.5%（6 px 高）。
2. 2.4 秒でローダーが上へ抜けきり、題字が 2 行（各 4 文字、220 px、y 409〜787）、その下にリード 1 行（y 811〜840）。右に主役の物が −8° で、箱の左上は x 1000、y 342（400×120）。
3. scrollY = 900 で砂色の画面に切り替わり、見出しの上端が y 108、1 枚目のカードの左端が x 725（拡大率 0.97）、4 枚の下端が y 792 でそろう。
4. scrollY = 1800 で列が −428 px、2700 で −856 px。その間、画面は 1800 px ぶん止まって見える。
5. scrollY = 4050 で引用文の前半 3 語が不透明度 1、4 語目が 0.575、残り 3 語が 0.15。4500 で 7 語すべて 1。
6. 120 px より下で下向きにスクロールしている間はナビが上に隠れ、止めて 0.4 秒で戻る。上向きでは隠れない（0 回）。
7. 390×844 で、ナビのリンクは 1 つ、題字は 80.9 px、ページの高さは 6076 px、横スクロールは 0 px。
8. 協賛の帯は 24 秒で 1 巡し、継ぎ目で飛ばない（毎秒 67 px、4 つの名前が同じ順で続く）。ページの高さは 6640 px。

## 付録 A：読み込んでいる書体

**Loaded**

| Source | Family | Weights / axes | URL |
|---|---|---|---|
| Google Fonts | Anton | — | https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@400;600&family=Noto+Sans+JP:wght@400;700&display=swap |
| Google Fonts | Inter Tight | wght@400;600 | https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@400;600&family=Noto+Sans+JP:wght@400;700&display=swap |
| Google Fonts | Noto Sans JP | wght@400;700 | https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@400;600&family=Noto+Sans+JP:wght@400;700&display=swap |

**Used by font-family declarations** (count)

| Family | Declarations |
|---|---|
| Anton | 6 |
| Inter Tight | 2 |

## 付録 B：色の全一覧

| Variable | Value | Defined on | Role |
|---|---|---|---|
| `--ink` | `#0b1d33` | :root | 地の色（hero・quote・ボタン） |
| `--tide` | `#2f6f8f` | :root | partners の地・ボタン hover |
| `--sand` | `#efe6d2` | :root | ローダーと lessons の地 |
| `--foam` | `#f8f5ee` | :root | 暗い地の上の文字 |
| `--coral` | `#ff6a4d` | :root | アクセント（CTA・ローダーの進捗・closing の地） |

**Literal colors in CSS** (count): `#0b1d33` ×1, `#2f6f8f` ×1, `#efe6d2` ×1, `#f8f5ee` ×1, `#ff6a4d` ×1

## 付録 C：SVG

**logo** (section: nav, viewBox `0 0 120 24`)

```svg
<svg class="logo" viewBox="0 0 120 24" width="120" height="24" aria-hidden="true"><path d="M0 14 C10 4 20 4 30 14 S50 24 60 14 S80 4 90 14 S110 24 120 14" fill="none" stroke="currentColor" stroke-width="3"></path><circle cx="60" cy="6" r="4" fill="currentColor"></circle></svg>
```
