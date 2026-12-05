// Tuning constants for the platformer. Distances are CSS pixels, time is seconds.
export const PHYSICS = Object.freeze({
  width: 24,        // player hitbox, keep in sync with --player-w / --player-h in _sass/_base.scss
  height: 32,
  speed: 300,       // horizontal run speed (px/s)
  gravity: 1500,    // px/s²
  jump: 690,        // initial jump velocity (px/s)
  maxFall: 1050,    // terminal velocity (px/s)
  fallMargin: 100,  // how far below the page the player may fall before respawning
});

export const LOOP = Object.freeze({
  step: 1 / 120,    // fixed simulation step (s)
  maxFrame: 0.05,   // longest frame delta fed to the simulation, avoids a spiral after tab switches
});

// The game only runs where it can be played comfortably; everywhere else the site is a normal site.
export const AVAILABILITY_QUERY = '(min-width: 761px) and (prefers-reduced-motion: no-preference) and (pointer: fine)';

// Camera keeps the player at least this far from the top/bottom of the viewport.
export const CAMERA = Object.freeze({ margin: 100, anchor: 0.45 });

export const STORAGE_PREFIX = 'playable-portfolio:';
