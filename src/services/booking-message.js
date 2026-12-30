// The WhatsApp message a customer can send to the business after making a request.
// Built on the server so the items and totals are the ones that were saved.
// Hook point: to send it automatically later (WhatsApp Cloud API), call that from
// newBooking() in routes/api.js next to notifyOwner(). The button keeps working either way.
const oneLine = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();
const money = (cents) => `LKR ${(cents / 100).toLocaleString('en-US')}`;

// env.ADMIN_WHATSAPP (optional) wins over the number in Admin > Settings.
export function adminPhone(env, settings) {
  const digits = String(env.ADMIN_WHATSAPP || settings.whatsapp || '').replace(/[^\d]/g, '');
  return /^[1-9]\d{9,14}$/.test(digits) ? digits : '';
}

export function bookingMessage({ reference, customer, selection, items, days, total, deposit }) {
  return [
    `New booking request ${reference}`,
    `Name: ${oneLine(customer.name)}`,
    `Phone: ${customer.phone}`,
    'Items:',
    ...items.map((i) => `- ${i.quantity} x ${oneLine(i.name)}`),
    `Dates: ${selection.start} to ${selection.end} (${days} day${days === 1 ? '' : 's'})`,
    'Collection: Pickup',
    `Estimated total: ${money(total)} (includes refundable deposit ${money(deposit)})`,
  ].join('\n');
}
