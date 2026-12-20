// layout.js: turns a place (in a variant) into a layout: pieces, water, walls, decks, exits, markers, paths,
// edge dressing and the walk grid. stage.js draws a layout; grid.js walks it; data-check checks it. Pure.

import { DIRS, OPP, makeRng, hash, inPoly } from './util.js';
import { Grid, STAGE_W, STAGE_D, crossingCode } from './grid.js';

export const HW = STAGE_W / 2, HD = STAGE_D / 2, EXIT_HALF = 0.3, BAND = 0.12, STRIP = 0.3;

// Where an exit is: its middle on the edge, and its marker just inside.
export function exitPoint(dir, inset = 0) {
  return { n: [0, -HD + inset], s: [0, HD - inset], e: [HW - inset, 0], w: [-HW + inset, 0] }[dir];
}
// A rectangle (x0, z0, x1, z1) along an edge, `depth` deep, from `a` to `b` along the edge.
function edgeRect(dir, depth, a = -Infinity, b = Infinity) {
  const lo = (v, m) => Math.max(v, -m), hi = (v, m) => Math.min(v, m);
  if (dir === 'n') return [lo(a, HW), -HD, hi(b, HW), -HD + depth];
  if (dir === 's') return [lo(a, HW), HD - depth, hi(b, HW), HD];
  if (dir === 'e') return [HW - depth, lo(a, HD), HW, hi(b, HD)];
  return [-HW, lo(a, HD), -HW + depth, hi(b, HD)];
}
const rectPoly = ([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// A point at `along` (x for n/s, z for e/w) and `inset` inside the edge.
function onEdge(dir, along, inset) {
  if (dir === 'n') return [along, -HD + inset];
  if (dir === 's') return [along, HD - inset];
  if (dir === 'e') return [HW - inset, along];
  return [-HW + inset, along];
}
const edgeLen = (dir) => (dir === 'n' || dir === 's' ? HW : HD);

// Models that stand for a family: 'pine' is one of the two pine sculpts, chosen by where it stands.
export const ALIASES = { pine: ['pine-a', 'pine-b'] };
export function resolveModel(id, at = [0, 0]) {
  const a = ALIASES[id];
  return a ? a[hash(`${id}:${at[0].toFixed(2)}:${at[1].toFixed(2)}`) % a.length] : id;
}

// A model's collider as a piece of this size has it: { r } for a circle, { boxes: [{ x, z, w, d }] } for boxes (each
// its middle from the model's own, and its width along X and depth along Z, in metres), or null for none.
function colliderOf(c, k) {
  if (!c) return null;
  if (c.type === 'box') return { boxes: (c.boxes || []).map((b) => ({ x: b.x * k, z: b.z * k, w: b.w * k, d: b.d * k })) };
  return { r: c.r * k };
}
// A piece's collider boxes on the stage, turned as the piece is (the same way stage.js turns the model).
export function colliderPolys(pc) {
  const a = (pc.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return (pc.collider?.boxes || []).map((b) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
    const x = b.x + (i * b.w) / 2, z = b.z + (j * b.d) / 2;
    return [pc.at[0] + x * c + z * s, pc.at[1] - x * s + z * c];
  }));
}

export function pieceFrom(models, p0, extra = {}) {
  const p = ALIASES[p0.model] && models[resolveModel(p0.model, p0.at)] ? { ...p0, model: resolveModel(p0.model, p0.at) } : p0;
  const m = models[p.model] || {};
  const scale = p.scale ?? 1;
  return { model: p.model, at: p.at, rot: p.rot ?? 0, scale, sign: p.sign ?? null, role: p.role ?? null, tilt: p.tilt ?? 0, fit: p.fit ?? null,
    height: (m.height ?? 0.2) * (m.show ?? 1) * scale, collider: p.collider === false ? null : colliderOf(m.collider, (m.show ?? 1) * scale), kind: m.kind || 'set', ...(p.y != null ? { y: p.y } : {}), ...extra };
}

// Dressing for one edge, by what it is. Returns { pieces, water, walls, crossing }.
export function edgeDressing(models, dir, e, rng, mood, { woods = false } = {}) {
  const out = { pieces: [], water: [], walls: [] };
  const L = edgeLen(dir);
  const flowAlong = dir === 'n' || dir === 's' ? [0.05, 0] : [0, 0.05];
  const along = (t) => -L + t * 2 * L;
  const put = (model, a, inset, extra = {}) => out.pieces.push(pieceFrom(models, { model, at: onEdge(dir, a, inset), rot: rng.int(360), scale: extra.scale ?? rng.range(0.85, 1.15), role: extra.role }, { dressing: true }));
  const reason = e.kind === 'blocked' ? e.reason : e.kind === 'crossing' ? e.crossing : null;
  const exitOpen = e.kind !== 'blocked';
  // Open edges (woods, path) and crossings keep a 0.6 m gap in the middle.
  if (e.kind === 'woods' || e.kind === 'path') {
    const tall = dir !== 's';
    const h = tall ? 0.3 : 0.1;
    out.walls.push({ kind: 'band', height: h, poly: rectPoly(edgeRect(dir, BAND, -Infinity, -EXIT_HALF)), invisible: true });
    out.walls.push({ kind: 'band', height: h, poly: rectPoly(edgeRect(dir, BAND, EXIT_HALF, Infinity)), invisible: true });
    // Woods screens dress their open edges in their own scatter (woods.js), within the caps.
    if (woods) return out;
    // Path places: a tree either side of a north gap, a bush or two either side of an east or west one; the south
    // edge stays low (its ground cover is drawn by stage.js, with no colliders).
    for (const side of [-1, 1]) {
      if (dir === 's') break;
      if (dir === 'n') { put(rng.pick(mood?.trees || ['beech-tree']), side * rng.range(0.75, 1.25), rng.range(-0.08, 0.02), { scale: rng.range(0.85, 1.0) }); continue; }
      put(rng.pick(mood?.undergrowth?.filter((u) => u !== 'log' && u !== 'rushes') || ['fern']), side * rng.range(0.55, 0.8), rng.range(0.03, 0.09));
    }
    return out;
  }
  if (e.dress === false) {
    out.walls.push({ kind: 'band', height: 0.3, poly: rectPoly(edgeRect(dir, 0.04)), invisible: true });
    return out;
  }
  const strip = rectPoly(edgeRect(dir, STRIP));
  const gapCode = exitOpen ? crossingCode(e.crossing) : 1;
  const midRect = rectPoly(edgeRect(dir, STRIP, -EXIT_HALF, EXIT_HALF));
  const isWater = ['stream', 'water', 'flood'].includes(reason);
  if (isWater) {
    out.water.push({ poly: strip, flow: flowAlong, edge: dir });
    out.walls.push({ kind: 'water', height: 0.02, poly: strip, invisible: true });
    if (exitOpen) out.walls.push({ kind: 'crossing', code: gapCode, height: 0.02, poly: midRect, invisible: true });
    for (let i = 0; i < 3; i++) put(rng.pick(['rushes', 'stone']), along(rng.range(0.05, 0.95)), STRIP + 0.03, { scale: 0.7 });
    return out;
  }
  const wallH = { bank: 0.18, rocks: 0.3, bramble: 0.45, bigtree: 0.5, fence: 0.25, edge: 0.06, thicket: 0.35, gap: 0.4 }[reason] ?? 0.3;
  out.walls.push({ kind: reason, height: wallH, poly: strip, invisible: !['bank'].includes(reason) });
  if (exitOpen) out.walls.push({ kind: 'crossing', code: gapCode, height: wallH, poly: midRect, invisible: true });
  const row = (model, step, inset, scale, skipMid = false) => {
    for (let a = -L + step / 2; a < L; a += step) { if (skipMid && Math.abs(a) < EXIT_HALF) continue; put(model, a + rng.range(-0.04, 0.04), inset, { scale: scale * rng.range(0.85, 1.15) }); }
  };
  if (reason === 'rocks') row('big-stone', 0.34, 0.16, 1.4);
  else if (reason === 'bramble') row('bramble', 0.36, 0.16, 1.0);
  else if (reason === 'thicket') { row('gorse', 0.3, 0.15, 1.1); }
  else if (reason === 'gap') { row('bramble', 0.36, 0.15, 1.0, true); put('root-arch', 0, 0.15, { scale: 1.2, role: 'gap' }); }
  else if (reason === 'fence') row('fence', 0.5, 0.12, 1.0);
  else if (reason === 'edge') { row('heather', 0.3, 0.1, 0.8); }
  else if (reason === 'bigtree') { put('oak', along(0.5), -0.05, { scale: 1.5, role: 'bigtree' }); row('fern', 0.4, 0.2, 0.9); }
  else if (reason === 'bank') { row('grass-tuft', 0.3, 0.2, 0.8); }
  return out;
}

// The layout of a path place in a variant. models: models.json's models. seen(placeId) says if a place is known
// (for signposts), else every signpost is shown.
export function placeLayout(W, placeId, variant = null) {
  const p = W.place[placeId], v = W.variantData(placeId, variant), models = W.data.models.models;
  const rng = makeRng(hash(placeId + ':' + (variant || '')));
  const mood = W.data.woods.moods[p.mood] || W.data.woods.moods.beech;
  const removed = new Set(v.remove || []);
  const pieces = [...(p.pieces || []), ...(v.add || [])].filter((x) => !x.role || !removed.has(x.role)).map((x) => pieceFrom(models, x));
  const L = {
    kind: 'path', id: placeId, variant, name: p.name, mood: p.mood, ground: W.data.woods.grounds[p.ground] || mood.ground,
    edges: {}, pieces, water: [...(p.water || []), ...(v.water || [])], walls: [...(p.walls || []), ...(v.walls || [])], decks: p.decks || [],
    spots: p.spots || [], stands: p.stands || {}, start: p.start || [0, 0.2], burrow: p.burrow || null, weather: v.weather || null,
    homeEdge: W.homeEdge(placeId, variant), signs: [], paths: [], snow: p.snow || null,
  };
  for (const d of DIRS) L.edges[d] = W.edge(placeId, d, variant);
  finishLayout(W, L, rng, mood);
  return L;
}

// Edge dressing, markers, trodden paths and signposts, then the grid.
export function finishLayout(W, L, rng, mood) {
  const models = W.data.models.models;
  for (const d of DIRS) {
    const e = L.edges[d];
    const dr = edgeDressing(models, d, e, rng, mood, { woods: L.kind === 'woods' });
    L.pieces.push(...dr.pieces); L.water.push(...dr.water); L.walls.push(...dr.walls);
    if (e.kind === 'path' || e.kind === 'crossing') {
      L.paths.push([exitPoint(d, 0), exitPoint(d, 0.45), [0, 0.05]]);
      if (e.kind === 'path' && e.to) {
        const side = d === 'n' || d === 's' ? [0.48, 0] : [0, -0.42];
        const at = exitPoint(d, 0.2);
        L.signs.push({ to: e.to[0], dir: d, at: [at[0] + side[0], at[1] + side[1]] });
      }
    }
  }
  // Keep dressing out of the walking area near exits and set pieces (dressing never covers an exit).
  L.pieces = L.pieces.filter((pc) => !pc.dressing || DIRS.every((d) => {
    const ep = exitPoint(d, 0.1); return Math.hypot(pc.at[0] - ep[0], pc.at[1] - ep[1]) > 0.33 || pc.role === 'gap' || pc.role === 'bigtree';
  }));
  L.markers = {};
  for (const d of DIRS) L.markers[d] = exitPoint(d, W.data.camera.check.markerInset);
  L.grid = buildGrid(L);
  return L;
}

export function buildGrid(L) {
  const g = new Grid();
  for (const w of L.water) { g.markPoly(w.poly, w.crossing ? crossingCode(w.crossing) : 1, 0.02, w.hole || null); }
  for (const w of L.walls) { if (w.kind === 'pit') continue; g.markPoly(w.poly, w.code ?? 1, w.height ?? 0.3); }
  for (const pc of L.pieces) {
    if (pc.collider?.r > 0) g.markCircle(pc.at[0], pc.at[1], pc.collider.r, 1, pc.height);
    for (const poly of colliderPolys(pc)) g.markPoly(poly, 1, pc.height);
  }
  for (const dk of L.decks) {
    const [x0, z0] = dk.from, [x1, z1] = dk.to;
    const len = x1 - x0;
    g.clearRect(x0, z0, x1, z1, (x) => dk.height * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - x0) / len))) ** 0.6);
    if (dk.rails) { g.markRect(x0 + 0.2, z0 - 0.04, x1 - 0.2, z0 + 0.01, 1, 0.3); g.markRect(x0 + 0.2, z1 - 0.01, x1 - 0.2, z1 + 0.04, 1, 0.3); }
  }
  return g;
}

export const isOpenKind = (e) => e.kind === 'path' || e.kind === 'woods' || (e.kind === 'crossing' && !e.impassable);
export { OPP };
