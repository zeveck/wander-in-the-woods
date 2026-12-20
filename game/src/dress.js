// dress.js: the ground cover and small things massed along a diorama's edges and corners, on its soft front lip
// and its sides, and the reeds along its water; never in the walking middle, an exit, a path, a stand or a
// spot. No colliders: it is decoration. Pure (no three.js), so tools/budget.mjs sums the same plan the game draws.

import { makeRng, hash, inPoly } from './util.js';
import { HW, HD, exitPoint } from './layout.js';
import { distToSegs, smooth } from './ground.js';

const OPEN = (e) => e && (e.kind === 'path' || e.kind === 'woods' || e.kind === 'crossing');

// What a place may not have cover on. Returns (x, z, r) => true if it's clear.
export function clearance(L, field, { middle = true } = {}) {
  const stops = [];
  for (const [, p] of Object.entries(L.stands || {})) stops.push(p);
  for (const s of L.spots || []) stops.push(s.at);
  if (L.start) stops.push(L.start);
  if (L.burrow) stops.push(L.burrow);
  if (L.wildFind) stops.push(L.wildFind.at);
  for (const s of L.signs || []) stops.push(s.at);
  for (const d of Object.keys(L.markers || {})) stops.push(L.markers[d]);
  const corridors = [];
  for (const d of ['n', 'e', 's', 'w']) {
    if (!OPEN(L.edges[d])) continue;
    const a = exitPoint(d, 0.6), b = exitPoint(d, -1.2);
    corridors.push([a, b]);
  }
  // (the few pieces with box colliders, a house in a bank or a fence, have always had the cover laid up to their walls)
  const pieces = (L.pieces || []).filter((p) => !p.collider?.boxes).map((p) => ({ at: p.at, r: Math.max(p.collider?.r ?? 0, p.kind === 'house' ? 0.25 : p.kind === 'tree' ? 0.09 : 0.05) }));
  return (x, z, r = 0.03) => {
    const inside = Math.abs(x) < HW && Math.abs(z) < HD;
    if (middle && inside && (x / 0.9) ** 2 + ((z + 0.08) / 0.5) ** 2 < 1) return false;   // the walking middle
    if (z < -1.32 || z > HD + 0.7 || Math.abs(x) > 1.85 + (0.25 - z) * 0.45) return false;   // in the frame, on the lip
    for (const [a, b] of corridors) if (distToSegs(x, z, [a, b], false) < 0.36 + r) return false;
    for (const p of L.paths || []) if (distToSegs(x, z, p, false) < 0.17 + r) return false;
    if (field && field.sdWater(x, z) < 0.05 + r) return false;
    for (const p of pieces) if (Math.hypot(x - p.at[0], z - p.at[1]) < p.r + r + 0.01) return false;
    for (const s of stops) if (Math.hypot(x - s[0], z - s[1]) < 0.17 + r) return false;
    // (and further on the far side: from the front, anything just behind a bridge reads as standing on it)
    for (const d of L.decks || []) if (x > Math.min(d.from[0], d.to[0]) - 0.12 && x < Math.max(d.from[0], d.to[0]) + 0.12 && z > Math.min(d.from[1], d.to[1]) - 0.24 && z < Math.max(d.from[1], d.to[1]) + 0.12) return false;
    for (const w of L.walls || []) if (!w.invisible && w.kind !== 'pit' && inPoly(x, z, w.poly)) return false;
    return true;
  };
}

// How much a spot wants cover: the edges, corners, lip and sides, not the middle.
function edgeWeight(x, z) {
  const ex = Math.abs(x) - HW, ez = Math.abs(z) - HD;
  if (ex > 0 || ez > 0) {
    if (z > HD) return 1.0;                                 // the front lip
    if (z < -HD) return 0.3;                                // the foot of the far bank (mostly hidden)
    return 0.9 - 0.5 * smooth(1.9, 2.3, Math.abs(x));      // the sides
  }
  const m = Math.min(-ex, -ez);                              // distance in from the nearest edge
  return (1 - smooth(0.1, 0.42, m) * 0.85) * (z < -0.6 ? 0.45 : 1);
}

const LOW = new Set(['grass-tuft', 'heather', 'fern', 'bluebells', 'daisies', 'stone', 'big-stone', 'moss-stone', 'bracken-frond']);

