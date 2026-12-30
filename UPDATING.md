# スキル集の更新のしかた（直す人向け）

使う人に届くのは、`plugins/ugoki-pro/.claude-plugin/plugin.json` の `version` を上げたときだけです。中身を直しても、版が同じなら Claude Code は新しいものを取りに行きません。

## 作品を直した・足したとき

作品の正は Ugoki Pro 本体のリポジトリです。先に本体で直します。

1. `node scripts/upstream.mjs ../AI-VIP`：前に写してから本体で変わったファイルを見る。
2. `node scripts/upstream.mjs ../AI-VIP --pull`：ここで手を入れていないファイルは写す。手を入れてあるファイル（素材を中に入れた、出典を書き直したなど）は名前だけ出る。
3. 残ったものは手で合わせて、`node scripts/upstream.mjs ../AI-VIP --done <作品>`。

新しい作品は `works/<作品>/` に `src/`・`design.md`・`prompt.md` を置き、`SKILL.md` の表と README（`docs/<作品>.webp` も）に足して `--done` します。

## 検査から公開まで

1. `scripts/check.mjs` を直すときは `shared/check.mjs` を直し、3 つのスキルへ写す。
2. `node scripts/validate.mjs`
3. `plugin.json` の `version` を上げる（直し 0.2.1、作品や機能の追加 0.3.0）。
4. PR → CI が全作品を開いて確かめる → マージ。
5. `v0.3.0` のように版と同じタグを push すると、スキルごとの zip を付けた Release ができる。

MCP（`plugins/ugoki-pro/.mcp.json`）の先の作品と道具は Ugoki Pro 本体の側で増えるので、スキル集の版を上げなくても新しくなります。
