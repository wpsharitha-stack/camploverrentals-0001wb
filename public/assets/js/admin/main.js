import { view, el, api, button, card, text, form, money, say } from './ui.js';
import { bookings } from './bookings.js';
import { records } from './records.js';

const tabs = document.querySelector('#admin-tabs');
const user = document.querySelector('#admin-user');

async function overview() {
  const data = await api('overview');
  const stats = [['Total bookings', data.total], ['Pending', data.pending], ['Confirmed', data.confirmed], ['Rented out', data.rented],
    ['Overdue returns', data.overdue], ['Rental revenue (verified)', money(data.revenue)]];
  view.replaceChildren(
    el('h2', { textContent: 'Overview' }),
    el('ul', { className: 'grid grid--compact' }, ...stats.map(([label, value]) => card(String(value), text(label)))),
    el('h2', { textContent: 'Stock today' }),
    el('ul', { className: 'grid' }, ...data.stock.map((s) => card(s.name, text(`${s.reserved} held or out of ${s.total}`)))),
  );
}

async function customers(search = '') {
  const rows = await api(`customers?${new URLSearchParams({ search })}`);
  view.replaceChildren(
    el('h2', { textContent: 'Customers' }),
    form([{ name: 'search', label: 'Search (name, phone, email)' }], { search }, 'Search', (v) => customers(v.search)),
    el('ul', { className: 'grid' }, ...rows.map((c) => card(c.name,
      text(`${c.phone}${c.email ? ` · ${c.email}` : ''}`),
      text(`${c.bookings} booking(s), latest ${c.latest}`),
      button('Booking history', () => bookings({ status: '', search: c.phone }))))),
  );
}

async function messages() {
  const rows = await api('messages');
  view.replaceChildren(
    el('h2', { textContent: 'Messages' }),
    el('ul', { className: 'grid' }, ...rows.map((m) => card(m.name,
      text([m.email, m.phone, `${m.created_at} UTC`].filter(Boolean).join(' · ')), text(m.message)))),
  );
  if (!rows.length) say('No messages yet.');
}

try {
  const me = await api('me');
  user.textContent = `Signed in as ${me.email} (${me.role})`;
  const schema = await api('schema');
  const settings = async () => {
    view.replaceChildren(el('h2', { textContent: 'Settings' }), form(schema.settings, await api('settings'), 'Save settings', async (data) => {
      await api('settings', { method: 'PUT', json: data });
      say('Saved. The website now uses these details.');
    }));
  };
  const sections = [['Overview', overview], ['Bookings', () => bookings()], ['Customers', () => customers()], ['Messages', messages]];
  if (me.role === 'owner') {
    for (const [key, resource] of Object.entries(schema.resources)) sections.push([resource.label, () => records(key, resource)]);
    sections.push(['Settings', settings]);
  }
  tabs.append(...sections.map(([label, show]) => {
    const tab = button(label, async () => {
      tabs.querySelectorAll('button').forEach((b) => b.removeAttribute('aria-current'));
      tab.setAttribute('aria-current', 'page');
      await show();
    }, 'chip');
    return tab;
  }));
  tabs.querySelector('button').click();
} catch (error) {
  user.textContent = error.message === 'Not authorised' ? 'You are not authorised to view this page.' : error.message;
}
