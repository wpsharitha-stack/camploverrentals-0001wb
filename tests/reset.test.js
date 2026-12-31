import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateReview } from '../src/validation/review.js';

test('reviews need a name, 1-5 stars and some text', () => {
  const good = { name: ' Test  Person ', rating: '5', body: 'Testing the review form.' };
  assert.equal(validateReview(good).data.name, 'Test Person');
  assert.ok(validateReview({ ...good, rating: '6' }).errors);
  assert.ok(validateReview({ ...good, body: 'short' }).errors);
});
