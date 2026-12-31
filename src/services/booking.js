// Booking engine. Prices and stock are always taken from the database, never from the browser.
import { RULES, addDays, rentalDays, quote, todayInColombo, currentPrice } from './pricing.js';

export class BookingError extends Error {
  constructor(message, status = 409) { super(message); this.status = status; }
}

// All dates from ?1 to ?2 as a table.
const DAYS = 'WITH RECURSIVE days(day) AS (SELECT ?1 UNION ALL SELECT date(day, \'+1 day\') FROM days WHERE day < ?2)';
const blocked = (day, product) => `COALESCE((SELECT SUM(b.quantity) FROM inventory_blocks b WHERE b.product_id = ${product} AND ${day} BETWEEN b.start_date AND b.end_date), 0)`;

const placeholders = (n) => Array.from({ length: n }, (_, i) => `?${i + 1}`).join(', ');

async function loadLines(db, selection) {
  let packageLines = [];
  let pack = null;
  if (selection.package) {
    packageLines = (await db.prepare(`SELECT k.id, k.discount_percent, p.slug, i.quantity FROM rental_packages k
      JOIN package_items i ON i.package_id = k.id JOIN products p ON p.id = i.product_id
      WHERE k.slug = ?1 AND k.active = 1`).bind(selection.package).all()).results;
    if (!packageLines.length) throw new BookingError('This package is not available.', 400);
    pack = packageLines[0];
  }

  const wanted = [
    ...packageLines.map((l) => ({ slug: l.slug, quantity: l.quantity, packageId: pack.id, discountPercent: pack.discount_percent })),
    ...selection.items.map((i) => ({ ...i, packageId: null, discountPercent: 0 })),
  ];
  const slugs = [...new Set(wanted.map((w) => w.slug))];
  if (slugs.length > RULES.maxProducts) throw new BookingError('Too many kinds of equipment in one booking.', 400);

  const { results } = await db.prepare(`SELECT id, slug, name, daily_rate_cents, weekly_rate_cents, deposit_cents,
    marked_price_cents, sale_price_cents, offer_enabled, offer_ends_at FROM products
    WHERE active = 1 AND slug IN (${placeholders(slugs.length)})`).bind(...slugs).all();
  const products = new Map(results.map((p) => [p.slug, p]));

  return wanted.map((w) => {
    const p = products.get(w.slug);
    if (!p) throw new BookingError('Some equipment is no longer available.', 400);
    return { ...w, productId: p.id, name: p.name, daily: currentPrice(p).daily, weekly: currentPrice(p).weekly, deposit: p.deposit_cents };
  });
}

// One entry per product (a package and an extra item can be the same product).
function totals(lines) {
  const map = new Map();
  for (const l of lines) {
    const entry = map.get(l.productId) ?? { productId: l.productId, name: l.name, quantity: 0 };
    entry.quantity += l.quantity;
    map.set(l.productId, entry);
  }
  return [...map.values()];
}

export async function getQuote(db, selection) {
  const lines = await loadLines(db, selection);
  const until = addDays(selection.end, RULES.bufferDays);
  const needed = totals(lines);
  const answers = await db.batch(needed.map((n) => db.prepare(`${DAYS}
    SELECT MIN(p.total_qty - ${blocked('days.day', 'p.id')} - COALESCE(i.reserved, 0)) AS free
    FROM days JOIN products p ON p.id = ?3 LEFT JOIN inventory_days i ON i.product_id = p.id AND i.day = days.day`)
    .bind(selection.start, until, n.productId)));
  const unavailable = needed.flatMap((n, i) => {
    const free = Math.max(0, answers[i].results[0].free);
    return free < n.quantity ? [{ name: n.name, available: free }] : [];
  });
  return { lines, unavailable, ...quote(lines, rentalDays(selection.start, selection.end)) };
}

// Readable characters only (no 0/O, 1/I).
function newReference() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return `CL-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => alphabet[b % 32]).join('')}`;
}

