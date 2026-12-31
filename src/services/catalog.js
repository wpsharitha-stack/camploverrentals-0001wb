// All catalogue reads. Every query uses bound parameters.
const all = async (db, sql, ...params) => (await db.prepare(sql).bind(...params).all()).results;

import { currentPrice } from './pricing.js';

const PRODUCT = `SELECT p.marked_price_cents, p.sale_price_cents, p.offer_enabled, p.offer_ends_at, p.slug, c.slug AS category, c.name AS category_name, p.name, p.summary,
  p.daily_rate_cents, p.weekly_rate_cents, p.deposit_cents, p.total_qty, p.specs_json, p.included_json, p.rental_conditions,
  (SELECT json_group_array(json_object('key', r2_key, 'alt', alt, 'w', width, 'h', height))
    FROM (SELECT * FROM product_images WHERE product_id = p.id ORDER BY sort_order, id)) AS images_json
  FROM products p JOIN categories c ON c.id = p.category_id WHERE p.active = 1 AND c.active = 1`;

const rupees = (cents) => (cents == null ? null : cents / 100);
const priceOf = (r) => {
  const p = currentPrice(r);
  return { daily: p.daily / 100, weekly: rupees(p.weekly), compare: rupees(p.compare), onSale: p.onSale, offerLeft: p.offerLeft, offerEnds: p.offerEnds };
};

const toProduct = (r) => ({
  slug: r.slug, category: r.category, categoryName: r.category_name, name: r.name, summary: r.summary,
  ...priceOf(r),
  deposit: r.deposit_cents / 100, quantity: r.total_qty,
  conditions: r.rental_conditions, images: JSON.parse(r.images_json),
  specs: JSON.parse(r.specs_json), included: JSON.parse(r.included_json),
});

export const listCategories = (db) => all(db, 'SELECT slug, name, icon FROM categories WHERE active = 1 ORDER BY sort_order, name');

export async function listProducts(db, category = null) {
  const rows = await all(db, `${PRODUCT} AND (?1 IS NULL OR c.slug = ?1) ORDER BY c.sort_order, p.name LIMIT 200`, category);
  return rows.map(toProduct);
}

export async function getProduct(db, slug) {
  const rows = await all(db, `${PRODUCT} AND p.slug = ?1`, slug);
  return rows.length ? toProduct(rows[0]) : null;
}

export async function listPackages(db) {
  const rows = await all(db, `SELECT k.slug AS pack, k.name AS pack_name, k.summary, k.discount_percent,
    p.slug, p.name, p.daily_rate_cents, p.weekly_rate_cents, p.marked_price_cents, p.sale_price_cents, p.offer_enabled, p.offer_ends_at, i.quantity
    FROM rental_packages k JOIN package_items i ON i.package_id = k.id JOIN products p ON p.id = i.product_id
    WHERE k.active = 1
      AND NOT EXISTS (SELECT 1 FROM package_items x JOIN products y ON y.id = x.product_id WHERE x.package_id = k.id AND y.active = 0)
    ORDER BY k.id`);
  const packs = new Map();
  for (const r of rows) {
    if (!packs.has(r.pack)) packs.set(r.pack, { slug: r.pack, name: r.pack_name, summary: r.summary, discount: r.discount_percent, lines: [] });
    packs.get(r.pack).lines.push({ product: { slug: r.slug, name: r.name, daily: currentPrice(r).daily / 100 }, qty: r.quantity });
  }
  return [...packs.values()];
}

const toPlace = (r) => ({ slug: r.slug, name: r.name, location: r.location, text: r.body, gear: JSON.parse(r.gear_json) });

export const listDestinations = async (db) => (await all(db, 'SELECT * FROM destinations WHERE active = 1 ORDER BY sort_order, id')).map(toPlace);

export async function getDestination(db, slug) {
  const rows = await all(db, 'SELECT * FROM destinations WHERE active = 1 AND slug = ?1', slug);
  return rows.length ? toPlace(rows[0]) : null;
}

export const listFaqs = (db) => all(db, 'SELECT question, answer FROM faqs WHERE active = 1 ORDER BY sort_order, id');

export const listTestimonials = (db) => all(db, `SELECT name, body, rating, equipment, substr(created_at, 1, 10) AS date
  FROM testimonials WHERE approved = 1 ORDER BY id DESC LIMIT 6`);
