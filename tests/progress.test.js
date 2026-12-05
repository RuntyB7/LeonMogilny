import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgress } from '../assets/js/game/progress.js';

function memoryStorage() {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) };
}

test('persists play mode and stars across instances', () => {
  const storage = memoryStorage();
  const first = createProgress(storage);
  first.active = true;
  assert.equal(first.collect('home'), true);
  assert.equal(first.collect('home'), false, 'collecting twice is a no-op');
  const second = createProgress(storage);
  assert.equal(second.active, true);
  assert.equal(second.count, 1);
  assert.equal(second.has('home'), true);
});

test('works without storage and ignores corrupt data', () => {
  const none = createProgress(null);
  none.active = true;
  assert.equal(none.collect('a'), true);
  const corrupt = memoryStorage();
  corrupt.setItem('playable-portfolio:stars', '{oops');
  assert.equal(createProgress(corrupt).count, 0);
  const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.equal(createProgress(throwing).collect('x'), true);
});
