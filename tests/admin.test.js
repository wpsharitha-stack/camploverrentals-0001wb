import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRecord } from '../src/admin/validate.js';
import { RESOURCES } from '../src/admin/resources.js';
import { imageType } from '../src/admin/images.js';

const good = { name: 'Tent', slug: 'tent', category_id: '1', daily_rate_cents: '1500', total_qty: '3', specs_json: 'Size: 2', included_json: 'Bag\nPegs' };

test('converts rupees, lines and pairs', () => {
  const { values, errors } = validateRecord(RESOURCES.products.fields, good);
  assert.deepEqual(errors, []);
  assert.equal(values.daily_rate_cents, 150000);
  assert.equal(values.weekly_rate_cents, null);
  assert.equal(values.included_json, '["Bag","Pegs"]');
});
test('rejects negative price and bad URL name', () => {
  assert.equal(validateRecord(RESOURCES.products.fields, { ...good, daily_rate_cents: '-1', slug: 'Bad Name' }).errors.length, 2);
});
test('accepts real image bytes only', () => {
  assert.equal(imageType(new Uint8Array([0xff, 0xd8, 0xff, 0]))[1], 'jpg');
  assert.equal(imageType(new TextEncoder().encode('<svg></svg>')), null);
});
