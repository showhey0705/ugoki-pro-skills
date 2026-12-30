# Yamabuki Apiary — Gooey Sticky Menu Honey Shop — design.md

> 2 章 = 変えてよいもの / 3〜5 章 = 変えないもの（芯）。数字は実測。


## 1. 筋書き

ページは Codrops の 02 Honey と同じ並び（ヒーロー → 説明文 → 章 Origin・Taste・Order → フッター）。画面下 30 px に貼りついた琥珀色の液体のメニュー（360×60 px のカプセル、WebGL2 で描く）が、スクロールで通り過ぎる写真 8 枚の縁と、章の見出しの文字の脚に触れると蜜の糸を引き、糸は約 210 px 伸びて上から 18 % の位置で切れ、跳ね返らずに戻る。ヒーローの写真は 18 秒かけて寄って戻り（Ken Burns）、品名の 11 字は読み込みのあと 0.07 秒ずつ上から垂れて入る。写真 7 枚の縁にははちみつのイラスト（SVG）が 8〜24 % はみ出して重なり、マウスには蜂（84 px）がついてきて、1.6 秒止まるとカーソルのまわりを 8 の字に飛ぶ。

以下の 3〜5 章の値はそのまま再現し、2 章の値だけを差し替える。

## 2. 変えてよいもの

### 2.1 色

| Token | Value | Role | Literal uses in CSS |
|---|---|---|---|
| `--color-text` | `#503717` | text | 3 |
| `--color-bg` | `#eaeaea` | background | 1 |
| `--color-title` | `#000` | text | 12 |
| `--color-link` | `#503717` | text | 3 |
| `--color-link-hover` | `#000` | text | 12 |
| `--color-menu` | `#f6f5f2` | surface | 1 |
| `--color-menu-link` | `#503717` | text | 3 |
| `--color-menu-link-hover` | `#000` | text | 12 |
| `--color-menu` | `#c8892c` | surface | 1 |
| `--color-menu-link` | `#f6e2b8` | text | 1 |
| `--color-menu-link-hover` | `#fffaf0` | text | 1 |
| `--color-bg-top` | `#e0d1b1` | background | 1 |
| `--color-bg` | `#c7a059` | background | 1 |
| `--color-text` | `#1e1b16` | text | 3 |
| `--color-muted` | `#40372a` | text | 1 |
| `--color-title` | `#1e1b16` | text | 3 |
| `--color-link` | `#1e1b16` | text | 3 |
| `--color-link-hover` | `#000` | text | 12 |
| `--color-rule` | `rgb(102 115 95 / 45%)` | border | 1 |
| `--color-bg-top` | `#ead9b6` | background | 1 |
| `--color-bg` | `#c99c4f` | background | 1 |
| `--color-text` | `#24190b` | text | 2 |
| `--color-muted` | `#40311b` | text | 1 |
| `--color-link` | `#24190b` | text | 2 |
| `--color-rule` | `rgb(74 58 34 / 38%)` | border | 1 |
| `--honey-deep` | `#8a4f12` | accent | 1 |
| `--btn-ink` | `#fff` | text | 9 |

表は下の層から順に上書きされる（base.css → honey.css → yamabuki.css）。効いているのは各名札の最後の行。

| 名札 | 効いている値 | 役割 | 差し替えるときの条件 |
|---|---|---|---|
| `--color-bg-top` / `--color-bg` | `#ead9b6` → `#c99c4f` | 画面に固定した地のグラデーション（65 % で中間）。`--color-bg` は液体の色を計算する地の色（`uGround`） | 液体（`--color-menu` 系、materials.js の `tint`）と同じ色相で、`--color-bg` は `--color-bg-top` より 15〜30 % 暗い。`--color-bg` を液体より明るくしない |
| `--color-text` / `--color-muted` | `#24190b` / `#40311b` | 説明文・事実・写真の説明・価格 | `--color-bg` に対して 6.5:1 以上（今は 6.9:1）／ 4.5:1 以上（今は 5.0:1） |
| `--color-title` | `#1e1b16`（honey.css） | 章の見出しの英字（キャンバスがこの色で描く） | 地と 7:1 以上 |
| `--color-rule` | `rgb(74 58 34 / 38%)` | 事実の行の上の 1 px の線 | 文字色と同じ色相、不透明度 30〜45 % |
| `--color-menu` | `#c8892c` | WebGL が無いときのメニューの塗り | materials.js の `tint` と同じ色相 |
| `--color-menu-link` / `-hover` | `#f6e2b8` / `#fffaf0` | 液体の上のメニューの字、ホバーと現在地 | 明るいクリーム色のまま、太さ 600 |
| `--honey-deep` | `#8a4f12` | B03 のガラスに透かす色、事実の行のホバーの線 | 白い字と 4.5:1 以上（今は 6.5:1） |
| ヒーローの文字 | `#fff` 固定 | 品名・説明・価格・ロゴ | 写真の左下 1/3 の明度 35 % 以下 |

### 2.2 書体

| Family | Weights / axes | Declarations |
|---|---|---|
| Shippori Mincho B1 | wght@600;700 | 2 |
| Zen Kaku Gothic New | wght@400;500;700 | 0 |
| Host Grotesk | — | 2 |

| 書体 | 役割 | 守る性質 | 差し替えの候補 |
|---|---|---|---|
| Host Grotesk（同梱 woff2、Latin、300–800） | 品名（500、155.52 px）・章の見出し（500、299.52 px）・メニュー（600、15 px）・数字 | 字幅がやや広いグロテスク。品名は字間 −0.04 em・行送り 0.85、見出しは字間 −0.05 em・行送り 0.833 | Inter Tight、Manrope、Archivo（幅 100〜110） |
| Zen Kaku Gothic New（400・500・700） | 日本語の説明・説明文・事実・写真の説明（`--font-text` の 2 番目） | 500 で Host Grotesk の 500 と同じ黒さ | Noto Sans JP、BIZ UDPGothic |
| Shippori Mincho B1（600・700） | ロゴの店名（19 px）とフッターの店名（38 px） | 明朝はこの 2 か所だけ | Zen Old Mincho、Noto Serif JP |

品名と章の見出しを日本語にしない（キャンバスが文字の脚から糸を引くので、太い英字の脚が要る。7 章）。

### 2.3 文言

