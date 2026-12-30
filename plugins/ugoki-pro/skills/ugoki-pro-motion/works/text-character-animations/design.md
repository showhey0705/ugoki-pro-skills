# うきぐもFM — Text Character Animations — design.md

> 2 章 = 変えてよいもの / 3〜5 章 = 変えないもの（芯）。数字は実測。


## 1. 筋書き

黒い地に、番号つきの 19 のセクション（No.01〜No.19、`data-section="tc-01"`〜`"tc-19"`）が縦に並び、各セクションの小さな文（5 行）と大きな文（1〜2 行）が、画面の 80% の高さを越えたときに 1 文字ずつ現れる。現れ方は番号ごとに違い（打ち込み、打ち間違いの直し、電報、レンズ、上書き、予測入力、複数カーソル、なぞり入力、数字キー、検索、共同編集、字幕、音声、速読、読み上げ枠、WebGL の 4 種）、最後はどれも普通の文字で止まる。「もう一度」ボタンか文のクリックで再生し直し、操作がないうちは終わって 1.6 秒後にもう一度流れる。

以下の 3〜5 章の値はそのまま再現し、2 章の値だけを差し替える。

## 2. 変えてよいもの

### 2.1 色

| Token | Value | Role | Literal uses in CSS |
|---|---|---|---|
| `--color-bg` | `#0b0b0b` | background | 1 |
| `--color-text` | `rgb(255 255 255 / 50%)` | muted text | 1 |
| `--color-strong` | `rgb(255 255 255 / 88%)` | text | 1 |
| `--color-guess` | `rgb(255 255 255 / 40%)` | guess text | 1 |
| `--color-accent` | `#ee4b2b` | accent | 1 |
| `--color-line` | `rgb(255 255 255 / 12%)` | divider | 1 |
| `--color-link` | `rgb(255 255 255 / 70%)` | link | 1 |
| `--color-link-hover` | `#fff` | link hover | 1 |
| `--color-person-1` | `#ff5d8f` | writer 1 | 1 |
| `--color-person-2` | `#4aa3ff` | writer 2 | 1 |
| `--color-person-3` | `#ffb020` | writer 3 | 1 |

- `--color-bg`（#0b0b0b）：地。No.09 の反転表示と No.10 の光る字の文字色にも使う。差し替えるときは、文字（`--color-strong`）との明度差を 12:1 以上に保つ。
- `--color-strong`（白 88%）：動く文の色。WebGL の 4 種はこの色を毎回読んで描くので、ここだけ変えれば全番号の文字色が変わる。
- `--color-text`（白 50%）：説明文と、No.05 の上書きされる古い文。
- `--color-guess`（白 40%）：No.01 の先走る文字、No.06 の候補。`--color-strong` より明らかに暗いこと。
- `--color-accent`（#ee4b2b）：番号「No.01」、カーソル、レンズの中の文字、なぞりの軌跡、検索の光、波形の棒、読み上げ枠、No.14 の印の字、No.02 の直した字。地の上で 4.5:1 以上の 1 色にする。
- `--color-person-1〜3`（#ff5d8f・#4aa3ff・#ffb020）：No.11 の 3 人の色。3 色は色相を 90° 以上離す。
- `--color-line`（白 12%）：セクションの境目の 1 px の線。`--color-link` / `--color-link-hover`（白 70% / #fff）：「もう一度」。

### 2.2 書体

| Family | Weights / axes | Declarations |
|---|---|---|
| Host Grotesk | wght@300;400 | 2 |
| Plus Jakarta Sans | wght@400;500 | 1 |
| Zen Kaku Gothic New | wght@400;500 | 0 |

- Host Grotesk 300：番号「No.01」と大きな文。字間 −0.03em。差し替えるなら、細め（300）の幅のふつうなグロテスク。
- Plus Jakarta Sans 400／500：小さな文の英字・数字と、見出しの英語名（500）。
- Zen Kaku Gothic New 400：小さな文と説明の日本語。`--font` の 2 番目に置き、かなと漢字だけがこれで出る。日本語の候補は Noto Sans JP 400、IBM Plex Sans JP 400。
- 3 つとも Google Fonts から `media="print" onload` で後から読む。効果は文字の位置と形を測るので、main.js が `document.fonts.load()` でその段の書体と文字が届くのを待ってから分割する（最長 3 秒）。

### 2.3 文言

