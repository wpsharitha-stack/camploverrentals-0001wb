// Builds a wa.me link with a ready message. The admin still presses Send in WhatsApp.

// 077 123 4567 -> 94771234567
export function toWhatsAppNumber(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 10) return `94${digits.slice(1)}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : null;
}

const money = (cents) => `LKR ${(cents / 100).toLocaleString('en-US')}`;

export function bookingMessage(b, settings = {}) {
  const head = `Hi ${b.name}, this is ${settings.name || 'Camploverrentals.lk'} about booking ${b.reference} (${b.start_date} to ${b.end_date}).`;
  const total = `Total: ${money(b.total_cents)}, including a refundable deposit of ${money(b.deposit_cents)}.`;
  const body = {
    pending: ['We received your request. It is not confirmed yet.', total],
    confirmed: ['Your booking is confirmed.', total, settings.paymentInstructions],
    ready: ['Your equipment is ready for pickup.', settings.address && `Pickup: ${settings.address}`, settings.mapUrl],
    rented: [`Please return the equipment on ${b.end_date}.`],
    returned: ['Thank you, we received the equipment back.'],
    cancelled: ['This booking has been cancelled. Please contact us if you have questions.'],
  }[b.status] ?? [];
  return [head, ...body].filter(Boolean).join('\n');
}

export function whatsappUrl(booking, settings) {
  const number = toWhatsAppNumber(booking.whatsapp || booking.phone);
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(bookingMessage(booking, settings))}` : null;
}
