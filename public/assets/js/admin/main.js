import { view, el, api, button, card, text, form, say } from './ui.js';
import { bookings } from './bookings.js';
import { records } from './records.js';
import { overview } from './dashboard.js';
import { icon } from './icons.js';

const tabs = document.querySelector('#admin-tabs');
const user = document.querySelector('#admin-user');
const title = document.querySelector('#page-title');
const GROUPS = { Products: 'Catalogue', FAQs: 'Content', Settings: 'System', Bookings: 'Daily work' };

async function customers(search = '') {
  const rows = await api(`customers?${new URLSearchParams({ search })}`);
  view.replaceChildren(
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
    el('ul', { className: 'grid' }, ...rows.map((m) => card(m.name,
      text([m.email, m.phone, `${m.created_at} UTC`].filter(Boolean).join(' · ')), text(m.message)))),
  );
  if (!rows.length) say('No messages yet.');
}

document.querySelector('#logout').addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  location.assign('/admin/login');
});

try {
  const me = await api('me');
  user.textContent = `${me.email} (${me.role})`;
  document.querySelector('#admin-avatar').textContent = me.email[0].toUpperCase();
  const schema = await api('schema');
  const settings = async () => {
    view.replaceChildren(form(schema.settings, await api('settings'), 'Save settings', async (data) => {
      await api('settings', { method: 'PUT', json: data });
      say('Saved. The website now uses these details.');
    }));
  };
  const sections = [['Overview', overview], ['Bookings', () => bookings()], ['Customers', () => customers()], ['Messages', messages]];
  if (me.role === 'owner') {
    for (const [key, resource] of Object.entries(schema.resources)) sections.push([resource.label, () => records(key, resource)]);
    sections.push(['Settings', settings]);
  }
  const badge = el('span', { className: 'badge', hidden: true });
  const refreshBadge = async () => {
    const { pending } = await api('overview');
    badge.textContent = String(pending);
    badge.setAttribute('aria-label', `${pending} pending`);
    badge.hidden = !pending;
  };
  for (const [label, show] of sections) {
    const tab = button('', async () => {
      tabs.querySelectorAll('button').forEach((b) => b.removeAttribute('aria-current'));
      tab.setAttribute('aria-current', 'page');
      title.textContent = label;
      view.replaceChildren(el('p', { className: 'muted', textContent: 'Loading…' }));
      await show();
      await refreshBadge();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, 'tab');
    tab.append(icon(label), el('span', { textContent: label }), label === 'Bookings' ? badge : '');
    if (GROUPS[label]) tabs.append(el('p', { className: 'nav-group', textContent: GROUPS[label] }));
    tabs.append(tab);
  }
  tabs.querySelector('button').click();
} catch (error) {
  user.textContent = error.message === 'Not authorised' ? 'You are not authorised to view this page.' : error.message;
}