| # | Section | Element | Text |
|---|---|---|---|
| 1 | — | h1 | うきぐもFM の一日：一文字ずつ現れる文字の動き 19 種 |
| 2 | tc__head | p | No.01 |
| 3 | tc__head | h2 | Cursor Scramble |
| 4 | tc__head | p | 四角いカーソルが一行ずつ打ち込む。カーソルの先を薄いでたらめな文字が走り、通ったあとの文字が明るくなる。元の着想は SQNCR（halfof8）のヘルプ画面。 |
| 5 | tc__head | button | もう一度 |
| 6 | tc-01 | p | 05:30、局の鍵を開ける。 |
| 7 | tc-01 | p | 機材の電源を順に入れて、 |
| 8 | tc-01 | p | スタジオの窓を少しだけ開ける。 |
| 9 | tc-01 | p | 坂の下から、新聞配達のバイクの音。 |
| 10 | tc-01 | p | 今日の一曲目は、もう決めてある。 |
| 11 | tc-01 | p | ON AIR |
| 12 | tc__head | p | No.02 |
| 13 | tc__head | h2 | Proofread |
| 14 | tc__head | p | 打ち間違いを含んだまま速く書き、カーソルが戻って一つずつ直す。入れ替わった字は場所を交換し、抜けた字は割り込み、重なった字は片方に吸い込まれる。 |
| 15 | tc__head | button | もう一度 |
| 16 | tc-02 | p | 06:10、朝の原稿に目を通す。 |
| 17 | tc-02 | p | 天気、道路の工事、図書館の休館日。 |
| 18 | tc-02 | p | 読み間違えそうな地名には、 |
| 19 | tc-02 | p | 鉛筆でふりがなを振っておく。 |
| 20 | tc-02 | p | 声に出して、もう一度だけ読む。 |
| 21 | tc-02 | p | FIRST DRAFT |
| 22 | tc__head | p | No.03 |
| 23 | tc__head | h2 | Telegram |
| 24 | tc__head | p | 中身の言葉だけが電報のように詰まって先に出る。そのあと助詞や小さな言葉がすき間に入り、句読点が最後に落ちる。 |
| 25 | tc__head | button | もう一度 |
| 26 | tc-03 | p | 07:00、 |
| 27 | tc-03 | p | 朝 |
| 28 | tc-03 | p | の |
| 29 | tc-03 | p | 番組 |
| 30 | tc-03 | p | が |
| 31 | tc-03 | p | 始まる。 |
| 32 | tc-03 | p | 今日 |
| 33 | tc-03 | p | の |
| 34 | tc-03 | p | 天気 |
| 35 | tc-03 | p | は |
| 36 | tc-03 | p | 晴れ、 |
| 37 | tc-03 | p | 午後 |
| 38 | tc-03 | p | から |
| 39 | tc-03 | p | 風 |
| 40 | tc-03 | p | が |
| 41 | tc-03 | p | 強い。 |
| 42 | tc-03 | p | 坂 |
| 43 | tc-03 | p | の |
| 44 | tc-03 | p | 上 |
| 45 | tc-03 | p | の |
| 46 | tc-03 | p | 中学校 |
| 47 | tc-03 | p | は |
| 48 | tc-03 | p | 遠足 |
| 49 | tc-03 | p | で、 |
| 50 | tc-03 | p | バス |
| 51 | tc-03 | p | は |
| 52 | tc-03 | p | 八時 |
| 53 | tc-03 | p | に |
| 54 | tc-03 | p | 出る |
| 55 | tc-03 | p | そう |
| 56 | tc-03 | p | だ。 |
| 57 | tc-03 | p | お弁当 |
| 58 | tc-03 | p | の |
| 59 | tc-03 | p | 日 |
| 60 | tc-03 | p | に |
| 61 | tc-03 | p | 雨 |
| 62 | tc-03 | p | が |
| 63 | tc-03 | p | 降らない |
| 64 | tc-03 | p | と |
| 65 | tc-03 | p | いい。 |
| 66 | tc-03 | p | WIND BY NOON |
| 67 | tc__head | p | No.04 |
| 68 | tc__head | h2 | Loupe |
| 69 | tc__head | p | 見えないレンズが行をなぞる。レンズの中の文字は大きく膨らんで色がつき、通り過ぎると元の大きさと色に戻る。 |
| 70 | tc__head | button | もう一度 |
| 71 | tc-04 | p | 08:30、商店街の今日のお知らせ。 |
| 72 | tc-04 | p | 八百屋さんに、新玉ねぎが入りました。 |
| 73 | tc-04 | p | パン屋さんは、十時から焼きたて。 |
| 74 | tc-04 | p | 金物屋さんは、改装のため |
| 75 | tc-04 | p | 今週いっぱいお休みです。 |
| 76 | tc-04 | p | SHOP NEWS |
| 77 | tc__head | p | No.05 |
| 78 | tc__head | h2 | Overtype |
| 79 | tc__head | p | 上書きモードで、前の文の上に新しい文を打つ。カーソルが通った古い文字は、傾きながら下へ落ちて消える。 |
| 80 | tc__head | button | もう一度 |
| 81 | tc-05 | p | 12:00、お昼のリクエストの時間。 |
| 82 | tc-05 | p | はがきが二枚、メールが十一通。 |
| 83 | tc-05 | p | いちばん多かったのは、 |
| 84 | tc-05 | p | 去年の夏祭りで流れた曲。 |
| 85 | tc-05 | p | 三年続けて、同じ曲が一位です。 |
| 86 | tc-05 | p | LUNCH HOUR |
| 87 | tc__head | p | No.06 |
| 88 | tc__head | h2 | Autocomplete |
| 89 | tc__head | p | 予測入力のように、薄い候補の言葉が先に出て、打つたびに変わる。候補が合うと、その語の残りが一気に埋まる。 |
| 90 | tc__head | span | 英語の辞書で候補を出すので、文は英語。 |
| 91 | tc__head | button | もう一度 |
| 92 | tc-06 | p | 13:30. A listener writes in about her garden, |
| 93 | tc-06 | p | the tomatoes she grew from seed this year, |
| 94 | tc-06 | p | and asks for a song for her mother, |
| 95 | tc-06 | p | who taught her how to grow them. |
| 96 | tc-06 | p | We play it right after the news. |
| 97 | tc-06 | p | NEXT SONG |
| 98 | tc__head | p | No.07 |
| 99 | tc__head | h2 | Multi-cursor |
| 100 | tc__head | p | 語の頭すべてに順にカーソルが立ち、同じキー入力で全部のカーソルが同時に、それぞれの語を打つ。 |
| 101 | tc__head | button | もう一度 |
| 102 | tc-07 | p | 14:00、 |
| 103 | tc-07 | p | 夏祭りの |
| 104 | tc-07 | p | 打ち合わせ。 |
| 105 | tc-07 | p | スタジオに |
| 106 | tc-07 | p | 五人が |
| 107 | tc-07 | p | 集まって、 |
| 108 | tc-07 | p | みんな |
| 109 | tc-07 | p | 同時に |
| 110 | tc-07 | p | 話しはじめる。 |
| 111 | tc-07 | p | 提灯の |
| 112 | tc-07 | p | 数、 |
| 113 | tc-07 | p | 雨の |
| 114 | tc-07 | p | 日の |
| 115 | tc-07 | p | 場所、 |
| 116 | tc-07 | p | かき氷の |
| 117 | tc-07 | p | 値段は、 |
| 118 | tc-07 | p | 去年と |
| 119 | tc-07 | p | 同じ。 |
| 120 | tc-07 | p | FIVE VOICES |
| 121 | tc__head | p | No.08 |
| 122 | tc__head | h2 | Swipe |
| 123 | tc__head | p | スマートフォンのなぞり入力のように、一語を一筆で書く。軌跡は各文字のキーの段の高さで上下し、指を離すと語がはっきり出る。 |
| 124 | tc__head | span | 英字キーボードの段を使うので、文は英語。 |
| 125 | tc__head | button | もう一度 |
| 126 | tc-08 | p | 15:10. A message comes in from the hill road: |
| 127 | tc-08 | p | a tree is down across both lanes, |
| 128 | tc-08 | p | please tell the school bus to go round |
| 129 | tc-08 | p | by the river and the old bridge. |
| 130 | tc-08 | p | We read it out before the next song. |
| 131 | tc-08 | p | GO ROUND |
| 132 | tc__head | p | No.09 |
| 133 | tc__head | h2 | T9 |
| 134 | tc__head | p | 数字キーの携帯電話の予測入力。打っている語は白黒反転で出て、キーを押すたびにいちばんありそうな語に変わり、違えば次の候補へ送る。 |
| 135 | tc__head | span | 英字の数字キー配列を使うので、文は英語。 |
| 136 | tc__head | button | もう一度 |
| 137 | tc-09 | p | 16:20. Mr Oda sends his usual text |
| 138 | tc-09 | p | from his old phone with number keys: |
| 139 | tc-09 | p | home soon, rice is on, the cat is fed. |
| 140 | tc-09 | p | He means it for his wife. |
| 141 | tc-09 | p | It comes to the station again. |
| 142 | tc-09 | p | RICE IS ON |
| 143 | tc__head | p | No.10 |
| 144 | tc__head | h2 | Find All |
| 145 | tc__head | p | 検索の「すべて一致」のように、同じ文字のある場所が一度に光る。多く出てくる文字から順に、だんだん速く埋まっていく。 |
| 146 | tc__head | button | もう一度 |
| 147 | tc-10 | p | 17:00、落とし物のお知らせです。 |
| 148 | tc-10 | p | 青い傘が一本、図書館の前に。 |
| 149 | tc-10 | p | 鍵が一つ、赤い鈴がついています。 |
| 150 | tc-10 | p | 黒い手袋が片方、バス停のベンチに。 |
| 151 | tc-10 | p | お心当たりの方は、局までどうぞ。 |
| 152 | tc-10 | p | LOST AND FOUND |
| 153 | tc__head | p | No.11 |
| 154 | tc__head | h2 | Collaborators |
| 155 | tc__head | p | 共同編集のように、三人がそれぞれの色のカーソルで同時に別の行を書く。書いたばかりの字は書いた人の色で、少しして文字の色に戻る。 |
| 156 | tc__head | button | もう一度 |
| 157 | tc-11 | p | 18:00、夕方の番組の台本を、 |
| 158 | tc-11 | p | 三人で一つのファイルに書く。 |
| 159 | tc-11 | p | 天気はわたし、交通情報は佐伯さん、 |
| 160 | tc-11 | p | お便りの紹介は局長が書く。 |
| 161 | tc-11 | p | 最後の一行は、毎日じゃんけんで決める。 |
| 162 | tc-11 | p | THREE HANDS |
| 163 | tc__head | p | No.12 |
| 164 | tc__head | h2 | Live Captions |
| 165 | tc__head | p | テレビの生字幕のように、一、二語ずつまとめて出る。新しい行はいつもいちばん下に書かれ、上の行が一段ずつ繰り上がる。 |
| 166 | tc__head | button | もう一度 |
| 167 | tc-12 | p | 19:00、 |
| 168 | tc-12 | p | 商店街の |
| 169 | tc-12 | p | 会議を |
| 170 | tc-12 | p | 中継する。 |
| 171 | tc-12 | p | 耳の |
| 172 | tc-12 | p | 聞こえにくい |
| 173 | tc-12 | p | 人の |
| 174 | tc-12 | p | ために、 |
| 175 | tc-12 | p | 話した |
| 176 | tc-12 | p | 言葉を、 |
| 177 | tc-12 | p | そのまま |
| 178 | tc-12 | p | 字幕に |
| 179 | tc-12 | p | する。 |
| 180 | tc-12 | p | 打つのは、 |
| 181 | tc-12 | p | 隣の |
| 182 | tc-12 | p | 席の |
| 183 | tc-12 | p | 学生さん。 |
| 184 | tc-12 | p | 局の |
| 185 | tc-12 | p | 誰よりも、 |
| 186 | tc-12 | p | 指が |
| 187 | tc-12 | p | 速い。 |
| 188 | tc-12 | p | EVERY WORD |
| 189 | tc-12 | p | ON SCREEN |
| 190 | tc__head | p | No.13 |
| 191 | tc__head | h2 | Voice Note |
| 192 | tc__head | p | 音声メッセージの文字起こしのように、行の先で波形が伸び、数文字遅れて、波形の棒が一本ずつ文字に変わる。 |
| 193 | tc__head | button | もう一度 |
| 194 | tc-13 | p | 20:00、留守番電話を聞きなおす。 |
| 195 | tc-13 | p | 一件目は、明日の朝市の場所の変更。 |
| 196 | tc-13 | p | 二件目は、ほとんど風の音だった。 |
| 197 | tc-13 | p | 三件目は、山の上の小屋から。 |
| 198 | tc-13 | p | 「星がよく見えます」とだけ。 |
| 199 | tc-13 | p | VOICE MAIL |
| 200 | tc__head | p | No.14 |
| 201 | tc__head | h2 | Speed Reader |
| 202 | tc__head | p | 速読アプリのように、語が行の右の一点に一つずつ出る。色のついた一文字をその点にそろえて一瞬止まり、自分の位置へ飛んでいく。 |
| 203 | tc__head | button | もう一度 |
| 204 | tc-14 | p | 21:00、 |
| 205 | tc-14 | p | 明日の |
| 206 | tc-14 | p | 番組表を |
| 207 | tc-14 | p | 読み上げる。 |
| 208 | tc-14 | p | 六時に |
| 209 | tc-14 | p | 天気、 |
| 210 | tc-14 | p | 七時に |
| 211 | tc-14 | p | 朝の |
| 212 | tc-14 | p | 番組、 |
| 213 | tc-14 | p | 九時から |
| 214 | tc-14 | p | 商店街の |
| 215 | tc-14 | p | お知らせ、 |
| 216 | tc-14 | p | お昼は |
| 217 | tc-14 | p | リクエストの |
| 218 | tc-14 | p | 時間。 |
| 219 | tc-14 | p | 一日の |
| 220 | tc-14 | p | 流れを、 |
| 221 | tc-14 | p | 三十秒で。 |
| 222 | tc-14 | p | FAST FORWARD |
| 223 | tc__head | p | No.15 |
| 224 | tc__head | h2 | Screen Reader |
| 225 | tc__head | p | 読み上げソフトの枠が一語ずつ進む。枠は語の幅に合わせて伸び縮みし、着いた語の文字を左から出していく。 |
| 226 | tc__head | button | もう一度 |
| 227 | tc-15 | p | 21:30、 |
| 228 | tc-15 | p | 局の |
| 229 | tc-15 | p | サイトを |
| 230 | tc-15 | p | 更新する。 |
| 231 | tc-15 | p | 番組表を |
| 232 | tc-15 | p | 読み上げソフトで |
| 233 | tc-15 | p | 確かめると、 |
| 234 | tc-15 | p | 一語ずつ、 |
| 235 | tc-15 | p | ゆっくり |
| 236 | tc-15 | p | 読んでくれる。 |
| 237 | tc-15 | p | 表の |
| 238 | tc-15 | p | 見出しが |
| 239 | tc-15 | p | 抜けているのが |
| 240 | tc-15 | p | 音で |
| 241 | tc-15 | p | 聞くと、 |
| 242 | tc-15 | p | すぐに |
| 243 | tc-15 | p | わかる。 |
| 244 | tc-15 | p | READ ALOUD |
| 245 | tc__head | p | No.16 |
| 246 | tc__head | h2 | Filament |
| 247 | tc__head | p | WebGL。電球のフィラメントのように、文字が暗い赤から橙、白へと熱を帯びて光り、冷めて文字の色に戻る。 |
| 248 | tc__head | button | もう一度 |
| 249 | tc-16 | p | 22:00、夜の番組の時間。 |
| 250 | tc-16 | p | スタジオの明かりを半分にして、 |
| 251 | tc-16 | p | ON AIR のランプだけを残す。 |
| 252 | tc-16 | p | 窓の外では、坂の街灯が |
| 253 | tc-16 | p | 下から順に灯っていく。 |
| 254 | tc-16 | p | STREETLIGHTS |
| 255 | tc__head | p | No.17 |
| 256 | tc__head | h2 | Photocopy |
| 257 | tc__head | p | WebGL。コピーを重ねて太り、欠けた文字が、一段ずつきれいな写しに戻っていく。 |
| 258 | tc__head | button | もう一度 |
| 259 | tc-17 | p | 23:00、古い番組表が出てくる。 |
| 260 | tc-17 | p | 何度もコピーを重ねた紙で、 |
| 261 | tc-17 | p | 文字はかすれて、ところどころ欠けている。 |
| 262 | tc-17 | p | 三十年前の、開局の日のもの。 |
| 263 | tc-17 | p | きれいに打ち直して、壁に貼る。 |
| 264 | tc-17 | p | DAY ONE |
| 265 | tc__head | p | No.18 |
| 266 | tc__head | h2 | Photon |
| 267 | tc__head | p | WebGL。暗いところで撮った写真のように、まずノイズの粒が出て、その中から文字が浮かび上がる。 |
| 268 | tc__head | button | もう一度 |
| 269 | tc-18 | p | 00:30、放送を終えて屋上に出る。 |
| 270 | tc-18 | p | 空の写真を撮ってみたけれど、 |
| 271 | tc-18 | p | 写ったのは、ざらざらの暗さだけ。 |
| 272 | tc-18 | p | それでも、山の小屋に送っておく。 |
| 273 | tc-18 | p | 少しして、星の写真が一枚届く。 |
| 274 | tc-18 | p | DARK SKY |
| 275 | tc__head | p | No.19 |
| 276 | tc__head | h2 | Caustics |
| 277 | tc__head | p | WebGL。水面を通った光のゆらぎとして文字が現れ、水が静まると、くっきりした文字に集まる。 |
| 278 | tc__head | button | もう一度 |
| 279 | tc-19 | p | 02:00、送信所の点検の日。 |
| 280 | tc-19 | p | 貯水槽をのぞくと、 |
| 281 | tc-19 | p | 懐中電灯の光が水にゆれて、 |
| 282 | tc-19 | p | 底に細い光の網ができる。 |
| 283 | tc-19 | p | 水が静まると、網もほどける。 |
| 284 | tc-19 | p | STILL WATER |

