#!/usr/bin/env node
/**
 * Mifron 公式サイトの仕様由来の数値を MifronPlugin のリポジトリから同期します。
 *
 * 使い方:
 *   MIFRON_PLUGIN_DIR=../MifronPlugin node tools/sync-spec.mjs
 *   node tools/sync-spec.mjs --check   # 差分があれば exit 1（CI 用）
 *
 * 同期する値（すべて MifronPlugin 側のファイルから機械的に取り出せるものだけ）:
 *   - クエスト件数 : src/main/resources/quests.yml のクエストID数
 *   - レリック種数 : RelicFeature.java の RelicType 列挙子の数
 *     （仕様書のレリック表は2026-12-22の削除で無くなり、2026-12-23に実装へ
 *      雷霆の槌・聖剣の2種が入ったため、実装を正とする）
 *   - メニュー項目数: docs/SPECIFICATION.md の「（N項目」表記
 *     （レリックと違い実装側に機械可読な正本が無いため仕様書由来のまま。
 *      表記が消えれば失敗するが、表記の陳腐化までは検知できない）
 *   - プラグインのバージョンと最終コミット
 *
 * 書き換える先:
 *   - mifron/data/spec.json                （機械可読なサマリ）
 *   - mifron/index.html, minecraft.html    （<b data-spec="..."> の中身）
 */

import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');

const positional = process.argv.slice(2).find((arg) => !arg.startsWith('-'));
const pluginDir = path.resolve(siteRoot, process.env.MIFRON_PLUGIN_DIR ?? positional ?? '../MifronPlugin');

// ページごとに載せている data-spec キーの期待値。実際のマークアップと
// 食い違ったら失敗させる。載せていないページを黙って飛ばすと、古い値の
// ページが放置されたまま CI が緑になるため、意図的な欠落はここに明記する。
const PAGES = [
  { path: 'mifron/index.html', expectedKeys: [] },
  { path: 'mifron/minecraft.html', expectedKeys: ['menu-items'] },
];
const SPEC_JSON = 'mifron/data/spec.json';

function fail(message) {
  console.error(`sync-spec: ${message}`);
  process.exit(2);
}

async function readPluginFile(relative) {
  const file = path.join(pluginDir, relative);
  if (!existsSync(file)) fail(`MifronPlugin のファイルが見つかりません: ${file}`);
  return readFile(file, 'utf8');
}

