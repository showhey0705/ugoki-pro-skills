#!/usr/bin/env node
// 配る前の検査。CI と同じ：node scripts/validate.mjs
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const read = (p) => readFileSync(p, 'utf8');
const rel = (p) => path.relative(root, p);
const errors = [];
const fail = (file, msg) => errors.push(`${rel(file)}：${msg}`);
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (['.git', 'node_modules', 'dist'].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

// 1. マーケットプレイスとプラグイン
const market = JSON.parse(read(at('.claude-plugin/marketplace.json')));
for (const entry of market.plugins) {
  const manifest = at(entry.source, '.claude-plugin/plugin.json');
  if (!existsSync(manifest)) { fail(manifest, 'plugin.json が無い'); continue; }
  const plugin = JSON.parse(read(manifest));
  if (plugin.name !== entry.name) fail(manifest, `名前が marketplace.json と違う（${entry.name}）`);
  if (!/^\d+\.\d+\.\d+$/.test(plugin.version || '')) fail(manifest, 'version が x.y.z でない');

  // MCP は URL だけ（鍵やヘッダーは入れない。ログインは使う人が自分でする）
  const mcp = at(entry.source, '.mcp.json');
  if (existsSync(mcp)) for (const [name, s] of Object.entries(JSON.parse(read(mcp)).mcpServers || {})) {
    if (s.type !== 'http' || !/^https:\/\//.test(s.url || '') || s.headers || s.env) fail(mcp, `${name} は https の url だけにする`);
  }

  // 2. スキル
  const skillsDir = at(entry.source, 'skills');
  for (const name of readdirSync(skillsDir)) {
    const dir = path.join(skillsDir, name), md = path.join(dir, 'SKILL.md');
    if (!existsSync(md)) { fail(md, '無い'); continue; }
    const text = read(md);
    const front = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] || '';
    if (front.match(/^name: (.+)$/m)?.[1] !== name) fail(md, 'name がフォルダ名と違う');
    const description = front.match(/^description: (.+)$/m)?.[1] || '';
    if (!description || description.length > 1024 || /[<>]/.test(description)) fail(md, 'description が無い、1024 字を超える、または < > を含む');

    // SKILL.md が挙げる works/… と scripts/… が、同じスキルの中にある（zip 1 つで動くように）
    for (const [, ref] of text.matchAll(/((?:works|scripts)\/[\w./-]*\w)/g)) if (!existsSync(path.join(dir, ref))) fail(md, `${ref} が無い`);

    // 共通の check.mjs は shared/ が正
    if (read(path.join(dir, 'scripts/check.mjs')) !== read(at('shared/check.mjs'))) fail(path.join(dir, 'scripts/check.mjs'), 'shared/check.mjs と違う（shared を直して写す）');

    // 3. 作品
    const worksDir = path.join(dir, 'works');
    for (const work of existsSync(worksDir) ? readdirSync(worksDir) : []) {
      if (!text.includes(`works/${work}`)) fail(md, `works/${work} の説明が無い`);
      for (const f of ['design.md', 'prompt.md', 'src/index.html']) if (!existsSync(path.join(worksDir, work, f))) fail(path.join(worksDir, work, f), '無い');
      if (!read(at('README.md')).includes(`docs/${work}.webp`)) fail(at('README.md'), `${work} が載っていない`);
    }
  }
}

// 4. 参照しているファイルがある（HTML・CSS・JS の相対パスと、Markdown のリンク）
const LOCAL = /^(?!(?:[a-z][a-z0-9+.-]*:|\/\/|#|\/|\.\.\/\.\.\/releases))/i;
const refs = (file, text) => {
  const ext = path.extname(file);
  const res = {
    '.html': [/(?:src|href|poster)="([^"]+)"/g, /(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g],
    '.css': [/url\(\s*['"]?([^'")]+)['"]?\s*\)/g],
    '.js': [/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g],
    '.md': [/\]\(([^)\s]+)\)/g],
  }[ext] || [];
  return res.flatMap((re) => [...text.matchAll(re)].map((m) => m[1]));
};
// 5. 外に出してはいけないもの、外に頼っているもの
const BANNED = [
  [/\/(?:Users|home)\/[\w.-]+/, '個人のパス'],
  [/r2\.dev|r2\.cloudflarestorage/, '自社の置き場の URL（素材は src/ に入れる）'],
  [/\b(?:sk|pk|rk)_(?:live|test)_\w+|\bsb_(?:secret|publishable)_\w+|\beyJ[\w-]{20,}\.|\bAKIA[0-9A-Z]{16}\b|\bghp_\w{20,}|\bsk-ant-/, '鍵らしい文字列'],
  [/[\w.+-]+@(?:gmail|icloud|outlook|yahoo)\.[a-z.]+/i, 'メールアドレス'],
];
for (const file of walk(root)) {
  const ext = path.extname(file);
  if (statSync(file).size > 2_000_000) fail(file, '2 MB を超えている');
  if (!['.html', '.css', '.js', '.mjs', '.md', '.json', '.yml', '.txt'].includes(ext)) continue;
  const text = read(file);
  if (/[\\/]vendor[\\/]|\.min\.js$/.test(file)) continue;
  if (file !== fileURLToPath(import.meta.url)) for (const [re, what] of BANNED) if (re.test(text)) fail(file, `${what}：${text.match(re)[0].slice(0, 60)}`);
  for (const ref of refs(file, text)) {
    const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
    if (!clean || !LOCAL.test(ref) || clean.includes('…') || clean.includes('${')) continue;
    if (/[\\/]works[\\/][^\\/]+[\\/](?:prompt|design)\.md$/.test(file)) continue; // 説明の中の例
    if (!existsSync(path.resolve(path.dirname(file), clean))) fail(file, `${ref} が無い`);
  }
  if (/[\\/]src[\\/]/.test(file)) for (const [, url] of text.matchAll(/(?:src|poster)="(https?:[^"]+)"/g)) fail(file, `外の素材を読んでいる：${url}`);
}

if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join('\n')); process.exit(1); }
console.log('✓ 問題なし');
