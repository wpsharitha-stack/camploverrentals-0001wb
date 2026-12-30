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

// Quantity buttons: keep the number between its limits and grey out the button at each end.
function syncStepper(input) {
  const max = Number(input.max);
  const value = Math.min(max, Math.max(0, Math.trunc(Number(input.value)) || 0));
  input.value = value;
  const [minus, plus] = input.parentElement.querySelectorAll('[data-step]');
  minus.disabled = value <= 0;
  plus.disabled = value >= max;
}

form.addEventListener('click', (event) => {
  const step = event.target.closest('[data-step]');
  if (!step) return;
  const input = step.parentElement.querySelector('input');
  input.value = Number(input.value) + Number(step.dataset.step);
  syncStepper(input);
  refresh();
});

// ID document. The server checks the file again; this is only for quick feedback.
const fileInput = form.querySelector('#id-file');
const preview = form.querySelector('#id-preview');
const consentRow = form.querySelector('#id-consent-row');
const consent = form.querySelector('#id-consent');
const ID_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_ID_BYTES = 5 * 1024 * 1024;
let idFile = null;
let preparing = Promise.resolve();

// Phone photos are large and can carry the place they were taken, so redraw them smaller.
async function shrink(file) {
  if (file.type === 'application/pdf') return file;
  try {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(image.width, image.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return blob ?? file;
  } catch {
    return file;
  }
}

function clearFile(message = '') {
  idFile = null;
  fileInput.value = '';
  consentRow.hidden = true;
  consent.checked = false;
  consent.required = false;
  preview.replaceChildren(...(message ? [Object.assign(line(message), { className: 'upload__error' })] : []));
}

async function chooseFile() {
  const file = fileInput.files[0];
  if (!file) return clearFile();
  if (!ID_TYPES.includes(file.type)) return clearFile('Choose a JPG, PNG, WebP or PDF file.');
  const ready = await shrink(file);
  if (fileInput.files[0] !== file) return;
  if (ready.size > MAX_ID_BYTES) return clearFile('This file is larger than 5 MB.');
  idFile = ready;
  consentRow.hidden = false;
  consent.required = true;
  const remove = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Remove', className: 'btn btn--ghost' });
  remove.addEventListener('click', () => { clearFile(); fileInput.focus(); });
  preview.replaceChildren(line(`Selected: ${file.name} (${Math.max(1, Math.round(ready.size / 1024))} KB)`), remove);
  if (ready.type !== 'application/pdf') {
    const reader = new FileReader();
    reader.onload = () => { if (idFile === ready) preview.prepend(Object.assign(document.createElement('img'), { src: reader.result, alt: 'Preview of your ID document' })); };
    reader.readAsDataURL(ready);
  }
}
fileInput.addEventListener('change', () => { preparing = chooseFile(); });

async function sendId(reference, token, file) {
  const response = await fetch(`/api/bookings/${reference}/id-document`, { method: 'POST', headers: { 'Content-Type': file.type, 'X-Upload-Token': token }, body: file });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? 'The file was not uploaded.');
}

// The booking is already saved at this point, so a failed upload can simply be tried again.
function uploadStatus(result, file, onStatus) {
  const box = document.createElement('div');
  box.setAttribute('role', 'status');
  const attempt = async () => {
    box.replaceChildren(line('Uploading your ID document…'));
    try {
      if (!result.uploadToken) throw new Error('Upload is not available right now.');
      await sendId(result.reference, result.uploadToken, file);
      box.replaceChildren(line('Your ID document was received.'));
      onStatus('uploaded');
    } catch (error) {
      onStatus('upload failed, I will show it at pickup');
      const retry = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Try the upload again', className: 'btn btn--ghost' });
      retry.addEventListener('click', attempt);
      box.replaceChildren(line(`Your booking request is saved, but the ID was not uploaded: ${error.message} You can show your ID at pickup.`), ...(result.uploadToken ? [retry] : []));
    }
  };
  attempt();
  return box;
}

form.addEventListener('change', (event) => {
  if (event.target.matches('[data-slug]')) syncStepper(event.target);
  if (event.target.name === 'start') {
    form.elements.end.min = event.target.value;
    if (form.elements.end.value < event.target.value) form.elements.end.value = '';
  }
  if (event.target.matches('[type=date], [type=number], select')) refresh();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('[type=submit]');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    await preparing;
    if (idFile && !consent.checked) throw new Error('Tick the box to agree to storing your ID, or remove the file.');
    const file = idFile;
    const fields = Object.fromEntries(new FormData(form));
    const result = await post('/api/bookings', { ...fields, ...selection(), idUpload: Boolean(file) });
    const done = document.createElement('div');
    done.className = 'card';
    done.append(
      Object.assign(document.createElement('h2'), { textContent: 'Request received' }),
      line(`Reference: ${result.reference}`),
      line(`Estimated total: ${money(result.total)}`),
      line('This booking is not confirmed yet. We will contact you.'),
      ...(result.paymentInstructions ? [Object.assign(line(result.paymentInstructions), { className: 'pre' })] : []),
    );
    // A normal link the customer taps: nothing pops up by itself, and the request is saved either way.
    let setIdStatus = () => {};
    if (result.whatsapp) {
      const link = Object.assign(document.createElement('a'), { textContent: 'Send details on WhatsApp', className: 'btn btn--whatsapp', target: '_blank', rel: 'noopener noreferrer' });
      setIdStatus = (state) => {
        link.href = `https://wa.me/${result.whatsapp.phone}?text=${encodeURIComponent(`${result.whatsapp.message}\nID document: ${state}`)}`;
      };
      setIdStatus(file ? 'upload not confirmed yet' : 'not uploaded, I will show it at pickup');
      done.append(line('To tell us faster, tap the button and then press Send in WhatsApp.'), link);
    }
    if (file) done.append(uploadStatus(result, file, setIdStatus));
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
form.querySelectorAll('[data-slug]').forEach(syncStepper);
const pack = params.get('package');
if ([...form.elements.package.options].some((o) => o.value === pack)) form.elements.package.value = pack;
