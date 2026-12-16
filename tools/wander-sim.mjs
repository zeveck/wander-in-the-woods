#!/usr/bin/env node
// wander-sim.mjs: runs the game's own lost-and-found rules (game/src/wander.js) under node, 10,000 random
// wanders per friend and per Forest state, and checks every target in the design's tuning table.
// Change 1: --snow runs every wander on a snowy day (the results must be the same: snow changes no exits); and
// it measures, through the game's own woodsTreasure() (woods.js), how many woods screens a friend walks before
// Christopher Robin's three woods things are all found (target: mean <= 40, 95th percentile <= 90).
//   node tools/wander-sim.mjs [--runs 10000] [--seed 1] [--snow] [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from '../game/src/world.js';
import { newVisit, takeExit, woodsOpen } from '../game/src/wander.js';
import { DIRS, makeRng } from '../game/src/util.js';

const GAME = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'game');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const RUNS = +opt('--runs', 10000), SEED = +opt('--seed', 1), SNOW = args.includes('--snow');
const W = await loadData(async (p) => JSON.parse(fs.readFileSync(path.join(GAME, p), 'utf8')));

const STATES = {
  normal: { variants: {}, home: {} },
  flood: { variants: { 'piglets-house': 'flooded', 'pooh-house': 'flooded', spinney: 'flooded', 'floody-place': 'flooded' }, home: {}, skip: ['piglet'] },
  wolery: { variants: { 'hundred-acre-wood': 'wolery', 'owls-house': 'fallen' }, home: { owl: 'hundred-acre-wood' }, only: ['owl'] },
};
const FRIENDS = W.data.friends.playable;

function reachableFrom(home, friend, variantOf) { return Object.keys(W.distances(home, friend, variantOf)); }
const woodsEdgesOf = (id, variantOf, filter = () => true) => DIRS.filter((d) => W.edge(id, d, variantOf(id)).kind === 'woods' && filter(d));
const pct = (a, b) => (b ? (100 * a) / b : 0);

