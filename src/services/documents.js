// ID documents. Stored in R2 under id/, which no public URL serves.
import { BookingError } from './booking.js';
import { imageType } from '../admin/images.js';

export const MAX_ID_BYTES = 5 * 1024 * 1024;
export const KEEP_DAYS = 30;

// Judged by the first bytes of the file, never by its name or declared type.
export function documentType(bytes) {
  if ([0x25, 0x50, 0x44, 0x46, 0x2d].every((v, i) => bytes[i] === v)) return ['application/pdf', 'pdf'];
  return imageType(bytes);
}

const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const sha256 = async (text) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))));

// A problem here must not lose the booking, so it only returns null.
export async function issueUploadToken(env, reference) {
  if (!env.BUCKET) return null;
  try {
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    await env.DB.prepare(`INSERT INTO booking_upload_tokens (booking_id, token_hash, expires_at)
      VALUES ((SELECT id FROM bookings WHERE reference = ?1), ?2, datetime('now', '+30 minutes'))`).bind(reference, await sha256(token)).run();
    return token;
  } catch (error) {
    console.error(error);
    return null;
  }
}

// Stops reading as soon as the limit is passed, whatever Content-Length says.
async function readLimited(request) {
  const tooLarge = () => new BookingError('The file is larger than 5 MB.', 413);
  if (Number(request.headers.get('Content-Length')) > MAX_ID_BYTES) throw tooLarge();
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.length;
    if (size > MAX_ID_BYTES) throw tooLarge();
    chunks.push(chunk);
  }
  const bytes = new Uint8Array(size);
  chunks.reduce((at, chunk) => { bytes.set(chunk, at); return at + chunk.length; }, 0);
  return bytes;
}

export async function saveDocument(request, env, reference) {
  const refused = () => new BookingError('This upload link is not valid any more.', 403);
  const token = request.headers.get('X-Upload-Token') ?? '';
  if (!/^[a-f0-9]{64}$/.test(token)) throw refused();
  const hash = await sha256(token);
  const row = await env.DB.prepare(`SELECT t.booking_id AS id FROM booking_upload_tokens t JOIN bookings b ON b.id = t.booking_id
    WHERE b.reference = ?1 AND t.token_hash = ?2 AND t.expires_at > datetime('now')`).bind(reference, hash).first();
  if (!row) throw refused();

  const bytes = await readLimited(request);
  const type = documentType(bytes);
  if (!type) throw new BookingError('Only JPG, PNG, WebP or PDF files are allowed.', 415);

  // Use up the token first, so two uploads at once cannot both succeed.
  const used = await env.DB.prepare('DELETE FROM booking_upload_tokens WHERE booking_id = ?1 AND token_hash = ?2').bind(row.id, hash).run();
  if (!used.meta.changes) throw refused();

  const key = `id/${row.id}/${crypto.randomUUID()}.${type[1]}`;
  try {
    await env.BUCKET.put(key, bytes, { httpMetadata: { contentType: type[0] } });
    await env.DB.prepare('INSERT INTO booking_documents (booking_id, r2_key, content_type, size_bytes) VALUES (?1, ?2, ?3, ?4)')
      .bind(row.id, key, type[0], bytes.length).run();
  } catch (error) {
    await env.BUCKET.delete(key);
    // Give the token back so the customer can try again.
    await env.DB.prepare(`INSERT OR IGNORE INTO booking_upload_tokens (booking_id, token_hash, expires_at)
      VALUES (?1, ?2, datetime('now', '+30 minutes'))`).bind(row.id, hash).run();
    throw error;
  }
}

// Admin only. Always downloaded, never shown inside the site.
export async function sendDocument(env, bookingId) {
  const row = await env.DB.prepare(`SELECT d.r2_key, d.content_type, b.reference FROM booking_documents d
    JOIN bookings b ON b.id = d.booking_id WHERE d.booking_id = ?1`).bind(bookingId).first();
  const object = row && await env.BUCKET?.get(row.r2_key);
  if (!object) throw new BookingError('No ID document for this booking.', 404);
  return new Response(object.body, {
    headers: {
      'Content-Type': row.content_type,
      'Content-Disposition': `attachment; filename="ID-${row.reference}.${row.r2_key.split('.').pop()}"`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function removeDocument(env, bookingId) {
  const row = await env.DB.prepare('SELECT r2_key FROM booking_documents WHERE booking_id = ?1').bind(bookingId).first();
  if (!row) throw new BookingError('No ID document for this booking.', 404);
  // File first: if this fails the row stays and it is tried again.
  await env.BUCKET.delete(row.r2_key);
  await env.DB.prepare('DELETE FROM booking_documents WHERE booking_id = ?1').bind(bookingId).run();
}

// Runs from the cron job: removes copies KEEP_DAYS after a booking was returned or cancelled.
export async function purgeDocuments(env) {
  await env.DB.prepare("DELETE FROM booking_upload_tokens WHERE expires_at < datetime('now')").run();
  if (!env.BUCKET) return 0;
  const { results } = await env.DB.prepare(`SELECT d.booking_id AS id FROM booking_documents d JOIN bookings b ON b.id = d.booking_id
    WHERE b.status IN ('returned', 'cancelled')
      AND (SELECT MAX(e.created_at) FROM booking_events e WHERE e.booking_id = b.id) < datetime('now', ?1) LIMIT 20`).bind(`-${KEEP_DAYS} days`).all();
  for (const { id } of results) await removeDocument(env, id);
  return results.length;
}
