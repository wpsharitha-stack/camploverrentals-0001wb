import test from 'node:test';
import assert from 'node:assert/strict';
import { rentalDays, unitPrice, quote, addDays } from '../src/services/pricing.js';
import { validateSelection } from '../src/validation/booking.js';

const item = [{ slug: 'tent', quantity: 1 }];
const check = (start, end) => validateSelection({ start, end, items: item }, '2027-01-01').errors.length;

test('counts nights, at least one day', () => {
  assert.equal(rentalDays('2027-01-10', '2027-01-12'), 2);
  assert.equal(rentalDays('2027-01-10', '2027-01-10'), 1);
});
test('weekly rate applies to full weeks', () => {
  assert.equal(unitPrice(9, 100, 500), 700);
  assert.equal(unitPrice(9, 100, null), 900);
});
test('discount applies to rental, not deposit', () => {
  const q = quote([{ quantity: 2, daily: 1000, weekly: null, deposit: 500, discountPercent: 10 }], 2);
  assert.deepEqual([q.rental, q.discount, q.deposit, q.total], [4000, 400, 1000, 4600]);
});
test('date rules', () => {
  assert.equal(check('2027-01-02', '2027-01-03'), 0);
  assert.ok(check('2026-12-31', '2027-01-02'));
  assert.ok(check('2027-01-05', '2027-01-04'));
  assert.ok(check('2027-02-30', '2027-03-02'));
  assert.ok(check('2027-01-02', addDays('2027-01-02', 31)));
});
