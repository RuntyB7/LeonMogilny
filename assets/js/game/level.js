// Reads the current page as a level. Geometry is measured in document coordinates every frame,
// so the player stays aligned with the DOM through scrolling, reflow and responsive layout.
import { SELECTORS } from './contract.js';

export function measure(element) {
  const r = element.getBoundingClientRect();
  return { element, left: r.left + scrollX, right: r.right + scrollX, top: r.top + scrollY, bottom: r.bottom + scrollY };
}

function visible(root, selector) {
  return [...root.querySelectorAll(selector)].filter((el) => !el.hidden && el.getClientRects().length > 0);
}

export function scanLevel(root = document) {
  return {
    platforms: visible(root, SELECTORS.platform).map((el) => ({ ...measure(el), interactable: el.matches(SELECTORS.interactable) })),
    hits: visible(root, SELECTORS.hit).map(measure),
    collectibles: visible(root, SELECTORS.collectible).map((el) => ({ ...measure(el), id: el.dataset.collectible })),
  };
}

export function worldSize(doc = document) {
  return { width: doc.documentElement.clientWidth, height: doc.documentElement.scrollHeight };
}

/** Where the player enters: standing on the page's [data-spawn] platform, else the top-left. */
export function spawnPoint(physics, root = document) {
  const el = visible(root, SELECTORS.spawn)[0];
  if (!el) return { x: 0, y: scrollY, support: null };
  const p = measure(el);
  return { x: p.left + 10, y: p.top - physics.height, support: { ...p, interactable: el.matches(SELECTORS.interactable) } };
}

export function collectibleElements(root = document) {
  return [...root.querySelectorAll(SELECTORS.collectible)];
}
