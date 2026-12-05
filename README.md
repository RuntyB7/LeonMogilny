# Leon Mogilny — playable portfolio

A conventional Jekyll portfolio that can also be played: press **▶ Play** and the page itself becomes a
platformer level. Headings, cards and buttons are ledges, links are activated by standing on them, and stars
are hidden across the site. Without JavaScript, on narrow or touch screens, and for reduced-motion users it
is an ordinary, fully navigable website.

Live site: https://runtyb7.github.io/LeonMogilny/

## Run locally

Ruby 3.x with Bundler (on Windows: RubyInstaller with Devkit), then:

```
bundle install
bundle exec jekyll serve --livereload
```

Open http://localhost:4000/LeonMogilny/.

## Controls

A/D or ←/→ move · Space, W or ↑ jump · S or ↓ drop through a ledge · E activate the link you stand on ·
Esc exit. Jump into the underside of the logo, menu or settings button to press it. Play mode and collected
stars persist across pages in the same tab (session storage).

## Architecture

```
_config.yml            site settings, the `projects` collection
_projects/*.md         one file per project (content model below)
_layouts/              default.html (shell + scripts), project.html (project page level)
_includes/             header.html (nav, star counter, game buttons), game-hud.html, project-card.html
index.html, about.html, contact.html, 404.html
_sass/                 _base (tokens, resets), _layout (site), _game (player, HUD, play-mode styling)
assets/js/main.js      entry point: finds elements, wires site chrome and the game together
assets/js/site.js      menu toggle and settings dialog (works without the game)
assets/js/game/
  config.js            physics, loop, camera and availability constants: tune the feel here
  contract.js          the data-* selectors templates use to build levels
  geometry.js   pure   rectangle overlap and swept landing / ceiling tests
  physics.js    pure   step(body, intent, level, world) → { body, events }
  loop.js       pure   fixed-timestep accumulator
  progress.js   pure*  play-mode flag and collected stars (storage injected)
  level.js      DOM    measures the page into a level, finds the spawn point
  input.js      DOM    keyboard → per-step intent
  renderer.js   DOM    player sprite, interaction hint, camera scroll
  hud.js        DOM    star counter, play toggle, help, screen-reader status
  game.js              orchestrator: frame loop, start/stop, turns physics events into page actions
tools/                 level validation (reachability.js, check-levels.mjs)
tests/                 node:test unit tests for the pure modules and the level explorer
```

Each frame `game.js` measures the page (`level.js`), runs the pure physics step one or more times at a fixed
120 Hz (`loop.js`, `physics.js`), and handles the events it returns: `collect` hides a star and saves it,
`hit` and `interact` click the real link or button, `fell` respawns. Physics never touches the DOM, so the
gameplay rules are unit-tested in Node and reused unchanged by the level checker. Geometry is measured in
document coordinates every frame, so the player stays aligned through scrolling, reflow and image loading.

## Markup contract

Any template can add elements to the level with these attributes (`assets/js/game/contract.js`):

| Attribute | Meaning |
| --- | --- |
| `data-platform` | One-way ledge: land on its top edge, jump up through it, drop down through it. |
| `data-interactable` | A platform that is also a real link or button, activated with E. |
| `data-hit` | A link or button activated by bumping its underside while jumping. |
| `data-spawn` | The platform the player enters the page on (one per page). |
| `data-collectible="id"` | A star; the id is what is saved. Keep it `hidden` in the markup. |

```html
<a href="{{ '/projects/songsilk/' | relative_url }}" data-platform data-interactable>Songsilk</a>
```

## Content model

Add a project by creating `_projects/<slug>.md`:

```yaml
---
title: Songsilk
slug: songsilk            # URL /projects/songsilk/ and the id of the page's star
slot: 1                   # order and height on the home staircase (featured projects)
period: Fall 2025         # optional
archived: false           # true: listed on the archive shelf, no star, not on the staircase
summary: One sentence.
background: Context.
role: What you did.
technologies: [JavaScript, HTML5 Canvas]
repository: https://github.com/…   # optional, enables the "Code on GitHub" ledge
demo: https://…                     # optional, enables the "Visit the project" ledge
media:                              # optional, otherwise placeholders are shown
  - src: /assets/images/songsilk/demo.gif
    alt: Gameplay
    caption: Boss fight
---
Markdown body: goals, contributions, challenges.
```

The star total in the header is computed from the content: one on the home page plus one per featured
project. The home staircase is laid out for four featured projects; more need a layout change in
`_sass/_layout.scss`.

## Tests and level checks

```
npm test                 # unit tests, needs Node 20+ and no dependencies
```

`npm run check:levels` crawls the running site, measures every page in Chromium at 1280, 1024 and 800 px and
explores it with the game's physics. It fails when a star or a link cannot be reached and warns about
unreachable ledges and bump targets. Run it after layout changes:

```
npm install
npx playwright install chromium
bundle exec jekyll serve          # in another terminal
npm run check:levels
```

## Deployment

`.github/workflows/jekyll-gh-pages.yml` runs the unit tests, builds with this Gemfile and deploys to GitHub
Pages on every push to `main`. In the repository settings, Pages → Source must be **GitHub Actions**.
