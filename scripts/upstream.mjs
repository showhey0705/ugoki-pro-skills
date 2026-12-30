#!/usr/bin/env node
// Ugoki Pro 本体（非公開のリポジトリ）で直した作品を、このスキル集へ写す道具。使い方は UPDATING.md。
//   node scripts/upstream.mjs <AI-VIP のフォルダ>                 前に写してから本体で変わったファイルを挙げる（変わっていれば exit 1）
//   node scripts/upstream.mjs <AI-VIP のフォルダ> --pull          手を入れていないファイルは写し、手を入れたファイルは名前だけ挙げる
//   node scripts/upstream.mjs <AI-VIP のフォルダ> --done <作品>   手で合わせ終えた作品の今の本体を「写した」と記録する
// ここの作品は、素材を中に入れる・出典の書き方を変えるなど、配るための直しが入っている。だから丸ごと上書きしない。
// scripts/upstream.lock.json に、最後に合わせたときの本体の sha256 を持つ。
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lockFile = path.join(root, 'scripts/upstream.lock.json');
const [from, mode, only] = process.argv.slice(2);
if (!from || !existsSync(path.join(from, 'lps'))) { console.error('使い方: node scripts/upstream.mjs <AI-VIP のフォルダ> [--pull | --done <作品>]'); process.exit(2); }

const hash = (f) => (existsSync(f) ? createHash('sha256').update(readFileSync(f)).digest('hex') : null);
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === '_standin' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const lock = existsSync(lockFile) ? JSON.parse(readFileSync(lockFile, 'utf8')) : {};

const skills = path.join(root, 'plugins/ugoki-pro/skills');
const works = readdirSync(skills).flatMap((s) => {
  const d = path.join(skills, s, 'works');
  return existsSync(d) ? readdirSync(d).map((id) => ({ id, dir: path.join(d, id) })) : [];
});
if (mode === '--done' && !works.some((w) => w.id === only)) { console.error(`作品 ${only ?? ''} はこのスキル集に無い`); process.exit(2); }

let left = 0;
for (const { id, dir } of works) {
  const lp = path.join(from, 'lps', id);
  if (!existsSync(lp)) { console.log(`✗ ${id}：本体に無い`); left++; continue; }
  // 本体のファイル → ここのファイル
  const now = Object.fromEntries([
    ...walk(path.join(lp, 'src')).map((f) => [`src/${path.relative(path.join(lp, 'src'), f).split(path.sep).join('/')}`, f]),
    ['prompt.md', path.join(from, 'prompts', `${id}.md`)], ['design.md', path.join(lp, 'design.md')],
  ].filter(([, f]) => existsSync(f)));
  const was = lock[id] || {};
  if (mode === '--done') {
    if (id === only) { lock[id] = Object.fromEntries(Object.entries(now).map(([k, f]) => [k, hash(f)])); console.log(`✓ ${id} を記録した`); }
    continue;
  }
  for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) {
    const next = now[k] ? hash(now[k]) : null;
    if (next === (was[k] ?? null)) continue;
    const mine = path.join(dir, k), here = hash(mine);
    // ここのファイルが前の本体のまま（手を入れていない）なら、そのまま写してよい
    if (mode === '--pull' && next && (here === next || here === (was[k] ?? null))) {
      mkdirSync(path.dirname(mine), { recursive: true }); copyFileSync(now[k], mine);
      lock[id] = { ...lock[id], [k]: next };
      console.log(`✓ ${id}/${k} を写した`);
      continue;
    }
    left++;
    console.log(`⚠ ${id}/${k}：${!next ? '本体で消えた' : here === (was[k] ?? null) || here === next ? '本体で変わった（--pull で写せる）' : '本体で変わった（ここでも手を入れてあるので、手で合わせてから --done）'}`);
  }
}
if (mode) writeFileSync(lockFile, `${JSON.stringify(lock, null, 1)}\n`);
if (!left) console.log('✓ 本体と合っている');
process.exit(left ? 1 : 0);
