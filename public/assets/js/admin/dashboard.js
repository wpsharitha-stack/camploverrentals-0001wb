// The overview screen: today's work first, then money and stock.
import { view, el, api, button, text, money } from './ui.js';
import { icon, svg } from './icons.js';
import { bookings } from './bookings.js';

const panel = (title, ...children) => el('section', { className: 'panel' }, el('h2', { textContent: title }), ...children);

function kpi(label, value, iconName, note = '', alert = false) {
  return el('li', { className: `card stat${alert ? ' stat--alert' : ''}` },
    el('span', { className: 'stat__icon' }, icon(iconName)),
    el('div', {}, text(label), el('strong', { textContent: String(value) }), note ? el('small', { textContent: note }) : ''));
}

// Bar chart of checked rental payments. One series, so no legend; every bar carries its value.
function revenueChart(months) {
  const width = 360, height = 220, base = 190, top = 28;
  const max = Math.max(...months.map((m) => m.cents), 1);
  const slot = width / months.length;
  const short = (cents) => (cents ? Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(cents / 100) : '0');
  const bars = months.map((m, i) => {
    const h = m.cents ? Math.max(4, (m.cents / max) * (base - top)) : 0;
    const x = i * slot + slot * 0.2, w = slot * 0.6, y = base - h, r = Math.min(4, h);
    const label = new Date(`${m.month}-01T00:00:00Z`).toLocaleString('en', { month: 'short', timeZone: 'UTC' });
    return svg('g', { class: 'bar' },
      svg('title', {}, `${label}: ${money(m.cents)}`),
      svg('rect', { x: i * slot, y: 0, width: slot, height: base, class: 'bar__hit' }),
      svg('path', { d: `M${x} ${base}V${y + r}q0-${r} ${r}-${r}h${w - 2 * r}q${r} 0 ${r} ${r}V${base}z`, class: 'bar__fill' }),
      svg('text', { x: x + w / 2, y: y - 8, class: 'bar__value' }, short(m.cents)),
      svg('text', { x: x + w / 2, y: base + 20 }, label));
  });
  return svg('svg', { viewBox: `0 0 ${width} ${height}`, class: 'chart', role: 'img', 'aria-label': `Rental revenue by month. ${months.map((m) => `${m.month}: ${money(m.cents)}`).join(', ')}` },
    svg('line', { x1: 0, x2: width, y1: base, y2: base, class: 'chart__axis' }), ...bars);
}

function list(rows, empty, line) {
  if (!rows.length) return el('p', { className: 'muted', textContent: empty });
  return el('ul', { className: 'rows' }, ...rows.map((r) => el('li', {},
    el('div', {}, el('strong', { textContent: r.name }), el('small', { textContent: line(r) })),
    button('Open', () => bookings({ status: '', search: r.reference })))));
}

export async function overview() {
  const data = await api('overview');
  const statuses = ['pending', 'confirmed', 'ready', 'rented', 'returned', 'cancelled'];
  view.replaceChildren(
    el('ul', { className: 'grid grid--stats' },
      kpi('Revenue this month', money(data.months.at(-1).cents), 'Money', `All time ${money(data.revenue)}`),
      kpi('Pending requests', data.pending, 'Clock', 'Confirm within 24 hours'),
      kpi('Rented out', data.rented, 'Products', `${data.confirmed} confirmed, waiting`),
      kpi('Overdue returns', data.overdue, 'Alert', `${data.total} bookings in total`, data.overdue > 0)),
    el('div', { className: 'panels' },
      panel('Rental revenue, last 6 months (LKR)', revenueChart(data.months)),
      panel('Bookings by status', el('ul', { className: 'meters' }, ...statuses.map((s) => el('li', {},
        el('span', { textContent: s }), el('progress', { max: data.total || 1, value: data.byStatus[s] ?? 0 }),
        el('strong', { textContent: String(data.byStatus[s] ?? 0) }))))),
      panel('New requests', list(data.requests, 'No requests waiting.', (r) => `${r.reference} · ${r.start_date} → ${r.end_date} · ${money(r.total_cents)}`)),
      panel('Pickups in the next 7 days', list(data.pickups, 'No pickups coming up.', (r) => `${r.start_date} · ${r.reference} · ${r.status}`)),
      panel('Returns due', list(data.returns, 'Nothing due in the next 7 days.', (r) => `${r.end_date}${r.end_date < data.today ? ' (overdue)' : ''} · ${r.reference} · ${r.phone}`)),
      panel('Stock today', data.stock.length ? el('ul', { className: 'meters' }, ...data.stock.map((s) => el('li', {},
        el('span', { textContent: s.name }), el('progress', { max: s.total || 1, value: s.reserved }),
        el('strong', { textContent: `${s.total - s.reserved}/${s.total} free` })))) : text('No products yet.'))),
  );
}
