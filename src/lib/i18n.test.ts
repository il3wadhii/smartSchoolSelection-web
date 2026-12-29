// Plain checks for the language helpers. Run (from the repo root):
//   node --experimental-strip-types src/lib/i18n.test.ts
// Prints "i18n.test: all passed" or throws on the first failure. No dependency.
import assert from 'node:assert/strict';
// Node's type stripping needs the explicit .ts extension; tsc would object to it.
// @ts-ignore TS5097
import { pickLang, dirOf, searchWithLang, interpolate, translate, formatNumber, formatDate, splitMarked, markedWords, langBootScript } from './i18n.ts';

// ── pickLang: English default, URL beats stored, OFF ignores everything ──
assert.equal(pickLang({ enabled: true }), 'en');
assert.equal(pickLang({ enabled: true, stored: 'ar' }), 'ar');
assert.equal(pickLang({ enabled: true, stored: 'ar', query: 'en' }), 'en');
assert.equal(pickLang({ enabled: true, query: 'ar', stored: 'en' }), 'ar');
assert.equal(pickLang({ enabled: true, stored: 'fr' }), 'en');
assert.equal(pickLang({ enabled: true, query: 'xx', stored: 'ar' }), 'ar');
assert.equal(pickLang({ enabled: false, stored: 'ar' }), 'en');
assert.equal(pickLang({ enabled: false, query: 'ar', stored: 'ar' }), 'en');
assert.equal(dirOf('ar'), 'rtl');
assert.equal(dirOf('en'), 'ltr');

// ── searchWithLang keeps every other filter ──
assert.equal(searchWithLang('', 'ar'), '?lang=ar');
assert.equal(searchWithLang('?q=salwa&seats=1', 'ar'), '?q=salwa&seats=1&lang=ar');
assert.equal(searchWithLang('?q=salwa&lang=ar&seats=1', 'en'), '?q=salwa&seats=1');
assert.equal(searchWithLang('?lang=ar', 'en'), '');
assert.equal(searchWithLang('', 'en'), '');

// ── interpolate: unknown names stay, inserted text is not scanned again ──
assert.equal(interpolate('Hi {name}', { name: 'Sara' }), 'Hi Sara');
assert.equal(interpolate('{a} and {b}', { a: 1 }), '1 and {b}');
assert.equal(interpolate('{a}', { a: '{b}', b: 'x' }), '{b}');
assert.equal(interpolate('{a}', { a: 0 }), '0');
assert.equal(interpolate('{a}', { a: undefined }), '{a}');
assert.equal(interpolate('{a}', { a: null }), '{a}');
assert.equal(interpolate('no vars {a}'), 'no vars {a}');
assert.equal(interpolate('{link}', { link: '\u0001' }), '\u0001');

// ── translate: fallback, plurals ──
const en = { hi: 'Hello {name}', 'n.one': '{count} school', 'n.other': '{count} schools', only: 'English only', seats: '{count} seats' };
const ar = { hi: 'مرحبا {name}', 'n.one': '', 'n.other': 'X {count}', 'n.few': 'F {count}', only: '', seats: 'TODO' };
assert.equal(translate(en, ar, 'en', 'hi', { name: 'Sara' }), 'Hello Sara');
assert.equal(translate(en, ar, 'ar', 'hi', { name: 'Sara' }), 'مرحبا Sara');
assert.equal(translate(en, ar, 'ar', 'only'), 'English only');           // empty -> English
assert.equal(translate(en, ar, 'ar', 'seats', { count: 3 }), '3 seats'); // TODO -> English
assert.equal(translate(en, ar, 'ar', 'missing.key'), 'missing.key');     // unknown -> the key
assert.equal(translate(en, {}, 'ar', 'hi', { name: 'A' }), 'Hello A');
assert.equal(translate(en, ar, 'en', 'n', { count: 1 }), '1 school');
assert.equal(translate(en, ar, 'en', 'n', { count: 0 }), '0 schools');
assert.equal(translate(en, ar, 'en', 'n', { count: 2 }), '2 schools');
assert.equal(translate(en, ar, 'en', 'n', { count: '1' }), '1 school');
assert.equal(translate(en, ar, 'ar', 'n', { count: 5 }), 'F 5');          // Arabic "few"
assert.equal(translate(en, ar, 'ar', 'n', { count: 1 }), 'X 1');          // .one empty -> .other filled in Arabic
assert.equal(translate(en, { 'n.other': '' }, 'ar', 'n', { count: 1 }), '1 school'); // nothing in Arabic -> English rule

