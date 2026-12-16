// woods.js: the generated woods. A woods screen is made from its seed (the visit's seed, the departure and the
// chain of exits taken), so the same chain always makes the same screen. Pure: no three.js.

import { DIRS, OPP, makeRng, hash } from './util.js';
import { pieceFrom, finishLayout, exitPoint, HW, HD } from './layout.js';
import { walkMask, reachable, crossingCode } from './grid.js';

const MOOD_OF_PLACE = { beech: 'beech', birch: 'birch', pine: 'pine', heath: 'heath', mossy: 'mossy', bluebell: 'bluebell', misty: 'misty', stream: 'stream' };

// What a woods screen is, before its scatter: mood, name, a blocked edge, a knack spot, a find, a friend, a wonder.
// Only the blocked edge matters to the wander rules (and wander-sim); the rest is decided here too so a
// screen is the same whenever it is made.
// Christopher Robin's three things that fell out of his school-bag somewhere properly far off in the woods (finds.json
// treasures with woods: true, in order: the top, the handkerchief, the copy-book). Within a new woods screen's find
// roll, once N >= 2 on this outing, with this chance, the first one still unfound and in nobody's pocket is lying
// at the screen's find spot. Pure: the game and tools/wander-sim.mjs both call it.
export const TREASURE_CHANCE = 0.5;
export function woodsTreasure(rng, N, schoolbag, order, chance = TREASURE_CHANCE) {
  if (N < 2 || !order?.length) return null;
  const left = order.filter((t) => !schoolbag?.found?.[t]);
  if (!left.length || !rng.chance(chance)) return null;
  return left[0];
}
export const woodsTreasureOrder = (W) => (W.data.finds.finds || []).filter((f) => f.kind === 'treasure' && f.woods).map((f) => f.id);

// snow: the summer wonders and curiosities (weather.json snow.wonders.off) become the robin on a snowy branch
const snowSwap = (W, snow, cid) => (snow && W.data.weather?.snow?.wonders?.off?.includes(cid) ? 'robin' : cid);

export function woodsBasics(W, { id, entry, friend, departureMood = null, N = 0, snow = false, schoolbag = null }) {
  const wd = W.data.woods, ch = wd.chances;
  const rng = makeRng(hash('woods:' + id));
  const moods = Object.keys(wd.moods);
  const mood = departureMood && MOOD_OF_PLACE[departureMood] && rng.chance(0.4) ? MOOD_OF_PLACE[departureMood] : rng.pick(moods);
  const M = wd.moods[mood];
  const name = rng.pick(M.names);
  let blocked = null;
  if (rng.chance(ch.blockedEdge)) {
    const dirs = DIRS.filter((d) => d !== entry && d !== 's');
    const reasons = M.stream ? wd.streamBlockedReasons : wd.blockedReasons;
    blocked = { dir: rng.pick(dirs), reason: rng.pick(reasons) };
  }
  let spot = null;
  if (rng.chance(ch.knackSpot)) {
    const kinds = Object.entries(wd.spotKinds).filter(([, s]) => s.friends.includes(friend));
    if (kinds.length) {
      const [kind, s] = rng.pick(kinds);
      spot = { kind, knack: s.knacks[s.friends.indexOf(friend)], findKind: rng.chance(0.6) ? 'own' : 'curiosity' };
    }
  }
  let find = null;
  if (rng.chance(ch.find)) {
    find = { kind: rng.chance(ch.findOwn) ? 'own' : 'curiosity', curiosity: snowSwap(W, snow, rng.pick(W.data.curiosities.curiosities).id) };
    // (from its own seed, so the rest of the screen is the same either way)
    const tr = schoolbag && woodsTreasure(makeRng(hash('treasure:' + id)), N, schoolbag, woodsTreasureOrder(W));
    if (tr) find = { kind: 'treasure', treasure: tr };
  }
  if (spot && spot.findKind === 'curiosity') spot.curiosity = snowSwap(W, snow, rng.pick(W.data.curiosities.curiosities).id);
  const others = W.data.friends.playable.filter((f) => f !== friend);
  const friendMet = rng.chance(ch.friendMet) ? rng.pick(others) : null;
  const wonder = rng.chance(ch.wonder) ? snowSwap(W, snow, rng.pick(wd.wonders)) : null;
  return { id, entry, mood, name, blocked, spot, find, friendMet, wonder, seed: hash('scatter:' + id) };
}

export function woodsEdge(basics, dir) {
  if (basics.blocked && basics.blocked.dir === dir) return { kind: 'blocked', reason: basics.blocked.reason };
  return { kind: 'woods' };
}

