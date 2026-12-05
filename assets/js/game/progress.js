// Game progress that survives page navigation within a tab: whether play mode is on and which
// stars were collected. Storage is injected so it can be tested and so blocked storage degrades
// to an in-memory session.
import { STORAGE_PREFIX } from './config.js';

export function sessionStore() {
  try { return window.sessionStorage; } catch { return null; }
}

export function createProgress(storage, prefix = STORAGE_PREFIX) {
  const read = (key, fallback) => {
    try { return JSON.parse(storage?.getItem(prefix + key)) ?? fallback; } catch { return fallback; }
  };
  const write = (key, value) => {
    try { storage?.setItem(prefix + key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
  };
  const stored = read('stars', []);
  const collected = new Set(Array.isArray(stored) ? stored : []);
  let active = read('active', false) === true;

  return {
    get active() { return active; },
    set active(value) { active = Boolean(value); write('active', active); },
    has: (id) => collected.has(id),
    get count() { return collected.size; },
    /** Returns true only the first time an id is collected. */
    collect(id) {
      if (!id || collected.has(id)) return false;
      collected.add(id);
      write('stars', [...collected]);
      return true;
    },
  };
}