- 小さな文：1 行 20 字以内（日本語）、45 字以内（英語）で 5 行。390 幅では 15 px、1 行 24 字で折り返す。行は `<p data-line>` 1 つずつ。
- 大きな文：英語の大文字 1〜3 語、14 字以内。No.12 だけ 2 行。390 幅で 44 px なので 13 字を越えると折り返す。
- No.05 の各行の `data-from` は、ひとつ前（No.04）の同じ行の文。上書きされる古い文で、新しい文より長くてよい。
- 日本語で語の区切りを使う番号（No.03・07・12・14・15）は、語の間に `<wbr>` を入れる。No.03 は助詞（の・は・が・を・に・で・と・から・だ）も 1 語として区切る。`<wbr>` がない行は `Intl.Segmenter` で区切られる。
- 番号の見出し：「No.」＋ 2 桁、英語名（デモと同じ名前）、日本語の説明 1〜2 文（70 字以内）、ボタン「もう一度」。

### 2.4 素材

_(none found in src/)_

Used in: —

画像・動画は使っていない。地のざらつきは CSS の中の SVG（feTurbulence、256 px の繰り返し、不透明度 0.3）、光は 2 つの放射グラデーション。差し替える素材はない。

### 2.5 名札つきの値

| 名札 | 場所 | 意味 | 既定 | 変えてよい範囲 |
|---|---|---|---|---|
| `IDLE_GAP` | main.js | 終わってから、操作のないときにもう一度流すまで | 1600 ms | 800〜4000 |
| `NEAR` | main.js | セクションの部品を読み込む先読みの幅 | `150% 0px` | 100〜250% |
| `PLAY_ZONE` | main.js | 再生が始まる線（画面の下から 20%） | `0px 0px -20% 0px` | −10〜−35% |
| `--color-accent` | index.html | 強調の 1 色 | #ee4b2b | 地で 4.5:1 以上 |
| `settings`（各 tc/NN-*.js の先頭） | 各番号 | 秒数・数（4 章の各節） | 4 章の値 | 0.5〜2 倍 |
| `settings`（tc/gl-text.js） | No.16〜19 | `maxPixelRatio` 2、`handover` 0.8 s、`live` 8 | 同左 | 1〜2、0.4〜1.2、4〜8 |

