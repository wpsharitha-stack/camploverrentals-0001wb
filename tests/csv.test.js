import test from 'node:test';
import assert from 'node:assert/strict';
import { toCsv } from '../public/assets/js/admin/csv.js';

test('quotes are escaped and formulas cannot run in Excel', () => {
  assert.equal(toCsv(['a', 'b'], [['=1+1', 'say "hi"']]), '"a","b"\r\n"\'=1+1","say ""hi"""');
  assert.equal(toCsv(['p'], [['+94771234567']]), '"p"\r\n"\'+94771234567"');
});
