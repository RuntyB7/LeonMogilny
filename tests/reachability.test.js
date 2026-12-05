import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOOP, PHYSICS } from '../assets/js/game/config.js';
import { explore, report } from '../tools/reachability.js';

const world = { width: 800, height: 900 };
const ledge = (name, top, left, right, extra = {}) => ({ name, left, right, top, bottom: top + 3, ...extra });

test('finds a staircase, drops through ledges and flags what is out of reach', () => {
  const ground = ledge('ground', 800, 0, 800);
  const step1 = ledge('step1', 700, 100, 250);
  const step2 = ledge('step2', 600, 300, 450, { interactable: true });
  const tooHigh = ledge('too-high', 300, 300, 450, { interactable: true });
  const below = ledge('below', 850, 0, 800);
  const level = {
    platforms: [ground, step1, step2, tooHigh, below],
    hits: [{ name: 'button', left: 320, right: 380, top: 450, bottom: 480 }],
    collectibles: [{ name: 'star', left: 360, right: 380, top: 560, bottom: 580 }, { name: 'far-star', left: 360, right: 380, top: 200, bottom: 220 }],
  };
  const result = explore(level, ground, world, PHYSICS, LOOP.step, { sampleEvery: 16 });
  assert.ok(result.platforms.has(step2), 'climbs the stairs');
  assert.ok(result.platforms.has(below), 'drops through the ground');
  assert.ok(result.targets.has('star') && result.targets.has('button'));
  const { errors, warnings } = report(level, result);
  assert.deepEqual(errors, ['star "far-star" is unreachable', 'link "too-high" cannot be stood on']);
  assert.deepEqual(warnings, []);
});
