// Pure functions. All money is in cents. Business rules live here.
export const RULES = { bufferDays: 1, holdHours: 24, maxDays: 30, maxAdvanceDays: 365, maxQuantity: 10, maxProducts: 10, maxPendingPerPhone: 3 };

const DAY = 86_400_000;
export const addDays = (date, n) => new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
export const todayInColombo = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(now);

// 10th -> 12th = 2 days. Same day = 1 day.
export const rentalDays = (start, end) => Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / DAY));

// Current time in Sri Lanka as YYYY-MM-DDTHH:MM, the form offer_ends_at is saved in.
export const nowInColombo = (now = new Date()) => new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 16);

// The price a product is rented at right now, from its database row.
// A sale price applies always, or only until offer_ends_at when the limited-time offer is ticked.
export function currentPrice(row, now = new Date()) {
  const regular = row.daily_rate_cents;
  const sale = row.sale_price_cents;
  const onSale = sale != null && sale < regular && (!row.offer_enabled || (row.offer_ends_at ?? '') > nowInColombo(now));
  const daily = onSale ? sale : regular;
  // A week must never cost more than seven sale days.
  const weekly = row.weekly_rate_cents == null ? null : onSale ? Math.min(row.weekly_rate_cents, sale * 7) : row.weekly_rate_cents;
  const compare = row.marked_price_cents > daily ? row.marked_price_cents : onSale ? regular : null;
  const offerLeft = onSale && row.offer_enabled ? Math.floor((Date.parse(`${row.offer_ends_at}:00+05:30`) - now.getTime()) / 1000) : null;
  return { daily, weekly, compare, onSale, offerLeft, offerEnds: offerLeft === null ? null : row.offer_ends_at };
}

// Full weeks use the weekly rate, remaining days the daily rate.
export function unitPrice(days, daily, weekly) {
  if (weekly == null || days < 7) return days * daily;
  return Math.floor(days / 7) * weekly + (days % 7) * daily;
}

// lines: [{ quantity, daily, weekly, deposit, discountPercent }]
export function quote(lines, days) {
  let rental = 0, discount = 0, deposit = 0;
  for (const line of lines) {
    const amount = unitPrice(days, line.daily, line.weekly) * line.quantity;
    rental += amount;
    discount += Math.round(amount * (line.discountPercent ?? 0) / 100);
    deposit += line.deposit * line.quantity;
  }
  return { days, rental, discount, delivery: 0, deposit, total: rental - discount + deposit };
}
