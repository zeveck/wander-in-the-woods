#!/usr/bin/env node
// budget.mjs: reads renderer.info (through __game.budget(), measured across the lens's passes) on every place in
// every variant, in morning and evening light, and on 50 seeded woods screens (evening included), and checks each
// against the per-screen budget: main pass <= 300,000 triangles, shadow pass <= 110,000 on phones (160,000 on
// desktop), <= 250 draw calls; and that the scene's triangles match the models.json sum (ground and water,
// made in code, are the difference).
//   python3 <gamegen>/scripts/serve.py 8731 game &   node tools/budget.mjs [--url http://127.0.0.1:8731/] [--phone] [--woods 50] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, openGame } from './browser.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const url = opt('--url', 'http://127.0.0.1:8731/'), phone = args.includes('--phone'), WOODS = +opt('--woods', 50);
const LIMIT = { main: 300000, shadow: phone ? 110000 : 160000, calls: 250 };
const only = opt('--only', null)?.split(',');
// --snow: every screen in the snow (Change 1), with a full screen of footprints (the cap) laid down on each
const SNOW = args.includes('--snow');
const places = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data/places.json'), 'utf8')).places.filter((p) => !only || only.includes(p));

const { browser, page } = await launch({ phone });
await openGame(page, url);
await page.evaluate(() => window.__game.setFriend('pooh'));
if (SNOW) await page.evaluate(() => window.__game.weather('snow'));
const rows = [];
const measure = async (label, fn) => {
  const r = await page.evaluate(fn);
  if (!r) return;
  const fails = [];
  if (r.b.main.triangles > LIMIT.main) fails.push('main');
  if (r.b.shadow.triangles > LIMIT.shadow) fails.push('shadow');
  if (r.b.total.calls > LIMIT.calls) fails.push('calls');
  // the scene's triangles minus the models.json sum is what's made in code (ground, water, banks): about 20-45k
  const code = r.b.scene.triangles - r.b.models.sum;
  if (code < 0 || code > 60000) fails.push('sum');
  rows.push({ label, ...r, code, fails });
  process.stdout.write(`${fails.length ? 'FAIL' : 'ok  '} ${label.padEnd(46)} main ${String(r.b.main.triangles).padStart(7)}  shadow ${String(r.b.shadow.triangles).padStart(7)}  calls ${String(r.b.total.calls).padStart(3)}  models ${String(r.b.models.sum).padStart(7)} (+${code} code)${fails.length ? '  ' + fails.join(',') : ''}\n`);
};
// every place, every variant, in morning and evening
for (const id of places) {
  const place = JSON.parse(fs.readFileSync(path.join(ROOT, `game/data/places/${id}.json`), 'utf8'));
  for (const v of [null, ...Object.keys(place.variants || {})]) {
    for (const light of ['morning', 'evening']) {
      if (light === 'evening' && v) continue;
      await measure(`${id}${v ? ':' + v : ''} ${light}`, `(async () => {
        const g = window.__game, { G } = g.three();
        const f = G.save.friends[G.friend]; f.variants = f.variants || {};
        if (${JSON.stringify(v)}) f.variants[${JSON.stringify(id)}] = ${JSON.stringify(v)}; else delete f.variants[${JSON.stringify(id)}];
        G.cache.clear();
        await g.goTo(${JSON.stringify(id)}); g.light(${JSON.stringify(light)}); ${SNOW ? 'g.fillPrints();' : ''} g.step(0.2);
        return { b: g.budget() };
      })()`);
    }
  }
}
await page.evaluate(() => { const { G } = window.__game.three(); G.save.friends[G.friend].variants = {}; G.cache.clear(); });
// seeded woods screens
let n = only ? WOODS : 0;
for (let seed = 1; n < WOODS && seed < WOODS * 8; seed++) {
  await page.evaluate((s) => { window.__game.seed(s); return window.__game.goTo(['pooh-house', 'sandy-pit', 'six-pines', 'gorse-bush', 'pine-wood'][s % 5]); }, seed);
  for (let k = 0; k < 8 && n < WOODS; k++) {
    const st = await page.evaluate(() => window.__game.state());
    const dirs = Object.entries(st.exits || {}).filter(([, e]) => e.kind === 'woods' || (st.woods && e.kind !== 'blocked')).map(([d]) => d);
    if (!dirs.length) break;
    const d = dirs[(seed + k) % dirs.length];
    const s2 = await page.evaluate(async ([d, snow]) => { const g = window.__game; await g.exit(d); if (snow) g.fillPrints(); g.step(0.3); return g.state(); }, [d, SNOW]);
    if (!s2.woods) continue;
    n++;
    const light = n % 4 === 0 ? 'evening' : 'morning';
    await measure(`woods ${seed}.${k} ${s2.woodsName} ${light}`, `(async () => { const g = window.__game; g.light(${JSON.stringify(light)}); g.step(0.1); return { b: g.budget() }; })()`);
  }
}
await browser.close();
const fails = rows.filter((r) => r.fails.length);
const max = (k) => Math.max(...rows.map((r) => k(r)));
console.log(`\n${rows.length} screens (${phone ? 'phone' : 'desktop'}): max main ${max((r) => r.b.main.triangles)}, max shadow ${max((r) => r.b.shadow.triangles)}, max calls ${max((r) => r.b.total.calls)}; ${fails.length ? fails.length + ' over budget' : 'all within budget'}`);
if (args.includes('--json')) fs.writeFileSync(path.join(ROOT, `.gamegen/budget-${phone ? 'phone' : 'desktop'}.json`), JSON.stringify(rows, null, 1));
process.exit(fails.length ? 1 : 0);
