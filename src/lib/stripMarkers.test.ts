// Run (from the repo root):  node --experimental-strip-types src/lib/stripMarkers.test.ts
// Prints "stripMarkers.test: all passed" or throws on the first failure. No dependency.
import assert from 'node:assert/strict';
// @ts-ignore TS5097
import { stripNameMarkers } from './stripMarkers.ts';

assert.equal(stripNameMarkers('أُنشئت {{Al-Bayan Bilingual School}} برؤية'), 'أُنشئت Al-Bayan Bilingual School برؤية');
assert.equal(stripNameMarkers('{{A}} و {{B}}'), 'A و B');
assert.equal(stripNameMarkers("تقدم {{Al-Ru'ya Bilingual School}} (RBS)"), "تقدم Al-Ru'ya Bilingual School (RBS)");
assert.equal(stripNameMarkers('{{The American School of Kuwait}}، التي'), 'The American School of Kuwait، التي');
// text without markers is returned unchanged
assert.equal(stripNameMarkers('KIES مدرسة نهارية'), 'KIES مدرسة نهارية');
assert.equal(stripNameMarkers('line one\n\nline two'), 'line one\n\nline two');
assert.equal(stripNameMarkers('a { b } c'), 'a { b } c');
// empty / missing
assert.equal(stripNameMarkers(''), '');
assert.equal(stripNameMarkers(null), '');
assert.equal(stripNameMarkers(undefined), '');
// no double brace is left in a normal marked text
assert.ok(!/\{\{|\}\}/.test(stripNameMarkers('{{x}} y {{z}}')));

console.log('stripMarkers.test: all passed');
