// Everything under /api/admin/. The caller has already been authenticated.
import { RESOURCES, SETTINGS } from '../admin/resources.js';
import { validateRecord } from '../admin/validate.js';
import { listRecords, saveRecord, removeRecord } from '../admin/records.js';
import { addImage, removeImage } from '../admin/images.js';
import { sendDocument, removeDocument } from '../services/documents.js';
import { overview, bookingDetail, addPayment, setPaymentStatus, addReport, listCustomers } from '../admin/operations.js';
import { readSettings, saveSettings } from '../services/settings.js';
import { changeStatus, listBookings, BookingError, NEXT_STATUS } from '../services/booking.js';

const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

// Staff handle bookings. Only the owner changes the catalogue, content and settings.
function ownerOnly(user) {
  if (user.role !== 'owner') throw new BookingError('Only the owner can do this.', 403);
}

async function body(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) throw new BookingError('Send JSON', 415);
  const text = await request.text();
  if (text.length > 50_000) throw new BookingError('Request too large', 413);
  try { return JSON.parse(text) ?? {}; } catch { throw new BookingError('Invalid JSON', 400); }
}

export async function adminApi(request, env, user) {
  const url = new URL(request.url);
  const db = env.DB;
  const method = request.method;
  const [name, id, action] = url.pathname.slice('/api/admin/'.length).split('/');
  const number = /^\d{1,12}$/.test(id ?? '') ? Number(id) : null;
  const query = (key) => (url.searchParams.get(key) ?? '').slice(0, 60);

  // CSRF protection for every change.
  if (method !== 'GET' && request.headers.get('Origin') !== url.origin) throw new BookingError('Forbidden', 403);

  if (method === 'GET') {
    if (name === 'me') return reply(user);
    if (name === 'schema') return reply({ resources: RESOURCES, settings: SETTINGS });
    if (name === 'overview') return reply(await overview(db));
    if (name === 'settings') return reply(await readSettings(db));
    if (name === 'customers') return reply(await listCustomers(db, query('search')));
    if (name === 'messages') return reply((await db.prepare('SELECT id, name, email, phone, message, created_at FROM contact_messages ORDER BY id DESC LIMIT 50').all()).results);
    if (name === 'bookings' && number && action === 'document') return sendDocument(env, number);
    if (name === 'bookings' && number) return reply(await bookingDetail(db, number));
    if (name === 'bookings') return reply(await listBookings(db, { status: query('status') in NEXT_STATUS ? query('status') : '', search: query('search') }));
    if (Object.hasOwn(RESOURCES, name) && !id) return reply(await listRecords(db, name));
  }

  if (name === 'bookings' && number && action === 'document' && method === 'DELETE') {
    await removeDocument(env, number);
    return reply({ ok: true });
  }
  if (name === 'bookings' && number && method === 'POST') {
    const input = await body(request);
    if (action === 'status') await changeStatus(db, number, String(input.status), { userEmail: user.email });
    else if (action === 'payments') await addPayment(db, number, input);
    else if (action === 'reports') await addReport(db, number, input);
    else throw new BookingError('Not found', 404);
    return reply({ ok: true });
  }
  if (name === 'payments' && number && method === 'POST') {
    await setPaymentStatus(db, number, (await body(request)).status);
    return reply({ ok: true });
  }

  ownerOnly(user);

  if (name === 'settings' && method === 'PUT') {
    const { values, errors } = validateRecord(SETTINGS, await body(request));
    if (values.whatsapp && !/^\d{10,15}$/.test(values.whatsapp)) errors.push('WhatsApp: digits only, with 94.');
    if (values.mapUrl && !values.mapUrl.startsWith('https://')) errors.push('The map link must start with https://');
    if (['facebookUrl', 'instagramUrl', 'youtubeUrl', 'tiktokUrl'].some((k) => values[k] && !values[k].startsWith('https://'))) errors.push('Social links must start with https://');
    if (values.promoLink && !/^(\/(?!\/)|https:\/\/)/.test(values.promoLink)) errors.push('The announcement link must start with / or https://');
    if (values.promoText.length > 200) errors.push('Keep the announcement under 200 characters.');
    if (!values.name) errors.push('Business name is required.');
    if (errors.length) throw new BookingError(errors.join(' '), 400);
    await saveSettings(db, values);
    return reply({ ok: true });
  }
  if (name === 'products' && number && action === 'images' && method === 'POST') {
    await addImage(request, env, number);
    return reply({ ok: true }, 201);
  }
  if (name === 'images' && number && method === 'DELETE') {
    await removeImage(env, number);
    return reply({ ok: true });
  }
  if (Object.hasOwn(RESOURCES, name) && !action) {
    if (method === 'DELETE' && number) return reply(await removeRecord(env, name, number));
    if ((method === 'POST' && !id) || (method === 'PUT' && number)) {
      const { values, errors } = validateRecord(RESOURCES[name].fields, await body(request));
      if (errors.length) throw new BookingError(errors.join(' '), 400);
      await saveRecord(db, name, number, values);
      return reply({ ok: true }, number ? 200 : 201);
    }
  }
  throw new BookingError('Not found', 404);
}