番号ごとの `settings` は `export` してあるので、持ち出した先で `import { settings } from './tc/04-loupe.js'` として書き換えられる。

## 3. 変えないもの：構造と寸法

| Variable | Value | Defined on |
|---|---|---|
| `--font` | `'Plus Jakarta Sans', 'Zen Kaku Gothic New', 'Hiragino Sans', 'Yu Gothic', sans-serif` | :root |
| `--font-display` | `'Host Grotesk', 'Plus Jakarta Sans', 'Zen Kaku Gothic New', sans-serif` | :root |
| `--margin` | `15px` | :root |
| `--gutter` | `15px` | :root |
| `--bg-layers` | `radial-gradient(ellipse at 50% 0%, rgb(200 204 212 / 17%) 0%, rgb(200 204 212 / 5%) 35%, transparent 60%), radial-gradient(ellipse at 10% 100%, rgb(160 170 185 / 6%) 0%, transparent 50%)` | :root |
| `--grain-opacity` | `0.3` | :root |
| `--margin` | `30px` | :root @media screen and (min-width: 53em) |
| `--gutter` | `30px` | :root @media screen and (min-width: 53em) |

**Breakpoints** (`@media`, count)

| Query | Blocks |
|---|---|
| `(hover: hover)` | 1 |
| `(prefers-reduced-motion: reduce)` | 1 |
| `screen and (min-width: 53em)` | 1 |

層（下から上）：`body::before`（固定、z −1、放射グラデーション 2 枚）→ `body::after`（固定、z −1、ざらつき 0.3）→ `main`（左右 15 px、53em 以上で 30 px、`overflow-x: clip`）→ 19 個の `section.tc`。

セクションの入れ子：`section.tc[data-section][data-tc]` ＞ `header.tc__head`（`p.tc__num`、`div.tc__name` ＞ `h2.tc__title`＋`p.tc__desc`、`button.tc__replay`）＞ `div.tc__text[data-tc-block]` ＞ `p[data-line]` × 5 ＞（分割後）`span.tc-word` ＞ `span.tc-char`。大きな文は `div.tc__text.tc__text--big[data-tc-block]`。各効果はこの段に `data-effect` を付け、カーソル・枠・SVG・canvas を段の中に `position: absolute` で足す。

```css
.tc { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 30px; align-content: start;
      row-gap: clamp(56px, 11vh, 110px); min-height: 100svh; padding: 18px 0 clamp(80px, 14vh, 150px);
      border-top: 1px solid var(--color-line); }
.tc__num { grid-column: 1 / 3; font: 300 clamp(2.75rem, 5.2vw, 5rem)/0.9 var(--font-display); letter-spacing: -0.03em; }
.tc__name { grid-column: 3 / 10; }   .tc__replay { grid-column: 12; }
.tc__text { grid-column: 3 / 12; font-size: 1.3333rem; line-height: 1.3; }
.tc__text.tc__text--big { grid-column: 3 / -1; font: 300 clamp(2.9333rem, 8vw, 8.5333rem)/1 var(--font-display); letter-spacing: -0.03em; }
.js [data-line]:not(.is-ready) { visibility: hidden; }
```

1440×900 での実測：セクション 1380×900（19 個、ページの高さ 16866 px、最後の 1 つは `min-height: 0`）、番号 205×67（74.9 px）、英語名の左 265 px・上 28 px、「もう一度」右端 1410 px、小さな文 1028×130（20 px、5 行）、上 212 px、大きな文 1145×115（115.2 px）、上 441 px。

## 4. 変えないもの：動き

**CSS transitions**

| Selector | Property | Duration | Easing | Delay | Media |
|---|---|---|---|---|---|
| `.tc__replay::before` | transform | 0.3s | — | — | — |

**CSS animations**

_(none found in src/)_

**@keyframes**

_(none found in src/)_

**Web Animations (`element.animate`)**

_(none found in src/)_

**Named constants in JS**

