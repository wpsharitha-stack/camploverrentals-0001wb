import test from 'node:test';
import assert from 'node:assert/strict';
import { toWhatsAppNumber, bookingMessage } from '../public/assets/js/admin/whatsapp.js';
import { notifyOwner } from '../src/services/notify.js';
import { adminConfig } from '../scripts/make-admin-config.js';

test('formats Sri Lankan numbers', () => {
  assert.equal(toWhatsAppNumber('077 123 4567'), '94771234567');
  assert.equal(toWhatsAppNumber('+94771234567'), '94771234567');
  assert.equal(toWhatsAppNumber('12'), null);
});
test('message matches the booking status', () => {
  const booking = { name: 'A', reference: 'CL-1', start_date: '2027-01-01', end_date: '2027-01-02', total_cents: 100, deposit_cents: 0, status: 'pending' };
  assert.match(bookingMessage(booking), /not confirmed yet/);
  assert.match(bookingMessage({ ...booking, status: 'confirmed' }), /is confirmed/);
});
test('alerts are off without secrets and never throw', async () => {
  assert.equal(await notifyOwner({}, 'x'), false);
  const env = { TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '1' };
  assert.equal(await notifyOwner(env, 'x', async () => { throw new Error('offline'); }), false);
});
test('admin config gets its own name and no cron', () => {
  const out = adminConfig('name = "site"\n[[d1_databases]]\nbinding = "DB"\n\n# note\n[triggers]\ncrons = ["*/15 * * * *"]\n\n[vars]\nA = ""\n');
  assert.match(out, /name = "site-admin"/);
  assert.doesNotMatch(out, /crons/);
  assert.match(out, /binding = "DB"[\s\S]*\[vars\]/);
});
