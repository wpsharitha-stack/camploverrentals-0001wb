const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

export function validateReview(input) {
  const data = { name: clean(input?.name), equipment: clean(input?.equipment), body: clean(input?.body), rating: Number(input?.rating) };
  const errors = [];
  if (data.name.length < 2 || data.name.length > 60) errors.push('Enter your name.');
  if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5) errors.push('Choose a star rating.');
  if (data.equipment.length > 80) errors.push('Keep the equipment name shorter.');
  if (data.body.length < 10 || data.body.length > 600) errors.push('Write 10 to 600 characters.');
  return errors.length ? { errors } : { data };
}