| Name | Value | File:line |
|---|---|---|
| `IDLE_GAP` | `1600` | main.js:7 |
| `NEAR` | `'150% 0px'` | main.js:8 |
| `PLAY_ZONE` | `'0px 0px -20% 0px'` | main.js:9 |
| `NEIGHBOURS` | `{ q: 'wa', w: 'qeas', e: 'wrsd', r: 'etdf', t: 'ryfg', y: 'tugh', u: 'yihj', i: 'uojk', o: 'ipkl', p: 'ol', a: 'sqwz', s: 'adwezx', d: 'sferxc', f: 'dgrtcv', g: 'fhtyvb', h: 'gjyubn', j: 'hkuinm', k: 'jliom', l: 'kop', z: 'xas', x: 'zcsd', c: 'xvdf', v: 'cbfg', b: 'vngh', n: 'bmhj', m: 'njk' }` | tc/02-proofread.js:24 |
| `KANA` | `{}` | tc/02-proofread.js:27 |
| `SVG` | `'http://www.w3.org/2000/svg'` | tc/08-swipe.js:29 |
| `KEYS` | `{ 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' }` | tc/09-t9.js:13 |
| `ORDER` | `'etaoinshrdlucmfwypvbgkjqxz'` | tc/10-find-all.js:11 |
| `VOWELS` | `'aeiouy'` | tc/13-voice-note.js:37 |
| `SMALL_KANA` | `'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮー'` | tc/13-voice-note.js:38 |
| `SIDE` | `100` | tc/15-screen-reader.js:27 |
| `OVERLAP` | `1` | tc/15-screen-reader.js:28 |

**Totals** — durations: 0.3s ×1 / easings: —

共通：どの番号も、`[data-line]` を 1 行ずつ `split.js` で `span.tc-word` ＞ `span.tc-char`（inline-block）に分け、`timeline.js`（1 本の requestAnimationFrame、何も動かないときは止まる）で時間 t（秒）に set／to／fromTo／call を並べて再生する。カーブ名は GSAP と同じ式（power1 = 2 乗、power2 = 3 乗、power3 = 4 乗、expo.out = 1 − 2^(−10t)）。速さが「小（20 px）〜大（80 px）」と書いてある値は、段の字の大きさ em で share = clamp((em − 20) ÷ 60) として直線で補う（1440 幅で小 20 px・大 115 px、390 幅で 15 px・44 px）。

再生の引き金（main.js）：段の上端が画面の高さの 80%（`PLAY_ZONE`）を越えると 1 回再生。画面から完全に出ると `reset()` で隠れ、戻るとまた再生。段のクリック、またはセクションの「もう一度」でいつでも再生。最初の pointerdown・touchstart・wheel・keydown・focusin までは、画面にある段が終わって 1600 ms（`IDLE_GAP`）後にもう一度流れる（マウスが動くだけでは止めない。収録の道具がマウスを回すため）。

### 4.1 No.01 Cursor Scramble（`src/tc/01-cursor-scramble.js`、文：日本語）

行ごとに四角いカーソル（0.45×0.7em）が 1 文字 0.035 秒で打ち込み、先にでたらめな字を 3 つ走らせる（0.05 秒ごとに入れ替え、日本語の行はカタカナ、英字の行は英数字）。通ったあとの字は 4 文字かけて明るくなる。行の始まりは 0.18 秒ずつずれ、行末で 0.25 秒ずつ 2 回点滅して消える。

定数：`letter` 0.035、`shuffle` 0.05、`guesses` 3、`fade` 4、`stagger` 0.18、`blink` 0.25、`blinks` 2。

持ち出し方：`tc/01-cursor-scramble.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/01-cursor-scramble.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-01">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.2 No.02 Proofread（`src/tc/02-proofread.js`、文：日本語）

5 か所に打ち間違いを入れて 1 字 0.016 秒で打つ（行は 0.18 秒ずつずれる）。最後の行を打ち終えて 0.2 秒後、1 本のカーソルが 0.2 秒で 1 か所目へ行き、0.08 秒消えて点き、直す：入れ替わり（2 字が 0.38 秒で上下に弧を描いて交換）、重複（余分な字が 0.3 秒で双子の字へ寄って消える）、抜け（後ろの字が 0.32 秒で空けて、字が 0.5em 上から落ちる）、打ち違い（違う字が 0.35em 下へ落ち、正しい字が上から来る）。直した字は強調色から 0.6 秒で文字色へ。打ち違いの字は英字なら QWERTY の隣、かななら五十音の同じ行の次の字（あ→い）。後ろの字の滑りは自前の FLIP（変える前の位置を記録し、差を x/y にして 0 へ）。

定数：`mistakes` 5、`letter` 0.016、`stagger` 0.18、`pause` 0.2、`move` 0.2、`rest` 0.03、`off` 0.08、`settle` 0.6。

持ち出し方：`tc/02-proofread.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/02-proofread.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-02">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.3 No.03 Telegram（`src/tc/03-telegram.js`、文：日本語（助詞を <wbr> で区切る））

行ごとに中身の語だけが詰めて出る（字は 40% 下から 0.35 秒、字の間 0.015 秒、語の間 0.09 秒、日本語は語の右に 0.35em あける）。最後の中身の語の 0.12 秒後に行が開き、語が 0.65 秒で本来の位置へ滑り（語ごとに 0.025 秒ずつ）、0.15 秒後に助詞・小さな語が 40% 下から 0.45 秒で入り、さらに 0.3 秒後に句読点が 60% 上から 0.1 秒ずつ落ちる。行は 0.3 秒ずつずれる。

定数：`letter` 0.015、`word` 0.09、`line` 0.3、`enter` 0.35、`open` 0.12、`slide` 0.65、`slideStagger` 0.025、`rise` 0.15、`punctuate` 0.3、`drop` 0.1、`land` 0.45。

持ち出し方：`tc/03-telegram.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/03-telegram.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-03">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.4 No.04 Loupe（`src/tc/04-loupe.js`、文：日本語）

見えないレンズが 1 行を 1 文字 0.04 秒（sine.inOut）で通る。中心からの距離 d（半径 1.6em 単位）で、拡大 s = 1 + 0.9·e^(−d²)、横の押し出し x = 0.9·r·(√π/2)·(1 + erf(d))、不透明度は smoothstep((1.2 − d)/0.7)、色は中心より先で強調色 100%、後ろは 2 文字で文字色へ。拡大の基点は字の下端（ベースライン）。行は 0.45 秒ずつ重なり、行末で 0.3 秒かけて拡大 1 に戻る。

定数：`letter` 0.04、`stagger` 0.45、`magnify` 1.9、`radius` 1.6、`before` 1.5、`after` 1、`front` 1.2、`fadeIn` 0.7、`accent` 2、`shrink` 0.3。

持ち出し方：`tc/04-loupe.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/04-loupe.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-04">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.5 No.05 Overtype（`src/tc/05-overtype.js`、文：日本語（data-from は No.04 の行））

古い文（白 50%）の上に、下線カーソル（0.5×0.08em）が新しい文を 1 字 0.045 秒で打つ（0.2 秒待ってから）。新しい字は 0.08em 上から 0.15 秒で落ちる。カーソルが左端を越えた古い字は 0.75 秒で 1.3em 落ちて、±7〜14° 傾き、消える。古い文が長ければ残りを 1 字 0.018 秒で消し、行末で 0.25 秒ずつ 2 回点滅。行は 0.3 秒ずつずれる。1 本の時計（0→終わり）からすべての字を毎フレーム決める。

