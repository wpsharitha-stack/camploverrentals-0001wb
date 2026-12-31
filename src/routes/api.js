import { listCategories, listProducts, getProduct } from '../services/catalog.js';
import { resetPassword, RECOVERY_KEY_MIN, requireAdmin, login, logout, sessionCookie, SESSION_SECONDS } from '../middleware/auth.js';
import { adminApi } from './admin-api.js';
import { loadSettings } from '../services/settings.js';
import { getQuote, createBooking, BookingError } from '../services/booking.js';
import { validateSelection, validateCustomer } from '../validation/booking.js';
import { notifyOwner } from '../services/notify.js';
import { validateContact } from '../validation/contact.js';
import { validateReview } from '../validation/review.js';
import { adminPhone, bookingMessage } from '../services/booking-message.js';
import { issueUploadToken, saveDocument } from '../services/documents.js';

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
  const { items, ...booking } = await createBooking(env.DB, selection.data, customer.data);
  await notifyOwner(env, `New booking request ${booking.reference}\n${selection.data.start} to ${selection.data.end}\nOpen the admin page to reply.`);
  const settings = await loadSettings(env.DB);
  const { paymentInstructions = '' } = settings;
  const phone = adminPhone(env, settings);
  const whatsapp = phone ? { phone, message: bookingMessage({ ...booking, items, customer: customer.data, selection: selection.data }) } : null;
  const uploadToken = input.idUpload === true ? await issueUploadToken(env, booking.reference) : null;
  return reply({ ...booking, paymentInstructions, ...(whatsapp && { whatsapp }), ...(uploadToken && { uploadToken }) }, 201);
}

// The raw file is the request body. Only the person who just made the booking has the token.
async function uploadDocument(request, env, reference) {
  if (!sameOrigin(request)) return reply({ error: 'Forbidden' }, 403);
  if (env.FORM_LIMIT) {
    const { success } = await env.FORM_LIMIT.limit({ key: `upload:${request.headers.get('CF-Connecting-IP') ?? 'local'}` });
    if (!success) return reply({ error: 'Too many requests. Try again in a minute.' }, 429);
  }
  await saveDocument(request, env, reference);
  return reply({ ok: true }, 201);
}

async function changePassword(request, env) {
  const { input, error } = await readJson(request, env, 'reset');
  if (error) return error;
  if ((env.ADMIN_RESET_KEY ?? '').length < RECOVERY_KEY_MIN) {
    return reply({ error: 'Reset is not set up on this website. Run: npm run admin:password:remote' }, 503);
  }
  const email = String(input.email ?? '').trim().toLowerCase();
  const valid = email.length <= 200 && typeof input.recoveryKey === 'string' && /^[a-f0-9]{64}$/.test(input.key ?? '');
  if (!valid || !await resetPassword(env, email, input.recoveryKey, input.key)) return reply({ error: 'The email or recovery key is not correct.' }, 403);
  return reply({ ok: true });
}

// Saved as not approved: nothing shows on the website until the owner ticks it in Admin > Testimonials.
async function newReview(request, env) {
  const { input, error } = await readJson(request, env, 'review');
  if (error) return error;
  if (input.website) return reply({ ok: true }, 201);
  const review = validateReview(input);
  if (review.errors) return reply({ error: review.errors.join(' ') }, 400);
  const { name, body, rating, equipment } = review.data;
  await env.DB.prepare('INSERT INTO testimonials (name, body, rating, equipment, approved) VALUES (?1, ?2, ?3, ?4, 0)')
    .bind(name, body, rating, equipment).run();
  return reply({ ok: true }, 201);
}

async function signIn(request, env) {
  const { input, error } = await readJson(request, env, 'login');
  if (error) return error;
  const email = String(input.email ?? '').trim().toLowerCase().slice(0, 200);
  const key = String(input.key ?? '');
  const token = email && /^[a-f0-9]{64}$/.test(key) ? await login(env, email, key) : null;
  // One message for every failure, so it does not reveal which emails exist.
  if (!token) return reply({ error: 'Email or password is wrong. After 5 wrong tries, wait 15 minutes.' }, 401);
  const response = reply({ ok: true });
  response.headers.set('Set-Cookie', sessionCookie(request, token, SESSION_SECONDS));
  return response;
}

async function signOut(request, env) {
  if (!sameOrigin(request)) return reply({ error: 'Forbidden' }, 403);
  await logout(request, env);
  const response = reply({ ok: true });
  response.headers.set('Set-Cookie', sessionCookie(request, '', 0));
  return response;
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
  await notifyOwner(env, 'New contact message. Open the admin page to read it.');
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
    return adminApi(request, env, user);
  }

  if (method === 'POST' && pathname === '/api/auth/login') return signIn(request, env);
  if (method === 'POST' && pathname === '/api/auth/reset') return changePassword(request, env);
  if (method === 'POST' && pathname === '/api/reviews') return newReview(request, env);
  if (method === 'POST' && pathname === '/api/auth/logout') return signOut(request, env);
  if (method === 'POST' && pathname === '/api/quote') return priceQuote(request, env);
  if (method === 'POST' && pathname === '/api/bookings') return newBooking(request, env);

  const upload = method === 'POST' && pathname.match(/^\/api\/bookings\/(CL-[A-Z0-9]{8})\/id-document$/);
  if (upload) return uploadDocument(request, env, upload[1]);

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
