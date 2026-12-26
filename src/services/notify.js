// Optional Telegram alert to the owner. Does nothing until both secrets are set.
// Only the reference and dates are sent, no customer details.
export async function notifyOwner(env, message, send = fetch) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return false;
  try {
    const response = await send(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message }),
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) console.error('Telegram alert failed', response.status);
    return response.ok;
  } catch (error) {
    // A failed alert must never fail the customer's booking. The URL holds the token, so log the name only.
    console.error('Telegram alert failed', error.name);
    return false;
  }
}
