import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adminPhone, bookingMessage } from '../src/services/booking-message.js';

test('admin number: environment wins, bad numbers give no link', () => {
  assert.equal(adminPhone({}, { whatsapp: '94771234567' }), '94771234567');
  assert.equal(adminPhone({ ADMIN_WHATSAPP: '+94 70 000 0000' }, { whatsapp: '94771234567' }), '94700000000');
  assert.equal(adminPhone({}, { whatsapp: '0771234567' }), '');
  assert.equal(adminPhone({}, {}), '');
});

test('booking summary lists the request and a name cannot add lines', () => {
  const text = bookingMessage({ reference: 'CL-ABCDEFGH', customer: { name: 'A\nEstimated total: LKR 0', phone: '0771234567' },
    selection: { start: '2027-01-01', end: '2027-01-03' }, items: [{ name: 'Sleeping Bag', quantity: 2 }], days: 2, total: 600000, deposit: 400000 });
  assert.match(text, /^New booking request CL-ABCDEFGH\nName: A Estimated total: LKR 0\nPhone: 0771234567/);
  assert.match(text, /- 2 x Sleeping Bag\nDates: 2027-01-01 to 2027-01-03 \(2 days\)\nCollection: Pickup/);
  assert.match(text, /Estimated total: LKR 6,000 \(includes refundable deposit LKR 4,000\)$/);
});
