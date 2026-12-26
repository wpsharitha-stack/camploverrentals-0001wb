import { listCategories, listProducts, getProduct } from '../services/catalog.js';
import { requireAdmin } from '../middleware/auth.js';
import { getQuote, createBooking, changeStatus, listBookings, BookingError, NEXT_STATUS } from '../services/booking.js';
import { validateSelection, validateCustomer } from '../validation/booking.js';
import { validateContact } from '../validation/contact.js';

const reply = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const MAX_BODY = 10_000;

const sameOrigin = (request) => request.headers.get('Origin') === new URL(request.url).origin;

// Shared checks for every POST. Returns { input } or { error }.
async function readJson(request, env, limitKey) {
  // Only our own pages may post (CSRF protection).
  if (!sameOrigin(request)) return { error: reply({ error: 'Forbidden' }, 403) };
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return { error: reply({ error: 'Send JSON' }, 415) };
  if (limitKey && env.FORM_LIMIT) {
    const { success } = await env.FORM_LIMIT.limit({ key: `${limitKey}:${request.headers.get('CF-Connecting-IP') ?? 'local'}` });
    if (!success) return { error: reply({ error: 'Too many requests. Try again in a minute.' }, 429) };
  }
  const text = await request.text();
  if (text.length > MAX_BODY) return { error: reply({ error: 'Request too large' }, 413) };
  try { return { input: JSON.parse(text) ?? {} }; } catch { return { error: reply({ error: 'Invalid JSON' }, 400) }; }
}

async function priceQuote(request, env) {
  const { input, error } = await readJson(request, env);
  if (error) return error;
  const { data, errors } = validateSelection(input);
  if (errors.length) return reply({ error: errors.join(' ') }, 400);
  const { lines, ...price } = await getQuote(env.DB, data);
  return reply(price);
}

async function newBooking(request, env) {
  const { input, error } = await readJson(request, env, 'booking');
  if (error) return error;
  if (input.website) return reply({ error: 'The request was not accepted.' }, 400);
  const selection = validateSelection(input);
  const customer = validateCustomer(input);
  const errors = [...selection.errors, ...customer.errors];
  if (errors.length) return reply({ error: errors.join(' ') }, 400);
  return reply(await createBooking(env.DB, selection.data, customer.data), 201);
}

async function createMessage(request, env) {
  const { input, error } = await readJson(request, env, 'contact');
  if (error) return error;

  // Honeypot: people never see this field, bots fill it in.
  if (input?.website) return reply({ ok: true }, 201);

  const { data, errors } = validateContact(input);
  if (errors.length) return reply({ error: errors.join(' ') }, 400);
  await env.DB.prepare('INSERT INTO contact_messages (name, email, phone, message) VALUES (?1, ?2, ?3, ?4)')
    .bind(data.name, data.email || null, data.phone || null, data.message).run();
  return reply({ ok: true }, 201);
}

export async function api(request, env) {
  try {
    return await route(request, env);
  } catch (error) {
    if (error instanceof BookingError) return reply({ error: error.message }, error.status);
    throw error;
  }
}

async function route(request, env) {
  const { pathname, searchParams } = new URL(request.url);
  const method = request.method;

  if (pathname.startsWith('/api/admin/')) {
    const user = await requireAdmin(request, env);
    if (!user) return reply({ error: 'Not authorised' }, 401);
    if (method === 'GET' && pathname === '/api/admin/me') return reply(user);
    if (method === 'GET' && pathname === '/api/admin/messages') {
      const { results } = await env.DB.prepare('SELECT id, name, email, phone, message, created_at FROM contact_messages ORDER BY id DESC LIMIT 50').all();
      return reply(results);
    }
    if (method === 'GET' && pathname === '/api/admin/bookings') {
      const status = searchParams.get('status') ?? '';
      return reply(await listBookings(env.DB, { status: status in NEXT_STATUS ? status : '', search: (searchParams.get('search') ?? '').slice(0, 60) }));
    }
    const change = pathname.match(/^\/api\/admin\/bookings\/(\d{1,12})\/status$/);
    if (method === 'POST' && change) {
      const { input, error } = await readJson(request, env);
      if (error) return error;
      await changeStatus(env.DB, Number(change[1]), String(input.status), { userEmail: user.email });
      return reply({ ok: true });
    }
    return reply({ error: 'Not found' }, 404);
  }

  if (method === 'POST' && pathname === '/api/quote') return priceQuote(request, env);
  if (method === 'POST' && pathname === '/api/bookings') return newBooking(request, env);

  if (method === 'POST' && pathname === '/api/contact') return createMessage(request, env);
  if (method === 'GET') {
    if (pathname === '/api/health') return reply({ ok: true, service: 'camploverentals' });
    if (pathname === '/api/categories') return reply(await listCategories(env.DB));
    if (pathname === '/api/products') return reply(await listProducts(env.DB, searchParams.get('category')));
    const match = pathname.match(/^\/api\/products\/([a-z0-9-]+)$/);
    const item = match && await getProduct(env.DB, match[1]);
    if (item) return reply(item);
  }
  return reply({ error: 'Not found' }, 404);
}
