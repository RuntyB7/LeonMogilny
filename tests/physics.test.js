import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PHYSICS, LOOP } from '../assets/js/game/config.js';
import { createBody, pose, step } from '../assets/js/game/physics.js';

const dt = LOOP.step;
const still = { direction: 0, jump: false, interact: false };
const world = { width: 1000, height: 1000 };
const floor = { left: 0, right: 1000, top: 500, bottom: 503 };
const empty = { platforms: [], hits: [], collectibles: [] };
const onFloor = () => ({ ...createBody(100, floor.top - PHYSICS.height), support: floor });

function run(body, intent, level, frames) {
  const events = [];
  for (let i = 0; i < frames; i++) {
    const r = step(body, i === 0 ? intent : { ...intent, jump: false, interact: false, drop: false }, level, world, PHYSICS, dt);
    body = r.body; events.push(...r.events);
  }
  return { body, events };
}

test('gravity pulls an unsupported body down', () => {
  const { body } = step(createBody(0, 0), still, empty, world, PHYSICS, dt);
  assert.ok(body.y > 0 && body.vy > 0);
});

test('a falling body lands and stays on a platform', () => {
  const { body } = run(createBody(100, 300), still, { ...empty, platforms: [floor] }, 240);
  assert.equal(body.y, floor.top - PHYSICS.height);
  assert.equal(body.support, floor);
});

test('jumping requires support and reaches the expected apex', () => {
  const level = { ...empty, platforms: [floor] };
  const airborne = step(createBody(100, 0), { ...still, jump: true }, empty, world, PHYSICS, dt).body;
  assert.ok(airborne.vy > 0, 'cannot jump in mid-air');

  let body = onFloor(), apex = body.y;
  body = step(body, { ...still, jump: true }, level, world, PHYSICS, dt).body;
  for (let i = 0; i < 240; i++) { body = step(body, still, level, world, PHYSICS, dt).body; apex = Math.min(apex, body.y); }
  const height = floor.top - PHYSICS.height - apex;
  const expected = PHYSICS.jump ** 2 / (2 * PHYSICS.gravity);
  assert.ok(Math.abs(height - expected) < 5, `jump height ${height} vs ${expected}`);
  assert.equal(body.support, floor, 'lands again');
});

test('horizontal movement is clamped to the world', () => {
  const { body } = run(onFloor(), { ...still, direction: -1 }, { ...empty, platforms: [floor] }, 120);
  assert.equal(body.x, 0);
  const right = run(onFloor(), { ...still, direction: 1 }, { ...empty, platforms: [floor] }, 600).body;
  assert.equal(right.x, world.width - PHYSICS.width);
});

test('bumping a hit target from below emits a hit and stops the rise', () => {
  const button = { left: 90, right: 140, top: 380, bottom: 420 };
  const { body, events } = run(onFloor(), { ...still, jump: true }, { ...empty, platforms: [floor], hits: [button] }, 30);
  assert.deepEqual(events.filter((e) => e.type === 'hit').map((e) => e.target), [button]);
  assert.ok(body.y >= button.bottom);
});

test('overlapping a collectible emits collect', () => {
  const star = { left: 100, right: 120, top: 470, bottom: 490, id: 'home' };
  const { events } = step(onFloor(), still, { ...empty, platforms: [floor], collectibles: [star] }, world, PHYSICS, dt);
  assert.deepEqual(events, [{ type: 'collect', target: star }]);
});

test('interact fires only on interactable support', () => {
  const link = { ...floor, interactable: true };
  const on = (support) => ({ ...onFloor(), support });
  assert.deepEqual(step(on(link), { ...still, interact: true }, { ...empty, platforms: [link] }, world, PHYSICS, dt).events, [{ type: 'interact', target: link }]);
  assert.deepEqual(step(on(floor), { ...still, interact: true }, { ...empty, platforms: [floor] }, world, PHYSICS, dt).events, []);
});

test('falling below the page emits fell', () => {
  const { events } = step({ ...createBody(0, world.height + PHYSICS.fallMargin), vy: 500 }, still, empty, world, PHYSICS, dt);
  assert.deepEqual(events, [{ type: 'fell' }]);
});

test('pose reflects movement state', () => {
  assert.equal(pose(onFloor(), 0), 'idle');
  assert.equal(pose(onFloor(), 1), 'run');
  assert.equal(pose({ ...createBody(), vy: -10 }, 0), 'jump');
  assert.equal(pose({ ...createBody(), vy: 10 }, 0), 'fall');
});

test('drop falls through the platform underfoot and lands on the next one', () => {
  const upper = { left: 0, right: 1000, top: 300, bottom: 303 };
  const level = { ...empty, platforms: [upper, floor] };
  const start = { ...createBody(100, upper.top - PHYSICS.height), support: upper };
  const { body } = run(start, { ...still, drop: true }, level, 240);
  assert.equal(body.support, floor);
  assert.equal(body.dropping, null);
});

test('a re-measured platform is still recognised while dropping', () => {
  const element = {};
  const upper = () => ({ left: 0, right: 1000, top: 300, bottom: 303, element });
  let body = { ...createBody(100, 300 - PHYSICS.height), support: upper() };
  for (let i = 0; i < 240; i++) {
    body = step(body, { ...still, drop: i === 0 }, { ...empty, platforms: [upper(), floor] }, world, PHYSICS, dt).body;
  }
  assert.equal(body.y, floor.top - PHYSICS.height);
});

test('drop does nothing in mid-air or with jump', () => {
  const air = step(createBody(100, 0), { ...still, drop: true }, empty, world, PHYSICS, dt).body;
  assert.equal(air.dropping, null);
  const jumped = step(onFloor(), { ...still, jump: true, drop: true }, { ...empty, platforms: [floor] }, world, PHYSICS, dt).body;
  assert.ok(jumped.vy < 0 && jumped.dropping === null);
});