export async function createBooking(db, selection, customer) {
  const pending = await db.prepare(`SELECT COUNT(*) AS n FROM bookings b JOIN customers c ON c.id = b.customer_id
    WHERE b.status = 'pending' AND c.phone = ?1`).bind(customer.phone).first();
  if (pending.n >= RULES.maxPendingPerPhone) throw new BookingError('You already have pending requests. Please wait for our reply.', 429);

  const price = await getQuote(db, selection);
  const reference = newReference();
  const until = addDays(selection.end, RULES.bufferDays);
  const statements = [];

  for (const n of totals(price.lines)) {
    // 1. make sure a stock row exists for every day
    statements.push(db.prepare(`${DAYS} INSERT OR IGNORE INTO inventory_days (product_id, day, capacity)
      SELECT ?3, day, (SELECT total_qty FROM products WHERE id = ?3) FROM days`).bind(selection.start, until, n.productId));
    // 2. reserve. CHECK (reserved <= capacity) fails here when stock is short,
    //    and D1 then rolls back the whole batch.
    statements.push(db.prepare(`UPDATE inventory_days SET
      capacity = MAX(0, (SELECT total_qty FROM products WHERE id = ?1) - ${blocked('inventory_days.day', '?1')}),
      reserved = reserved + ?2, updated_at = datetime('now')
      WHERE product_id = ?1 AND day BETWEEN ?3 AND ?4`).bind(n.productId, n.quantity, selection.start, until));
  }

  statements.push(db.prepare('INSERT INTO customers (name, email, phone, whatsapp) VALUES (?1, ?2, ?3, ?4)')
    .bind(customer.name, customer.email || null, customer.phone, customer.whatsapp || null));
  statements.push(db.prepare(`INSERT INTO bookings (reference, customer_id, start_date, end_date, blocked_until, notes,
    rental_cents, discount_cents, delivery_cents, deposit_cents, total_cents, hold_expires_at)
    VALUES (?1, last_insert_rowid(), ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, datetime('now', ?11))`)
    .bind(reference, selection.start, selection.end, until, customer.notes || null,
      price.rental, price.discount, price.delivery, price.deposit, price.total, `+${RULES.holdHours} hours`));
  for (const l of price.lines) {
    statements.push(db.prepare(`INSERT INTO booking_items (booking_id, product_id, package_id, quantity, daily_rate_cents, deposit_cents)
      VALUES ((SELECT id FROM bookings WHERE reference = ?1), ?2, ?3, ?4, ?5, ?6)`)
      .bind(reference, l.productId, l.packageId, l.quantity, l.daily, l.deposit));
  }
  statements.push(db.prepare("INSERT INTO booking_events (booking_id, status) VALUES ((SELECT id FROM bookings WHERE reference = ?1), 'pending')").bind(reference));

  try {
    await db.batch(statements);
  } catch (error) {
    if (String(error.message).includes('CHECK constraint')) throw new BookingError('Sorry, not enough stock for these dates.');
    throw error;
  }
  return { reference, total: price.total, deposit: price.deposit, days: price.days, items: totals(price.lines).map(({ name, quantity }) => ({ name, quantity })) };
}

export const NEXT_STATUS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['ready', 'cancelled'],
  ready: ['rented', 'cancelled'],
  rented: ['returned'],
  returned: [],
  cancelled: [],
};

export async function changeStatus(db, id, to, { userEmail = null, note = null, onlyExpired = false } = {}) {
  const booking = await db.prepare('SELECT id, status, start_date, blocked_until FROM bookings WHERE id = ?1').bind(id).first();
  if (!booking) throw new BookingError('Booking not found.', 404);
  const from = booking.status;
  if (!NEXT_STATUS[from].includes(to) || (onlyExpired && from !== 'pending')) throw new BookingError(`A ${from} booking cannot become ${to}.`);

  // Every statement repeats this condition, so two clicks cannot release stock twice.
  const still = `EXISTS (SELECT 1 FROM bookings WHERE id = ?1 AND status = ?2${onlyExpired ? " AND hold_expires_at < datetime('now')" : ''})`;
  const statements = [];

  if (to === 'cancelled' || to === 'returned') {
    // Early return: keep the cleaning day, free the days after it.
    const releaseFrom = to === 'returned' ? addDays(todayInColombo(), RULES.bufferDays + 1) : booking.start_date;
    statements.push(db.prepare(`UPDATE inventory_days SET updated_at = datetime('now'),
      reserved = reserved - (SELECT SUM(quantity) FROM booking_items WHERE booking_id = ?1 AND product_id = inventory_days.product_id),
      capacity = MAX(capacity, 0)
      WHERE product_id IN (SELECT product_id FROM booking_items WHERE booking_id = ?1)
        AND day BETWEEN MAX(?3, ?4) AND ?5 AND ${still}`)
      .bind(id, from, booking.start_date, releaseFrom, booking.blocked_until));
  }
  statements.push(db.prepare(`INSERT INTO booking_events (booking_id, user_id, status, note)
    SELECT ?1, (SELECT id FROM users WHERE email = ?3), ?4, ?5 WHERE ${still}`).bind(id, from, userEmail, to, note));
  statements.push(db.prepare(`UPDATE bookings SET status = ?3, hold_expires_at = NULL, updated_at = datetime('now')
    WHERE id = ?1 AND status = ?2 AND ${still}`).bind(id, from, to));

  const results = await db.batch(statements);
  if (!results.at(-1).meta.changes) throw new BookingError('The booking changed. Refresh and try again.');
}

// Cron job: cancel pending requests whose hold has ended. Small batches stay inside free limits.
export async function releaseExpiredHolds(db) {
  const { results } = await db.prepare("SELECT id FROM bookings WHERE status = 'pending' AND hold_expires_at < datetime('now') LIMIT 8").all();
  for (const { id } of results) {
    try {
      await changeStatus(db, id, 'cancelled', { note: 'Hold expired', onlyExpired: true });
    } catch (error) {
      if (!(error instanceof BookingError)) throw error;
    }
  }
  return results.length;
}

export async function listBookings(db, { status, search }) {
  const { results } = await db.prepare(`SELECT b.id, b.reference, b.status, b.start_date, b.end_date, b.total_cents, b.deposit_cents, b.notes, b.hold_expires_at,
    c.name, c.phone, c.whatsapp, c.email,
    (SELECT group_concat(i.quantity || ' x ' || p.name, ', ') FROM booking_items i JOIN products p ON p.id = i.product_id WHERE i.booking_id = b.id) AS items
    FROM bookings b JOIN customers c ON c.id = b.customer_id
    WHERE (?1 = '' OR b.status = ?1) AND (?2 = '' OR instr(lower(b.reference || ' ' || c.name || ' ' || c.phone), lower(?2)) > 0)
    ORDER BY b.id DESC LIMIT 100`).bind(status, search).all();
  const today = todayInColombo();
  return results.map((b) => ({ ...b, overdue: b.status === 'rented' && b.end_date < today, next: NEXT_STATUS[b.status] }));
}
