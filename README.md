# Leon Mogilny — portfolio

A static Jekyll portfolio with a purple-and-gold theme: monospace headings, gold accent lines and gold top
edges on cards, buttons and panels. No JavaScript.

Live site: https://runtyb7.github.io/LeonMogilny/

## Run locally

Ruby 3.x with Bundler (on Windows: RubyInstaller with Devkit), then:

```
bundle install
bundle exec jekyll serve --livereload
```

Open http://localhost:4000/LeonMogilny/.

## Structure

```
_config.yml            site settings, the `projects` collection
_projects/*.md         one file per project (content model below)
_layouts/              default.html (page shell), project.html (project page)
_includes/             header.html (logo and navigation), project-card.html
index.html, about.html, contact.html, 404.html
_sass/                 _base (colour tokens, typography, resets), _layout (header, home, project pages)
assets/css/main.scss   stylesheet entry point
```

Colours are CSS custom properties in `_sass/_base.scss`; `--gold` (#f6b643) is the accent used for the
title underscore, the accent lines (`.name-ledge`, `.intro-ledge`, `.page-ledge`, `.ground`), link hover
and the top borders of project cards, facts panels, tech tags, media and action buttons.

## Content model

Add a project by creating `_projects/<slug>.md`:

```yaml
---
title: Songsilk
slug: songsilk            # URL /projects/songsilk/
slot: 1                   # order and height on the home staircase (featured projects)
period: Fall 2025         # optional
archived: false           # true: listed on the archive shelf instead of the home staircase
summary: One sentence.
background: Context.
role: What you did.
technologies: [JavaScript, HTML5 Canvas]
repository: https://github.com/…   # optional, enables the "Code on GitHub" button
demo: https://…                     # optional, enables the "Visit the project" button
media:                              # optional, otherwise placeholders are shown
  - src: /assets/images/songsilk/demo.gif
    alt: Gameplay
    caption: Boss fight
---
Markdown body: goals, contributions, challenges.
```

The home staircase is laid out for four featured projects; more need a layout change in
`_sass/_layout.scss`.

## Deployment

`.github/workflows/jekyll-gh-pages.yml` builds with this Gemfile and deploys to GitHub Pages on every push
to `main`. In the repository settings, Pages → Source must be **GitHub Actions**.