const rows = [], failures = [];
for (const [stateName, st] of Object.entries(STATES)) {
  for (const friend of FRIENDS) {
    if (st.skip?.includes(friend) || (st.only && !st.only.includes(friend))) continue;
    const variantOf = (id) => st.variants[id] || null;
    const home = st.home[friend] || W.friends[friend].home;
    const ctx = { variantOf, home };
    const places = reachableFrom(home, friend, variantOf);
    const starts = places.filter((p) => woodsEdgesOf(p, variantOf).length);
    const rng = makeRng(SEED * 1000 + FRIENDS.indexOf(friend) * 17 + Object.keys(STATES).indexOf(stateName));
    // 1. Random wanders.
    const counts = [], steps = []; let outs = 0, outsAtDep = 0, homes = 0, backs = 0, bad = 0, widened = 0, streakNotHome = 0;
    for (let r = 0; r < RUNS; r++) {
      const visit = newVisit({ seed: rng.int(2 ** 31), friend });
      if (SNOW) visit.isSnow = () => true;
      const P = rng.pick(starts);
      let res = takeExit(W, visit, { type: 'path', place: P }, rng.pick(woodsEdgesOf(P, variantOf)), ctx);
      if (res.event === 'home') { counts.push(0); steps.push(0); homes++; continue; }
      let screens = 1, loc = res.loc, guard = 0; const seenW = new Set([loc.id]);
      while (loc.type === 'woods' && guard++ < 500) {
        const open = woodsOpen(visit, loc.id);
        const d = rng.pick(open);
        const before = visit.streak;
        res = takeExit(W, visit, loc, d, ctx);
        if (d === 's' && before === 2 && !['home', 'path', 'crossing'].includes(res.event)) streakNotHome++;
        loc = res.loc;
        if (loc.type === 'woods') { screens++; seenW.add(loc.id); }
      }
      counts.push(seenW.size); steps.push(screens);
      if (res.event === 'out') {
        outs++;
        if (res.loc.place === res.departure) outsAtDep++;
        if (res.widened) widened++;
        const dist = W.distances(res.departure, friend, variantOf)[res.loc.place];
        const okEdge = W.edge(res.loc.place, res.arrive, variantOf(res.loc.place)).kind === 'woods';
        if (!(dist <= res.N + res.widened) || !okEdge) bad++;
      } else if (res.event === 'home') homes++; else backs++;
    }
    counts.sort((a, b) => a - b);
    const mean = counts.reduce((s, x) => s + x, 0) / counts.length;
    const p95 = counts[Math.floor(counts.length * 0.95)];
    steps.sort((a, b) => a - b);
    const stepsMean = steps.reduce((s, x) => s + x, 0) / steps.length, stepsP95 = steps[Math.floor(steps.length * 0.95)];
    // 2. South three times from a woods screen (streak 0).
    const south3 = (fromPathSouth) => {
      let ok = 0, n = 0;
      for (let r = 0; r < RUNS; r++) {
        const visit = newVisit({ seed: rng.int(2 ** 31), friend });
        const cand = starts.filter((p) => woodsEdgesOf(p, variantOf, (d) => (fromPathSouth ? d === 's' : d !== 's')).length);
        if (!cand.length) continue;
        const P = rng.pick(cand);
        let loc = { type: 'path', place: P }, res;
        if (!fromPathSouth) { res = takeExit(W, visit, loc, rng.pick(woodsEdgesOf(P, variantOf, (d) => d !== 's')), ctx); loc = res.loc; }
        n++;
        let failed = false;
        for (let k = 0; k < 3; k++) {
          res = takeExit(W, visit, loc, 's', ctx);
          if (!res) { failed = true; break; }
          loc = res.loc;
        }
        if (!failed && res.event === 'home') ok++;
      }
      return { ok, n };
    };
    const sw = south3(false), sp = south3(true);
    // 3. The scripted walk: path -> N -> N -> S -> S -> S; whenever the streak reaches three, it's home.
    let scripted = 0, scriptedHome = 0, scriptedBad = 0;
    const nStarts = starts.filter((p) => woodsEdgesOf(p, variantOf, (d) => d === 'n').length);
    for (let r = 0; r < Math.min(RUNS, 2000); r++) {
      const visit = newVisit({ seed: rng.int(2 ** 31), friend });
      let loc = { type: 'path', place: rng.pick(nStarts) }, res = null, ok = true;
      for (const d of ['n', 'n', 's', 's', 's']) {
        const before = visit.streak;
        res = takeExit(W, visit, loc, d, ctx);
        if (!res) { ok = false; break; }
        if (d === 's' && before === 2 && !['home', 'path', 'crossing'].includes(res.event)) scriptedBad++;
        loc = res.loc;
      }
      if (!ok) continue;
      scripted++;
      if (res.event === 'home') scriptedHome++;
    }
    const row = {
      state: stateName, friend, mean: +mean.toFixed(2), p95, stepsMean: +stepsMean.toFixed(2), stepsP95, atDeparture: +pct(outsAtDep, outs).toFixed(1),
      southFromWoods: +pct(sw.ok, sw.n).toFixed(1), southFromPath: +pct(sp.ok, sp.n).toFixed(1),
      thirdSouthHome: streakNotHome + scriptedBad === 0 ? 100 : +(100 - pct(streakNotHome + scriptedBad, RUNS)).toFixed(2),
      scriptedHome: +pct(scriptedHome, scripted).toFixed(1), arrivalsValid: bad === 0 ? 100 : +(100 - pct(bad, outs)).toFixed(2), widened,
      split: `out ${outs} / back ${backs} / home ${homes}`,
    };
    rows.push(row);
    const chk = (cond, what) => { if (!cond) failures.push(`${stateName}/${friend}: ${what}`); };
    chk(row.mean >= 2.2 && row.mean <= 2.8, `mean ${row.mean} not in 2.2..2.8`);
    chk(row.p95 <= 5, `p95 ${row.p95} > 5`);
    chk(row.atDeparture <= 15, `arrivals at departure ${row.atDeparture}% > 15%`);
    chk(row.southFromWoods >= 60, `south x3 from woods ${row.southFromWoods}% < 60%`);
    chk(row.southFromPath >= 80, `south x3 from a path's south edge ${row.southFromPath}% < 80%`);
    chk(row.thirdSouthHome === 100, `third South step not always home`);
    chk(scriptedBad === 0, `scripted walk path,N,N,S,S,S: a third South step that wasn't home`);
    chk(row.arrivalsValid === 100, `invalid arrivals`);
  }
}
// ---- Christopher Robin's three woods things: woods screens walked until all three are found (one friend, the
// plain Forest; a treasure lying on a screen is picked up; an outing ends when the woods let you out)
const treasure = (() => {
  const friend = 'pooh', variantOf = () => null, home = W.friends[friend].home, ctx = { variantOf, home };
  const starts = reachableFrom(home, friend, variantOf).filter((p) => woodsEdgesOf(p, variantOf).length);
  const rng = makeRng(SEED * 7919 + 3), TR = Math.max(200, Math.round(RUNS / 10)), walked = [];
  for (let r = 0; r < TR; r++) {
    const sb = { found: {}, given: [] };
    let screens = 0, outings = 0;
    while (Object.keys(sb.found).length < 3 && outings++ < 400) {
      const visit = newVisit({ seed: rng.int(2 ** 31), friend });
      visit.schoolbag = () => sb; if (SNOW) visit.isSnow = () => true;
      const P = rng.pick(starts);
      let res = takeExit(W, visit, { type: 'path', place: P }, rng.pick(woodsEdgesOf(P, variantOf)), ctx), loc = res.loc, guard = 0;
      const seen = new Set();
      while (loc.type === 'woods' && guard++ < 500) {
        if (!seen.has(loc.id)) { seen.add(loc.id); screens++; const f = visit.woods[loc.id].basics.find; if (f?.kind === 'treasure') sb.found[f.treasure] = friend; }
        res = takeExit(W, visit, loc, rng.pick(woodsOpen(visit, loc.id)), ctx); loc = res.loc;
      }
    }
    walked.push(screens);
  }
  walked.sort((a, b) => a - b);
  const mean = +(walked.reduce((t, x) => t + x, 0) / walked.length).toFixed(1), p95 = walked[Math.floor(walked.length * 0.95)];
  if (mean > 40) failures.push(`woods treasures: mean ${mean} woods screens to find all three > 40`);
  if (p95 > 90) failures.push(`woods treasures: 95th percentile ${p95} woods screens > 90`);
  return { runs: TR, mean, p95 };
})();
if (args.includes('--json')) console.log(JSON.stringify({ rows, treasure, failures }, null, 1));
else {
  const cols = ['state', 'friend', 'mean', 'p95', 'stepsMean', 'stepsP95', 'atDeparture', 'southFromWoods', 'southFromPath', 'thirdSouthHome', 'scriptedHome', 'arrivalsValid', 'widened', 'split'];
  console.log(cols.join('\t'));
  for (const r of rows) console.log(cols.map((c) => r[c]).join('\t'));
  console.log(`\nwoods treasures (${treasure.runs} runs, Pooh${SNOW ? ', in snow' : ''}): all three found after ${treasure.mean} woods screens on average, 95th percentile ${treasure.p95}`);
  console.log(failures.length ? `\nFAIL (${failures.length}):\n  ` + failures.join('\n  ') : `\nPASS: every target met (${RUNS} wanders per friend and state).`);
}
process.exit(failures.length ? 1 : 0);
