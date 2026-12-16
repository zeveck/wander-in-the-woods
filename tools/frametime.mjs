#!/usr/bin/env node
// frametime.mjs: the performance gate (b). In one headless software browser, as a phone at 844x390 (pixel ratio 1,
// prints 0), it measures tools/bench.html (three cast models in a plain room, about 82,000 triangles) and then every
// place in every variant, each drawn the way the game draws it (the lens's passes, shadows every frame), and checks
// every place's median frame time is within 1.5x the bench's, measured in the same run. The bench is measured again
// at the end, and the slower of the two bench runs is not used (the faster one is: the stricter test).
//   python3 <gamegen>/scripts/serve.py 8731 game &   node tools/frametime.mjs [--url http://127.0.0.1:8731/] [--only a,b] [--frames 20]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, openGame } from './browser.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const url = opt('--url', 'http://127.0.0.1:8731/'), FRAMES = +opt('--frames', 20), RATIO = 1.5;
const only = opt('--only', null)?.split(',');
// --snow: every screen in the snow (Change 1), with a full screen of footprints (the cap) laid down on each
const SNOW = args.includes('--snow');
const places = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data/places.json'), 'utf8')).places.filter((p) => !only || only.includes(p));
const benchHtml = fs.readFileSync(path.join(ROOT, 'tools/bench.html'), 'utf8');

const { browser, page } = await launch({ phone: true, dpr: 1 });
// the bench is served beside the game, so it loads the game's own three.js, kit and models
const benchUrl = new URL('__bench.html', url).href;
await page.route(benchUrl, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: benchHtml }));
async function bench() {
  await page.goto(benchUrl);
  await page.waitForFunction(() => window.__benchReady, null, { timeout: 120000 });
  return page.evaluate((n) => window.__bench(n), FRAMES);
}
const b1 = await bench();
console.log(`bench: ${b1.ms} ms a frame (${b1.triangles} triangles, ${b1.calls} calls)`);

await openGame(page, url);
const info = await page.evaluate(() => ({ pr: window.__game.three().renderer.getPixelRatio(), w: innerWidth, h: innerHeight, coarse: matchMedia('(pointer: coarse)').matches }));
console.log(`game: ${info.w}x${info.h}, pixel ratio ${info.pr}, phone ${info.coarse}`);
await page.evaluate(() => window.__game.setFriend('pooh'));
if (SNOW) await page.evaluate(() => window.__game.weather('snow'));
const rows = [];
for (const id of places) {
  const place = JSON.parse(fs.readFileSync(path.join(ROOT, `game/data/places/${id}.json`), 'utf8'));
  for (const v of [null, ...Object.keys(place.variants || {})]) {
    const r = await page.evaluate(async ({ id, v, n, snow }) => {
      const g = window.__game, { G, renderer, render } = g.three();
      const f = G.save.friends[G.friend]; f.variants = f.variants || {};
      if (v) f.variants[id] = v; else delete f.variants[id];
      G.cache.clear();
      await g.goTo(id); g.light('morning'); if (snow) g.fillPrints(); g.step(0.2);
      const gl = renderer.getContext(), px = new Uint8Array(4);
      const draw = () => { renderer.shadowMap.needsUpdate = true; render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
      for (let i = 0; i < 3; i++) draw();
      const ms = [];
      for (let i = 0; i < n; i++) { const t = performance.now(); draw(); ms.push(performance.now() - t); }
      ms.sort((a, b) => a - b);
      return { ms: +ms[Math.floor(n / 2)].toFixed(2), pr: renderer.getPixelRatio(), b: g.budget() };
    }, { id, v, n: FRAMES, snow: SNOW });
    rows.push({ label: id + (v ? ':' + v : ''), ...r });
  }
}
const b2 = await bench();
await browser.close();
const base = Math.min(b1.ms, b2.ms);
console.log(`bench again: ${b2.ms} ms; using ${base} ms, limit ${(base * RATIO).toFixed(1)} ms (x${RATIO})\n`);
let fails = 0;
for (const r of rows) {
  const ok = r.ms <= base * RATIO;
  if (!ok) fails++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.label.padEnd(34)} ${String(r.ms).padStart(7)} ms  x${(r.ms / base).toFixed(2)}  (main ${r.b.main.triangles} tris, ${r.b.total.calls} calls, pixel ratio ${r.pr})`);
}
console.log(`\n${rows.length} place screens: worst x${Math.max(...rows.map((r) => r.ms / base)).toFixed(2)} of the bench; ${fails ? fails + ' over' : 'all within'} x${RATIO}`);
process.exit(fails ? 1 : 0);