| # | Section | Element | Text |
|---|---|---|---|
| 1 | — | nav[aria-label] | やまぶき蜂蜜舎 |
| 2 | — | a | はちみつ |
| 3 | — | a | 巣箱 |
| 4 | — | a | 味わい |
| 5 | — | a | ご注文 |
| 6 | hero | img[alt] | 木のハニーディッパーから、瓶の中へ細く垂れるはちみつ |
| 7 | hero | a[aria-label] | やまぶき蜂蜜舎 トップ |
| 8 | hero | span | やまぶき蜂蜜舎 |
| 9 | hero | h1 | Acacia |
| 10 | hero | h1 | Honey |
| 11 | hero | p | 五月の十日間だけ採る、 |
| 12 | hero | p | 伊那谷の生はちみつ · 250 g |
| 13 | hero | p | ¥2,600 |
| 14 | hero | button | カートに入れる |
| 15 | statement | section[aria-label] | はちみつのこと |
| 16 | statement | p | 巣箱を置いているのは、標高八百メートルの南向きの斜面です。アカシアが咲くのは五月の終わりのおよそ十日間で、そのあいだに溜まった蜜だけを搾ります。熱は通さず、目の粗い布で一度こしてから瓶に詰めます。 |
| 17 | statement | dt | 採蜜 |
| 18 | statement | dd | 五月下旬、年に一度 |
| 19 | statement | dt | 花 |
| 20 | statement | dd | アカシア（ニセアカシア） |
| 21 | statement | dt | つくり |
| 22 | statement | dd | 非加熱、こすのは一度だけ |
| 23 | origin | span | 01 |
| 24 | origin | h2 | Origin |
| 25 | origin | span | 伊那谷の南向きの斜面 |
| 26 | origin | img[alt] | 霧の残る山を背に、花の咲く草地が広がる斜面 |
| 27 | origin | figcaption | 五月の朝、谷に霧が残る斜面 |
| 28 | origin | img[alt] | 林の縁の草地に並ぶ木の巣箱 |
| 29 | origin | figcaption | 巣箱は四十。四月の終わりに斜面へ運びます |
| 30 | origin | img[alt] | 房になって垂れるニセアカシアの白い花 |
| 31 | origin | figcaption | ニセアカシアの花。咲くのは十日ほど |
| 32 | taste | span | 02 |
| 33 | taste | h2 | Taste |
| 34 | taste | span | 蔵で書きとめた味のメモ |
| 35 | taste | dt | 色 |
| 36 | taste | dd | 淡い麦わら色。冬でも固まりにくく、透きとおったまま |
| 37 | taste | dt | 味 |
| 38 | taste | dd | すっきりした甘さのあとに、花の香りが少し残る |
| 39 | taste | dt | 合わせる |
| 40 | taste | dd | フレッシュチーズ、焼きたてのパン、ほうじ茶 |
| 41 | taste | img[alt] | ハニーディッパーから瓶へ落ちる金色のはちみつ |
| 42 | taste | figcaption | 注ぐと、細い糸になってゆっくり落ちる |
| 43 | taste | img[alt] | 木のテーブルに置いたチーズの皿と、小さな器のはちみつ |
| 44 | taste | figcaption | チーズの皿に、ひと匙だけ |
| 45 | order | span | 03 |
| 46 | order | h2 | Order |
| 47 | order | span | 発送は毎週金曜、常温便 |
| 48 | order | img[alt] | 木の台に置いた、はちみつの小瓶 |
| 49 | order | span | 小瓶 · 250 g |
| 50 | order | span | ¥2,600 |
| 51 | order | button | カートに入れる |
| 52 | order | img[alt] | 白い板の上の、木のさじを添えたはちみつの瓶 |
| 53 | order | span | 大瓶 · 500 g |
| 54 | order | span | ¥4,800 |
| 55 | order | button | カートに入れる |
| 56 | — | p | やまぶき蜂蜜舎 |
| 57 | — | p | 伊那谷の斜面で、年に数百瓶だけつくるはちみつ |
| 58 | — | a | ページの上へ |

| 文言 | 役割 | 上限 |
|---|---|---|
| 品名（h1、`<br>` で 2 行） | 商品の名前。英字 | 1 行 8 字まで（1440 で 1 行 ≤ 470 px） |
| ヒーローの説明 2 行 | 何か・どこの・量 | 1 行 13 全角、2 行ちょうど |
| ボタン（ヒーロー・商品） | 主の行動 | 8 全角 |
| メニュー 4 語 | 区画への道しるべ | 1 語 4 全角、4 語（1440 で幅 360 px） |
| 説明文 | 作り手の話 1 段落 | 120 全角（1440 で 4 行） |
| 事実（説明文の下 3 組・Taste の 3 組） | 見出し語＋短い一行 | 見出し 4 全角、本文 26 全角（210 px 幅で 2 行まで） |
| 章の見出し 3 語 | 章の名前。英字 | 1 語 6 字（299.52 px で 1 行 ≤ 1380 px） |
| 章の小さな行（番号の右） | 章の一言 | 14 全角 |
| 写真の説明 | 写真ひと言 | 22 全角、1 行 |
| 商品名・価格 | 名前・量・値段 | 2 行 |
| フッター | 店名＋一文＋上へのリンク | 一文 30 全角 |

### 2.4 素材

| Key | URL (own storage) | Kind | Pixel size | Alpha | KB | Crop (x,y,w,h) | Must show |
|---|---|---|---|---|---|---|---|
| `flowers` | `assets/flowers.webp` | image | 1100×614 | no | 64.2 | cover。1100×614 の箱を LOOK_ZOOM 1.15 倍で描き、画面に入ってから出るまで縦にずらす | 原料の寄り（花・素材）を大きく、背景はぼけ |
| `hero` | `assets/hero.webp` | image | 1376×768 | no | 52.4 | cover。キャンバスが 25% 大きく描いて縦にパララックス。横は data-focus-x 0.52（スマホで中央寄りを残す） | 主役の物 1 つ（瓶・器など）を中央〜右寄りに大きく。左下 1/3 は暗く（白い 2 行の文字と品名が読める明るさ）、下端 1/6 も暗め（メニューの液体が透ける）。横長 16:9 前後 |
| `hillside` | `assets/hillside.webp` | image | 1100×614 | no | 93.9 | cover。1100×614 の箱を LOOK_ZOOM 1.15 倍で描き、画面に入ってから出るまで縦にずらす | 産地の風景（山・斜面・草地など）を引きで。横長、上 1/3 に空か山 |
| `hives` | `assets/hives.webp` | image | 1100×614 | no | 143.5 | cover。1100×614 の箱を LOOK_ZOOM 1.15 倍で描き、画面に入ってから出るまで縦にずらす | 作り手の現場（道具・設備が並ぶ様子）を中くらいの距離で。人の顔なし |
| `jar-large` | `assets/jar-large.webp` | image | 1024×762 | no | 49 | cover。1024×762、LOOK_ZOOM 1.15 | 商品 1 点（大きい方）を中央に、無地に近い背景。4:3 |
| `jar-small` | `assets/jar-small.webp` | image | 1024×762 | no | 37.4 | cover。1024×762、LOOK_ZOOM 1.15 | 商品 1 点（小さい方）を中央に、無地に近い背景。4:3 |
| `pairing` | `assets/pairing.webp` | image | 1100×614 | no | 58.7 | cover。1100×614 の箱を LOOK_ZOOM 1.15 倍で描き、画面に入ってから出るまで縦にずらす | 商品を使う場面（食卓・組み合わせ）を真上か斜め上から |
| `pour` | `assets/pour.webp` | image | 1100×614 | no | 33.3 | cover。1100×614 の箱を LOOK_ZOOM 1.15 倍で描き、画面に入ってから出るまで縦にずらす | 商品が動いている瞬間（注ぐ・垂れる）を寄りで |

Used in: `flowers` → index.html:img · `hero` → index.html:image, index.html:img · `hillside` → index.html:img · `hives` → index.html:img · `jar-large` → index.html:img · `jar-small` → index.html:img · `pairing` → index.html:img · `pour` → index.html:img

写真 8 枚、すべて透過なしの WebP。

