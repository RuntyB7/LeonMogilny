// Entry point: wires DOM elements to the site chrome and the game. All modules below receive
// their elements explicitly, so the page structure lives in the templates and here only.
import { initSiteChrome } from './site.js';
import { Game } from './game/game.js';
import { Hud } from './game/hud.js';
import { Input } from './game/input.js';
import { Renderer } from './game/renderer.js';
import { createProgress, sessionStore } from './game/progress.js';

const $ = (selector) => document.querySelector(selector);
const world = $('#world');

let game;
initSiteChrome({
  nav: $('#navigation'),
  menu: $('#menu-toggle'),
  settingsToggle: $('#settings-toggle'),
  settings: $('#settings'),
  onSettingsClosed: () => { if (game?.active) world.focus({ preventScroll: true }); },
});

const input = new Input({ isActive: () => game?.active, onExit: () => game.stop() });
game = new Game({
  world,
  input,
  renderer: new Renderer({ sprite: $('#player'), hint: $('#interaction-hint') }),
  hud: new Hud({ stars: $('#stars'), toggle: $('#play-toggle'), help: $('#game-help'), status: $('#game-status') }),
  progress: createProgress(sessionStore()),
});
