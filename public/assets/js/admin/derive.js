// The slow part of password hashing runs in the browser (and in the set-password script),
// so the Worker stays within the free plan's CPU limit. The Worker hashes the result again.
const ITERATIONS = 600_000;

export async function deriveKey(email, password) {
  const bytes = (text) => new TextEncoder().encode(text);
  const material = await crypto.subtle.importKey('raw', bytes(password), 'PBKDF2', false, ['deriveBits']);
  const salt = bytes(`camploverentals|${email.trim().toLowerCase()}`);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, material, 256);
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
}