// The plan: [{ model, at, rot, scale }]. opts: { budget (triangles), max (instances), kinds }
export function coverPlan(L, mood, models, field, { budget = 95000, max = 200, kinds = null } = {}) {
  const rng = makeRng(hash('cover:' + L.id + ':' + (L.variant || '')));
  const ok = clearance(L, field);
  const pool = (kinds || mood.groundCover || ['grass-tuft', 'fern']).filter((k) => models[k] && k !== 'rushes');
  if (!pool.length) pool.push('grass-tuft');
  const accents = (L.kind === 'woods' ? [] : mood.accents || []).filter((k) => models[k]);
  const visible = (x, z) => Math.abs(x) < 1.62 + (0.25 - z) * 0.42;
  const out = [];
  let tris = 0;
  const cost = (m) => models[m]?.triangles || 600;
  const add = (model, x, z, scale) => {
    if (out.length >= max || tris + cost(model) > budget) return false;
    out.push({ model, at: [x, z], rot: rng.int(360), scale });
    tris += cost(model);
    return true;
  };
  budget -= 9000;   // kept for the stones
  const tallOK = (x, z, model) => z < HD - 0.25 || z > HD + 0.3 || (models[model]?.height ?? 0.1) <= 0.15;
  // a drift: a cluster of one kind, with an accent or a second kind among it
  // a drift: a loose cluster, mostly of one kind, mixed with grass tufts, a few flowers and a pebble or two
  // (daisies cost twice the triangles of bluebells or heather, so they come up less often)
  const flowers = ['daisies', 'bluebells', 'heather', 'bluebells', 'heather'].filter((k) => models[k]);
  const spiky = new Set(['fern', 'bracken-frond']);
  const mix = (kind, second) => {
    const r = rng();
    if (r < 0.42) return kind;
    if (r < 0.58) return second;
    if (r < 0.76 && models['grass-tuft']) return 'grass-tuft';
    if (r < 0.92 && flowers.length) return rng.pick(flowers);
    return models.stone ? 'stone' : kind;
  };
  const drift = (x, z, n, R, low = 0) => {
    const cheap = pool.filter((k) => (models[k]?.triangles || 600) <= 700);
    const kind = rng.pick(cheap.length ? cheap : pool), second = accents.length && rng.chance(0.55) ? rng.pick(accents) : rng.pick(pool);
    for (let k = 0; k < n; k++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * R;
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r * 0.8;
      const model = mix(kind, second);
      if (!visible(px, pz) || !ok(px, pz, 0.01) || !tallOK(px, pz, model)) continue;
      if (model === 'stone') { if (!add(model, px, pz, low ? rng.range(1.1, 1.9) : rng.range(2.2, 3.8))) return false; continue; }
      const h = models[model]?.height ?? 0.1;
      // low and small, so the front of the frame stays light: about a third of a friend's height at most
      const want = low || (pz > HD + 0.3 ? 0.13 : pz > HD + 0.1 ? 0.11 : pz > HD - 0.3 ? 0.09 : 0.12);
      // flowers and heather stay near their own size (scaled up they read as big pink blobs); ferns smaller still
      const base = Math.min(['heather', 'daisies', 'bluebells', 'toadstool'].includes(model) ? 1.3 : 1.5, want / h) * (spiky.has(model) ? 0.75 : 1);
      if (!add(model, px, pz, base * rng.range(0.65, 1.15))) return false;
    }
    return true;
  };
  // the frame first: along the front lip and down both sides, so the edges are always dressed (lightly)
  const frame = [];
  for (let x = -1.75; x <= 1.75; x += 0.42) frame.push([x + rng.range(-0.1, 0.1), HD + rng.range(0.15, 0.45), 3]);
  for (let x = -1.45; x <= 1.45; x += 0.5) frame.push([x + rng.range(-0.1, 0.1), HD - rng.range(0.0, 0.12), 2]);
  for (const side of [-1, 1]) for (let z = -0.7; z <= 0.95; z += 0.4) frame.push([side * rng.range(HW - 0.08, HW + 0.18), z + rng.range(-0.08, 0.08), 3]);
  for (const [x, z, n] of frame) if (ok(x, z, 0.02) && visible(x, z)) drift(x, z, n + rng.int(3), 0.13);
  // the front third of the stage: low drifts of moss, ferns, flowers and pebbles either side of the way through
  for (let x = -1.4; x <= 1.4; x += 0.3) for (const z0 of [0.42, 0.72]) {
    const x1 = x + rng.range(-0.1, 0.1), z1 = z0 + rng.range(-0.1, 0.1);
    if (ok(x1, z1, 0.02) && visible(x1, z1)) drift(x1, z1, 3 + rng.int(3), 0.12, 0.085);
  }
  // then drifts wherever the edges and corners want them
  for (let i = 0, tries = 0; i < 18 && tries < 300; tries++) {
    const x = rng.range(-2.3, 2.3), z = rng.range(-1.28, HD + 0.65);
    if (!visible(x, z) || rng() > edgeWeight(x, z) || !ok(x, z, 0.02)) continue;
    i++;
    if (!drift(x, z, 4 + rng.int(5), rng.range(0.1, 0.18))) break;
  }
  budget += 9000; max += 10;
  // stones on the lip and at the sides, a few
  const stones = ['big-stone', 'moss-stone'].filter((m) => models[m]);
  for (let i = 0, tries = 0; i < 7 && tries < 80 && stones.length; tries++) {
    const x = rng.range(-2.0, 2.0), z = rng.range(-1.0, HD + 0.5);
    const outside = Math.abs(x) > HW + 0.05 || z > HD + 0.05;
    if (!outside || !ok(x, z, 0.06)) continue;
    i++;
    const m = rng.pick(stones);
    add(m, x, z, (m === 'big-stone' ? rng.range(0.28, 0.45) : rng.range(0.6, 1.0)));
  }
  return { list: out, triangles: tris };
}

