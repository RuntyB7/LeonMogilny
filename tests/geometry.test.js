import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ceilingHit, landing, overlaps } from '../assets/js/game/geometry.js';

const ledge = (top, left = 0, right = 100) => ({ left, right, top, bottom: top + 3 });

test('lands on the first platform crossed', () => {
  const upper = ledge(100), lower = ledge(120);
  assert.equal(landing([lower, upper], 80, 130, 20, 40), upper);
});

test('passes through a platform from below', () => {
  assert.equal(landing([ledge(100)], 110, 120, 20, 40), undefined);
});

test('misses platforms outside the horizontal span', () => {
  assert.equal(landing([ledge(100)], 80, 120, 110, 130), undefined);
});

test('edge contact is not a landing', () => {
  assert.equal(landing([ledge(100, 0, 100)], 80, 120, 100, 124), undefined);
});

test('ceiling hit picks the lowest target crossed while rising', () => {
  const high = { left: 0, right: 50, top: 10, bottom: 40 }, low = { left: 0, right: 50, top: 50, bottom: 80 };
  assert.equal(ceilingHit([high, low], 90, 30, 10, 30), low);
  assert.equal(ceilingHit([high, low], 90, 85, 10, 30), undefined);
});

test('detects overlap and touching edges do not overlap', () => {
  assert.equal(overlaps({ left: 0, right: 10, top: 0, bottom: 10 }, { left: 5, right: 15, top: 5, bottom: 15 }), true);
  assert.equal(overlaps({ left: 0, right: 10, top: 0, bottom: 10 }, { left: 10, right: 20, top: 0, bottom: 10 }), false);
});
