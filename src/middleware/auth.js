// Admin login: email + password, then a random session token in an HttpOnly cookie.
// Only hashes are stored, both for passwords and for session tokens.
export const SESSION_SECONDS = 8 * 60 * 60;
const MAX_ATTEMPTS = 5;
const LOCK_SECONDS = 15 * 60;

export const sha256 = async (text) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
};

// __Host- cookies require HTTPS. Plain HTTP happens only on your own computer.
const cookieName = (request) => (new URL(request.url).protocol === 'https:' ? '__Host-session' : 'session');

export function sessionCookie(request, token, maxAge) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${cookieName(request)}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}

export function readToken(request) {
  const name = cookieName(request);
  for (const part of (request.headers.get('Cookie') ?? '').split(';')) {
    const [key, value] = part.trim().split('=');
    if (key === name && /^[a-f0-9]{64}$/.test(value ?? '')) return value;
  }
  return null;
}

export async function requireAdmin(request, env) {
  const token = readToken(request);
  if (!token) return null;
  return env.DB.prepare(`SELECT u.email, u.role FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?1 AND s.expires_at > ?2 AND u.active = 1`)
    .bind(await sha256(token), Math.floor(Date.now() / 1000)).first();
}

// Returns a new session token, or null. The attempt is counted before the password is checked,
// so sending many guesses at the same moment does not help.
export async function login(env, email, key) {
  const db = env.DB;
  const now = Math.floor(Date.now() / 1000);
  const user = await db.prepare(`UPDATE users SET failed_logins = failed_logins + 1
    WHERE email = ?1 AND active = 1 AND (locked_until IS NULL OR locked_until <= ?2)
    RETURNING id, password_hash, failed_logins`).bind(email, now).first();
  if (!user) return null;

  const correct = user.failed_logins <= MAX_ATTEMPTS && user.password_hash === await sha256(key);
  if (!correct) {
    if (user.failed_logins >= MAX_ATTEMPTS) {
      await db.prepare('UPDATE users SET failed_logins = 0, locked_until = ?1 WHERE id = ?2').bind(now + LOCK_SECONDS, user.id).run();
    }
    return null;
  }

  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
  await db.batch([
    db.prepare('UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = ?1').bind(user.id),
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?1').bind(now),
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?1, ?2, ?3)').bind(await sha256(token), user.id, now + SESSION_SECONDS),
  ]);
  return token;
}

// Password reset with the recovery key, a Cloudflare secret only the owner knows.
// To send a reset link by email instead, create a one-time token here and mail it
// with your email provider, then accept that token in place of the recovery key.
export const RECOVERY_KEY_MIN = 20;

export async function resetPassword(env, email, recoveryKey, key) {
  if (await sha256(recoveryKey) !== await sha256(env.ADMIN_RESET_KEY)) return false;
  const user = await env.DB.prepare('SELECT id FROM users WHERE email = ?1 AND active = 1').bind(email).first();
  if (!user) return false;
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash = ?1, failed_logins = 0, locked_until = NULL WHERE id = ?2').bind(await sha256(key), user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(user.id),
  ]);
  return true;
}

export async function logout(request, env) {
  const token = readToken(request);
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(await sha256(token)).run();
}
