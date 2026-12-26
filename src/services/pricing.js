// Pure functions. All money is in cents. Business rules live here.
export const RULES = { bufferDays: 1, holdHours: 24, maxDays: 30, maxAdvanceDays: 365, maxQuantity: 10, maxProducts: 10, maxPendingPerPhone: 3 };

const DAY = 86_400_000;
export const addDays = (date, n) => new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10);
export const todayInColombo = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(now);

// 10th -> 12th = 2 days. Same day = 1 day.
export const rentalDays = (start, end) => Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / DAY));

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