| key | 大きさ | 写っていればよいもの | 作り方 |
|---|---|---|---|
| hero | 1376×768、画質 84 | 主役の物 1 つを中央〜右寄りに大きく、左下 1/3 と下端 1/6 は暗い | Unsplash BFcxw2j-KgY を `hflip, crop=1920:1072:0:120, scale=1376:768, eq=gamma=0.96:saturation=1.12, colorbalance=rs=0.06:gs=0.01:bs=-0.08:rm=0.05:bm=-0.06` |
| hillside | 1100×614、画質 82 | 産地の風景を引きで（上 1/3 に空か山） | Unsplash bqF2_RUmqFA、cover で 1100×614 |
| hives | 1100×614、画質 72 | 作り手の現場（道具や設備が並ぶ）、人の顔なし | Unsplash IeRTGrMPS6g |
| flowers | 1100×614、画質 82 | 原料の寄り、背景はぼけ | Unsplash cz2v6rmfVLU |
| pour | 1100×614、画質 82 | 商品が動いている瞬間（注ぐ・垂れる） | Unsplash Rcj302Npzis |
| pairing | 1100×614、画質 82 | 商品を使う場面を真上か斜め上から | Unsplash 6X8fwhQMHls |
| jar-small / jar-large | 1024×762、画質 82 | 商品 1 点ずつを中央に、無地に近い背景 | Unsplash 0em3k8ebFCs / 8SGKhWXzlKQ |

**イラスト（自作の SVG、7 つ）**：hillside に巣のかたまり（右上、幅 23 %）、hives に点線の飛んだ道筋（右下、26 %）、flowers にアカシアの枝（左上、27 %）、pour に上の縁から垂れる蜜（左寄り、44 %）、pairing にハニーディッパー（右上、36 %、−24°）、jar-small に「非加熱 RAW HONEY」の六角の札（左上、25 %）、jar-large に回る「500g」の丸い印（右上、27 %）。差し替えるときも、写真の箱の外へ 8〜24 % はみ出す位置と大きさは変えない。

ヒーローは箱の 1.25〜1.4 倍、章と商品の写真は 1.15 倍（`LOOK_ZOOM`）でキャンバスが描くので、上下左右が 7〜20 % 切れても主役が残る構図にする。

### 2.5 名札つきの値

| 名札 | 意味 | 既定 | 変えてよい範囲 |
|---|---|---|---|
| `body[data-material]` | 液体の素材（js/materials.js） | `honey` | `jelly`・`aloe`・`caramel`・`honey`（地の色 2.1 と `--color-menu` 系を合わせて替える） |
| `data-focus-x`（.hero__picture） | 狭い画面で残す写真の横位置 | `0.52` | 0〜1 |
| Ken Burns（index.js） | ヒーローの寄り：`zoom 1.25 → 1.4`、`focusX +0.1`、18 秒、`sine.inOut`、往復 | 左の値 | zoom 1.3〜1.5、秒 12〜24 |
| メニューのホバーの揺れ（index.js） | `motion.kick += 0.35` | 0.35 | 0〜0.6（切れたときの揺れ `wobble` 0.5 を超えない） |
| `--honey-deep` | ボタンと線のアクセント | `#8a4f12` | 2.1 の条件内 |
| yamabuki.js 品名の入場 | `yPercent −55`、`scaleY 1.6`、`blur 10px`、1.6 秒、0.07 秒ずつ | 左の値 | 秒 1.2〜2.0、ずれ 0.05〜0.09 |

**素材と一緒に替わる組**（honey）：`--color-menu #c8892c`、`--color-menu-link #f6e2b8`、`--color-bg #c99c4f`、materials.js の `tint [0.78, 0.42, 0.07]`・`veilColor [0.78, 0.44, 0.09]`。1 つだけ替えると液体が地から浮く。

## 3. 変えないもの：構造と寸法

| Variable | Value | Defined on |
|---|---|---|
| `--focus-x` | `52%` | [style-div] |
| `--font-text` | `'Host Grotesk', system-ui, sans-serif` | :root |
| `--s-5` | `5px` | :root |
| `--s-15` | `15px` | :root |
| `--s-30` | `30px` | :root |
| `--s-60` | `60px` | :root |
| `--s-90` | `90px` | :root |
| `--s-120` | `120px` | :root |
| `--s-180` | `180px` | :root |
| `--s-240` | `240px` | :root |
| `--page-padding` | `var(--s-30)` | :root |
| `--menu-hw` | `160px` | :root |
| `--look-w` | `min(calc(var(--menu-hw) * 2 + var(--s-180)), calc((100vw - var(--menu-hw) * 2 - var(--s-30) - var(--s-15)) / 2))` | :root |
| `--x` | `calc(-1 * (var(--menu-hw) - var(--s-15) + var(--look-w) / 2))` | .look--l |
| `--x` | `calc(var(--look-w) / 2)` | .look--pr |
| `--look-w` | `72vw` | :root @media screen and (max-width: 53em) |
| `--x` | `-12vw` | .look--l @media screen and (max-width: 53em) |
| `--x` | `7vw` | .look--pr @media screen and (max-width: 53em) |
| `--lx` | `30%` | .btn-b03 |
| `--ly` | `0%` | .btn-b03 |
| `--font-text` | `'Host Grotesk', 'Zen Kaku Gothic New', system-ui, sans-serif` | :root |
| `--btn-accent` | `var(--honey-deep)` | .hero__buy .btn-b03 |
| `--btn-pad` | `0 1.5em` | .hero__buy .btn-b03 |

**Breakpoints** (`@media`, count)

| Query | Blocks |
|---|---|
| `(prefers-reduced-motion: reduce)` | 4 |
| `screen and (max-width: 53em)` | 3 |
| `(hover: hover)` | 2 |
| `(scripting: enabled) and (prefers-reduced-motion: no-preference)` | 2 |
| `(prefers-reduced-motion: no-preference)` | 1 |
| `(scripting: enabled)` | 1 |

層（下から上）：

| z | 要素 | 位置と大きさ（1440×900 の実測） |
|---|---|---|
| −1 | `body::before` の地のグラデーション | fixed、inset 0 |
| 0 | `main` の HTML。写真の `<img>` は `.is-goo` で不透明度 0、章の見出しの字は透明（場所取りだけ） | 流れの中 |
| 15 | `canvas.goo`（WebGL2。写真 8 枚・章の見出し・液体・影を 1 枚に描く） | `#smooth-content` の先頭に absolute、0,0、100 % × 100vh。毎コマ、スクロール量だけ下へ動かす。解像度は CSS の 2 倍まで、`MAX_PIXELS` 8,000,000 以内 |
| 16 | `.topbar`（ロゴ）・`.hero__info` | ロゴは左 30・上 30、182×28。情報の塊は左 30・下 30 |
| 20 | `nav.menu`（固定、ページの外） | 中央、下 30、360×60（`--menu-hw` 180 px）、文字の間 30、端の余白 45 |

区画の縦（1440×900、ページの高さ 5375 px）：

