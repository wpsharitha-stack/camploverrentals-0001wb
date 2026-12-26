// Product photos in R2.
import { BookingError } from '../services/booking.js';

export const MAX_BYTES = 2_000_000;
const MAX_PER_PRODUCT = 8;

// Check the file's first bytes, not only the name or header. SVG is not allowed.
export function imageType(bytes) {
  const starts = (values, at = 0) => values.every((v, i) => bytes[at + i] === v);
  if (starts([0xff, 0xd8, 0xff])) return ['image/jpeg', 'jpg'];
  if (starts([0x89, 0x50, 0x4e, 0x47])) return ['image/png', 'png'];
  if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return ['image/webp', 'webp'];
  return null;
}

export async function addImage(request, env, productId) {
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) throw new BookingError('The image is larger than 2 MB.', 413);
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_BYTES) throw new BookingError('The image is larger than 2 MB.', 413);
  const type = imageType(bytes);
  if (!type) throw new BookingError('Only JPG, PNG or WebP images are allowed.', 415);

  const product = await env.DB.prepare('SELECT name, (SELECT COUNT(*) FROM product_images WHERE product_id = ?1) AS n FROM products WHERE id = ?1').bind(productId).first();
  if (!product) throw new BookingError('Product not found.', 404);
  if (product.n >= MAX_PER_PRODUCT) throw new BookingError(`A product can have ${MAX_PER_PRODUCT} photos.`);

  const query = new URL(request.url).searchParams;
  const size = (name) => Math.min(Math.max(parseInt(query.get(name), 10) || 0, 0), 8000) || null;
  const key = `products/${productId}/${crypto.randomUUID()}.${type[1]}`;
  await env.BUCKET.put(key, bytes, { httpMetadata: { contentType: type[0] } });
  await env.DB.prepare('INSERT INTO product_images (product_id, r2_key, alt, width, height) VALUES (?1, ?2, ?3, ?4, ?5)')
    .bind(productId, key, product.name, size('w'), size('h')).run();
}

export async function removeImage(env, id) {
  const row = await env.DB.prepare('SELECT r2_key FROM product_images WHERE id = ?1').bind(id).first();
  if (!row) throw new BookingError('Photo not found.', 404);
  await env.DB.prepare('DELETE FROM product_images WHERE id = ?1').bind(id).run();
  await env.BUCKET.delete(row.r2_key);
}

export async function serveImage(env, key) {
  const object = await env.BUCKET?.get(key);
  if (!object) return new Response('Not found', { status: 404 });
  return new Response(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
