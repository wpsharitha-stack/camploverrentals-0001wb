import test from 'node:test';
import assert from 'node:assert/strict';
import { sha256, readToken, sessionCookie } from '../src/middleware/auth.js';
import { deriveKey } from '../public/assets/js/admin/derive.js';

const token = 'a'.repeat(64);
const request = (url, cookie) => new Request(url, { headers: cookie ? { Cookie: cookie } : {} });

test('sha256 gives the known value', async () => assert.equal(await sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'));
test('the same email and password give the same key', async () => {
  const key = await deriveKey(' Owner@Example.com ', 'correct horse battery');
  assert.match(key, /^[a-f0-9]{64}$/);
  assert.equal(key, await deriveKey('owner@example.com', 'correct horse battery'));
  assert.notEqual(key, await deriveKey('other@example.com', 'correct horse battery'));
});
test('live cookie is HttpOnly, Secure and SameSite', () => {
  const cookie = sessionCookie(request('https://x.dev/'), token, 60);
  assert.match(cookie, /^__Host-session=/);
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) assert.match(cookie, new RegExp(flag));
});
test('only a well formed token is read', () => {
  assert.equal(readToken(request('https://x.dev/', `a=1; __Host-session=${token}`)), token);
  assert.equal(readToken(request('https://x.dev/', `session=${token}`)), null);
  assert.equal(readToken(request('https://x.dev/', '__Host-session=nope')), null);
  assert.equal(readToken(request('https://x.dev/')), null);
});
