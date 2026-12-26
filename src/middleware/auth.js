// Admin authentication: Cloudflare Access signs a token (JWT); we verify it here,
// then check the email against the users table.
const LOCAL = new Set(['localhost', '127.0.0.1']);
const decode = (part) => Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const json = (part) => JSON.parse(new TextDecoder().decode(decode(part)));

export async function verifyAccessToken(token, env, fetchKeys = fetch) {
  if (!env.TEAM_DOMAIN || !env.POLICY_AUD || !token) return null;
  try {
    const [head, body, signature, extra] = token.split('.');
    if (!signature || extra !== undefined) return null;
    const header = json(head);
    const claims = json(body);
    const issuer = env.TEAM_DOMAIN.replace(/\/+$/, '');
    const now = Date.now() / 1000;
    if (header.alg !== 'RS256' || claims.iss !== issuer) return null;
    if (![claims.aud].flat().includes(env.POLICY_AUD)) return null;
    if (!(claims.exp > now) || (claims.nbf && claims.nbf > now + 60)) return null;

    const response = await fetchKeys(`${issuer}/cdn-cgi/access/certs`);
    const jwk = (await response.json()).keys.find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
    const key = await crypto.subtle.importKey('jwk', jwk, algorithm, false, ['verify']);
    const valid = await crypto.subtle.verify(algorithm, key, decode(signature), new TextEncoder().encode(`${head}.${body}`));
    return valid && typeof claims.email === 'string' ? claims.email : null;
  } catch {
    return null;
  }
}

export async function requireAdmin(request, env) {
  // Local development only: DEV_ADMIN_EMAIL comes from .dev.vars, never deployed.
  const email = LOCAL.has(new URL(request.url).hostname) && env.DEV_ADMIN_EMAIL
    ? env.DEV_ADMIN_EMAIL
    : await verifyAccessToken(request.headers.get('Cf-Access-Jwt-Assertion'), env);
  if (!email) return null;
  return env.DB.prepare('SELECT email, role FROM users WHERE email = ?1 AND active = 1').bind(email).first();
}
