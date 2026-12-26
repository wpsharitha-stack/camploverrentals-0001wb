// textContent only: visitor messages are never treated as HTML.
const user = document.querySelector('#admin-user');
const list = document.querySelector('#admin-messages');

const element = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Not authorised');
  return response.json();
}

try {
  const me = await get('/api/admin/me');
  user.textContent = `Signed in as ${me.email} (${me.role})`;
  const messages = await get('/api/admin/messages');
  for (const m of messages) {
    const card = element('li', '');
    card.className = 'card';
    card.append(element('h3', m.name), element('p', [m.email, m.phone, `${m.created_at} UTC`].filter(Boolean).join(' · ')), element('p', m.message));
    list.append(card);
  }
  if (!messages.length) list.append(element('li', 'No messages yet.'));
} catch {
  user.textContent = 'You are not authorised to view this page.';
}
