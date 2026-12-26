// textContent only: visitor input is never treated as HTML.
const user = document.querySelector('#admin-user');
const bookings = document.querySelector('#admin-bookings');
const messages = document.querySelector('#admin-messages');
const filter = document.querySelector('#admin-filter');
const notice = document.querySelector('#admin-notice');

const element = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
const money = (cents) => `LKR ${(cents / 100).toLocaleString('en-US')}`;
const LABEL = { confirmed: 'Confirm', ready: 'Ready for pickup', rented: 'Rented out', returned: 'Returned', cancelled: 'Cancel / reject' };

async function request(url, options) {
  const response = await fetch(url, options);
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

async function loadBookings() {
  const rows = await request(`/api/admin/bookings?${new URLSearchParams(new FormData(filter))}`);
  bookings.replaceChildren(...rows.map((b) => {
    const card = element('li', '', 'card');
    card.append(
      element('h3', `${b.reference} · ${b.status}${b.overdue ? ' · OVERDUE' : ''}`),
      element('p', `${b.name} · ${b.phone}${b.email ? ` · ${b.email}` : ''}`),
      element('p', `${b.start_date} → ${b.end_date}`),
      element('p', b.items),
      element('p', `Total ${money(b.total_cents)} (deposit ${money(b.deposit_cents)})`),
    );
    if (b.notes) card.append(element('p', `Note: ${b.notes}`));
    if (b.hold_expires_at) card.append(element('p', `Hold ends: ${new Date(`${b.hold_expires_at.replace(' ', 'T')}Z`).toLocaleString()}`));
    for (const next of b.next) {
      const button = element('button', LABEL[next], 'btn btn--ghost');
      button.type = 'button';
      button.addEventListener('click', async () => {
        if (!confirm(`${LABEL[next]}: ${b.reference}?`)) return;
        button.disabled = true;
        notice.textContent = '';
        try {
          await request(`/api/admin/bookings/${b.id}/status`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: next }) });
        } catch (error) {
          notice.textContent = error.message;
        }
        await loadBookings();
      });
      card.append(button);
    }
    return card;
  }));
  if (!rows.length) bookings.append(element('li', 'No bookings found.'));
}

filter.addEventListener('submit', (event) => { event.preventDefault(); loadBookings(); });

try {
  const me = await request('/api/admin/me');
  user.textContent = `Signed in as ${me.email} (${me.role})`;
  await loadBookings();
  for (const m of await request('/api/admin/messages')) {
    const card = element('li', '', 'card');
    card.append(element('h3', m.name), element('p', [m.email, m.phone, `${m.created_at} UTC`].filter(Boolean).join(' · ')), element('p', m.message));
    messages.append(card);
  }
  if (!messages.children.length) messages.append(element('li', 'No messages yet.'));
} catch {
  user.textContent = 'You are not authorised to view this page.';
}
