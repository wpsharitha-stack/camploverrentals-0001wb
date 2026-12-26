import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyAccessToken } from '../src/middleware/auth.js';

const env = { TEAM_DOMAIN: 'https://team.cloudflareaccess.com', POLICY_AUD: 'aud-1' };
const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };
const pair = await crypto.subtle.generateKey(algorithm, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' };
const keys = async () => Response.json({ keys: [jwk] });
const b64 = (v) => Buffer.from(v).toString('base64url');

async function token(changes = {}) {
  const claims = { iss: env.TEAM_DOMAIN, aud: [env.POLICY_AUD], exp: Date.now() / 1000 + 600, email: 'a@example.com', ...changes };
  const unsigned = `${b64(JSON.stringify({ alg: 'RS256', kid: 'k1' }))}.${b64(JSON.stringify(claims))}`;
  const signature = await crypto.subtle.sign(algorithm, pair.privateKey, new TextEncoder().encode(unsigned));
  return `${unsigned}.${b64(new Uint8Array(signature))}`;
}

test('valid token gives the email', async () => assert.equal(await verifyAccessToken(await token(), env, keys), 'a@example.com'));
test('expired token is rejected', async () => assert.equal(await verifyAccessToken(await token({ exp: 1 }), env, keys), null));
test('wrong audience is rejected', async () => assert.equal(await verifyAccessToken(await token({ aud: ['x'] }), env, keys), null));
test('changed payload is rejected', async () => {
  const [h, , s] = (await token()).split('.');
  const forged = b64(JSON.stringify({ iss: env.TEAM_DOMAIN, aud: env.POLICY_AUD, exp: 9e9, email: 'evil@example.com' }));
  assert.equal(await verifyAccessToken(`${h}.${forged}.${s}`, env, keys), null);
});
test('missing settings reject everything', async () => assert.equal(await verifyAccessToken(await token(), {}, keys), null));
