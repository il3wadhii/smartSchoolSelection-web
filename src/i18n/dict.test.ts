// Checks the two dictionaries and that the code only asks for keys that exist.
// Run (from the repo root):  node --experimental-strip-types src/i18n/dict.test.ts
// Prints "dict.test: all passed (N keys)" or throws on the first failure. No dependency.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
// Node's type stripping needs the explicit .ts extension; tsc would object to it.
// @ts-ignore TS5097
import { en } from './en.ts';
// @ts-ignore TS5097
import { ar } from './ar.ts';

const enKeys = Object.keys(en);
const arKeys = Object.keys(ar);
const PLURAL_EXTRA = /\.(zero|two|few|many)$/;

// 1. every English text is filled in
for (const k of enKeys) assert.ok(typeof (en as Record<string, string>)[k] === 'string' && (en as Record<string, string>)[k].trim() !== '', `English value is empty: ${k}`);

// 2. same keys; Arabic may only ADD plural forms (.zero .two .few .many) of a key that has .other in English
for (const k of enKeys) assert.ok(k in ar, `Arabic is missing key: ${k}`);
for (const k of arKeys) {
  if (k in en) continue;
  assert.ok(PLURAL_EXTRA.test(k) && `${k.replace(PLURAL_EXTRA, '')}.other` in en, `Arabic has a key English does not: ${k}`);
}

// 3. a filled Arabic value keeps the placeholders, *marks* and <tags> of the English one
const ph = (s: string) => (s.match(/\{\w+\}/g) || []).sort().join(',');
const tags = (s: string) => (s.match(/<\/?\w+>/g) || []).sort().join(',');
const stars = (s: string) => (s.match(/\*/g) || []).length;
let filled = 0;
for (const k of arKeys) {
  const a = (ar as Record<string, string>)[k];
  if (!a || !a.trim() || /^TODO\b/.test(a.trim())) continue;
  filled++;
  const base = k in en ? k : `${k.replace(PLURAL_EXTRA, '')}.other`;
  const e = (en as Record<string, string>)[base];
  // plural forms may drop {count} (e.g. "two schools"), never add or rename a placeholder
  const aph = ph(a).split(',').filter(Boolean);
  const eph = ph(e).split(',').filter(Boolean);
  for (const p of aph) assert.ok(eph.includes(p), `Arabic ${k} has a placeholder English does not: ${p}`);
  if (k in en && !/\.(one|other)$/.test(k)) assert.equal(ph(a), ph(e), `placeholders differ: ${k}`);
  assert.equal(tags(a), tags(e), `tags differ: ${k}`);
  assert.equal(stars(a), stars(e), `*marks* differ: ${k}`);
  assert.ok(!/[٠-٩۰-۹]/.test(a), `Arabic-Indic digits in ${k}: use 0-9`);
}

// 4. plural pairs: .one has .other
for (const k of enKeys) if (k.endsWith('.one')) assert.ok(`${k.slice(0, -4)}.other` in en, `${k} has no .other`);

// 5. every literal t('key') / labelKey: 'key' in the code exists in English (a plural base counts)
// The dictionary files themselves (en.ts, ar.ts, parts/*) are skipped: they hold examples in comments.
// Comments in the other files are blanked before scanning, for the same reason.
const roots = ['src/app/preview', 'src/app/gate', 'src/i18n'];
const DICTIONARY_FILES = [join('src', 'i18n', 'en.ts'), join('src', 'i18n', 'ar.ts')];
const files: string[] = [];
const walk = (d: string) => {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.tsx?$/.test(n) && !/\.test\.ts$/.test(n) && !p.includes(join('src', 'i18n', 'parts')) && !DICTIONARY_FILES.includes(p)) files.push(p);
  }
};
for (const r of roots) walk(r);
// block comments, then // comments that start a line or follow a space (so 'https://…' is kept)
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const used = new Set<string>();
const missing: string[] = [];
for (const f of files) {
  const src = stripComments(readFileSync(f, 'utf8'));
  for (const m of src.matchAll(/\bt\(\s*'([A-Za-z0-9_.]+)'/g)) check(m[1], f);
  for (const m of src.matchAll(/[Kk]ey:\s*'([A-Za-z0-9_.]+\.[A-Za-z0-9_.]+)'/g)) check(m[1], f);
}
function check(key: string, f: string) {
  used.add(key);
  if (!(key in en) && !(`${key}.other` in en)) missing.push(`${key}  (${f})`);
}
assert.deepEqual(missing, [], `keys used in code but not in en.ts:\n${missing.join('\n')}`);

// information only: keys no literal call uses (dynamic keys such as home.chip.${k} look unused)
const unused = enKeys.filter((k) => !used.has(k) && !used.has(k.replace(/\.(one|other)$/, '')));
if (unused.length) console.log(`note: ${unused.length} keys have no literal t('…') call (dynamic keys are fine): ${unused.slice(0, 12).join(', ')}${unused.length > 12 ? ', …' : ''}`);

console.log(`dict.test: all passed (${enKeys.length} keys, ${filled} Arabic values filled)`);
