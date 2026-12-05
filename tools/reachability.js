// Level validation: explores a measured page with the game's own physics step and reports which
// ledges, stars, links and hit targets a player can actually reach from the spawn point.
// Pure (no DOM), so it runs in Node against geometry captured by tools/check-levels.mjs.
import { createBody, step } from '../assets/js/game/physics.js';

const DIRECTIONS = [-1, 0, 1];
const DELAYS = [0, 8, 20, 35];          // steps before steering, approximates mid-air control
const ACTIONS = ['walk', 'jump', 'drop'];
const MAX_STEPS = 600;

/**
 * @param level {{ platforms, hits, collectibles }} rects with a `name`; platforms may be `interactable`
 * @param spawn the platform rect the player starts on (one of level.platforms)
 * @returns {{ platforms:Set, targets:Set<string> }} reached platform rects and hit/collectible names
 */
export function explore(level, spawn, world, physics, dt, { sampleEvery = 8 } = {}) {
  const reached = new Set([spawn]);
  const targets = new Set();
  const queue = [spawn];

  while (queue.length) {
    const from = queue.shift();
    for (let x = from.left - physics.width + 2; x < from.right - 2; x += sampleEvery) {
      for (const action of ACTIONS) for (const direction of DIRECTIONS) for (const delay of DELAYS) {
        if (action === 'walk' && direction === 0) continue;
        let body = { ...createBody(x, from.top - physics.height), support: from };
        let airborne = false;
        for (let i = 0; i < MAX_STEPS; i++) {
          const intent = { direction: i < delay ? 0 : direction, jump: action === 'jump' && i === 0, drop: action === 'drop' && i === 0, interact: false };
          const result = step(body, intent, level, world, physics, dt);
          body = result.body;
          for (const event of result.events) if (event.target) targets.add(event.target.name);
          if (result.events.some((e) => e.type === 'fell' || e.type === 'hit')) break;
          if (!body.support) { airborne = true; continue; }
          if (airborne || body.support !== from) {
            if (!reached.has(body.support)) { reached.add(body.support); queue.push(body.support); }
            break;
          }
        }
      }
    }
  }
  return { platforms: reached, targets };
}

/** Splits unreachable things into errors (stars, links) and warnings (bump targets, plain ledges). */
export function report(level, { platforms, targets }) {
  const missing = (list) => list.filter((r) => !targets.has(r.name)).map((r) => r.name);
  const unreached = level.platforms.filter((p) => !platforms.has(p));
  return {
    errors: [
      ...missing(level.collectibles).map((n) => `star "${n}" is unreachable`),
      ...unreached.filter((p) => p.interactable).map((p) => `link "${p.name}" cannot be stood on`),
    ],
    warnings: [
      ...missing(level.hits).map((n) => `bump target "${n}" is unreachable`),
      ...unreached.filter((p) => !p.interactable).map((p) => `ledge "${p.name}" is unreachable`),
    ],
  };
}