定数：`letter` 0.045、`erase` 0.018、`lead` 0.2、`strike` 0.08、`drop` 0.15、`fall` 1.3、`tilt` 14、`knock` 0.75、`stagger` 0.3、`blink` 0.25、`blinks` 2。

持ち出し方：`tc/05-overtype.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/05-overtype.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-05">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.6 No.06 Autocomplete（`src/tc/06-autocomplete.js`、文：英語（英単語の辞書で候補を出す））

1 本の細いカーソル（1.5 px×0.7em）が 1 字 0.042 秒で打つ。語のあとに次の 1〜2 語の候補（白 40%）が 0.05em 右から 0.28 秒で出る。打った字が候補と合えば候補の字に重なり、合わなければ候補が 0.08 秒で消え、打った字で始まる一番長い語（3 字以上の語のみ）が新しい候補になる。候補が正しい語なら 0.08 秒後に 1 字 0.02 秒で埋まり、カーソルが 0.06 秒で語末へ跳ぶ。候補は段の右端を越えない（canvas で幅を測る）。最後に 0.16 秒ずつ 2 回点滅し 0.3 秒で消える。

定数：`letter` 0.042、`shortest` 3、`fadeOut` 0.08、`fadeIn` 0.28、`slide` 0.05、`take` 0.08、`sweep` 0.02、`brighten` 0.12、`jump` 0.06、`lead` 0.2、`blink` 0.16、`blinks` 2、`fade` 0.3。

持ち出し方：`tc/06-autocomplete.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/06-autocomplete.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-06">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.7 No.07 Multi-cursor（`src/tc/07-multi-cursor.js`、文：日本語（<wbr> で語を区切る））

0.15 秒後から語の頭すべてに、0.035 秒ずつ強調色のカーソルが立つ（0.15 秒で下から伸びる）。キー入力は平均 0.065 秒（±35%）の 1 列で、全カーソルが同じキーでそれぞれの語を 1 字ずつ打つ。打ち終えたカーソルは 0.08 秒待って 0.25 秒で消え、最後の 1 本だけ 0.16 秒ずつ 2 回点滅する。

定数：`lead` 0.15、`land` 0.035、`grow` 0.15、`key` 0.065、`jitter` 0.35、`hold` 0.08、`fade` 0.25、`blink` 0.16、`blinks` 2。

持ち出し方：`tc/07-multi-cursor.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/07-multi-cursor.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-07">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.8 No.08 Swipe（`src/tc/08-swipe.js`、文：英語（英字キーボードの段を使う））

語ごとに 1 本の軌跡（SVG、太さ 0.14／0.09／0.05em・長さ 0.6／1.8／3.6em・不透明度 0.95／0.55／0.25 の 3 本重ね）が、各字のキーの段の高さ（数字 0.95em、上段 0.7、中段 0.42、下段 0.14）を通る。1 字 0.035 秒（20 px）〜0.06 秒（80 px）、最短 0.12〜0.18 秒、power1.inOut。通った字は 0.1 秒で 40%、指を離すと 0.18 秒で 100%（0.012 秒ずつ）、軌跡は 0.22 秒で縮む。次の語まで 0.05〜0.07 秒、行は 0.3 秒ずつずれる。

定数：`heights` [0.95, 0.7, 0.42, 0.14]、`small` {20, 0.035, 0.12, 0.05}、`big` {80, 0.06, 0.18, 0.07}、`line` 0.3、`shrink` 0.22、`dim` 0.4、`show` 0.1、`commit` 0.18、`stagger` 0.012。

持ち出し方：`tc/08-swipe.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/08-swipe.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-08">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.9 No.09 T9（`src/tc/09-t9.js`、文：英語（数字キーの英字配列））

1 キー 0.04 秒（20 px）〜0.08 秒（80 px）。キーを押すたびに、そのキー列で綴れる一番ありそうな語（約 300 語の辞書＋文の語）を反転表示（地色の字に白 88% の地）で出す。違う語なら「次」のキーで 0.12 秒ずつ候補を送り（good → home、fee → fed）、0.06 秒後にスペースで確定。句読点は . , ? ! の順に 0.12 秒ずつ回る。行は 0.3 秒ずつずれる。

定数：`small` {20, 0.04}、`big` {80, 0.08}、`next` 0.12、`commit` 0.06、`line` 0.3。

持ち出し方：`tc/09-t9.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/09-t9.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-09">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.10 No.10 Find All（`src/tc/10-find-all.js`、文：日本語）

文に出る字を多い順に 1 字ずつ探す（同数なら英語の頻度 etaoin…、それ以外は先に出た順）。同じ字の場所すべてが 0.006 秒ずつ強調色の地で光り、0.08 秒後に 0.45 秒かけて文字色に戻る。探す間隔は最初 0.12 秒（大きな文 0.22）から最後 0.04 秒（0.1）へ直線で縮む。

定数：`small` {20, 0.12, 0.04}、`big` {80, 0.22, 0.1}、`scan` 0.006、`hold` 0.08。

持ち出し方：`tc/10-find-all.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/10-find-all.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-10">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.11 No.11 Collaborators（`src/tc/11-collaborators.js`、文：日本語）

3 人が 0／0.12／0.24 秒に書き始め、速さは 1／1.15／0.9 倍。行は 1 人目・2 人目・3 人目の順に割り振る（行が 3 本未満なら語で分ける）。1 字 0.026 秒（20 px）〜0.075 秒（80 px）、±35% のぶれ、語の間に最大 2 字分の間。書いたばかりの字は 0.12 秒その人の色で、0.6 秒かけて文字色へ。次の行へはカーソルが 0.4 秒で滑る。終わると 0.16 秒消えて点き、0.25 秒で消える。カーソルは字の高さ（canvas で測る）の縦棒と、0.22×0.14em の旗。

定数：`people` 3 人、`small` {20, 0.026}、`big` {80, 0.075}、`jitter` 0.35、`pause` 2、`move` 0.4、`fresh` 0.12、`blink` 0.16、`fade` 0.25。

持ち出し方：`tc/11-collaborators.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/11-collaborators.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-11">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.12 No.12 Live Captions（`src/tc/12-live-captions.js`、文：日本語（<wbr> で語を区切る））

文を、実際に折り返された行（row）ごとに、いつもいちばん下の row の位置で書く。1〜3 語（小）／1 語（大）ずつ、1 字 0.01 秒（小）〜0.045 秒（大）でまとめて出し、間に 0.04〜0.1 秒（小）／0.3〜0.45 秒（大）の間。次の row の前に全体が 0.22 秒（power2.inOut）で 1 row 上がる。

定数：`small` {20, 0.01, [0.04, 0.1], 3}、`big` {80, 0.045, [0.3, 0.45], 1}、`roll` 0.22。

持ち出し方：`tc/12-live-captions.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/12-live-captions.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-12">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.13 No.13 Voice Note（`src/tc/13-voice-note.js`、文：日本語（かなと漢字は 0.85 の音量））

行ごとに、字の位置へ強調色の棒（幅 max(2px, 0.1em)、角丸）が 1 字 0.035 秒（小）〜0.06 秒（大）で 0.1 秒かけて伸びる。高さは 0.2〜0.8em ＝ 音量（母音 1、かな・漢字 0.85、子音と小さいかな 0.5、記号 0.05）× 語の中ほど 1・端 0.4 × ±25%。待つ間は 0.08 秒ごとに 0.7〜1.1 倍でゆれる。5 字遅れ（最短 0.1 秒）で棒が 0.18 秒で縮み、字が 0.15 秒で出る。空白と句読点のあとに 1 字分の無音。行は 0.3 秒ずつずれる。

