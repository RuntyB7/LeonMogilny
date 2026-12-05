// Orchestrates play mode: owns the frame loop, feeds DOM-measured levels to the pure physics step
// and turns its events into page actions (clicks, pickups, respawns).
import { AVAILABILITY_QUERY, LOOP, PHYSICS } from './config.js';
import { collectibleElements, scanLevel, spawnPoint, worldSize } from './level.js';
import { createBody, pose, step } from './physics.js';
import { createFixedStep } from './loop.js';

export class Game {
  active = false;
  frame = 0;
  body = createBody();
  direction = 0;

  constructor({ world, input, renderer, hud, progress, media = matchMedia(AVAILABILITY_QUERY) }) {
    Object.assign(this, { world, input, renderer, hud, progress, media });
    this.loop = createFixedStep(LOOP.step, LOOP.maxFrame);

    hud.toggle.addEventListener('click', () => (this.active ? this.stop() : this.start()));
    media.addEventListener('change', () => {
      if (!media.matches) this.stop({ silent: true });
      hud.setAvailable(media.matches);
    });
    hud.setAvailable(media.matches);
    hud.setStars(progress.count);

    // Play mode carries across page navigation within the tab.
    if (progress.active && media.matches) this.start({ silent: true });
  }

  start({ silent = false } = {}) {
    if (this.active || !this.media.matches) return;
    this.active = true;
    this.progress.active = true;
    this.hud.setPlaying(true);
    this.renderer.show(true);
    for (const el of collectibleElements()) el.hidden = this.progress.has(el.dataset.collectible);
    this.respawn();
    this.input.clear();
    this.loop.reset();
    this.world.focus({ preventScroll: true });
    if (!silent) this.hud.announce('Game mode enabled');
    this.frame = requestAnimationFrame(this.tick);
  }

  stop({ silent = false } = {}) {
    if (!this.active) return;
    this.active = false;
    this.progress.active = false;
    cancelAnimationFrame(this.frame);
    this.input.clear();
    this.hud.setPlaying(false);
    this.renderer.show(false);
    for (const el of collectibleElements()) el.hidden = true;
    if (!silent) {
      this.hud.announce('Game mode disabled');
      this.hud.toggle.focus({ preventScroll: true });
    }
  }

  respawn() {
    const { x, y, support } = spawnPoint(PHYSICS);
    this.body = { ...createBody(x, y), support };
  }

  tick = (time) => {
    if (!this.active) return;
    if (document.querySelector('dialog[open]')) {
      // Paused while a dialog is open; drop input and elapsed time so nothing happens on resume.
      this.input.clear();
      this.loop.reset();
    } else {
      const level = scanLevel();
      const size = worldSize();
      this.loop.advance(time, (dt) => {
        const intent = this.input.intent();
        this.direction = intent.direction;
        const result = step(this.body, intent, level, size, PHYSICS, dt);
        this.body = result.body;
        for (const event of result.events) this.handle(event, level);
      });
      this.renderer.render(this.body, pose(this.body, this.direction), this.direction);
    }
    if (this.active) this.frame = requestAnimationFrame(this.tick);
  };

  handle(event, level) {
    switch (event.type) {
      case 'fell':
        this.respawn();
        break;
      case 'collect': {
        const { element, id } = event.target;
        if (!this.progress.collect(id)) break;
        element.hidden = true;
        level.collectibles = level.collectibles.filter((c) => c !== event.target);
        this.hud.setStars(this.progress.count);
        this.hud.announce('Star collected');
        break;
      }
      case 'hit':
        event.target.element.click();
        if (this.active && !document.querySelector('dialog[open]')) this.world.focus({ preventScroll: true });
        break;
      case 'interact':
        event.target.element.click();
        break;
    }
  }
}
