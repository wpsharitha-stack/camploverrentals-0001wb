import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContact } from '../src/validation/contact.js';

const good = { name: 'Test Person', phone: '0771234567', message: 'I want to rent a tent.' };

test('accepts a valid message', () => assert.deepEqual(validateContact(good).errors, []));
test('needs a phone or email', () => assert.ok(validateContact({ ...good, phone: '' }).errors.length));
test('rejects a bad email', () => assert.ok(validateContact({ ...good, email: 'abc' }).errors.length));
test('rejects wrong types', () => assert.ok(validateContact({ name: 5, message: [] }).errors.length));
