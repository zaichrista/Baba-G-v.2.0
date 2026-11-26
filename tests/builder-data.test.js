import test from 'node:test';
import assert from 'node:assert/strict';
import { BASES, PROTEINS, SALADS, SAUCES, BOXES, WRAPS, MEZZE } from '../js/builder-data.js';

test('ready-made sections each fill two rows of four, with contents for every tile', () => {
  for (const dishes of [BOXES, WRAPS, MEZZE]) {
    assert.equal(dishes.length, 8);
    assert.equal(new Set(dishes.map(dish => dish.name)).size, 8);
    assert.ok(dishes.every(dish => dish.name && dish.inside));
  }
});
test('builder choices have unique ids within each step', () => {
  for (const options of [BASES, PROTEINS, SALADS, SAUCES]) assert.equal(new Set(options.map(option => option.id)).size, options.length);
  assert.deepEqual(BASES.map(base => base.label), ['Wrap', 'Box', 'Salad Box']);
});