| 区画 | 上端 y | 高さ | 中身 |
|---|---|---|---|
| `.hero#honey` | 0 | 900（100svh、最低 600） | 品名 155.52 px・箱 444×264（y 415）、説明 26 px／1.36（y 724）、購入の行 60（y 810）、ボタン 152×44 |
| `.statement` | 900 | 508 | 上の余白 180、文 880 幅・32 px／1.6 で 4 行（y 1080〜1285）、事実 3 組（210 幅、間 30、上 60） |
| `.chapter#origin` | 1408 | 1741 | 見出し「Origin」299.52 px（20.8vw）・箱 735×249（x 353, y 1588）、番号「01」左 30・小さな行 右 30（y 1801）、写真 3 枚 518×291：中央（x 461, y 1927）→ 左（x 38, y 2374）→ 右寄り（x 720, y 2821） |
| `.chapter#taste` | 3149 | 991 | 見出し「Taste」、事実 3 組（y 3668）、写真 2 枚 518×291 を左右の端に（x 38 と 885, y 3812） |
| `.chapter#order` | 4139 | 891 | 見出し「Order」、商品 2 枚 420×315（x 285 と 735, y 4659）、下に名前・価格・ボタン（42 px） |
| `.end` | 5031 | 345 | 上 180・下 120、店名 38 px（x 30）・一文・上へのリンク |

写真の横位置は液体に触れるように決まっている：`--look-w = min(--menu-hw × 2 + 180, (100vw − --menu-hw × 2 − 45) / 2)` = 518 px。`.look--c` はメニューの真ん中を通り、`.look--l` は左端を 15 px かすめ、`.look--pr` は右半分を横切り、`.look-pair` は両端に 1 枚ずつ。

## 4. 変えないもの：動き

**CSS transitions**

| Selector | Property | Duration | Easing | Delay | Media |
|---|---|---|---|---|---|
| `.btn-b03` | transform | 0.26s | `cubic-bezier(.3, 1.6, .5, 1)` | — | — |
| `.btn-b03` | box-shadow | 0.2s | `ease-out` | — | — |
| `.btn-b03` | background-color | 0.2s | — | — | — |
| `.btn-b03::before` | opacity | 0.2s | — | — | — |
| `.btn-b03:active` | transition-duration | 150ms | — | — | — |
| `.btn-b03, .btn-b03::before` | none | — | — | — | (prefers-reduced-motion: reduce) |
| `.buy` | opacity | 0.3s | — | — | — |
| `.brand__mark` | transform | 0.6s | `cubic-bezier(0.3, 1.5, 0.5, 1)` | — | — |
| `.fact` | border-color | 0.3s | — | — | — |
| `.menu__link` | transform | 0.32s | `cubic-bezier(0.3, 1.5, 0.5, 1)` | — | — |
| `.menu__link` | color | 0.25s | — | — | — |
| `.menu__link` | text-shadow | 0.25s | — | — | — |
| `&::after` | transform | 0.42s | `cubic-bezier(0.3, 1.6, 0.5, 1)` | — | — |
| `&::after` | opacity | 0.18s | — | — | — |
| `&:active` | transition-duration | 0.15s | — | — | — |
| `.menu__link, .menu__link::after` | none | — | — | — | (prefers-reduced-motion: reduce) |
| `.deco` | transform | 0.8s | `cubic-bezier(0.3, 1.6, 0.5, 1)` | — | — |
| `.deco` | opacity | 0.4s | — | — | — |

**CSS animations**

| Selector | Name | Duration | Easing | Delay | Flags |
|---|---|---|---|---|---|
| `&::after` | loaderAnim | 1.5s | `ease-in-out` | — | infinite alternate forwards |
| `body:not(.is-goo, .loading) .hero__picture img` | yamabuki-kenburns | 36s | `ease-in-out` | — | infinite alternate |
| `.deco__art` | deco-float | 6s | `ease-in-out` | — | infinite alternate |
| `.deco--path .deco__art` | animation-duration | 7.5s | — | — | — |
| `.deco--sprig .deco__art` | animation-name | deco-sway | — | — | — |
| `.deco--sprig .deco__art` | animation-duration | 4.8s | — | — | — |
| `.deco--drip .deco__art` | animation-name | deco-drip | — | — | — |
| `.deco--drip .deco__art` | animation-duration | 3.4s | — | — | — |
| `.deco--dipper .deco__art` | animation-duration | 5s | — | — | — |
| `.deco-drop` | deco-drop | 2.6s | `ease-in` | — | infinite |
| `.deco-spin` | deco-spin | 24s | `linear` | — | infinite |
| `.bee-bob` | bee-bob | 1.2s | `ease-in-out` | — | infinite alternate |
| `.bee-wing` | bee-wing | 0.09s | `linear` | — | infinite alternate |
| `.bee-wing.back` | animation-delay | -0.045s | — | — | — |

**@keyframes**

| Name | Steps |
|---|---|
| `loaderAnim` | 0% { transform:scaleX(0);transform-origin:0% 50% } · 50% { transform:scaleX(1);transform-origin:0% 50% } · 50.1% { transform:scaleX(1);transform-origin:100% 50% } · 100% { transform:scaleX(0);transform-origin:100% 50% } |
| `yamabuki-kenburns` | from { transform:scale(1) } · to { transform:scale(1.12) translateX(-2%) } |
| `deco-float` | from { transform:translateY(-4px) rotate(-2deg) } · to { transform:translateY(5px) rotate(2.5deg) } |
| `deco-sway` | from { transform:rotate(-4deg) } · to { transform:rotate(3deg) } |
| `deco-drip` | from { transform:scaleY(1) } · to { transform:scaleY(1.07) } |
| `deco-drop` | 0%, 55% { transform:translateY(0) scaleY(1);opacity:1 } · 80% { transform:translateY(6px) scaleY(1.25);opacity:1 } · 100% { transform:translateY(16px) scaleY(0.9);opacity:0 } |
| `deco-spin` | to { transform:rotate(360deg) } |
| `bee-bob` | from { transform:translateY(3px) } · to { transform:translateY(-3px) } |
| `bee-wing` | from { transform:scaleY(1) rotate(-6deg) } · to { transform:scaleY(0.3) rotate(4deg) } |

**Web Animations (`element.animate`)**

_(none found in src/)_

**Named constants in JS**

| Name | Value | File:line |
|---|---|---|
| `SIZE` | `84` | js/bee.js:14 |
| `OFFSET` | `{ x: -46, y: -40 }` | js/bee.js:15 |
| `SPRING` | `{ k: 26, c: 9 }` | js/bee.js:16 |
| `LOOP` | `{ w: 70, h: 22, period: 3.2, rest: 1.6, ease: 0.8 }` | js/bee.js:17 |
| `MAX` | `8` | js/goo.js:12 |
| `MAX_LETTERS` | `16` | js/goo.js:13 |
| `MAX_TITLES` | `2` | js/goo.js:14 |
| `MAX_STRINGS` | `8` | js/goo.js:15 |
| `NO_DARK` | `{ x: 0, y: 0, hx: 0, hy: 0, color: [0, 0, 0] }` | js/goo.js:23 |
| `LOOK_ZOOM` | `1.15` | js/index.js:70 |
| `CUT` | `{ from: 0.8, speed: 600, near: 20 }` | js/index.js:77 |
| `NS` | `'http://www.w3.org/2000/svg'` | js/liquid.js:10 |
| `MAX_STEP` | `1 / 120` | js/strands.js:54 |
| `EVEN` | `0.12` | js/strands.js:66 |
| `KICK` | `0.05` | js/strands.js:68 |

