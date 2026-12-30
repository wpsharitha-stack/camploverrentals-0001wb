// Overview, booking details, payments, returns and customers.
import { BookingError } from '../services/booking.js';
import { todayInColombo, addDays } from '../services/pricing.js';

const all = async (db, sql, ...p) => (await db.prepare(sql).bind(...p).all()).results;

export async function overview(db) {
  const counts = await db.prepare(`SELECT COUNT(*) AS total,
    COALESCE(SUM(status = 'pending'), 0) AS pending, COALESCE(SUM(status = 'confirmed'), 0) AS confirmed,
    COALESCE(SUM(status = 'rented'), 0) AS rented, COALESCE(SUM(status = 'rented' AND end_date < ?1), 0) AS overdue
    FROM bookings`).bind(todayInColombo()).first();
  const money = await db.prepare("SELECT COALESCE(SUM(amount_cents), 0) AS revenue FROM payments WHERE type = 'rental' AND status = 'verified'").first();
  const stock = await all(db, `SELECT p.name, p.total_qty AS total, COALESCE(i.reserved, 0) AS reserved
    FROM products p LEFT JOIN inventory_days i ON i.product_id = p.id AND i.day = ?1 WHERE p.active = 1 ORDER BY p.name LIMIT 100`, todayInColombo());
  const today = todayInColombo();
  // The last six calendar months, oldest first, including months with no income.
  const months = Array.from({ length: 6 }, (_, i) => new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 6 + i, 1)).toISOString().slice(0, 7));
  const sums = await all(db, "SELECT substr(paid_at, 1, 7) AS month, SUM(amount_cents) AS cents FROM payments WHERE type = 'rental' AND status = 'verified' AND paid_at >= ?1 GROUP BY month", `${months[0]}-01`);
  const statuses = await all(db, 'SELECT status, COUNT(*) AS n FROM bookings GROUP BY status');
  const list = (where, order, ...p) => all(db, `SELECT b.reference, b.status, b.start_date, b.end_date, b.total_cents, c.name, c.phone
    FROM bookings b JOIN customers c ON c.id = b.customer_id WHERE ${where} ORDER BY ${order} LIMIT 6`, ...p);
  const week = addDays(today, 7);
  return {
    ...counts, revenue: money.revenue, stock, today,
    months: months.map((month) => ({ month, cents: sums.find((s) => s.month === month)?.cents ?? 0 })),
    byStatus: Object.fromEntries(statuses.map((s) => [s.status, s.n])),
    requests: await list("b.status = 'pending'", 'b.id DESC'),
    pickups: await list("b.status IN ('confirmed', 'ready') AND b.start_date <= ?1", 'b.start_date', week),
    returns: await list("b.status = 'rented' AND b.end_date <= ?1", 'b.end_date', week),
  };
}

export async function bookingDetail(db, id) {
  return {
    document: (await all(db, 'SELECT content_type, size_bytes, created_at FROM booking_documents WHERE booking_id = ?1', id))[0] ?? null,
    payments: await all(db, 'SELECT id, amount_cents, type, method, reference, status, paid_at FROM payments WHERE booking_id = ?1 ORDER BY id', id),
    returns: await all(db, 'SELECT returned_at, late_fee_cents, notes FROM rental_returns WHERE booking_id = ?1 ORDER BY id', id),
    damages: await all(db, 'SELECT kind, description, charge_cents FROM damage_reports WHERE booking_id = ?1 ORDER BY id', id),
    events: await all(db, `SELECT e.status, e.note, e.created_at, u.email FROM booking_events e LEFT JOIN users u ON u.id = e.user_id WHERE e.booking_id = ?1 ORDER BY e.id`, id),
  };
}

const amountToCents = (value) => {
  const n = Number(value || 0);
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) throw new BookingError('Enter a valid amount.', 400);
  return Math.round(n * 100);
};

async function requireBooking(db, id) {
  const booking = await db.prepare('SELECT status FROM bookings WHERE id = ?1').bind(id).first();
  if (!booking) throw new BookingError('Booking not found.', 404);
  return booking;
}

export async function addPayment(db, id, input) {
  await requireBooking(db, id);
  const cents = amountToCents(input.amount);
  if (!cents) throw new BookingError('Enter the amount.', 400);
  if (!['rental', 'deposit', 'refund'].includes(input.type) || !['bank_transfer', 'cash', 'manual'].includes(input.method)
    || !['pending', 'verified'].includes(input.status)) throw new BookingError('Check the payment details.', 400);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.paid_at) ? input.paid_at : todayInColombo();
  await db.prepare('INSERT INTO payments (booking_id, amount_cents, type, method, reference, status, paid_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
    .bind(id, cents, input.type, input.method, String(input.reference ?? '').slice(0, 100), input.status, date).run();
}

export async function setPaymentStatus(db, id, status) {
  if (!['verified', 'rejected'].includes(status)) throw new BookingError('Unknown payment status.', 400);
  const result = await db.prepare("UPDATE payments SET status = ?2, updated_at = datetime('now') WHERE id = ?1 AND status = 'pending'").bind(id, status).run();
  if (!result.meta.changes) throw new BookingError('Only a pending payment can be changed.');
}

export async function addReport(db, id, input) {
  const booking = await requireBooking(db, id);
  if (!['rented', 'returned'].includes(booking.status)) throw new BookingError('Record returns and damage after the equipment is rented out.');
  const cents = amountToCents(input.amount);
  const note = String(input.note ?? '').slice(0, 1000);
  if (input.kind === 'return') {
    await db.prepare("INSERT INTO rental_returns (booking_id, returned_at, late_fee_cents, notes) VALUES (?1, datetime('now'), ?2, ?3)").bind(id, cents, note).run();
  } else if (['damaged', 'missing'].includes(input.kind)) {
    await db.prepare('INSERT INTO damage_reports (booking_id, kind, description, charge_cents) VALUES (?1, ?2, ?3, ?4)').bind(id, input.kind, note, cents).run();
  } else throw new BookingError('Unknown report type.', 400);
}

export const listCustomers = (db, search) => all(db, `SELECT c.phone, MAX(c.name) AS name, MAX(c.email) AS email,
  COUNT(b.id) AS bookings, MAX(b.start_date) AS latest
  FROM customers c JOIN bookings b ON b.customer_id = c.id
  WHERE ?1 = '' OR instr(lower(c.name || ' ' || c.phone || ' ' || COALESCE(c.email, '')), lower(?1)) > 0
  GROUP BY c.phone ORDER BY latest DESC LIMIT 100`, search);
