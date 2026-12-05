// The markup contract between Jekyll templates and the game. Templates opt elements into the
// level with these attributes; see README.md, "Markup contract".
export const SELECTORS = Object.freeze({
  platform: '[data-platform]',         // one-way platform: land on top, jump through from below
  interactable: '[data-interactable]', // platform that is also a link/button, activated with E
  hit: '[data-hit]',                   // link/button activated by bumping its underside
  spawn: '[data-spawn]',               // the platform the player enters the page on
  collectible: '[data-collectible]',   // star pickup; the attribute value is its persistent id
});