// ── numbers and dates: Western digits, money shape 1,200.000 ──
const money = { minimumFractionDigits: 3, maximumFractionDigits: 3 } as const;
assert.equal(formatNumber(1200, 'en', money), '1,200.000');
assert.equal(formatNumber(1005.5, 'en', money), '1,005.500');
assert.equal(formatNumber(0, 'en', money), '0.000');
assert.equal(formatNumber(-0, 'en', money), '0.000');
assert.equal(formatNumber(null, 'en'), '—');
assert.equal(formatNumber(NaN, 'ar'), '—');
assert.equal(formatNumber(39, 'en'), '39');
const arNum = formatNumber(1234567, 'ar');
assert.ok(/^[0-9.,٫٬  ]+$/.test(arNum), `Arabic number keeps Western digits: ${arNum}`);
assert.ok(!/[٠-٩۰-۹]/.test(arNum));
const iso = '2026-01-05T12:00:00Z';
assert.equal(formatDate(iso, 'en', { day: 'numeric', month: 'short', timeZone: 'UTC' }), '5 Jan');
const arDate = formatDate(iso, 'ar', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
assert.ok(/[0-9]/.test(arDate) && !/[٠-٩۰-۹]/.test(arDate), `Arabic date keeps Western digits: ${arDate}`);
assert.equal(formatDate('nonsense', 'en'), '');
assert.equal(formatDate(null, 'en'), '');

// ── *marked* parts ──
assert.deepEqual(splitMarked('Find and *compare* schools'), [
  { text: 'Find and ', on: false }, { text: 'compare', on: true }, { text: ' schools', on: false },
]);
assert.deepEqual(splitMarked('plain'), [{ text: 'plain', on: false }]);
assert.deepEqual(splitMarked('*all*'), [{ text: 'all', on: true }]);
assert.deepEqual(markedWords('Find and *compare* schools in Kuwait').map((w) => w.text + (w.on ? '!' : '')),
  ['Find', 'and', 'compare!', 'schools', 'in', 'Kuwait']);
assert.deepEqual(markedWords('*easier way* to choose').map((w) => w.text + (w.on ? '!' : '')), ['easier!', 'way!', 'to', 'choose']);

// ── boot script: runs against a fake page ──
function boot(enabled: boolean, search: string, stored: string | null, onPrev: boolean) {
  const html: Record<string, string> = {};
  const prev: Record<string, string> = {};
  const doc = {
    documentElement: html,
    currentScript: { parentElement: { classList: { contains: (c: string) => onPrev && c === 'prev' }, ...prev } },
  };
  const el = doc.currentScript.parentElement as Record<string, unknown>;
  const store = { getItem: () => stored };
  new Function('document', 'location', 'localStorage', 'URLSearchParams', langBootScript(enabled))(doc, { search }, store, URLSearchParams);
  return { html, prevLang: el.lang, prevDir: el.dir };
}
let r = boot(true, '', 'ar', true);
assert.deepEqual([r.html.lang, r.html.dir, r.prevLang, r.prevDir], ['ar', 'rtl', 'ar', 'rtl']);
r = boot(true, '?lang=en', 'ar', true);
assert.deepEqual([r.html.lang, r.html.dir], ['en', 'ltr']);
r = boot(true, '', null, false);
assert.deepEqual([r.html.lang, r.html.dir, r.prevLang], ['en', 'ltr', undefined]);
r = boot(false, '?lang=ar', 'ar', true);
assert.deepEqual([r.html.lang, r.html.dir, r.prevLang, r.prevDir], ['en', 'ltr', 'en', 'ltr']); // Arabic off: ignores 'ar'

console.log('i18n.test: all passed');
