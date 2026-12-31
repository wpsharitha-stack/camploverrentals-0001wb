import { nowInColombo } from '../services/pricing.js';

const MAX_MONEY = 10_000_000;

// Turns form input into database values. Returns { values, errors }.
export function validateRecord(fields, input) {
  const values = {};
  const errors = [];
  for (const field of fields) {
    const raw = input?.[field.name];
    const text = typeof raw === 'string' ? raw.trim() : raw == null ? '' : String(raw);
    const fail = (message) => errors.push(`${field.label}: ${message}`);

    if (field.type === 'bool') { values[field.name] = raw === true || raw === 'on' || raw === 1 ? 1 : 0; continue; }
    if (text === '') {
      if (field.required) fail('required.');
      values[field.name] = field.nullable ? null : ['int', 'money'].includes(field.type) ? 0 : field.type === 'list' ? '[]' : field.type === 'pairs' ? '{}' : '';
      continue;
    }
    if (text.length > 4000) { fail('too long.'); continue; }

    if (field.type === 'int' || field.type === 'ref') {
      const n = Number(text);
      if (!Number.isInteger(n) || n < (field.min ?? 0) || n > (field.max ?? 100000)) fail('enter a valid whole number.');
      values[field.name] = n;
    } else if (field.type === 'money') {
      const n = Number(text);
      if (!Number.isFinite(n) || n < 0 || n > MAX_MONEY) fail('enter a valid amount.');
      values[field.name] = Math.round(n * 100);
    } else if (field.type === 'slug') {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(text) || text.length > 60) fail('use small letters, numbers and hyphens.');
      values[field.name] = text;
    } else if (field.type === 'date') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) fail('choose a date.');
      values[field.name] = text;
    } else if (field.type === 'datetime') {
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) fail('choose a date and time.');
      values[field.name] = text;
    } else if (field.type === 'select') {
      if (!field.options.some(([v]) => v === text)) fail('choose from the list.');
      values[field.name] = text;
    } else if (field.type === 'list' || field.type === 'pairs') {
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      if (field.type === 'list') values[field.name] = JSON.stringify(lines);
      else {
        const entries = lines.map((l) => { const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : null; });
        if (entries.some((e) => !e || !e[1])) fail('each line must look like  Name: value');
        else values[field.name] = JSON.stringify(Object.fromEntries(entries));
      }
    } else values[field.name] = text;
  }
  if (values.start_date && values.end_date && values.end_date < values.start_date) errors.push('The end date is before the start date.');
  if ('sale_price_cents' in values && !errors.length) errors.push(...priceErrors(values));
  return { values, errors };
}

function priceErrors({ daily_rate_cents: regular, sale_price_cents: sale, marked_price_cents: marked, offer_enabled: offer, offer_ends_at: ends }) {
  const errors = [];
  if (sale != null && (sale <= 0 || sale >= regular)) errors.push('The sale price must be more than 0 and lower than the price per day.');
  if (marked != null && marked <= (sale ?? regular)) errors.push('The marked price must be higher than the price the customer pays.');
  if (offer && sale == null) errors.push('A limited time offer needs a sale price.');
  if (offer && !ends) errors.push('Choose when the offer ends.');
  else if (offer && ends <= nowInColombo()) errors.push('The offer end time has passed. Choose a later time or untick the offer.');
  return errors;
}