定数：`small` {20, 0.035}、`big` {80, 0.06}、`line` 0.3、`lag` 5、`levels` [0.2, 0.8]、`envelope` 0.6、`variance` 0.25、`middle` 0.35、`grow` 0.1、`flicker` 0.08、`range` [0.7, 1.1]、`shrink` 0.18、`fade` 0.15。

持ち出し方：`tc/13-voice-note.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/13-voice-note.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-13">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.14 No.14 Speed Reader（`src/tc/14-speed-reader.js`、文：日本語（<wbr> で語を区切る））

語を 1 つずつ、いちばん長い行の右端＋1em の一点に出す。語の印の字（1 字→1 番目、2〜5 字→2 番目、6〜9 字→3 番目）を強調色にしてその点にそろえる。0.06 秒（小）〜0.15 秒（大）＋1 字 0.014〜0.033 秒止まり、0.4〜0.5 秒（expo.out）で左の本来の位置へ飛ぶ。飛ぶ間に印の字は文字色へ。点は画面右端を越えない。行は 0.3 秒ずつずれて同時に組み上がる。

定数：`small` {20, 0.06, 0.014, 0.4}、`big` {80, 0.15, 0.033, 0.5}、`line` 0.3、`gap` 1。

持ち出し方：`tc/14-speed-reader.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/14-speed-reader.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-14">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.15 No.15 Screen Reader（`src/tc/15-screen-reader.js`、文：日本語（<wbr> で語を区切る））

強調色の枠（線 0.05em・最小 2 px、角 0.18em、語の左右 0.12em）が、最初の語の 0.2em 外から 0.2 秒で縮んで現れ、語から語へ 0.035 秒（小）〜0.14 秒（大）で滑り、幅を合わせる。着いた語の字が 0.004〜0.012 秒ずつ 0.04〜0.08 秒で出て、0.01〜0.045 秒＋1 字 0.0055〜0.022 秒とどまる。枠は角 4 つと辺 4 本（100 px を伸ばす）で描くので線の太さが変わらない。最後に 0.25 秒で消える。

定数：`appear` 0.2、`grow` 0.2、`small` {20, 0.01, 0.0055, 0.035, 0.004, 0.04}、`big` {80, 0.045, 0.022, 0.14, 0.012, 0.08}、`room` 0.12、`stroke` 0.05、`thinnest` 2、`radius` 0.18、`fade` 0.25。

持ち出し方：`tc/15-screen-reader.js` と `tc/split.js`、`tc/timeline.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/15-screen-reader.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-15">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.16 No.16 Filament（`src/tc/16-filament.js（＋gl-text.js）`、文：日本語）

WebGL2。字が読む順に 0.04 秒ずつ、行は 0.3 秒ずつ重なって灯る。1 字 1 秒：0〜45% で暗い赤→橙→白に熱し（rgb = smoothstep(0,0.4)、0.88·smoothstep(0.3,0.95)、0.72·smoothstep(0.65,1)）、50〜100% で文字色へ冷める。字のまわりに 0.32em の円盤から 24 点集めたにじみ（0.12em ぼかし、強さ 1.2）。種の値 0.4 未満の字は最初の 1/3 で 2〜3 回暗くまたたく。canvas は文字の外へ 1em 広い。

定数：`duration` 1、`letter` 0.04、`line` 0.3、`blur` 0.12、`haloRadius` 0.32、`haloTaps` 24、`pad` 1em。

持ち出し方：`tc/16-filament.js` と `tc/split.js`、`tc/timeline.js`、`tc/gl-text.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/16-filament.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-16">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.17 No.17 Photocopy（`src/tc/17-photocopy.js（＋gl-text.js）`、文：日本語）

WebGL2。字が 0.035 秒ずつ（行の間 0.25 秒）、6 世代前のコピーとして現れ、1 世代 0.15 秒（速い字は 55%）で 1 段ずつきれいになる。悪い世代ほど：位置が最大 1.4 px ずれ、0.06em ぼかしを 0.36→0.17 で切って太り、硬い縁（0.3→0.05）、穴（0.4×劣化）、1.6 px 格子のトナーの点、濃さのむら（0.8〜1）。

定数：`generations` 6、`generation` 0.15、`fastest` 0.55、`slip` 1.4、`blur` 0.06。

持ち出し方：`tc/17-photocopy.js` と `tc/split.js`、`tc/timeline.js`、`tc/gl-text.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/17-photocopy.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-17">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.18 No.18 Photon（`src/tc/18-photon.js（＋gl-text.js）`、文：日本語）

WebGL2。字が 0.04 秒ずつ、行は 0.35 秒ずつ重なる。1 字 1.4 秒：先に 0.35em ぼかした範囲にセンサーのノイズ（1 px の点、1 秒に 7 回変わる、明るさ最大 0.18）が 0.3 秒で出て、0.2〜1.05 秒で字が明るくなり（ショットノイズ 0.35·√信号）、0.85〜1.4 秒でノイズが消える。字の開始時刻は 0.4em でぼかしてあるので、ノイズが字から字へ切れ目なく進む。

定数：`duration` 1.4、`letter` 0.04、`line` 0.35、`blur` 0.35、`smoothStart` 0.4、`pad` 1.2em。

持ち出し方：`tc/18-photon.js` と `tc/split.js`、`tc/timeline.js`、`tc/gl-text.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/18-photon.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-18">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。

### 4.19 No.19 Caustics（`src/tc/19-caustics.js（＋gl-text.js）`、文：日本語）

WebGL2。字が 0.035 秒ずつ、行は 0.3 秒ずつ重なる。6 本の平面波（波長 1.3〜0.55em、速さ 1.4·√(2π/λ)）の水面が字の形の光を最大 0.28em 曲げ、集光の明るさ √(1+0.45²)/√(det²+0.45²)（上限 1.15）の網にする。1.2 秒で荒さ (1−u²)² が 0 になり、水の速さが 0.3 倍へ落ちて、くっきりした字に集まる。開始時刻は 0.35em でぼかす。

定数：`duration` 1.2、`letter` 0.035、`line` 0.3、`smoothStart` 0.35、`pad` 1.2em、`waves` 6 本、`flow` 1.4。

持ち出し方：`tc/19-caustics.js` と `tc/split.js`、`tc/timeline.js`、`tc/gl-text.js` を同じフォルダに置き、行を `<p data-line>` で書いた要素に `new (await import('./tc/19-caustics.js')).default(el)` → 書体が届いてから `play()`。CSS は部品が自分で `<style id="tc-style-19">` を足す。終わりは `onend`、ほかに `reset()`・`show()`・`refresh()`。


## 5. 変えないもの：読み込みと軽さ

|  | LCP | CLS | TBT | 転送量 | Lighthouse |
|---|---|---|---|---|---|
| 元（参考） | — | — | — | — | — |
| 自前 | 0.8 s | 0.001 | 3 ms | 614 KB | 100 |

計測：lighthouse-mobile (local, simulated throttling)。元の行は、元サイトを計測できた場合だけ入る（meta.json の perf_original）。

