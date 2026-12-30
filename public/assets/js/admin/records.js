// List and edit screens built from the server's field definitions.
import { view, el, api, button, card, text, form, say } from './ui.js';

// Database value -> form value
function toForm(field, value) {
  if (value === undefined || value === null) return field.default ?? '';
  if (field.type === 'money') return value / 100;
  if (field.type === 'list') return JSON.parse(value).join('\n');
  if (field.type === 'pairs') return Object.entries(JSON.parse(value)).map(([k, v]) => `${k}: ${v}`).join('\n');
  return value;
}

// Resize in the browser before upload, so photos stay small.
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = el('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const make = (type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.82));
  let blob = await make('image/webp');
  if (blob?.type !== 'image/webp') blob = await make('image/jpeg');
  return { blob, width: canvas.width, height: canvas.height };
}

function photos(record, reload) {
  const picker = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', multiple: true });
  picker.addEventListener('change', async () => {
    try {
      for (const file of picker.files) {
        say(`Uploading ${file.name}…`);
        const { blob, width, height } = await shrink(file);
        await api(`products/${record.id}/images?w=${width}&h=${height}`, { method: 'POST', body: blob, headers: { 'Content-Type': blob.type } });
      }
      say('');
      await reload();
    } catch (error) { say(error.message); }
  });
  return el('div', {}, el('h3', { textContent: 'Photos (only photos you own)' }),
    el('div', { className: 'thumbs' }, ...record.images.map((image) => el('div', {},
      el('img', { src: `/images/${image.r2_key}`, alt: '' }),
      button('Remove', async () => {
        if (!confirm('Remove this photo?')) return;
        await api(`images/${image.id}`, { method: 'DELETE' });
        await reload();
      })))), picker);
}

export async function records(key, resource, editId) {
  const fields = await Promise.all(resource.fields.map(async (f) => (f.type !== 'ref' ? f
    : { ...f, type: 'select', options: [['', 'Choose…'], ...(await api(f.ref)).map((r) => [r.id, r.name])] })));
  const rows = await api(key);
  const list = () => records(key, resource);

  if (editId !== undefined) {
    const record = rows.find((r) => r.id === editId) ?? {};
    const values = Object.fromEntries(resource.fields.map((f) => [f.name, toForm(f, record[f.name])]));
    view.replaceChildren(
      button('← Back', list),
      el('h2', { textContent: `${record.id ? 'Edit' : 'Add'}: ${resource.label}` }),
      form(fields, values, 'Save', async (data) => {
        await api(record.id ? `${key}/${record.id}` : key, { method: record.id ? 'PUT' : 'POST', json: data });
        await list();
        say('Saved.');
      }),
      key === 'products' ? (record.id ? photos(record, () => records(key, resource, record.id)) : text('Save the product first, then add photos.')) : '',
    );
    return;
  }

  const cards = rows.map((row) => {
    const node = card(
      row[resource.title] || `#${row.id}`,
      'active' in row ? el('span', { className: `pill${row.active ? ' pill--on' : ''}`, textContent: row.active ? 'Visible' : 'Hidden' }) : '',
      key === 'products' ? text(`LKR ${(row.daily_rate_cents / 100).toLocaleString('en-US')} / day · quantity ${row.total_qty} · ${row.images.length} photo(s)`) : '',
      key === 'blocks' ? text(`${row.quantity} item(s), ${row.start_date} to ${row.end_date}`) : '',
      button('Edit', () => records(key, resource, row.id)),
      button('Delete', async () => {
        if (!confirm(`Delete "${row[resource.title]}"?`)) return;
        const result = await api(`${key}/${row.id}`, { method: 'DELETE' });
        await list();
        say(result.hidden ? 'It is used by other records, so it was hidden instead.' : 'Deleted.');
      }, 'btn btn--danger'),
    );
    if (key === 'products') node.prepend(el('img', { className: 'card__photo', src: row.images[0] ? `/images/${row.images[0].r2_key}` : '/assets/images/placeholder.svg', alt: '' }));
    return node;
  });
  const search = el('input', { type: 'search', placeholder: 'Search…', className: 'search' });
  search.setAttribute('aria-label', `Search ${resource.label}`);
  search.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    cards.forEach((node) => { node.hidden = !node.querySelector('h3').textContent.toLowerCase().includes(term); });
  });

  view.replaceChildren(
    el('div', { className: 'toolbar' }, search, button('+ Add new', () => records(key, resource, null), 'btn btn--primary')),
    el('ul', { className: 'grid' }, ...cards),
  );
  if (!rows.length) say('Nothing here yet. Use "+ Add new".');
}
