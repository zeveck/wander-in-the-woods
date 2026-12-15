// woods.js: the generated woods. A woods screen is made from its seed (the visit's seed, the departure and the
// chain of exits taken), so the same chain always makes the same screen. Pure: no three.js.

import { DIRS, OPP, makeRng, hash } from './util.js';
import { pieceFrom, finishLayout, exitPoint, HW, HD } from './layout.js';
import { walkMask, reachable, crossingCode } from './grid.js';

const MOOD_OF_PLACE = { beech: 'beech', birch: 'birch', pine: 'pine', heath: 'heath', mossy: 'mossy', bluebell: 'bluebell', misty: 'misty', stream: 'stream' };

// What a woods screen is, before its scatter: mood, name, a blocked edge, a knack spot, a find, a friend, a wonder.
// Only the blocked edge matters to the wander rules (and wander-sim); the rest is decided here too so a
// screen is the same whenever it is made.
export function woodsBasics(W, { id, entry, friend, departureMood = null }) {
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
  if (rng.chance(ch.find)) find = { kind: rng.chance(ch.findOwn) ? 'own' : 'curiosity', curiosity: rng.pick(W.data.curiosities.curiosities).id };
  if (spot && spot.findKind === 'curiosity') spot.curiosity = rng.pick(W.data.curiosities.curiosities).id;
  const others = W.data.friends.playable.filter((f) => f !== friend);
  const friendMet = rng.chance(ch.friendMet) ? rng.pick(others) : null;
  const wonder = rng.chance(ch.wonder) ? rng.pick(wd.wonders) : null;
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
  // A stream-side mood has a brook across one side of the back.
  if (M.stream && rng.chance(0.6)) {
    const x0 = rng.range(-1.1, 0.4);
    const poly = [[x0, -0.62], [x0 + 0.7, -0.66], [x0 + 0.75, -0.45], [x0 + 0.05, -0.42]];
    L.water.push({ poly, flow: [0.05, 0] });
    placed.push([x0 + 0.37, -0.54, 0.4]);
  }
  // Trees: up to 8, up to 3 kinds, at the back and the sides.
  const treeKinds = M.trees.slice(0, wd.caps.treeKinds);
  const nTrees = sparse ? 3 : 5 + rng.int(wd.caps.trees - 4);
  for (let i = 0; i < nTrees; i++) {
    const at = tryPlace(() => (rng.chance(0.55) ? [rng.range(-1.35, 1.35), rng.range(-0.95, -0.5)] : [rng.pick([-1, 1]) * rng.range(1.0, 1.4), rng.range(-0.8, 0.4)]), 0.3);
    if (at) L.pieces.push(pieceFrom(models, { model: rng.pick(treeKinds), at, rot: rng.int(360), scale: rng.range(0.85, 1.15) }));
  }
  // Undergrowth: up to 24 in up to 3 kinds, out of the middle; only low things near the front.
  const nUnder = sparse ? 4 : 8 + rng.int(9);
  for (let i = 0; i < nUnder; i++) {
    const at = tryPlace(() => { let x, z; do { x = rng.range(-1.35, 1.35); z = rng.range(-0.85, 0.85); } while (central(x, z)); return [x, z]; }, 0.14);
    if (!at) continue;
    let kinds = M.undergrowth;
    if (at[1] > 0.55) kinds = kinds.filter((k) => (models[k]?.height ?? 0.2) <= 0.15).concat(['fern']);
    L.pieces.push(pieceFrom(models, { model: rng.pick(kinds), at, rot: rng.int(360), scale: rng.range(0.8, 1.2) }));
  }
  // Ground cover: 150 to 200 tufts, no colliders, out of the exits and the middle path.
  const [gc0, gc1] = wd.caps.groundCover;
  const nCover = sparse ? 80 : gc0 + rng.int(gc1 - gc0 + 1);
  L.cover = [];
  for (let i = 0; i < nCover; i++) {
    let x, z, k = 0;
    do { x = rng.range(-1.45, 1.45); z = rng.range(-0.95, 0.95); k++; } while ((central(x * 1.15, z * 1.1) || nearExit(x, z, -0.1)) && k < 20);
    const model = rng.pick(M.groundCover), h = models[model]?.height ?? 0.08;
    // ground cover stays low: taller kinds (rushes) are kept short and few
    if (h > 0.15 && rng.chance(0.7)) continue;
    L.cover.push({ model, at: [x, z], rot: rng.int(360), scale: rng.range(0.6, 1.3) * Math.min(1, 0.12 / h) });
  }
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
    L.wildFind = { at, kind: b.find.kind, curiosity: b.find.curiosity };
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
