import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentPrice, nowInColombo } from '../src/services/pricing.js';
import { validateRecord } from '../src/admin/validate.js';
import { RESOURCES } from '../src/admin/resources.js';

const row = { daily_rate_cents: 100000, weekly_rate_cents: 600000, marked_price_cents: null, sale_price_cents: 70000, offer_enabled: 1, offer_ends_at: '2027-01-10T18:00' };
const at = (iso) => new Date(iso);

test('offer price applies until the end time in Sri Lanka, then the regular price returns', () => {
  const before = currentPrice(row, at('2027-01-10T17:59:00+05:30'));
  assert.deepEqual([before.daily, before.weekly, before.compare, before.offerLeft], [70000, 490000, 100000, 60]);
  const after = currentPrice(row, at('2027-01-10T18:00:00+05:30'));
  assert.deepEqual([after.daily, after.weekly, after.compare, after.offerLeft], [100000, 600000, null, null]);
  assert.equal(nowInColombo(at('2027-01-01T00:00:00Z')), '2027-01-01T05:30');
});

test('a sale without a time limit stays, and the marked price is the one crossed out', () => {
  const p = currentPrice({ ...row, offer_enabled: 0, offer_ends_at: null, marked_price_cents: 120000 });
  assert.deepEqual([p.daily, p.compare, p.offerLeft], [70000, 120000, null]);
});

test('admin form refuses prices and offers that make no sense', () => {
  const good = { name: 'Tent', slug: 'tent', category_id: '1', daily_rate_cents: '1000', total_qty: '1' };
  const errors = (extra) => validateRecord(RESOURCES.products.fields, { ...good, ...extra }).errors.join(' ');
  assert.equal(errors({}), '');
  assert.equal(errors({ sale_price_cents: '700', marked_price_cents: '1200', offer_enabled: true, offer_ends_at: '2099-01-01T10:00' }), '');
  assert.match(errors({ sale_price_cents: '1000' }), /lower than/);
  assert.match(errors({ marked_price_cents: '900' }), /higher than/);
  assert.match(errors({ offer_enabled: true }), /needs a sale price.*Choose when/);
  assert.match(errors({ sale_price_cents: '700', offer_enabled: true, offer_ends_at: '2000-01-01T10:00' }), /has passed/);
});
