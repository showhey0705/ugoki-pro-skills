# Ugoki Pro Skills

日本語で読みやすい、動きのある Web ページを Claude と作るためのスキル集です。動くことを確かめたコードから始めるので、作り直しが少なくて済みます。

[English](README.en.md)

| | |
|---|---|
| ![鯉がカーソルを追って、大きな文字の上を泳ぐページ](docs/koi-craft.webp) | ![同じコードから作った「夜の金魚展」](docs/kingyo.webp) |
| 入っている見本 `koi-craft` | 同じコードを「夜の金魚展」に作り変えたもの |
| ![はちみつのページ。液体のメニューが写真から糸を引く](docs/gooey-sticky-menu-hero.webp) | ![同じコードから作った梅シロップのページ](docs/ume.webp) |
| 入っている見本 `gooey-sticky-menu-hero` | 同じコードを梅シロップの店に作り変えたもの |

## 入れ方

**Claude Code**

```
/plugin marketplace add showhey0705/ugoki-pro-skills
/plugin install ugoki-pro@ugoki-pro
```

**claude.ai（ブラウザ・デスクトップ）**：[Releases](../../releases) から `ugoki-pro-lp.zip` などを取り、設定のスキルの画面でアップロードします。

**更新を受け取る**：自動更新は初めはオフです。Claude Code で `/plugin` を開き、Marketplaces の ugoki-pro で自動更新をオンにします。手で更新するなら `/plugin marketplace update ugoki-pro` です。zip で入れた人は、新しい Release の zip を入れ直します。

**ほかの AI エージェント**：`plugins/ugoki-pro/skills/` の中のフォルダを、そのエージェントのスキルの置き場へ写します。中身は Markdown と普通の HTML / CSS / JS です。

## 使い方

入れたら、ふつうの言葉で頼みます。

- 「陶芸教室のホームページを作って。体験の予約につなげたい」
- 「koi-craft を使って、旅館の 1 枚ページにして」
- 「このサイトの“ご利用の流れ”に、カードが重なる動きを足して」
- 「見出しの改行がおかしい。日本語の文字組みを整えて」

## 3 つのスキル

| スキル | すること |
|---|---|
| `ugoki-pro-lp` | 見本を 1 つ選び、コードを写してから、あなたの店や会社のページに変える |
| `ugoki-pro-motion` | 今あるサイトに、動く部品を 1 つ足す |
| `ugoki-pro-nihongo` | 日本語の行間・改行・字間を直し、重い日本語フォントを使う字だけに絞る。どのページにも使える |

## Ugoki Pro の MCP をつなぐ（なくても使えます）

Claude Code で入れると、Ugoki Pro の MCP も一緒に入ります。`/mcp` で ugoki-pro を選んでログインすると、入っている 7 本のほかに、サイトの作品を業種や動きで探して使えます。claude.ai では、設定のコネクタに URL を足します（[つなぎ方](https://ugoki.pro/mcp/)）。

- 検索と「1 ページ分の構成の提案」は無料です。
- 作品のコードやプロンプトを取り出すには会員の購読が要ります。無料サンプルは、ログインだけで取り出せます。

## 入っている作品

| 作品 | 種類 | 動き |
|---|---|---|
| ![](docs/koi-craft.webp) | `koi-craft`<br>1 画面のページ | 鯉がカーソルを追って泳ぐ。ボタンでページが畳まれる |
| ![](docs/gooey-sticky-menu-hero.webp) | `gooey-sticky-menu-hero`<br>商品の LP | 液体のメニューが、写真や見出しから糸を引く |
| ![](docs/tide-line.webp) | `tide-line`<br>教室の LP | せり上がる題字、横に流れるカード、1 語ずつ灯る言葉 |
| ![](docs/sticky-card-stack.webp) | `sticky-card-stack`<br>部品 | スクロールでカードが重なる。ライブラリなし |
| ![](docs/fluid-cursor-trail.webp) | `fluid-cursor-trail`<br>部品 | カーソルの跡が墨になって広がる |
| ![](docs/holo-balloon-cta.webp) | `holo-balloon-cta`<br>部品 | 風船が落ちてふくらみ、申し込みボタンになる |
| ![](docs/text-character-animations.webp) | `text-character-animations`<br>部品 | 1 文字ずつ現れる文字の動き 19 種 |

作品ごとに 3 つ入っています。

- `src/`：そのまま動くコードと素材
- `design.md`：変えてよい所、変えると崩れる所、確かめ方
- `prompt.md`：ゼロから作り直すためのプロンプト（英語）

## 確かめる道具

どのスキルにも `scripts/check.mjs` が付いています。PC・スマホ・「動きを減らす」設定の 3 通りでページを開き、画像を撮って、エラー、読めないファイル、横のはみ出し、1〜2 文字だけ残った見出しの行、詰まった行間などを挙げます。Claude は渡す前にこれを使います。

```bash
npm i -D playwright && npx playwright install chromium
node check.mjs ./my-site
```

## 知っておいてほしいこと

- `tide-line` の写真と動画は仮の絵です。本物に差し替えて使ってください。
- `koi-craft`・`fluid-cursor-trail`・`holo-balloon-cta` は WebGL を使います。GPU の無い環境では軽い表示に切り替わります。
- フォントは Google Fonts から読みます。ほかの素材は外に頼らず、このリポジトリの中にあります。

## ライセンス

スキルの手順とスクリプトは MIT です。作品（`works/`）は、自分のサイトにも依頼された仕事にも無料で使えます。作品そのものを素材集やテンプレート集として配り直すこと、売ることはできません。くわしくは [LICENSE](LICENSE) と [THIRD-PARTY.md](THIRD-PARTY.md)。

ほかの作品は [Ugoki Pro のサイト](https://ugoki.pro/?utm_source=github&utm_medium=readme&utm_campaign=ugoki-pro-skills) で動くところを見られます（有料の会員は準備中です）。
