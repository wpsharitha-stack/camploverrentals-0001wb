// Small DOM helpers. textContent only, so stored text is never run as HTML.
export const view = document.querySelector('#admin-view');
const notice = document.querySelector('#admin-notice');

export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c !== null && c !== false && c !== ''));
  return node;
}

export const money = (cents) => `LKR ${(cents / 100).toLocaleString('en-US')}`;
export const say = (text) => { notice.textContent = text; if (text) notice.scrollIntoView({ block: 'nearest' }); };

export async function api(path, { method = 'GET', json, ...rest } = {}) {
  const options = { method, ...rest };
  if (json) Object.assign(options, { body: JSON.stringify(json), headers: { 'Content-Type': 'application/json' } });
  const response = await fetch(`/api/admin/${path}`, options);
  const result = await response.json().catch(() => ({}));
  if (response.status === 401) location.assign('/admin/login');
  if (!response.ok) throw new Error(result.error ?? 'Something went wrong');
  return result;
}

// A button that shows errors and cannot be double-clicked.
export function button(label, action, className = 'btn btn--ghost') {
  const node = el('button', { type: 'button', textContent: label, className });
  node.addEventListener('click', async () => {
    node.disabled = true;
    say('');
    try { await action(); } catch (error) { say(error.message); }
    node.disabled = false;
  });
  return node;
}

export const card = (title, ...children) => el('li', { className: 'card' }, el('h3', { textContent: title }), ...children);
export const text = (value) => el('p', { textContent: value });

// field: { name, label, type, options }
export function input(field, value) {
  let control;
  if (['textarea', 'list', 'pairs'].includes(field.type)) control = el('textarea', { rows: 4 });
  else if (field.type === 'select') control = el('select', {}, ...field.options.map(([v, l]) => el('option', { value: v, textContent: l })));
  else control = el('input', { type: { bool: 'checkbox', date: 'date', datetime: 'datetime-local', int: 'number', money: 'number' }[field.type] ?? 'text' });
  if (field.type === 'money') control.step = '0.01';
  control.name = field.name;
  if (field.type === 'bool') control.checked = Boolean(value);
  else if (value !== undefined && value !== null) control.value = value;
  if (field.required && field.type !== 'bool') control.required = true;
  return el('label', { className: field.type === 'bool' ? 'check' : '' }, field.label, control);
}

export function form(fields, values, submitLabel, onSubmit) {
  const node = el('form', { className: 'form' }, ...fields.map((f) => input(f, values[f.name])),
    el('button', { type: 'submit', className: 'btn btn--primary', textContent: submitLabel }));
  node.addEventListener('submit', async (event) => {
    event.preventDefault();
    say('');
    const submit = node.querySelector('[type=submit]');
    submit.disabled = true;
    const data = Object.fromEntries(fields.map((f) => [f.name, f.type === 'bool' ? node.elements[f.name].checked : node.elements[f.name].value]));
    try { await onSubmit(data); } catch (error) { say(error.message); }
    submit.disabled = false;
  });
  return node;
}
