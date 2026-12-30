import { view, el, api, button, card, text, form, money, say } from './ui.js';
import { whatsappUrl } from './whatsapp.js';
import { toCsv } from './csv.js';

function download(rows) {
  const csv = toCsv(['Reference', 'Status', 'Name', 'Phone', 'Email', 'Start', 'Return', 'Items', 'Total LKR', 'Deposit LKR'],
    rows.map((b) => [b.reference, b.status, b.name, b.phone, b.email, b.start_date, b.end_date, b.items, b.total_cents / 100, b.deposit_cents / 100]));
  const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: 'text/csv' }));
  el('a', { href: url, download: 'bookings.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function whatsappButton(booking, settings) {
  const href = whatsappUrl(booking, settings);
  return href ? el('a', { href, target: '_blank', rel: 'noopener', className: 'btn btn--ghost', textContent: 'WhatsApp customer' }) : '';
}

const LABEL = { confirmed: 'Confirm', ready: 'Ready for pickup', rented: 'Rented out', returned: 'Returned', cancelled: 'Cancel / reject' };
const STATUSES = ['pending', 'confirmed', 'ready', 'rented', 'returned', 'cancelled'];
const choice = (name, label, options) => ({ name, label, type: 'select', options });
function withStatus(booking, node) {
  node.dataset.status = booking.overdue ? 'overdue' : booking.status;
  return node;
}
let filter = { status: '', search: '' };

async function detail(booking) {
  const data = await api(`bookings/${booking.id}`);
  const reload = () => detail(booking);
  const send = (path, json) => api(path, { method: 'POST', json }).then(reload);
  const paid = data.payments.filter((p) => p.status === 'verified' && p.type !== 'refund').reduce((s, p) => s + p.amount_cents, 0);

  view.replaceChildren(
    button('← Back', () => bookings()),
    el('h2', { textContent: booking.reference }),
    text(`${booking.name} · ${booking.phone} · ${booking.items}`),
    text(`Total ${money(booking.total_cents)} · Received ${money(paid)}`),
    el('h3', { textContent: 'ID document' }),
    ...(data.document ? [
      text(`${data.document.content_type.split('/')[1].toUpperCase()} · ${Math.max(1, Math.round(data.document.size_bytes / 1024))} KB · received ${data.document.created_at} UTC`),
      el('a', { href: `/api/admin/bookings/${booking.id}/document`, className: 'btn btn--ghost', textContent: 'Download ID' }),
      button('Delete ID', async () => {
        if (!confirm(`Delete the ID document of ${booking.reference}? This cannot be undone.`)) return;
        await api(`bookings/${booking.id}/document`, { method: 'DELETE' });
        await reload();
      }),
    ] : [text('No ID document. Check it at pickup.')]),
    el('h3', { textContent: 'Payments' }),
    el('ul', { className: 'grid' }, ...data.payments.map((p) => card(`${money(p.amount_cents)} · ${p.type}`,
      text(`${p.method} · ${p.status} · ${p.paid_at} ${p.reference ?? ''}`),
      p.status === 'pending' ? button('Verify', () => send(`payments/${p.id}`, { status: 'verified' })) : '',
      p.status === 'pending' ? button('Reject', () => send(`payments/${p.id}`, { status: 'rejected' })) : ''))),
    el('h3', { textContent: 'Record a payment' }),
    form([
      { name: 'amount', label: 'Amount (LKR)', type: 'money', required: true },
      choice('type', 'For', [['rental', 'Rental'], ['deposit', 'Deposit'], ['refund', 'Refund']]),
      choice('method', 'Method', [['bank_transfer', 'Bank transfer'], ['cash', 'Cash'], ['manual', 'Other']]),
      choice('status', 'Status', [['pending', 'Not checked yet'], ['verified', 'Checked and received']]),
      { name: 'paid_at', label: 'Date', type: 'date' },
      { name: 'reference', label: 'Reference' },
    ], {}, 'Save payment', (values) => send(`bookings/${booking.id}/payments`, values)),
    el('h3', { textContent: 'Returns and damage' }),
    el('ul', { className: 'grid' },
      ...data.returns.map((r) => card('Return', text(`${r.returned_at} · late fee ${money(r.late_fee_cents)}`), text(r.notes))),
      ...data.damages.map((d) => card(d.kind, text(`Charge ${money(d.charge_cents)}`), text(d.description)))),
    ['rented', 'returned'].includes(booking.status) ? form([
      choice('kind', 'Type', [['return', 'Return note'], ['damaged', 'Damaged item'], ['missing', 'Missing item']]),
      { name: 'amount', label: 'Late fee or charge (LKR)', type: 'money' },
      { name: 'note', label: 'Details', type: 'textarea' },
    ], {}, 'Save record', (values) => send(`bookings/${booking.id}/reports`, values)) : text('Available after the equipment is rented out.'),
    el('h3', { textContent: 'History' }),
    el('ul', {}, ...data.events.map((e) => el('li', { textContent: `${e.created_at} UTC · ${e.status} · ${e.email ?? e.note ?? 'website'}` }))),
  );
}

export async function bookings(change) {
  if (change) filter = change;
  const [rows, settings] = await Promise.all([api(`bookings?${new URLSearchParams(filter)}`), api('settings')]);
  view.replaceChildren(
    form([
      choice('status', 'Status', [['', 'All'], ...STATUSES.map((s) => [s, s])]),
      { name: 'search', label: 'Search (reference, name, phone)' },
    ], filter, 'Show', (values) => bookings(values)),
    rows.length ? button('Download list (CSV)', () => download(rows)) : '',
    el('ul', { className: 'grid' }, ...rows.map((b) => withStatus(b, card(
      `${b.reference} · ${b.status}${b.overdue ? ' · OVERDUE' : ''}`,
      text(`${b.name} · ${b.phone}${b.email ? ` · ${b.email}` : ''}`),
      text(`${b.start_date} → ${b.end_date}`),
      text(b.items),
      text(`Total ${money(b.total_cents)} (deposit ${money(b.deposit_cents)})`),
      b.notes ? text(`Note: ${b.notes}`) : '',
      b.hold_expires_at ? text(`Hold ends: ${new Date(`${b.hold_expires_at.replace(' ', 'T')}Z`).toLocaleString()}`) : '',
      button('Payments and details', () => detail(b), 'btn btn--primary'),
      whatsappButton(b, settings),
      ...b.next.map((next) => button(LABEL[next], async () => {
        if (!confirm(`${LABEL[next]}: ${b.reference}?`)) return;
        try { await api(`bookings/${b.id}/status`, { method: 'POST', json: { status: next } }); } finally { await bookings(); }
      })),
    )))),
  );
  if (!rows.length) say('No bookings found.');
}
