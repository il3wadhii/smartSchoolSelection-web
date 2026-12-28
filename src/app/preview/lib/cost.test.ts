// Plain checks for the money formatter and the "not published is not zero" rule.
// Run:  node --experimental-strip-types src/app/preview/lib/cost.test.ts
// Prints "cost.test: all passed" or throws on the first failure. No dependency.
import assert from 'node:assert/strict';
// Node's type stripping needs the explicit .ts extension; tsc would object to it.
// @ts-ignore TS5097
import { num, kwd, costFor, familyTotals } from './cost.ts';

// whole numbers, fractions, zero
assert.equal(num(1200), '1,200.000');
assert.equal(num(1005.5), '1,005.500');
assert.equal(num(0), '0.000');
assert.equal(num(-0), '0.000');

// monthly = yearly / 12, same formatter
assert.equal(num(1200 / 12), '100.000');
assert.equal(num(1000 / 12), '83.333');

// sibling discount fraction: 10% of 1005
assert.equal(num(1005 * 0.1), '100.500');

// currency label is always KWD, never KD
assert.equal(kwd(1200), '1,200.000 KWD');
assert.equal(kwd(0), '0.000 KWD');
assert.ok(!kwd(1200).includes('KD '), 'never KD');

// not published is not zero
for (const v of [null, undefined, NaN, Infinity]) {
  assert.equal(num(v as number), '—');
  assert.equal(kwd(v as number), '—');
}

// costFor: discount and monthly keep their decimals
const info = {
  schoolID: 1,
  schoolName: 'Test School',
  gradeFees: [{ grade: 'KG1', fees: 1005 }],
  extraFees: [],
  siblingDiscountPct: 10,
};
const sib = costFor(info, 'KG1', {}, true);
assert.equal(num(sib.discount), '100.500');
assert.equal(num(sib.perYear), '904.500');
assert.equal(num(sib.perMonth), '75.375');

// familyTotals: a grade with no fee is notPublished, left out, and not zero
const kid = { id: 'a', name: 'A', grade: 'Grade 5', schoolID: 1, on: {} };
const t = familyTotals([kid], { 1: info });
assert.equal(t.rows[0].notPublished, true);
assert.equal(t.rows[0].cost, null);
assert.equal(t.noFees, 1);
assert.equal(t.complete, false);
// the page shows '—' for a missing cost, never '0.000'
// (read through a typed helper: after the null check above, tsc narrows cost to never)
const perYearShown = (row: { cost: { perYear: number } | null }): string => num(row.cost?.perYear);
assert.equal(perYearShown(t.rows[0]), '—');

console.log('cost.test: all passed');
