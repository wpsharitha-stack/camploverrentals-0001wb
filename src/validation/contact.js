const clean = (v) => (typeof v === 'string' ? v.trim() : '');

export function validateContact(input) {
  const data = {
    name: clean(input?.name), email: clean(input?.email),
    phone: clean(input?.phone), message: clean(input?.message),
  };
  const errors = [];
  if (data.name.length < 2 || data.name.length > 80) errors.push('Enter your name.');
  if (data.email && (data.email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))) errors.push('Check the email address.');
  if (data.phone && !/^\+?[0-9 -]{9,20}$/.test(data.phone)) errors.push('Check the phone number.');
  if (!data.email && !data.phone) errors.push('Enter an email address or a phone number.');
  if (data.message.length < 10 || data.message.length > 2000) errors.push('The message must be 10 to 2000 characters.');
  return { data, errors };
}