// The whole screen: scatter (blue noise inside the caps), dressing, spot and find, and the walk grid; reseeded
// if an exit, the find or the spot can't be reached from the entrance.
export function woodsLayout(W, basics, friend = 'pooh') {
  for (let attempt = 0; attempt < 6; attempt++) {
    const L = scatterOnce(W, basics, attempt);
    if (reachableAll(W, L, friend)) { L.attempts = attempt + 1; return L; }
  }
  const L = scatterOnce(W, basics, 99, true);
  L.attempts = 7;
  return L;
}

function scatterOnce(W, b, attempt, sparse = false) {
  const wd = W.data.woods, models = W.data.models.models, M = wd.moods[b.mood];
  const rng = makeRng(b.seed + attempt * 7919);
  const L = { kind: 'woods', id: b.id, name: b.name, mood: b.mood, ground: M.ground, edges: {}, pieces: [], water: [], walls: [], decks: [], spots: [], stands: {}, start: [0, 0.2], signs: [], paths: [], basics: b, weather: M.misty ? 'mist' : null };
  for (const d of DIRS) L.edges[d] = woodsEdge(b, d);
  const placed = [];
  const clearOf = (x, z, r) => placed.every(([px, pz, pr]) => Math.hypot(x - px, z - pz) > r + pr);
  const nearExit = (x, z, r) => DIRS.some((d) => { const [ex, ez] = exitPoint(d, 0.25); return Math.hypot(x - ex, z - ez) < 0.42 + r; });
  const central = (x, z) => (x / 1.0) ** 2 + ((z - 0.05) / 0.55) ** 2 < 1;
  const tryPlace = (zoneFn, r, tries = 30) => {
    for (let i = 0; i < tries; i++) { const [x, z] = zoneFn(); if (clearOf(x, z, r) && !nearExit(x, z, r)) { placed.push([x, z, r]); return [x, z]; } }
    return null;
  };
  const density = M.scatter || {};
  // A stream-side mood has a brook in a back corner: in from the north edge, out through the east or west.
  if (M.stream && rng.chance(0.7)) {
    const side = rng.pick([-1, 1]), xIn = side * rng.range(0.55, 0.95), zOut = rng.range(-0.78, -0.5);
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, a = t * Math.PI / 2;
      pts.push([xIn + side * (1.55 - Math.abs(xIn)) * Math.sin(a), -1.0 + (zOut + 1.0) * (1 - Math.cos(a))]);
    }
    const w = 0.12, left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[Math.max(0, i - 1)], [x1, z1] = pts[Math.min(pts.length - 1, i + 1)];
      const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1;
      left.push([pts[i][0] - (dz / l) * w, pts[i][1] + (dx / l) * w]); right.push([pts[i][0] + (dz / l) * w, pts[i][1] - (dx / l) * w]);
    }
    const poly = [...left, ...right.reverse()].map(([x, z]) => [Math.max(-1.5, Math.min(1.5, x)), Math.max(-1, Math.min(1, z))]);
    L.water.push({ poly, flow: [side * 0.05, 0.03] });
    for (const p of pts) placed.push([p[0], p[1], 0.17]);
  }
  // Trees: up to 8 in up to 3 kinds (one main kind), at the back and the sides so their trunks show, a few just
  // beyond the stage's edge; never in the walking middle or an exit.
  const kinds = M.trees.slice(0, wd.caps.treeKinds);
  const main = kinds[0];
  const [t0, t1] = density.trees || [4, 7];
  const nTrees = sparse ? 3 : Math.min(wd.caps.trees, t0 + rng.int(t1 - t0 + 1));
  const treeZone = () => {
    const r = rng();
    if (r < 0.45) return [rng.range(-1.6, 1.6), rng.range(-1.08, -0.55)];           // the back
    if (r < 0.85) return [rng.pick([-1, 1]) * rng.range(1.05, 1.62), rng.range(-0.9, 0.42)];   // the sides
    return [rng.pick([-1, 1]) * rng.range(1.5, 1.75), rng.range(-1.1, 0.1)];          // just outside
  };
  for (let i = 0; i < nTrees; i++) {
    const at = tryPlace(treeZone, 0.24);
    if (at) L.pieces.push(pieceFrom(models, { model: rng.chance(0.6) ? main : rng.pick(kinds), at, rot: rng.int(360), scale: rng.range(0.85, 1.15) }));
  }
  // Undergrowth: up to 24 in up to 3 kinds, in clumps at the edges and corners and at the feet of trees; only
  // low things near the front.
  const under = M.undergrowth.slice(0, wd.caps.undergrowthKinds);
  const [u0, u1] = density.under || [9, 16];
  const nUnder = sparse ? 4 : Math.min(wd.caps.undergrowth, u0 + rng.int(u1 - u0 + 1));
  const edgeZone = () => {
    for (let k = 0; k < 20; k++) {
      const x = rng.range(-1.42, 1.42), z = rng.range(-0.92, 0.9);
      if (!central(x * 0.92, z * 0.92)) return [x, z];
    }
    return [rng.pick([-1.3, 1.3]), rng.range(-0.8, 0.8)];
  };
  let made = 0;
  const most = { log: 2, stump: 2, 'big-stone': 3, gorse: 4, 'moss-stone': 4 }, count = {};
  for (let c = 0; c < 14 && made < nUnder; c++) {
    const centre = tryPlace(edgeZone, 0.1);
    if (!centre) continue;
    placed.pop();
    const kind = rng.pick(under), n = 1 + rng.int(4);
    for (let k = 0; k < n && made < nUnder; k++) {
      const at = tryPlace(() => [centre[0] + rng.range(-0.2, 0.2), centre[1] + rng.range(-0.16, 0.16)], 0.08, 6);
      if (!at || central(at[0], at[1]) || Math.abs(at[0]) > 1.48 || Math.abs(at[1]) > 0.97) continue;
      let model = rng.chance(0.75) ? kind : rng.pick(under);
      if (at[1] > 0.5 && (models[model]?.height ?? 0.2) > 0.15) model = under.find((u) => (models[u]?.height ?? 0.2) <= 0.15) || 'fern';
      if ((count[model] || 0) >= (most[model] ?? 99)) model = under.find((u) => (count[u] || 0) < (most[u] ?? 99)) || 'fern';
      count[model] = (count[model] || 0) + 1;
      L.pieces.push(pieceFrom(models, { model, at, rot: rng.int(360), scale: rng.range(0.8, 1.15) }));
      made++;
    }
  }
  L.coverKinds = M.groundCover.filter((k) => models[k]?.kind === 'ground-cover' || k === 'daisies').slice(0, wd.caps.groundCoverKinds);
  // The knack spot, in the open part of the screen.
  if (b.spot) {
    const at = tryPlace(() => [rng.range(-0.9, 0.9), rng.range(-0.45, 0.35)], 0.22) || [0.6, -0.3];
    L.spots.push({ id: 'woods-spot', knack: b.spot.knack, kind: b.spot.kind, at, woods: true, findKind: b.spot.findKind, curiosity: b.spot.curiosity });
    const vis = { bank: 'big-stone', gap: 'bramble', brook: 'stone', thicket: 'gorse', burrow: 'burrow', smackerel: 'stump' }[b.spot.kind];
    if (b.spot.kind === 'brook') L.water.push({ poly: [[at[0] - 0.25, at[1] - 0.12], [at[0] + 0.25, at[1] - 0.12], [at[0] + 0.25, at[1] + 0.12], [at[0] - 0.25, at[1] + 0.12]], flow: [0.04, 0] });
    L.pieces.push(pieceFrom(models, { model: vis, at: [at[0], at[1] - (b.spot.kind === 'gap' || b.spot.kind === 'bank' ? 0.12 : 0)], role: 'spot', scale: 1 }, { collider: null }));
  }
  if (b.find) {
    const at = tryPlace(() => [rng.range(-1.1, 1.1), rng.range(-0.6, 0.6)], 0.1) || [-0.5, 0.3];
    L.wildFind = { at, kind: b.find.kind, curiosity: b.find.curiosity, treasure: b.find.treasure || null };
  }
  if (b.friendMet) L.stands.met = tryPlace(() => [rng.range(-0.8, 0.8), rng.range(-0.45, 0.2)], 0.15) || [0.5, -0.2];
  finishLayout(W, L, rng, M);
  return L;
}

function reachableAll(W, L, friend) {
  const f = W.friends[friend] || { radius: 0.1 };
  const m = walkMask(L.grid, { radius: f.radius ?? 0.1, canCross: () => false });
  const from = exitPoint(L.basics.entry, 0.2);
  const seen = reachable(m, from);
  const ok = (p) => { const i = L.grid.cz(p[1]) * 60 + L.grid.cx(p[0]); if (seen[i]) return true; for (let r = 0.05; r <= 0.22; r += 0.05) for (let a = 0; a < 8; a++) { const dx = Math.cos(a * Math.PI / 4) * r, dz = Math.sin(a * Math.PI / 4) * r; if (seen[L.grid.cz(p[1] + dz) * 60 + L.grid.cx(p[0] + dx)]) return true; } return false; };
  for (const d of DIRS) if (L.edges[d].kind === 'woods' && !ok(exitPoint(d, 0.2))) return false;
  for (const s of L.spots) if (!ok(s.at)) return false;
  if (L.wildFind && !ok(L.wildFind.at)) return false;
  return true;
}
export { OPP };