**Totals** — durations: 0.2s ×3, 0.25s ×2, 0.3s ×2, 0.09s ×1, 0.18s ×1, 0.26s ×1, 0.32s ×1, 0.42s ×1, 0.4s ×1, 0.6s ×1, 0.8s ×1, 1.2s ×1, 1.5s ×1, 2.6s ×1, 24s ×1, 36s ×1, 6s ×1 / easings: `ease-in-out` ×4, `cubic-bezier(0.3, 1.5, 0.5, 1)` ×2, `cubic-bezier(0.3, 1.6, 0.5, 1)` ×2, `linear` ×2, `cubic-bezier(.3, 1.6, .5, 1)` ×1, `ease-in` ×1, `ease-out` ×1

**スクロール**：ページは ScrollSmoother（GSAP の既定 `smooth` 1 秒）。キャンバスは `gsap.ticker` で直後に描き、変化が無いコマは描かない（`Goo.unchanged()`）。

**写真のパララックス**：ヒーローは `p = clamp(y / 900)` で見える範囲が箱の中を下へずれる（zoom 1.25）。章と商品の写真は、画面の下端に入ってから上端を出るまで `focusY 1 → 0`（zoom `LOOK_ZOOM` 1.15）。箱そのものは動かない。

**Ken Burns（ヒーロー、index.js）**：`zoom 1.25 → 1.4`、`focusX 0.52 → 0.62`、18 秒 `sine.inOut`、`yoyo`・無限。ヒーローが画面の外にある間は止める（ScrollTrigger `top bottom`〜`bottom top` の外で `pause()`）。動きを減らす設定では動かない。WebGL が無いときは CSS で `<img>` を 36 秒 `ease-in-out` 往復、`scale(1) → scale(1.12) translateX(−2%)`。

**糸（js/strands.js、honey）**。長さの単位はメニューの半分の高さ u = 30 px。
- 写真または見出しの字の脚がメニューに触れる（距離 `touch` 0.03 u 未満）と、`grip` 0.12 秒でつかむ。重なっている間、糸はメニューの中（根元の深さ `root` 0.45 u 以上）にあり、縁が外へ出ると糸が出る。ヒーローは y = 90（下端 900 − y がメニューの上端 810 を抜ける）から。
- 太さ：中央の半径 `waist` 0.24 u（7.2 px）→ 切れる直前 0.035 u（1.05 px）。足 `foot` 0.55 → 0.32、`bell` 1。字の糸は線の太さに比べて 0.3〜1 倍（`letters` 0.35 の力でメニューを引く）。
- 切れる長さ：`length` 7 u = 210 px（ゆっくりのとき。速さは `EVEN` 0.12 秒でならし、長さ × clamp(1.2 − 速さ / 5000, 0.6, 1.2)）。切れる位置は上の端から `breakAt` 0.18。
- 切れたあと：半分ずつがばね `tip` [130, 23] で戻る（23 ≥ 2√130 = 22.8 で行き過ぎない）。先に半径 0.09 u の雫。メニューの盛り上がりは `level` 0.6 秒で平らに。メニューは糸の方へ `lean` 0.1 傾き、切れると `wobble` 0.5 揺れる（`squash` [110, 20]、`sway` [70, 15]、衝撃は `KICK` 0.05 秒で届く）。
- マウスで、伸びが 80 % を超えた糸を秒速 600 px 以上でなぞると切れる（`CUT`）。20 px 以内で十字のカーソル。タッチでは無効。

**液体の見た目（honey）**：`tint` [0.78, 0.42, 0.07]、`depth` 1、`frost` [0.07, 0.42]、`veil` 0.36、`gloss` 70、`sheen` 1、`shadow` 0.2、`caustic` 1.4。光は左上から。

**メニュー**：ScrollTrigger で画面の中央にある区画（`.hero`・`.chapter`）の字に `aria-current`。ホバー（マウスだけ）で、字が 2 px 浮き（0.32 秒 `cubic-bezier(0.3, 1.5, 0.5, 1)`）、`text-shadow 0 0 14px rgb(255 214 140 / 70%)`、字の下に 5×5 px の雫が `translateY(−9px) scale(0.4, 1.8)` から落ちて点になる（0.42 秒 `cubic-bezier(0.3, 1.6, 0.5, 1)`）。現在地の字は点を不透明度 0.85 で残す。触れた瞬間に液体へ `kick` 0.35（切れたときの 0.7 倍）の揺れ。押すと `translateY(1px) scale(0.94)`（0.15 秒）。

**品名の入場（yamabuki.js）**：`body.loading` が外れた時点を t = 0。SplitText で 11 字に分け、各字は `yPercent −55 → 0`、`scaleY 1.6 → 1`、`scaleX 0.86 → 1`（原点は上端中央）、不透明度 0 → 1、`blur(10px) → 0`、1.6 秒 `power4.out`、0.07 秒ずつ（最後の字は 0.70 秒に始まり 2.30 秒に終わる）。t = 0.55 からロゴ・説明・購入の行が `y 18 → 0`、0.9 秒 `power3.out`、0.09 秒ずつ。

**説明文**：SplitText で行に分け、各行が枠から `yPercent 100 → 0`、1.2 秒 `expo.out`、0.08 秒ずつ。上端が画面の 85 % に来たとき 1 回。下へ出たら戻る。

**イラスト（yamabuki.css・yamabuki.js）**：各イラストは写真の箱（`.look__img`、`position: relative`）の中に absolute で置き、z 16（キャンバス 15 の上、メニュー 20 の下）。写真の 20 % が画面に入ると 1 回だけ `scale(0.4) rotate(−14deg)`・不透明度 0 から 0.8 秒 `cubic-bezier(0.3, 1.6, 0.5, 1)` で跳ねて現れる（IntersectionObserver）。その後は 6 秒の往復で `translateY(−4px → 5px) rotate(−2° → 2.5°)`、枝は 4.8 秒で −4° → 3°、垂れる蜜は 3.4 秒で `scaleY 1 → 1.07`、雫は 2.6 秒ごとに 16 px 落ちて消える、印の文字の輪は 24 秒で 1 回転。

**蜂（js/bee.js）**：自作の蜂の SVG、84×84 px、固定の層 z 25、`pointer-events: none`。マウスの最初の動きで現れ、目標 = カーソル + (−46, −40) px へ、ばね `k` 26・`c` 9（毎秒）で追う。横の速さが 24 px/秒を超えると、飛ぶ向きへ 0.15 秒で左右反転、上下の速さ × 0.03 度（±18°）傾く。マウスが 1.6 秒止まると 0.8 秒かけて、カーソルの 34 px 上を中心に `x = sin(a) × 70`、`y = sin(2a) × 22`（a は 3.2 秒で 1 周）の 8 の字へ移る。影は 46 px 下の 44×10 px のぼかした楕円で、上るほど小さく薄い。羽は 0.09 秒、体は 1.2 秒で 6 px 上下（CSS）。タッチの画面と動きを減らす設定では出さない。

**その他のホバー**：ロゴは六角形が 60° 回り、中の雫が `scale(1.12, 1.22)`（0.6 秒）。B03 は光がポインタを追い（liquid.js）、押すと `scale(.96)`。事実の行は上の線が `--honey-deep` に、本文が右へ 4 px（0.4 秒）。商品の「カートに入れる」は不透明度 0.8（0.3 秒）。

