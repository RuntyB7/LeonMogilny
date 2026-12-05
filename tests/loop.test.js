import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFixedStep } from '../assets/js/game/loop.js';

test('runs whole steps and carries the remainder', () => {
  const loop = createFixedStep(0.01, 0.05);
  assert.equal(loop.advance(1000, () => {}), 0, 'first frame only sets the clock');
  assert.equal(loop.advance(1025, () => {}), 2);
  assert.equal(loop.advance(1030, () => {}), 1, '5 ms carried + 5 ms');
});

test('caps long frames and resets cleanly', () => {
  const loop = createFixedStep(0.01, 0.05);
  loop.advance(0, () => {});
  assert.equal(loop.advance(5000, () => {}), 5);
  loop.reset();
  assert.equal(loop.advance(9000, () => {}), 0);
});