function git(...args) {
  try {
    return execFileSync('git', ['-C', pluginDir, ...args], { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

function countQuests(yml) {
  const ids = yml.match(/^ {2}[A-Z][0-9A-Za-z_-]*:/gm) ?? [];
  if (ids.length === 0) fail('quests.yml からクエストIDを抽出できませんでした');
  return new Set(ids.map((line) => line.trim().replace(/:$/, ''))).size;
}

// コメントと文字列・文字リテラルを空白に置き換える。列挙子の走査で
// コメント内の括弧や文字列内のカンマ・セミコロンを誤認しないため。
function stripJavaCommentsAndStrings(java) {
  return java.replace(
    /"""(?:\\.|"(?!"")|[^"\\])*"""|\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
    (match) => match.replace(/[^\n]/g, ' '),
  );
}

// RelicType の列挙子名を列挙する。引数なし列挙子や1行に複数並ぶ列挙子も
// 数えられるよう、定数リスト（enum 本体の先頭から、括弧の外にある最初の
// セミコロンまで）を最上位のカンマで分割する。フィールド宣言の形には
// 依存しない。
function listRelics(java) {
  const stripped = stripJavaCommentsAndStrings(java);
  const enumStart = stripped.search(/\benum\s+RelicType\b/);
  if (enumStart === -1) fail('RelicFeature.java の RelicType 列挙が見つかりませんでした');
  const bodyStart = stripped.indexOf('{', enumStart);
  if (bodyStart === -1) fail('RelicType の本体が見つかりませんでした');

  let braceDepth = 0;
  let parenDepth = 0;
  let listEnd = -1;
  for (let i = bodyStart; i < stripped.length; i += 1) {
    const ch = stripped[i];
    if (ch === '{') braceDepth += 1;
    else if (ch === '}') {
      braceDepth -= 1;
      if (braceDepth === 0) { listEnd = i; break; }
    } else if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth -= 1;
    else if (ch === ';' && braceDepth === 1 && parenDepth === 0) { listEnd = i; break; }
  }
  if (listEnd === -1) fail('RelicType の定数リストの終端が見つかりませんでした');

  const list = stripped.slice(bodyStart + 1, listEnd);
  const entries = [];
  let depth = 0;
  let current = '';
  for (const ch of list) {
    if (ch === '(' || ch === '{' || ch === '[') depth += 1;
    else if (ch === ')' || ch === '}' || ch === ']') depth -= 1;
    if (ch === ',' && depth === 0) {
      entries.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  entries.push(current);

  const names = entries
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0)
    .map((entry) => {
      // 先頭の注釈（@Foo(...)、括弧のネスト可）を飛ばして列挙子名を取り出す
      let rest = entry;
      while (rest.startsWith('@')) {
        const annotation = rest.match(/^@[A-Za-z_$][\w$.]*/);
        if (!annotation) break;
        rest = rest.slice(annotation[0].length).trimStart();
        if (rest.startsWith('(')) {
          let depth = 0;
          let i = 0;
          for (; i < rest.length; i += 1) {
            if (rest[i] === '(') depth += 1;
            else if (rest[i] === ')') {
              depth -= 1;
              if (depth === 0) { i += 1; break; }
            }
          }
          rest = rest.slice(i).trimStart();
        }
      }
      const match = rest.match(/^[A-Za-z_$][\w$]*/);
      return match ? match[0] : '';
    });
  // 列挙子は大文字スネークケース前提。違う形は誤抽出の疑いとして落とす。
  if (names.length === 0 || names.some((name) => !/^[A-Z][A-Z0-9_]*$/.test(name))) {
    fail(`RelicType の列挙子を抽出できませんでした: ${names.join(', ') || '(なし)'}`);
  }
  return names;
}

function countMenuItems(markdown) {
  const match = markdown.match(/扇状メニュー[：:][\s\S]{0,400}?（(\d+)項目/);
  if (!match) fail('SPECIFICATION.md からメニュー項目数を抽出できませんでした');
  return Number(match[1]);
}

function pluginVersion(pom) {
  const match = pom.match(/<version>([^<]+)<\/version>/);
  return match ? match[1] : '';
}

async function syncFile(page, replacements) {
  const relative = page.path;
  const file = path.join(siteRoot, relative);
  const before = await readFile(file, 'utf8');
  let after = before;

  // 実際の data-spec キー集合が期待値と一致するか照合する。期待したキーが
  // 消えていれば古い値が放置されるので失敗させ、想定外のキーが増えていても
  // PAGES の期待値を更新するまで失敗させる。
  const actualKeys = [...before.matchAll(/<b data-spec="([^"]+)">/g)].map((m) => m[1]);
  const duplicated = actualKeys.filter((key, i) => actualKeys.indexOf(key) !== i);
  if (duplicated.length > 0) {
    fail(`${relative} に data-spec="${duplicated[0]}" が重複しています。`);
  }
  const missing = page.expectedKeys.filter((key) => !actualKeys.includes(key));
  const unexpected = actualKeys.filter((key) => !page.expectedKeys.includes(key));
  if (missing.length > 0 || unexpected.length > 0) {
    fail(
      `${relative} の data-spec キーが期待値と違います。` +
      `不足: ${missing.join(', ') || 'なし'} / 想定外: ${unexpected.join(', ') || 'なし'}。` +
      'マークアップか PAGES の expectedKeys を確認してください。',
    );
  }

  const unknownExpected = page.expectedKeys.filter((key) => !Object.hasOwn(replacements, key));
  if (unknownExpected.length > 0) {
    fail(`${relative} の expectedKeys に同期対象でないキーが含まれています: ${unknownExpected.join(', ')}`);
  }
  const skipped = Object.keys(replacements).filter((key) => !page.expectedKeys.includes(key));
  if (skipped.length > 0) {
    console.warn(`sync-spec: ${relative} は data-spec ${skipped.join(', ')} を載せていないためスキップ（期待値どおり）`);
  }
  for (const key of page.expectedKeys) {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(<b data-spec="${escapedKey}">)[^<]*(</b>)`);
    // 開始タグだけあって中身にタグが混ざる・閉じタグが無い形では置換が
    // 無言で no-op になる。キー照合とは別に、置換可能かも確認する。
    if (!pattern.test(after)) {
      fail(`${relative} の data-spec="${key}" を置換できません。中身や閉じタグを確認してください。`);
    }
    after = after.replace(pattern, (match, open, close) => `${open}${replacements[key]}${close}`);
  }

  return { file, before, after };
}

const quests = countQuests(await readPluginFile('src/main/resources/quests.yml'));
const specification = await readPluginFile('docs/SPECIFICATION.md');
const relicNames = listRelics(
  await readPluginFile('src/main/java/org/server/mifron/RelicFeature.java'),
);
const relics = relicNames.length;
const menuItems = countMenuItems(specification);
const version = pluginVersion(await readPluginFile('pom.xml'));

const spec = {
  source: 'tatudrag0n/MifronPlugin',
  commit: git('rev-parse', '--short', 'HEAD'),
  committedAt: git('log', '-1', '--format=%cs'),
  pluginVersion: version,
  menuItems,
  quests,
  relics,
};

const replacements = {
  'menu-items': `${menuItems}項目`,
  quests: `${quests}件`,
  relics: `${relics}種`,
};

// PAGES に登録されていないページが data-spec を持っていたら、そのページは
// 同期対象外のまま古い値を表示し続ける。mifron/ 配下の全 HTML を走査して
// 未登録の data-spec を検出したら失敗させる。
async function checkUnregisteredPages() {
  const registered = new Set(PAGES.map((page) => page.path));
  const entries = await readdir(path.join(siteRoot, 'mifron'), { recursive: true });
  for (const entry of entries) {
    if (!entry.endsWith('.html')) continue;
    const relative = `mifron/${entry.split(path.sep).join('/')}`;
    if (registered.has(relative)) continue;
    const html = await readFile(path.join(siteRoot, relative), 'utf8');
    if (html.includes('data-spec=')) {
      fail(`${relative} が data-spec を持っていますが PAGES に登録されていません。expectedKeys を決めて登録してください。`);
    }
  }
}

await checkUnregisteredPages();
const results = [];
for (const page of PAGES) results.push(await syncFile(page, replacements));

const specPath = path.join(siteRoot, SPEC_JSON);
const specText = `${JSON.stringify(spec, null, 2)}\n`;
const previousSpec = existsSync(specPath) ? await readFile(specPath, 'utf8') : '';

const changedPages = results.filter((r) => r.before !== r.after);
const specChanged = previousSpec !== specText;

console.log(`plugin: ${spec.source}@${spec.commit || 'unknown'} (${spec.committedAt || 'unknown'}) v${spec.pluginVersion || '?'}`);
console.log(`values: menu=${menuItems} quests=${quests} relics=${relics} (${relicNames.join(', ')})`);

if (checkOnly) {
  const stale = [...changedPages.map((r) => path.relative(siteRoot, r.file)), ...(specChanged ? [SPEC_JSON] : [])];
  if (stale.length > 0) {
    console.error(`同期が必要です: ${stale.join(', ')}`);
    process.exit(1);
  }
  console.log('同期済みです。');
  process.exit(0);
}

await mkdir(path.dirname(specPath), { recursive: true });
if (specChanged) await writeFile(specPath, specText, 'utf8');
for (const result of changedPages) await writeFile(result.file, result.after, 'utf8');

const written = [...(specChanged ? [SPEC_JSON] : []), ...changedPages.map((r) => path.relative(siteRoot, r.file))];
console.log(written.length > 0 ? `updated: ${written.join(', ')}` : 'no changes');