**何もしないとき**：画面にヒーローがある間は Ken Burns のため毎コマ描く。ヒーローが画面の外で、スクロールも糸も止まっている間は 0 コマ（描き直さない）。

## 5. 変えないもの：読み込みと軽さ

|  | LCP | CLS | TBT | 転送量 | Lighthouse |
|---|---|---|---|---|---|
| 元（参考） | — | — | — | — | — |
| 自前 | 6.3 s | 0 | 18282 ms | 1672 KB | 32 |

計測：lighthouse-mobile (local, simulated throttling)。元の行は、元サイトを計測できた場合だけ入る（meta.json の perf_original）。

1. 読み込み中は地の色の幕と、中央で伸び縮みする 100×1 px の線（`loaderAnim` 1.5 秒）。
2. js/index.js が `document.fonts.ready` → 写真 8 枚の `decode()` を待ち、キャンバスの最初の 1 コマを描いてから `body.loading` を外し、`html.ready` を付ける（`data-ready-marker="html.ready"`）。
3. 同梱：gsap.min.js 71 KB、ScrollTrigger 43 KB、ScrollSmoother 13 KB、SplitText 7 KB（GSAP 3.15）、自前のモジュール goo.js 40・index.js 23・strands.js 21・materials.js 10・letters.js 9・liquid.js 6・yamabuki.js 2 KB。写真 8 枚で 600 KB（ヒーロー 52 KB）、Host Grotesk 19 KB、CSS 計 22 KB。Google Fonts 2 書体。
4. 動きを減らす設定：ScrollSmoother・キャンバス・入場・Ken Burns なし。写真と見出しは HTML のまま、メニューは `#c8892c` の塗り＋影 `0 9px 21px rgb(80 55 23 / 14%)`。
5. WebGL2 が無いとき：4 と同じ見た目に、ヒーローの `<img>` の CSS の Ken Burns（36 秒）だけ。
6. 止めた時計（録画の `virtual-time.js`）では最初のコマの `gsap.ticker.deltaRatio(60)` と `smoother.getVelocity()` が数でない。index.js はこの 2 つを 0 として読む（`Number.isFinite`）。外すと糸の半径が NaN になり、1440×900 の画面全体が灰色 1 色になる。

## 6. 画面幅ごとの違い

区切りは `max-width: 53em`（848 px）。

| 要素 | 1440×900 | 390×844 |
|---|---|---|
| 品名 | 155.52 px（10.8vw） | 18vw = 70.2 px |
| 情報の塊の下端 | 下 30 | 下 150（メニューの上端から 60 上） |
| ヒーローの説明 | 26 px | 17.94 px（`clamp(16px, 4.6vw, 20px)`） |
| メニュー | 360×60、文字の間 30 | 315×60、文字の間 15 |
| 説明文 | 32 px、4 行 | 20 px、7 行 |
| 章の見出し | 299.52 px（20.8vw） | 96 px（最小値） |
| 写真の幅 `--look-w` | 518 px | 72vw = 281 px（左右の位置は `--x` −12vw・7vw） |
| Taste の 2 枚・商品 2 枚 | 518 px・420 px | 158 px ずつ 2 列 |
| 事実の行 | 210 幅で横 3 列 | 幅 100 %、縦 3 段 |
| ページの高さ | 5375 px | 4757 px |

## 7. やってはいけないこと

- 品名と章の見出しを日本語や明朝にしない、2 行の品名を 1 行にしない、行送り（0.85・0.833）と字間（−0.04 em・−0.05 em）を広げない。デモの大きな英字の塊がこの作品の顔で、見出しの字の脚が糸を引く。
- 写真の箱の位置（`.look--c` 中央・`--l` 左端・`--pr` 右半分・`look-pair` 両端）を変えない。どの写真もメニューに触れるように置いてある。触れない写真は糸を引かない。
- ヒーローの文字をメニューに重ねない。848 px 以下では塊を下 150 に上げる。
- メニューを CSS の背景や `backdrop-filter` で描き直さない。液体はキャンバスだけが描く。
- 写真の箱を CSS で動かさない（`transform`・`object-position` のアニメーション）。動きはキャンバスの zoom・focus（パララックスと Ken Burns）だけ。
- 液体の素材の値を 1 つだけ替えない（2.5 の組）。地の `--color-bg` を液体より明るくしない。
- ヒーローの写真を明るい写真にしない（左下 1/3 の明度 35 % 以下）。
- Ken Burns を速くしない（12 秒より短くしない）、zoom を 1.5 より大きくしない。糸を引く縁が写真の中身と一緒に暴れて見える。
- メニューのホバーの揺れ（`kick`）を切れたときの揺れより強くしない。
- index.js の `Number.isFinite` の守り 2 か所を外さない（5 章 6）。
- イラストを写真の箱の中に収めない（はみ出しがこの作品の遊び）。ただし写真の説明の字、メニュー、品名には重ねない。イラストを箱の外の要素に置かない（箱の位置がずれる原因になる）。`.goo-picture` 全体に `position: relative` を付けない（ヒーローの写真の `position: absolute` が消える）。
- 蜂をカーソルの真上に置かない（46 px と 40 px ずらす）。蜂を押せる要素にしない（`pointer-events: none`）。

## 8. 確認

1. 1440×900 の最初の画面：品名「Acacia / Honey」の左端 x = 20、上端 y = 415、高さ 264 px。メニューは 360×60、下から 30 px、横の中央。
2. 読み込みのあと 0.25 秒では品名の最初の 4〜5 字だけが見え、2.3 秒ですべてそろう。
3. 止まったまま 9 秒待つと、ヒーローの写真が少し大きくなり右へずれている。
4. ゆっくり下へスクロール：y = 90 を過ぎるとメニューから写真の下端へ琥珀色の糸が出て、y ≈ 300 で上から 2 割の所で切れ、跳ねずに戻る。
5. 章「Origin」の字の脚がメニューを通るとき、字ごとに細い糸が出て切れる（1440 で y ≈ 1000〜1250 のスクロール）。
6. メニューの字にマウスを載せると 2 px 浮き、下に雫が落ちて点になり、液体が一度揺れる。現在地の字の下には点が残る。
7. 390×844：品名 70 px、塊の下端がメニューの上端（y 754）より 60 px 以上上。写真は 281 px 幅。
8. 写真が画面に入ると、縁からはみ出したイラストが 0.8 秒で跳ねて現れる（hillside の右上の巣のかたまりは幅 23 %）。
9. マウスを動かすと蜂がカーソルの左上 46・40 px についてきて、止めて 1.6 秒すると 140×44 px の 8 の字を 3.2 秒で 1 周する。
10. 動きを減らす設定：メニューは #c8892c の塗りのカプセル、糸・入場・Ken Burns・イラストの動き・蜂なし。

## 付録 A：読み込んでいる書体

**Loaded**

| Source | Family | Weights / axes | URL |
|---|---|---|---|
| Google Fonts | Shippori Mincho B1 | wght@600;700 | https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;700&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap |
| Google Fonts | Zen Kaku Gothic New | wght@400;500;700 | https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@600;700&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap |
| @font-face | Host Grotesk | 300 800 | url(../fonts/HostGrotesk-Latin.woff2) format('woff2') |

**Used by font-family declarations** (count)

| Family | Declarations |
|---|---|
| Host Grotesk | 2 |
| Shippori Mincho B1 | 2 |

