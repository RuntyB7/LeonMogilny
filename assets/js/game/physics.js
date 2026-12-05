// The simulation: one pure function that advances the player by one fixed step and reports what
// happened as events. It never touches the DOM; game.js turns events into clicks, pickups, etc.
import { ceilingHit, landing, overlaps } from './geometry.js';

/** @typedef {{ left:number, right:number, top:number, bottom:number, interactable?:boolean }} Rect */
/** @typedef {{ x:number, y:number, vy:number, support:Rect|null, dropping:{ key:unknown, bottom:number }|null }} Body */
/** @typedef {{ direction:-1|0|1, jump:boolean, interact:boolean, drop?:boolean }} Intent */
/** @typedef {{ platforms:Rect[], hits:Rect[], collectibles:Rect[] }} Level */
/** @typedef {{ type:'hit'|'collect'|'interact', target:Rect } | { type:'fell' }} GameEvent */

export function createBody(x = 0, y = 0) {
  return { x, y, vy: 0, support: null, dropping: null };
}

// Platforms are re-measured every frame, so identity comes from the element when there is one.
const keyOf = (rect) => rect.element ?? rect;

export function bodyRect(body, physics) {
  return { left: body.x, right: body.x + physics.width, top: body.y, bottom: body.y + physics.height };
}

/**
 * @param {Body} body
 * @param {Intent} intent
 * @param {Level} level
 * @param {{ width:number, height:number }} world document size
 * @returns {{ body:Body, events:GameEvent[] }}
 */
export function step(body, intent, level, world, physics, dt) {
  const events = [];
  const maxX = Math.max(0, world.width - physics.width);
  const x = Math.min(maxX, Math.max(0, body.x + intent.direction * physics.speed * dt));
  let { vy, support, dropping } = body;

  if (intent.jump && support) vy = -physics.jump;
  // Drop through the one-way platform underfoot; it is ignored until the player is below it.
  else if (intent.drop && support) dropping = { key: keyOf(support), bottom: support.bottom };
  vy = Math.min(physics.maxFall, vy + physics.gravity * dt);
  const oldY = body.y;
  let y = oldY + vy * dt;
  support = null;

  if (dropping && y > dropping.bottom) dropping = null;

  if (vy >= 0) {
    const platforms = dropping ? level.platforms.filter((p) => keyOf(p) !== dropping.key) : level.platforms;
    const platform = landing(platforms, oldY + physics.height, y + physics.height, x, x + physics.width);
    if (platform) { y = platform.top - physics.height; vy = 0; support = platform; dropping = null; }
  } else {
    const target = ceilingHit(level.hits, oldY, y, x, x + physics.width);
    if (target) { y = target.bottom; vy = 0; events.push({ type: 'hit', target }); }
  }

  const next = { x, y, vy, support, dropping };
  if (y > world.height + physics.fallMargin) {
    events.push({ type: 'fell' });
    return { body: next, events };
  }

  const rect = bodyRect(next, physics);
  for (const item of level.collectibles) if (overlaps(rect, item)) events.push({ type: 'collect', target: item });
  if (intent.interact && support?.interactable) events.push({ type: 'interact', target: support });
  return { body: next, events };
}

// Animation state for the renderer, derived from the body rather than stored.
export function pose(body, direction) {
  if (!body.support) return body.vy < 0 ? 'jump' : 'fall';
  return direction ? 'run' : 'idle';
}
