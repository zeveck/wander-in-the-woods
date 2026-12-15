#!/usr/bin/env node
// sweep.mjs: screenshots for the play-test, at one size, into design/screenshots/<dir>/ (JPEG q80), with the text
// scanner run on each: every place in every variant, the woods (seeded), and every friend's first morning.
//   node tools/sweep.mjs --url http://127.0.0.1:8731/ --size 1280x720 [--phone] [--dir places-1280] [--scan <scan-text.js>]
//     [--what places,woods,mornings]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, openGame } from './browser.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const url = opt('--url', 'http://127.0.0.1:8731/'), [W, H] = opt('--size', '1280x720').split('x').map(Number);
const phone = args.includes('--phone'), dir = path.join(ROOT, 'design/screenshots', opt('--dir', `sweep-${W}`));
const scan = opt('--scan', null), what = opt('--what', 'places,woods,mornings').split(',');
fs.mkdirSync(dir, { recursive: true });
const places = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data/places.json'), 'utf8')).places;
const friends = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data/friends.json'), 'utf8')).playable;

const { browser, page } = phone ? await launch({ phone: true, dpr: 2 }) : await launch({ width: W, height: H });
if (phone) await page.setViewportSize({ width: W, height: H });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await openGame(page, url);
const findings = [];
async function shot(name) {
  await page.evaluate(() => { const g = window.__game; g.quiet(false); g.step(0, true); g.quiet(true); });
  await page.screenshot({ path: path.join(dir, name + '.jpg'), type: 'jpeg', quality: 80 });
  // a tale's card on a plain arrival is a stray (each screen here is just walked into)
  const card = await page.evaluate(() => window.__game.state().card);
  if (card && !name.startsWith('morning-')) findings.push({ name, found: [`card: "${card}"`] });
  if (scan) {
    await page.evaluate(() => { const g = window.__game; g.quiet(false); });
    await page.addScriptTag({ path: scan });
    const r = await page.evaluate(() => window.__scanText());
    await page.evaluate(() => window.__game.quiet(true));
    if (Array.isArray(r) && r.length) findings.push({ name, found: r.map((f) => `${f.kind}: "${f.text}" (${f.where})`) });
  }
  process.stdout.write(name + ' ');
}
if (what.includes('mornings')) for (const f of friends) {
  await page.evaluate(async (f) => { const g = window.__game; g.clearSave(); g.quiet(true); g.seed(7); await g.setFriend(f); await g.settle(); g.step(1.2); }, f);
  await shot(`morning-${f}`);
}
if (what.includes('places')) {
  await page.evaluate(async () => { const g = window.__game; g.clearSave(); g.quiet(true); await g.setFriend('pooh'); await g.settle(); await g.beats(10); });
  for (const id of places) {
    const place = JSON.parse(fs.readFileSync(path.join(ROOT, `game/data/places/${id}.json`), 'utf8'));
    for (const v of [null, ...Object.keys(place.variants || {})]) {
      await page.evaluate(async ({ id, v }) => {
        const g = window.__game, { G } = g.three();
        const f = G.save.friends[G.friend]; f.variants = f.variants || {};
        if (v) f.variants[id] = v; else delete f.variants[id];
        G.cache.clear(); G.lines = [];
        await g.goTo(id); await g.settle(); g.light('studio'); g.step(1.0);
      }, { id, v });
      await shot(`${id}${v ? '-' + v : ''}`);
    }
  }
}
if (what.includes('woods')) {
  await page.evaluate(() => { const { G } = window.__game.three(); G.save.friends[G.friend].variants = {}; G.cache.clear(); });
  let n = 0;
  for (let seed = 3; n < 8 && seed < 60; seed += 7) {
    const st = await page.evaluate(async (s) => { const g = window.__game; g.seed(s); await g.goTo(['pooh-house', 'six-pines', 'sandy-pit', 'pine-wood'][s % 4]); const st = g.state(); const d = Object.entries(st.exits).find(([, e]) => e.kind === 'woods'); if (!d) return null; await g.exit(d[0]); g.light(s % 3 ? 'morning' : 'golden'); g.step(1.0); return g.state(); }, seed);
    if (!st?.woods) continue;
    n++;
    await shot(`woods-${seed}-${st.woodsName.toLowerCase().replace(/[^a-z]+/g, '-')}`);
  }
}
await browser.close();
console.log(`\n${errors.length} console errors${errors.length ? ':\n' + errors.join('\n') : ''}`);
console.log(`text scanner: ${findings.length ? JSON.stringify(findings, null, 1) : 'nothing found'}`);
