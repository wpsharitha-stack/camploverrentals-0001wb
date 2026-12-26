// Generic create / read / update / delete. Table and column names come only
// from resources.js, never from the request. Values are always bound.
import { RESOURCES } from './resources.js';
import { BookingError } from '../services/booking.js';
import { todayInColombo } from '../services/pricing.js';

const all = async (db, sql, ...p) => (await db.prepare(sql).bind(...p).all()).results;

export async function listRecords(db, key) {
  const { table } = RESOURCES[key];
  const rows = await all(db, `SELECT * FROM ${table} ORDER BY id DESC LIMIT 300`);
  if (key === 'packages') {
    const items = await all(db, 'SELECT i.package_id, p.slug, i.quantity FROM package_items i JOIN products p ON p.id = i.product_id');
    for (const row of rows) row.items = JSON.stringify(Object.fromEntries(items.filter((i) => i.package_id === row.id).map((i) => [i.slug, i.quantity])));
  }
  if (key === 'products') {
    const images = await all(db, 'SELECT id, product_id, r2_key FROM product_images ORDER BY sort_order, id');
    for (const row of rows) row.images = images.filter((i) => i.product_id === row.id);
  }
  return rows;
}

async function packageItems(db, json) {
  const entries = Object.entries(JSON.parse(json));
  if (!entries.length || entries.length > 10) throw new BookingError('A package needs 1 to 10 products.', 400);
  const products = await all(db, 'SELECT id, slug FROM products');
  return entries.map(([slug, quantity]) => {
    const product = products.find((p) => p.slug === slug);
    if (!product) throw new BookingError(`Unknown product: ${slug}`, 400);
    const n = Number(quantity);
    if (!Number.isInteger(n) || n < 1 || n > 10) throw new BookingError(`Quantity for ${slug} must be 1 to 10.`, 400);
    return { id: product.id, quantity: n };
  });
}

export async function saveRecord(db, key, id, values) {
  const { table, fields } = RESOURCES[key];
  const columns = fields.filter((f) => !f.virtual).map((f) => f.name);
  const params = columns.map((c) => values[c]);
  const items = key === 'packages' ? await packageItems(db, values.items) : null;

  if (key === 'products' && id) {
    const row = await db.prepare('SELECT MAX(reserved) AS n FROM inventory_days WHERE product_id = ?1 AND day >= ?2').bind(id, todayInColombo()).first();
    if (values.total_qty < (row.n ?? 0)) throw new BookingError(`${row.n} are already booked on some days. The quantity cannot be lower.`);
  }

  const main = id
    ? db.prepare(`UPDATE ${table} SET ${columns.map((c, i) => `${c} = ?${i + 1}`).join(', ')}, updated_at = datetime('now') WHERE id = ?${columns.length + 1}`).bind(...params, id)
    : db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map((_, i) => `?${i + 1}`).join(', ')})`).bind(...params);

  try {
    const statements = [main];
    if (items) {
      const packageId = '(SELECT id FROM rental_packages WHERE slug = ?1)';
      statements.push(db.prepare(`DELETE FROM package_items WHERE package_id = ${packageId}`).bind(values.slug));
      for (const item of items) {
        statements.push(db.prepare(`INSERT INTO package_items (package_id, product_id, quantity) VALUES (${packageId}, ?2, ?3)`).bind(values.slug, item.id, item.quantity));
      }
    }
    const [result] = await db.batch(statements);
    if (id && !result.meta.changes) throw new BookingError('Record not found.', 404);
  } catch (error) {
    if (error instanceof BookingError) throw error;
    if (String(error.message).includes('UNIQUE')) throw new BookingError('That name is already used.');
    if (String(error.message).includes('FOREIGN KEY')) throw new BookingError('A linked record does not exist.', 400);
    throw error;
  }
}

// Records used by bookings cannot be deleted; they are hidden instead.
export async function removeRecord(env, key, id) {
  const { table, fields } = RESOURCES[key];
  const images = key === 'products' ? await all(env.DB, 'SELECT r2_key FROM product_images WHERE product_id = ?1', id) : [];
  try {
    await env.DB.prepare(`DELETE FROM ${table} WHERE id = ?1`).bind(id).run();
  } catch (error) {
    if (!String(error.message).includes('FOREIGN KEY') || !fields.some((f) => f.name === 'active')) throw error;
    await env.DB.prepare(`UPDATE ${table} SET active = 0 WHERE id = ?1`).bind(id).run();
    return { hidden: true };
  }
  if (images.length) await env.BUCKET.delete(images.map((i) => i.r2_key));
  return { deleted: true };
}
