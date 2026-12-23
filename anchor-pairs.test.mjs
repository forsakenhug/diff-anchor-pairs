import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pairAnchor } from './anchor-pairs.mjs';
const c = (old, updated = old) => ({ old, new: updated });
const d = old => ({ old, new: null });
const a = updated => ({ old: null, new: updated });
const sample = [[c(1), d(2), d(3), a(2), a(3), c(4)]];
const p = (hunks, side, line) => pairAnchor(hunks, { side, line });

test('first replacement partners the first deletion, not the nearest deletion', () => {
  assert.deepEqual(p(sample, 'new', 2), { status: 'ordinal', old: 2, new: 2 });
});
test('second replacement does not borrow a line from the next item', () => {
  assert.deepEqual(p(sample, 'new', 3), { status: 'ordinal', old: 3, new: 3 });
});
test('old-side comments get the same pairing, with unequal line offsets', () => {
  const rows = [[d(18), d(19), a(22), a(23)]];
  assert.deepEqual(p(rows, 'old', 19), { status: 'ordinal', old: 19, new: 23 });
});
test('context maps its explicit old and new numbers', () => {
  assert.deepEqual(p([[c(14, 20)]], 'old', 14), { status: 'context', old: 14, new: 20 });
});
test('unequal edit stays on the selected side', () => {
  assert.deepEqual(p([[d(5), a(5), a(6)]], 'new', 6), { status: 'unpaired', old: null, new: 6 });
});
test('insertion does not borrow a deletion from a different hunk', () => {
  assert.deepEqual(p([[d(15)], [a(53)]], 'new', 53), { status: 'unpaired', old: null, new: 53 });
});
test('context ends the run even inside the same hunk', () => {
  assert.deepEqual(p([[d(3), c(4, 3), a(4)]], 'old', 3), { status: 'unpaired', old: 3, new: null });
});
test('pure deletion stays on the old side', () => {
  assert.deepEqual(p([[d(20), d(21)]], 'old', 21), { status: 'unpaired', old: 21, new: null });
});
test('a line outside all hunks is reported as unknown', () => {
  assert.deepEqual(p(sample, 'new', 30), { status: 'not-in-hunk', old: null, new: null, line: 30 });
});
test('a duplicate or malformed input is rejected', () => {
  assert.throws(() => p([[d(3)], [d(3)]], 'old', 3), /Ambiguous/);
  assert.throws(() => p([[{ old: 0, new: null }]], 'new', 1), /Invalid hunk row/);
  assert.throws(() => p(sample, 'left', 2), /Choose old or new/);
});