// Reeds and tufts along water banks (inside the frame), away from exits, paths and decks.
export function reedPlan(L, models, field, { max = 22 } = {}) {
  if (!field.waters.length) return [];
  const rng = makeRng(hash('reeds:' + L.id));
  const ok = clearance({ ...L, water: [] }, null, { middle: false });
  const out = [];
  for (let tries = 0; tries < 500 && out.length < max; tries++) {
    const x = rng.range(-1.9, 1.9), z = rng.range(-1.1, 1.45);
    const d = field.sdWater(x, z);
    if (d < 0.0 || d > 0.1 || !ok(x, z, 0.0)) continue;
    if (out.some((o) => Math.hypot(o.at[0] - x, o.at[1] - z) < 0.09)) continue;
    const r = rng(), lowFront = z > HD - 0.3;
    if (r < 0.25 && models.stone) out.push({ model: 'stone', at: [x, z], rot: rng.int(360), scale: rng.range(2.5, 4.5) });
    else if (r < 0.75 && models.rushes && !lowFront) out.push({ model: 'rushes', at: [x, z], rot: rng.int(360), scale: rng.range(0.4, 0.62) });
    else out.push({ model: 'grass-tuft', at: [x, z], rot: rng.int(360), scale: rng.range(1.2, 1.7) });
  }
  return out;
}

// The snowy version of a cover plan (weather.json snow.cover): no flowers, ferns and bracken thinned, grass tufts and
// heather kept (snow on their tops), and a few drifts along the edges. Pure, so budget.mjs sums the same thing.
export function snowCover(plan, L, models, field, cover = {}) {
  const drop = new Set(cover.drop || []), thin = cover.thin || {};
  const rng = makeRng(hash('snowcover:' + L.id + ':' + (L.variant || '')));
  // (a place's own snow block can keep less of the rest, where a busy screen needs the frame time: Kanga's House)
  const keep = L.snow?.keep ?? 1;
  const list = plan.list.filter((c) => !drop.has(c.model) && !(thin[c.model] != null && rng() > thin[c.model]) && !(keep < 1 && rng() > keep));
  const add = cover.add && models[cover.add] ? cover.add : null;
  if (add) {
    const ok = clearance(L, field);
    const [lo, hi] = L.snow?.drifts || cover.drifts || [6, 10];
    const want = lo + rng.int(hi - lo + 1);
    let n = 0;
    for (let tries = 0; tries < 200 && n < want; tries++) {
      // along the front lip, the sides and the back corners (where snow would drift)
      const r = rng();
      const x = r < 0.5 ? rng.range(-1.7, 1.7) : (rng() < 0.5 ? -1 : 1) * rng.range(HW - 0.1, HW + 0.35);
      const z = r < 0.5 ? HD + rng.range(0.05, 0.4) : rng.range(-0.9, HD);
      if (!ok(x, z, 0.1) || list.some((c) => c.model === add && Math.hypot(c.at[0] - x, c.at[1] - z) < 0.35)) continue;
      list.push({ model: add, at: [x, z], rot: rng.int(360), scale: rng.range(0.55, 0.95) });
      n++;
    }
  }
  return { list, triangles: list.reduce((t, c) => t + (models[c.model]?.triangles || 600), 0) };
}
