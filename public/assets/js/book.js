// The price shown here comes from the server.
const form = document.querySelector('#booking-form');
const box = document.querySelector('#quote');
const status = document.querySelector('#booking-status');
const money = (cents) => `LKR ${(cents / 100).toLocaleString('en-US')}`;

const selection = () => ({
  start: form.elements.start.value,
  end: form.elements.end.value,
  package: form.elements.package.value,
  items: [...form.querySelectorAll('[data-slug]')]
    .filter((input) => Number(input.value) > 0)
    .map((input) => ({ slug: input.dataset.slug, quantity: Number(input.value) })),
});

async function post(url, body) {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

const line = (text) => Object.assign(document.createElement('div'), { textContent: text });

let timer;
let latest = 0;
function refresh() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    const data = selection();
    const mine = ++latest;
    if (!data.start || !data.end || (!data.package && !data.items.length)) {
      box.textContent = 'Choose dates and equipment to see the price.';
      return;
    }
    try {
      const q = await post('/api/quote', data);
      if (mine !== latest) return;
      box.replaceChildren(
        line(`Rental days: ${q.days}`),
        line(`Rental: ${money(q.rental)}`),
        ...(q.discount ? [line(`Package saving: −${money(q.discount)}`)] : []),
        line(`Refundable deposit: ${money(q.deposit)}`),
        line(`Estimated total: ${money(q.total)}`),
        ...q.unavailable.map((u) => line(`Not enough stock: ${u.name} (available: ${u.available})`)),
      );
    } catch (error) {
      if (mine === latest) box.textContent = error.message;
    }
  }, 500);
}

form.addEventListener('change', (event) => {
  if (event.target.name === 'start') {
    form.elements.end.min = event.target.value;
    if (form.elements.end.value < event.target.value) form.elements.end.value = '';
  }
  if (event.target.matches('[type=date], [type=number], select')) refresh();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const fields = Object.fromEntries(new FormData(form));
    const result = await post('/api/bookings', { ...fields, ...selection() });
    const done = document.createElement('div');
    done.className = 'card';
    done.append(
      Object.assign(document.createElement('h2'), { textContent: 'Request received' }),
      line(`Reference: ${result.reference}`),
      line(`Estimated total: ${money(result.total)}`),
      line('This booking is not confirmed yet. We will contact you.'),
      ...(result.paymentInstructions ? [Object.assign(line(result.paymentInstructions), { className: 'pre' })] : []),
    );
    if (form.dataset.whatsapp) {
      const link = Object.assign(document.createElement('a'), { textContent: 'Message us on WhatsApp', className: 'btn btn--primary', target: '_blank', rel: 'noopener' });
      link.href = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(`Hi, my booking reference is ${result.reference}.`)}`;
      done.append(link);
    }
    form.replaceWith(done);
    done.scrollIntoView({ block: 'center' });
  } catch (error) {
    status.textContent = error.message || 'The request was not sent. Please try again.';
    button.disabled = false;
  }
});

// Prefill from /book?product=... or /book?package=...
const params = new URLSearchParams(location.search);
const product = [...form.querySelectorAll('[data-slug]')].find((input) => input.dataset.slug === params.get('product'));
if (product) product.value = 1;
const pack = params.get('package');
if ([...form.elements.package.options].some((o) => o.value === pack)) form.elements.package.value = pack;
