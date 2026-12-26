// Builds seed/demo.sql from the demo data. Run: npm run db:seed:build
import { writeFileSync } from 'node:fs';
import { CATEGORIES, PRODUCTS, PACKAGES } from './demo-catalog.js';
import { DESTINATIONS, FAQS } from './demo-content.js';

const q = (v) => (v == null ? 'NULL' : typeof v === 'number' ? v : `'${String(v).replace(/'/g, "''")}'`);
const insert = (table, row) => `INSERT OR IGNORE INTO ${table} (${Object.keys(row).join(', ')}) VALUES (${Object.values(row).join(', ')});`;
const id = (table, slug) => `(SELECT id FROM ${table} WHERE slug = ${q(slug)})`;

const lines = ['-- DEMO DATA. Prices are not real.'];
CATEGORIES.forEach((c, i) => lines.push(insert('categories', { slug: q(c.slug), name: q(c.name), sort_order: i })));
for (const p of PRODUCTS) {
  lines.push(insert('products', {
    category_id: id('categories', p.category), slug: q(p.slug), name: q(p.name), summary: q(p.summary),
    daily_rate_cents: p.daily * 100, weekly_rate_cents: p.weekly ? p.weekly * 100 : 'NULL',
    deposit_cents: p.deposit * 100, total_qty: p.quantity,
    specs_json: q(JSON.stringify(p.specs)), included_json: q(JSON.stringify(p.included)),
  }));
}
for (const pack of PACKAGES) {
  lines.push(insert('rental_packages', { slug: q(pack.slug), name: q(pack.name), summary: q(pack.summary), discount_percent: pack.discount }));
  for (const [slug, quantity] of pack.items) {
    lines.push(insert('package_items', { package_id: id('rental_packages', pack.slug), product_id: id('products', slug), quantity }));
  }
}
for (const d of DESTINATIONS) {
  lines.push(insert('destinations', { slug: q(d.slug), name: q(d.name), location: q(d.location), body: q(d.text), gear_json: q(JSON.stringify(d.gear)) }));
}
FAQS.forEach(([question, answer], i) => lines.push(insert('faqs', { question: q(question), answer: q(answer), sort_order: i })));

writeFileSync(new URL('../seed/demo.sql', import.meta.url), `${lines.join('\n')}\n`);
console.log(`seed/demo.sql written (${lines.length - 1} statements)`);
