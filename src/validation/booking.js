import { RULES, addDays, todayInColombo } from '../services/pricing.js';

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const SLUG = /^[a-z0-9-]{1,60}$/;

// Dates and equipment. Used for both the price quote and the booking.
export function validateSelection(input, today = todayInColombo()) {
  const data = { start: clean(input?.start), end: clean(input?.end), package: clean(input?.package) || null, items: [] };
  const errors = [];

  if (!isDate(data.start) || !isDate(data.end)) errors.push('Choose the start and return dates.');
  else if (data.start < today) errors.push('The start date is in the past.');
  else if (data.end < data.start) errors.push('The return date is before the start date.');
  else if (data.end > addDays(data.start, RULES.maxDays)) errors.push(`The longest rental is ${RULES.maxDays} days.`);
  else if (data.start > addDays(today, RULES.maxAdvanceDays)) errors.push('The start date is too far ahead.');

  if (data.package && !SLUG.test(data.package)) errors.push('Unknown package.');

  const list = Array.isArray(input?.items) ? input.items : [];
  const seen = new Set();
  if (list.length > RULES.maxProducts) errors.push(`Choose up to ${RULES.maxProducts} kinds of equipment.`);
  for (const item of list.slice(0, RULES.maxProducts)) {
    const slug = clean(item?.slug);
    const quantity = Number(item?.quantity);
    if (!SLUG.test(slug) || seen.has(slug) || !Number.isInteger(quantity) || quantity < 1 || quantity > RULES.maxQuantity) {
      errors.push(`Quantities must be 1 to ${RULES.maxQuantity}.`);
      break;
    }
    seen.add(slug);
    data.items.push({ slug, quantity });
  }
  if (!data.items.length && !data.package) errors.push('Choose equipment or a package.');
  return { data, errors };
}

export function validateCustomer(input) {
  const data = { name: clean(input?.name), email: clean(input?.email), phone: clean(input?.phone).replace(/[ -]/g, ''), whatsapp: clean(input?.whatsapp).replace(/[ -]/g, ''), notes: clean(input?.notes) };
  const errors = [];
  const phone = /^\+?\d{9,15}$/;
  if (data.name.length < 2 || data.name.length > 80) errors.push('Enter your name.');
  if (!phone.test(data.phone)) errors.push('Enter a valid phone number.');
  if (data.whatsapp && !phone.test(data.whatsapp)) errors.push('Check the WhatsApp number.');
  if (data.email && (data.email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))) errors.push('Check the email address.');
  if (data.notes.length > 500) errors.push('Special instructions are too long.');
  return { data, errors };
}
