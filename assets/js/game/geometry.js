// Pure geometry on axis-aligned rectangles in document coordinates: { left, right, top, bottom }.
// No DOM access, so everything here runs under `node --test`.

export function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function spans(rect, left, right) {
  return right > rect.left && left < rect.right;
}

// The first platform whose top edge the player's feet crossed while moving from oldBottom down
// to nextBottom (swept, so fast falls cannot tunnel through thin ledges).
export function landing(platforms, oldBottom, nextBottom, left, right) {
  let best;
  for (const p of platforms) {
    if (spans(p, left, right) && oldBottom <= p.top + 0.5 && nextBottom >= p.top && (!best || p.top < best.top)) best = p;
  }
  return best;
}

// The first hit target whose bottom edge the player's head crossed while moving up.
export function ceilingHit(targets, oldTop, nextTop, left, right) {
  let best;
  for (const t of targets) {
    if (spans(t, left, right) && oldTop >= t.bottom && nextTop <= t.bottom && (!best || t.bottom > best.bottom)) best = t;
  }
  return best;
}