## 付録 B：色の全一覧

| Variable | Value | Defined on | Role |
|---|---|---|---|
| `--color-text` | `#503717` | :root | text |
| `--color-bg` | `#eaeaea` | :root | background |
| `--color-title` | `#000` | :root | text |
| `--color-link` | `#503717` | :root | text |
| `--color-link-hover` | `#000` | :root | text |
| `--color-menu` | `#f6f5f2` | :root | surface |
| `--color-menu-link` | `#503717` | :root | text |
| `--color-menu-link-hover` | `#000` | :root | text |
| `--color-menu` | `#c8892c` | [data-material='honey'] | surface |
| `--color-menu-link` | `#f6e2b8` | [data-material='honey'] | text |
| `--color-menu-link-hover` | `#fffaf0` | [data-material='honey'] | text |
| `--color-bg-top` | `#e0d1b1` | :root | background |
| `--color-bg` | `#c7a059` | :root | background |
| `--color-text` | `#1e1b16` | :root | text |
| `--color-muted` | `#40372a` | :root | text |
| `--color-title` | `#1e1b16` | :root | text |
| `--color-link` | `#1e1b16` | :root | text |
| `--color-link-hover` | `#000` | :root | text |
| `--color-rule` | `rgb(102 115 95 / 45%)` | :root | border |
| `--color-bg-top` | `#ead9b6` | :root | background |
| `--color-bg` | `#c99c4f` | :root | background |
| `--color-text` | `#24190b` | :root | text |
| `--color-muted` | `#40311b` | :root | text |
| `--color-link` | `#24190b` | :root | text |
| `--color-rule` | `rgb(74 58 34 / 38%)` | :root | border |
| `--honey-deep` | `#8a4f12` | :root | accent |
| `--btn-ink` | `#fff` | .hero__buy .btn-b03 | text |

**Literal colors in CSS** (count): `#000` ×12, `#fff` ×9, `#1e1b16` ×3, `#503717` ×3, `color-mix(in srgb, var(--btn-accent, #4338ca)` ×3, `#24190b` ×2, `rgba(255, 255, 255, .2)` ×2, `rgba(255, 255, 255, 0)` ×2, `#40311b` ×1, `#40372a` ×1, `#8a4f12` ×1, `#c7a059` ×1, `#c8892c` ×1, `#c99c4f` ×1, `#e0d1b1` ×1, `#ead9b6` ×1, `#eaeaea` ×1, `#f6e2b8` ×1, `#f6f5f2` ×1, `#fffaf0` ×1, `rgb(102 115 95 / 45%)` ×1, `rgb(255 214 140 / 70%)` ×1, `rgb(36 25 11 / 70%)` ×1, `rgb(74 58 34 / 38%)` ×1, `rgb(80 55 23 / 14%)` ×1, `rgba(0, 0, 0, .3)` ×1, `rgba(255, 255, 255, .05)` ×1, `rgba(255, 255, 255, .45)` ×1, `rgba(255, 255, 255, .55)` ×1, `rgba(255, 255, 255, .85)` ×1, `rgba(255, 255, 255, 0.7)` ×1, `rgba(4, 14, 28, .55)` ×1

## 付録 C：SVG

**brand__mark** (section: hero, viewBox `0 0 32 32`)

```svg
<svg class="brand__mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5 27.7 9.25v13.5L16 29.5 4.3 22.75V9.25Z" fill="none" stroke="currentColor" stroke-width="1.6"></path><path d="M16 9.5c2.6 3.4 4 6 4 8a4 4 0 0 1-8 0c0-2 1.4-4.6 4-8Z" fill="currentColor"></path></svg>
```

**svg-2** (section: origin, viewBox `0 0 120 112`)

```svg
<svg viewBox="0 0 120 112"><path d="M34 12L49.6 21.0L49.6 39.0L34 48L18.4 39.0L18.4 21.0Z" fill="#f5b301" stroke="#24190b" stroke-width="2.4" stroke-linejoin="round"></path><path d="M65.2 12L80.8 21.0L80.8 39.0L65.2 48L49.6 39.0L49.6 21.0Z" fill="#ffe6a3" stroke="#24190b" stroke-width="2.4" stroke-linejoin="round"></path><path d="M49.6 39L65.2 48.0L65.2 66.0L49.6 75L34.0 66.0L34.0 48.0Z" fill="#f5b301" stroke="#24190b" stroke-width="2.4" stroke-linejoin="round"></path><path d="M80.8 39L96.4 48.0L96.4 66.0L80.8 75L65.2 66.0L65.2 48.0Z" fill="none" stroke="#24190b" stroke-width="2.4" stroke-linejoin="round"></path><path d="M96.4 12L112.0 21.0L112.0 39.0L96.4 48L80.8 39.0L80.8 21.0Z" fill="#f5b301" stroke="#24190b" stroke-width="2.4" stroke-linejoin="round"></path><path d="M18.4 39L34.0 48.0L34.0 66.0L18.4 75L2.8 66.0L2.8 48.0Z" fill="none" stroke="#24190b" stroke-width="2.4" stroke-linejoin="round"></path><path d="M30 22 q4 -4 9 -3" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round" fill="none"></path><path d="M45 49 q4 -4 9 -3" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round" fill="none"></path><path class="deco-drop" d="M49.6 75 C 49.6 82, 44 88, 44 93 a5.6 5.6 0 0 0 11.2 0 C 55.2 88, 49.6 82, 49.6 75Z" fill="#f5b301" stroke="#24190b" stroke-width="2.2"></path></svg>
```

**svg-3** (section: origin, viewBox `0 0 170 110`)

```svg
<svg viewBox="0 0 170 110"><path d="M8 96C30 96 40 70 34 52S12 34 26 22 64 22 66 46 54 84 88 80 118 40 150 24" stroke="#24190b" stroke-width="2.2" stroke-dasharray="5 6" stroke-linecap="round" fill="none"></path><path d="M156 8L166.4 14.0L166.4 26.0L156 32L145.6 26.0L145.6 14.0Z" fill="#f5b301" stroke="#24190b" stroke-width="2.2"></path></svg>
```

**svg-4** (section: origin, viewBox `0 0 160 150`)

```svg
<svg viewBox="0 0 160 150"><path d="M154 8C128 30 106 50 86 72S48 114 24 140" stroke="#5b6b2f" stroke-width="3" fill="none" stroke-linecap="round"></path><ellipse cx="128" cy="30" rx="9" ry="4.2" transform="rotate(-20 128 30)" fill="#93a64c" stroke="#24190b" stroke-width="1.8"></ellipse><ellipse cx="136" cy="44" rx="9" ry="4.2" transform="rotate(30 136 44)" fill="#93a64c" stroke="#24190b" stroke-width="1.8"></ellipse><ellipse cx="110" cy="44" rx="9" ry="4.2" transform="rotate(-30 110 44)" fill="#93a64c" stroke="#24190b" stroke-width="1.8"></ellipse><ellipse cx="118" cy="58" rx="9" ry="4.2" transform="rotate(24 118 58)" fill="#93a64c" stroke="#24190b" stroke-width="1.8"></ellipse><ellipse cx="92" cy="60" rx="9" ry="4.2" transform="rotate(-34 92 60)" fill="#93a64c" stroke="#24190b" stroke-width="1.8"></ellipse><ellipse cx="100" cy="74" rx="9" ry="4.2" transform="rotate(20 100 74)" fill="#93a64c" stroke="#24190b" stroke-width="1.8"></ellipse><ellipse cx="74" cy="78" rx="9" ry="4.2" transform="rotate(-38 74 78)" fill="#93a64c" stroke="#24190b" stroke-width="1.8"></ellipse><path d="M60 92c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M64 101c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M60 110c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M64 119c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M60 128c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M38 110c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M42 119c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M38 128c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M42 137c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M82 80c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M86 89c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path><path d="M82 98c-5 0-7 6-3 8 4 2 9-1 8-5-1-3-3-3-5-3Z" fill="#fffaf0" stroke="#24190b" stroke-width="1.6" stroke-linejoin="round"></path></svg>
```