1. `<h1>`（読み上げ用）・番号・英語名・説明・ボタンは素の HTML で、最初の描画で出る（LCP は番号か説明）。文の行は `.js [data-line]:not(.is-ready) { visibility: hidden }` で分割まで隠す。
2. `load` → `setTimeout(0)` → `import('./main.js')`（5 KB）。main.js は 19 セクションを IntersectionObserver（`rootMargin: 150% 0px`）で見張り、近づいたセクションの部品だけを `import('./tc/NN-*.js')` で読む（1 つ 3〜16 KB、共通の split.js 6 KB・timeline.js 10 KB、WebGL の 4 つは gl-text.js 20 KB も）。
3. 書体の CSS が `media="all"` になるのを待ち、段ごとに `document.fonts.load(書体, 文字)`（最長 3 秒）→ 分割 → 読み上げ用の隠し段落を段の前に足し、段は `aria-hidden`。
4. No.01 を組み終えたら `<html>` に `ready`（最長 4 秒で付ける）。
5. WebGL（No.16〜19）：字を 2D canvas に描いて読み取り、ぼかしと字ごとの開始時刻の texture を Blob の Worker で作る（主の処理を止めない）。WebGL2 の context は、ページが 800 ms 止まって手が空いたときに、画面から 1 画面以内の段だけ先に起こす。描くのは再生中（字数×0.035〜0.04 秒＋1〜1.4 秒＋0.8 秒の引き継ぎ）だけで、終わると canvas は `display: none`、段が画面から出ると `loseContext()` で返す。同時に持つ context は 8 個まで。解像度は devicePixelRatio を 2 で頭打ち。
6. 動きを減らす設定（`prefers-reduced-motion: reduce`）：部品を読み込まず、文はそのまま見え、「もう一度」は隠れる。WebGL2 が無いときは `show()` で普通の文字を出す。
7. ライブラリなし（GSAP・SplitText・Flip・ScrollTrigger・ScrollSmoother は使わない）。画像 0 枚。

## 6. 画面幅ごとの違い

| 要素 | 1440×900 | 390×844（53em ＝ 795 px 未満） |
|---|---|---|
| 列 | 12 列、余白・溝 30 px | 1 列、余白・溝 15 px |
| 番号 | 列 1〜2、74.9 px | 左上、41.3 px、「もう一度」は右上 |
| 英語名・説明 | 列 3〜9、番号と下端そろえ | 番号の下、全幅 |
| 小さな文 | 列 3〜11、20 px、1028 px 幅 | 全幅 360 px、15 px |
| 大きな文 | 列 3〜12、115.2 px（8vw） | 44 px（下限 2.9333rem） |
| セクション | 1380×900 | 360×844 |

## 7. やってはいけないこと

- GSAP などのライブラリを入れて置き換えない。時間はすべて timeline.js の秒で、カーブ名と式は 4 章のまま。
- 番号の順（No.01〜No.19）と `data-section="tc-NN"` を並べ替えない。番号で呼ぶ見本帳なので、番号と動きの対応が変わると呼べなくなる。
- 文の色に透明度の違う色を混ぜない（WebGL の 4 種は段の `color` を 1 色として描く）。強調色は 1 色だけ。
- `[data-line]` の中に太字やリンクなどの要素を入れない（分割で平らな文字列になる）。
- No.06・No.08・No.09 を日本語にしない（英単語の辞書、英字キーボードの段、数字キーの英字配列で動く）。
- WebGL の canvas をずっと描き続けない（再生中だけ描く。待ち時間の自動再生は 1.6 秒あけ、画面外では止める）。
- 文字に影・ぼかしの CSS フィルタ・角丸の背景を足さない。No.09・No.10 の地の色だけが字の背景。
- セクションの前後に見出しだけの画面を足さない。

## 8. 確認

1. 読み込んでから 1.5 秒以内に No.01 の小さな文で四角いカーソルが 5 行同時に（0.18 秒ずつずれて）打ち始め、先に薄いカタカナが 3 つ走る。
2. No.02 で 5 か所の打ち間違い（例：「目通をす」「図書館のの」「読み違え」）が出たあと、カーソルが戻って 1 か所ずつ直し、直した字が 0.6 秒赤く残る。
3. No.04 で、レンズの中の字が約 1.9 倍・赤になり、通り過ぎると元の大きさに戻る。
4. No.16 の字が赤→橙→白と光ってにじみを出し、約 1 秒で白 88% の文字に戻る。canvas の解像度は 2 倍まで。
5. 390×844 で 19 セクションとも横にはみ出さない（`scrollWidth` ＝ 390）。
6. 段をクリックすると 0 秒から再生し直す。操作しないでいると、終わって 1.6 秒後にもう一度流れる。
7. 動きを減らす設定では 19 個の文が最初から全部見え、「もう一度」が 0 個見える。

## 付録 A：読み込んでいる書体

**Loaded**

| Source | Family | Weights / axes | URL |
|---|---|---|---|
| Google Fonts | Host Grotesk | wght@300;400 | https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@300;400&family=Plus+Jakarta+Sans:wght@400;500&family=Zen+Kaku+Gothic+New:wght@400;500&display=swap |
| Google Fonts | Plus Jakarta Sans | wght@400;500 | https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@300;400&family=Plus+Jakarta+Sans:wght@400;500&family=Zen+Kaku+Gothic+New:wght@400;500&display=swap |
| Google Fonts | Zen Kaku Gothic New | wght@400;500 | https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@300;400&family=Plus+Jakarta+Sans:wght@400;500&family=Zen+Kaku+Gothic+New:wght@400;500&display=swap |

**Used by font-family declarations** (count)

| Family | Declarations |
|---|---|
| Host Grotesk | 2 |
| Plus Jakarta Sans | 1 |

## 付録 B：色の全一覧

| Variable | Value | Defined on | Role |
|---|---|---|---|
| `--color-bg` | `#0b0b0b` | :root | background |
| `--color-text` | `rgb(255 255 255 / 50%)` | :root | muted text |
| `--color-strong` | `rgb(255 255 255 / 88%)` | :root | text |
| `--color-guess` | `rgb(255 255 255 / 40%)` | :root | guess text |
| `--color-accent` | `#ee4b2b` | :root | accent |
| `--color-line` | `rgb(255 255 255 / 12%)` | :root | divider |
| `--color-link` | `rgb(255 255 255 / 70%)` | :root | link |
| `--color-link-hover` | `#fff` | :root | link hover |
| `--color-person-1` | `#ff5d8f` | :root | writer 1 |
| `--color-person-2` | `#4aa3ff` | :root | writer 2 |
| `--color-person-3` | `#ffb020` | :root | writer 3 |

**Literal colors in CSS** (count): `#0b0b0b` ×1, `#4aa3ff` ×1, `#ee4b2b` ×1, `#ff5d8f` ×1, `#ffb020` ×1, `#fff` ×1, `rgb(160 170 185 / 6%)` ×1, `rgb(200 204 212 / 17%)` ×1, `rgb(200 204 212 / 5%)` ×1, `rgb(255 255 255 / 12%)` ×1, `rgb(255 255 255 / 40%)` ×1, `rgb(255 255 255 / 50%)` ×1, `rgb(255 255 255 / 70%)` ×1, `rgb(255 255 255 / 88%)` ×1

## 付録 C：SVG

_(no inline SVG)_
