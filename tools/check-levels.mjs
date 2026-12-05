#!/usr/bin/env node
// Checks that every page is playable: crawls the running site, measures each page in Chromium at
// several desktop widths and explores it with the game's physics (see tools/reachability.js).
//
//   bundle exec jekyll serve          # in another terminal
//   npm run check:levels -- [base-url] # default http://localhost:4000/LeonMogilny/
//
// Needs Playwright with Chromium: `npm install` then `npx playwright install chromium`.
// Exits 1 when a star or a link cannot be reached.
import { createRequire } from 'node:module';
import { LOOP, PHYSICS } from '../assets/js/game/config.js';
import { explore, report } from './reachability.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = new URL(process.argv[2] ?? 'http://localhost:4000/LeonMogilny/');
const WIDTHS = [1280, 1024, 800]; // the game is enabled from 761px up

async function measure(page) {
  return page.evaluate(async (moduleUrl) => {
    const { scanLevel, spawnPoint, worldSize } = await import(moduleUrl);
    document.querySelectorAll('[data-collectible]').forEach((el) => { el.hidden = false; });
    const label = (el) => el.id || el.dataset.collectible || `${el.className.split(' ')[0]}${el.textContent.trim() ? `: ${el.textContent.trim().slice(0, 24)}` : ''}`;
    const plain = ({ element, ...rect }) => ({ ...rect, name: label(element) });
    const level = scanLevel();
    const spawn = spawnPoint({ height: 0 }).support?.element;
    return {
      level: { platforms: level.platforms.map(plain), hits: level.hits.map(plain), collectibles: level.collectibles.map(plain) },
      spawnIndex: level.platforms.findIndex((p) => p.element === spawn),
      world: worldSize(),
      links: [...document.querySelectorAll('a[href]')].map((a) => a.href),
    };
  }, new URL('assets/js/game/level.js', base).href);
}

const browser = await chromium.launch();
const queue = [base.href], seen = new Set(queue);
let failed = false;
try {
  while (queue.length) {
    const url = queue.shift();
    for (const width of WIDTHS) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const response = await page.goto(url);
      if (!response?.ok()) { console.log(`✗ ${url} → HTTP ${response?.status()}`); failed = true; await page.close(); break; }
      const { level, spawnIndex, world, links } = await measure(page);
      await page.close();
      for (const link of links) {
        const clean = link.split('#')[0];
        if (clean.startsWith(base.href) && !seen.has(clean)) { seen.add(clean); queue.push(clean); }
      }
      const where = `${new URL(url).pathname} @${width}px`;
      if (spawnIndex < 0) { console.log(`✗ ${where}: no [data-spawn] platform`); failed = true; continue; }
      const { errors, warnings } = report(level, explore(level, level.platforms[spawnIndex], world, PHYSICS, LOOP.step));
      console.log(`${errors.length ? '✗' : '✓'} ${where}`);
      for (const e of errors) console.log(`    error: ${e}`);
      for (const w of warnings) console.log(`    warn:  ${w}`);
      failed ||= errors.length > 0;
    }
  }
} finally {
  await browser.close();
}
process.exitCode = failed ? 1 : 0;