**svg-5** (section: taste, viewBox `0 0 200 92`)

```svg
<svg viewBox="0 0 200 92"><defs><linearGradient id="deco-honey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8c440"></stop><stop offset="1" stop-color="#e0940f"></stop></linearGradient></defs><path d="M0 0H200V10C190 10 184 14 182 26C180 44 176 62 168 64C160 66 156 54 156 40C156 24 150 16 138 15C124 14 122 26 120 36C118 50 112 58 106 56C100 54 100 44 98 30C96 18 88 12 76 13C62 14 62 30 60 48C58 70 52 86 42 86C32 86 30 72 30 56C30 34 24 16 12 12C6 10 2 10 0 10Z" fill="url(#deco-honey)" stroke="#24190b" stroke-width="2.2" stroke-linejoin="round"></path><path d="M14 22c4 6 6 16 6 26M150 30c2 4 3 9 3 14" stroke="#fffaf0" stroke-opacity=".75" stroke-width="2.6" stroke-linecap="round" fill="none"></path></svg>
```

**svg-6** (section: taste, viewBox `0 0 210 96`)

```svg
<svg viewBox="0 0 210 96"><path d="M74 40H196a8 8 0 0 1 0 16H74Z" fill="#c98a4b" stroke="#24190b" stroke-width="2.4" stroke-linejoin="round"></path><ellipse cx="44" cy="48" rx="34" ry="27" fill="#dca061" stroke="#24190b" stroke-width="2.4"></ellipse><g stroke="#24190b" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M24 26c-5 14-5 30 0 44"></path><path d="M38 22c-4 17-4 35 0 52"></path><path d="M52 22c4 17 4 35 0 52"></path><path d="M66 27c4 14 4 28 0 42"></path></g><path d="M12 54C14 70 30 76 44 76S74 70 77 54C70 62 58 66 44 66S18 62 12 54Z" fill="#f5b301" fill-opacity=".9" stroke="#24190b" stroke-width="2.2"></path><path class="deco-drop" d="M40 74C40 82 34 86 34 91a6 6 0 0 0 12 0C46 86 40 82 40 74Z" fill="#f5b301" stroke="#24190b" stroke-width="2.2"></path><path d="M90 45h70" stroke="#fffaf0" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"></path></svg>
```

**svg-7** (section: order, viewBox `0 0 120 120`)

```svg
<svg viewBox="0 0 120 120"><path d="M60 6L106.8 33.0L106.8 87.0L60 114L13.2 87.0L13.2 33.0Z" fill="#24190b"></path><path d="M60 15L99.0 37.5L99.0 82.5L60 105L21.0 82.5L21.0 37.5Z" fill="none" stroke="#f5c451" stroke-width="1.8" stroke-dasharray="4 4"></path><text x="60" y="58" text-anchor="middle" font-family="Zen Kaku Gothic New, sans-serif" font-weight="700" font-size="21" fill="#f5c451">非加熱</text><text x="60" y="78" text-anchor="middle" font-family="Host Grotesk, sans-serif" font-weight="600" font-size="11" letter-spacing="2.4" fill="#fffaf0">RAW HONEY</text></svg>
```

**svg-8** (section: order, viewBox `0 0 140 140`)

```svg
<svg viewBox="0 0 140 140"><defs><path id="deco-ring" d="M70 70m-50 0a50 50 0 1 1 100 0a50 50 0 1 1-100 0"></path></defs><circle cx="70" cy="70" r="66" fill="#f5b301" stroke="#24190b" stroke-width="2.4"></circle><circle cx="70" cy="70" r="38" fill="none" stroke="#24190b" stroke-width="1.6"></circle><g class="deco-spin"><text font-family="Host Grotesk, sans-serif" font-weight="600" font-size="11.5" letter-spacing="2.2" fill="#24190b"><textPath href="#deco-ring">ACACIA HONEY · INA VALLEY · 2026 · YAMABUKI ·</textPath></text></g><text x="70" y="76" text-anchor="middle" font-family="Host Grotesk, sans-serif" font-weight="600" font-size="22" fill="#24190b">500g</text></svg>
```

**svg-9** (section: —, viewBox `0 0 120 120`)

```svg
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="yb-bee-clip"><ellipse cx="66" cy="68" rx="30" ry="22"></ellipse></clipPath></defs><g class="bee-bob"><path class="bee-wing back" d="M70 50 C 62 26, 84 14, 92 26 C 98 36, 86 48, 70 50 Z" fill="#fffbea" fill-opacity=".8" stroke="#1c1606" stroke-width="2.2" stroke-linejoin="round"></path><g stroke="#1c1606" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M54 88 l-3 9"></path><path d="M66 90 l0 9"></path><path d="M78 88 l3 8"></path></g><path d="M95 64 L108 70 L95 75 Z" fill="#1c1606"></path><ellipse cx="66" cy="68" rx="30" ry="22" fill="#f5b301"></ellipse><g clip-path="url(#yb-bee-clip)" fill="#1c1606"><rect x="56" y="40" width="9" height="60" transform="rotate(8 60 68)"></rect><rect x="74" y="40" width="9" height="60" transform="rotate(8 78 68)"></rect><rect x="90" y="40" width="12" height="60" transform="rotate(8 96 68)"></rect></g><ellipse cx="66" cy="68" rx="30" ry="22" fill="none" stroke="#1c1606" stroke-width="2.6"></ellipse><ellipse cx="58" cy="61" rx="9" ry="4" fill="#fff" fill-opacity=".45"></ellipse><circle cx="34" cy="62" r="16" fill="#2a2110" stroke="#1c1606" stroke-width="2.6"></circle><circle cx="28" cy="58" r="5.5" fill="#fff"></circle><circle cx="27" cy="58.5" r="2.6" fill="#1c1606"></circle><path d="M26 70 q4 3 8 0" stroke="#f5b301" stroke-width="2" fill="none" stroke-linecap="round"></path><g stroke="#1c1606" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M30 47 C 26 38, 20 34, 14 34"></path><path d="M38 47 C 38 37, 34 30, 28 27"></path></g><circle cx="14" cy="34" r="3" fill="#1c1606"></circle><circle cx="28" cy="27" r="3" fill="#1c1606"></circle><path class="bee-wing" d="M60 48 C 46 28, 60 10, 72 18 C 82 26, 76 44, 60 48 Z" fill="#fffbea" fill-opacity=".9" stroke="#1c1606" stroke-width="2.4" stroke-linejoin="round"></path></g></svg>
```
