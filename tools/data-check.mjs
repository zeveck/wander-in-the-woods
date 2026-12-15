#!/usr/bin/env node
// data-check.mjs: checks the game's data for what exists so far. Exits 1 on any error.
//   node tools/data-check.mjs [--verbose]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from '../game/src/world.js';
import { placeLayout, exitPoint, isOpenKind } from '../game/src/layout.js';
import { walkMask, reachable, COLS, crossingCode } from '../game/src/grid.js';
import { cameraPose, project, followOffset } from '../game/src/camera-math.js';
import { DIRS, OPP, GRID_VEC } from '../game/src/util.js';

const GAME = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'game');
const VERBOSE = process.argv.includes('--verbose');
const W = await loadData(async (p) => JSON.parse(fs.readFileSync(path.join(GAME, p), 'utf8')));
const D = W.data, errors = [], warnings = [], notes = [];
const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
const places = D.places.places, models = D.models.models;

// ---- places and links
notes.push(`${places.length} places, ${D.links.links.length} links`);
if (places.length !== 28) warn(`expected the first set's 28 places, found ${places.length}`);
const seenEdge = {};
for (const l of D.links.links) {
  const [a, ae] = l.from, [b, be] = l.to;
  for (const [p, e] of [[a, ae], [b, be]]) {
    if (!W.place[p]) { err(`link ${a}:${ae} - ${b}:${be}: no place "${p}"`); continue; }
    if (seenEdge[`${p}:${e}`]) err(`two links on ${p}:${e}`);
    seenEdge[`${p}:${e}`] = 1;
    if (W.place[p].edges?.[e]) err(`${p}:${e} is a link but the place file also sets it (${JSON.stringify(W.place[p].edges[e])})`);
  }
  if (!W.place[a] || !W.place[b]) continue;
  if (OPP[ae] !== be) warn(`link ${a}:${ae} - ${b}:${be} doesn't join opposite edges`);
  const ga = W.place[a].grid, gb = W.place[b].grid, v = GRID_VEC[ae];
  if (gb[0] - ga[0] !== v[0] || gb[1] - ga[1] !== v[1]) err(`link ${a}:${ae} - ${b}:${be}: grid ${ga} -> ${gb} isn't one step ${ae}`);
  if (l.kind === 'crossing' && !['stream', 'bank', 'gap', 'thicket', 'flood'].includes(l.crossing)) err(`link ${a}-${b}: unknown crossing "${l.crossing}"`);
  // both ways
  const back = W.edge(b, be);
  if (!back.to || back.to[0] !== a || back.to[1] !== ae) err(`link ${a}:${ae} - ${b}:${be} isn't both ways`);
}
notes.push(`links both ways: ${D.links.links.length}`);
const gridSeen = {};
for (const id of places) {
  const p = W.place[id];
  if (p.id !== id) err(`places/${id}.json has id "${p.id}"`);
  const g = p.grid.join(',');
  if (gridSeen[g]) err(`${id} and ${gridSeen[g]} share grid (${g})`); gridSeen[g] = id;
  for (const [d, e] of Object.entries(p.edges || {})) {
    if (!DIRS.includes(d)) err(`${id}: edge "${d}"`);
    if (e.kind === 'blocked' && !['stream', 'bank', 'bigtree', 'fence', 'water', 'rocks', 'bramble', 'edge'].includes(e.reason)) err(`${id}:${d}: blocked reason "${e.reason}"`);
  }
  for (const pc of [...(p.pieces || []), ...Object.values(p.variants || {}).flatMap((v) => v.add || [])])
    if (!models[pc.model]) err(`${id}: piece model "${pc.model}" isn't in models.json`);
  for (const s of p.spots || []) {
    if (s.find && !D.finds.finds.find((f) => f.id === s.find)) err(`${id}: spot ${s.id} names find "${s.find}", which isn't in finds.json`);
  }
}

// ---- homes: every home edge is a woods edge, in every variant its friend can be away from home in
for (const id of places) {
  const p = W.place[id];
  const variants = [null, ...Object.keys(p.variants || {})];
  for (const v of variants) {
    const vd = W.variantData(id, v);
    const homeOf = vd.homeOf ?? p.homeOf ?? [];
    if (!homeOf.length) continue;
    const he = W.homeEdge(id, v);
    if (vd.confinesHome) { notes.push(`${id} (${v}): the friend stays home (no home edge needed)`); continue; }
    if (!he) { err(`${id}${v ? ` (${v})` : ''}: home of ${homeOf} has no home edge`); continue; }
    const e = W.edge(id, he, v);
    if (e.kind !== 'woods') err(`${id}${v ? ` (${v})` : ''}: home edge ${he} is ${e.kind}, not woods`);
  }
}
for (const [f, def] of Object.entries(W.friends)) if (def.home && !W.place[def.home]) err(`friend ${f}: home "${def.home}" isn't a place`);
notes.push('home edges are woods edges: checked in every variant');

// ---- crossing-only places: every edge but their crossings is blocked
for (const id of places) {
  const links = DIRS.map((d) => W.linkAt[`${id}:${d}`]).filter(Boolean);
  if (!links.length || links.some((l) => l.kind !== 'crossing')) continue;
  for (const d of DIRS) {
    const e = W.edge(id, d);
    if (e.kind !== 'crossing' && e.kind !== 'blocked') err(`${id} is reached only by crossings, but its ${d} edge is ${e.kind}`);
  }
  notes.push(`crossing-only: ${id}`);
}

// ---- stream edges agree with neighbours (for the map)
for (const id of places) for (const d of W.place[id].streamEdges || []) {
  const g = W.place[id].grid, v = GRID_VEC[d];
  const nb = places.find((q) => W.place[q].grid[0] === g[0] + v[0] && W.place[q].grid[1] === g[1] + v[1]);
  if (nb && !(W.place[nb].streamEdges || []).includes(OPP[d])) warn(`stream: ${id}:${d} has no matching ${nb}:${OPP[d]}`);
}

// ---- finds, tales
for (const f of D.finds.finds) {
  if (!W.place[f.place]) err(`find ${f.id}: no place ${f.place}`);
  if (!models[f.model]) err(`find ${f.id}: model ${f.model} isn't in models.json`);
  if (!W.friends[f.friend]) err(`find ${f.id}: no friend ${f.friend}`);
  if (f.spot && !(W.place[f.place]?.spots || []).find((s) => s.id === f.spot)) err(`find ${f.id}: no spot ${f.spot} at ${f.place}`);
}
for (const [fr, order] of Object.entries(D.tales.orders)) {
  if (!W.friends[fr]) err(`tale order for unknown friend ${fr}`);
  const first = D.tales.tales[order[0]];
  if (!first) err(`${fr}: first tale ${order[0]} isn't in tales.json (the first morning needs its lead-in)`);
  else if (!first.leadIn?.[fr] && !first.leadIn?.default) err(`${fr}: tale ${order[0]} has no lead-in for them`);
  const missing = order.filter((t) => !D.tales.tales[t]);
  if (missing.length) notes.push(`${fr}: tales not written yet: ${missing.join(', ')}`);
}
for (const [tid, t] of Object.entries(D.tales.tales)) {
  if (t.place && !W.place[t.place]) err(`tale ${tid}: no place ${t.place}`);
  for (const s of t.steps || []) {
    if (s.trigger?.place && !W.place[s.trigger.place]) err(`tale ${tid} step ${s.id}: no place ${s.trigger.place}`);
    if (s.trigger?.spot && s.trigger.place && !(W.place[s.trigger.place].stands || {})[s.trigger.spot]) err(`tale ${tid} step ${s.id}: no stand "${s.trigger.spot}" at ${s.trigger.place}`);
  }
}

// ---- sign texts fit their faces (Patrick Hand averages about 0.5 em a character)
for (const id of places) for (const pc of W.place[id].pieces || []) {
  if (!pc.sign) continue;
  const face = models[pc.model]?.signFace;
  if (!face) { err(`${id}: ${pc.model} carries "${pc.sign}" but has no sign face in models.json`); continue; }
  const lines = pc.sign.split('\n'), longest = Math.max(...lines.map((l) => l.length));
  const em = Math.min(face.size[1] / lines.length / 1.15, face.size[0] / (longest * 0.5));
  if (em * (pc.scale ?? 1) < 0.008) warn(`${id}: "${pc.sign.replace(/\n/g, ' / ')}" would be ${(em * 1000).toFixed(1)} mm high on ${pc.model}`);
}

const spotFriend = (s) => { const f = D.finds.finds.find((x) => x.id === s.find); return f ? (f.needs === 'roo' ? 'roo' : f.friend) : null; };
// ---- layouts: every open exit, spot and start reachable for each friend who can be there
let layouts = 0;
for (const id of places) {
  for (const v of [null, ...Object.keys(W.place[id].variants || {})]) {
    const L = placeLayout(W, id, v); layouts++;
    for (const fid of [...D.friends.playable, 'roo']) {
      const f = W.friends[fid];
      const crossCodes = (f.crosses || []).map(crossingCode);
      const m = walkMask(L.grid, { radius: f.radius, canCross: (c) => crossCodes.includes(c), flying: !!f.flySpeed });
      const takeable = DIRS.filter((d) => W.canTake(fid, L.edges[d], { ignoreFlying: true, asRoo: fid === 'roo' }));
      if (!takeable.length) continue;
      const seen = reachable(m, exitPoint(takeable[0], 0.2));
      const at = (p, R = 0.25) => { for (let r = 0; r <= R; r += 0.05) for (let a = 0; a < 8; a++) { const x = p[0] + Math.cos(a) * r, z = p[1] + Math.sin(a) * r; if (seen[L.grid.cz(z) * COLS + L.grid.cx(x)]) return true; } return false; };
      for (const d of takeable) if (!at(exitPoint(d, 0.2))) err(`${id}${v ? ` (${v})` : ''}: ${fid} can't walk from the ${takeable[0]} exit to the ${d} exit`);
      for (const s of L.spots) if (spotFriend(s) === fid && !at(s.at, 0.4)) err(`${id}${v ? ` (${v})` : ''}: ${fid} can't reach spot ${s.id}`);
      if (L.homeEdge && (W.place[id].homeOf || []).includes(fid) && L.start && !at(L.start)) err(`${id}: ${fid} can't walk from their start`);
    }
  }
}
notes.push(`walk grids: ${layouts} place layouts, every takeable exit and spot reachable for each friend`);

// ---- camera: every exit marker within the limit at every size, pitch and follow offset
const cam = D.camera, lim = cam.check.exitLimit;
let worst = 0; const table = [];
for (const [w, h] of cam.check.sizes) {
  const row = { size: `${w}x${h}` };
  for (const pitch of [cam.play.pitchRange[0], cam.play.pitch, cam.play.pitchRange[1]]) {
    for (const fx of [-1, 0, 1]) for (const fz of [-1, 0, 1]) {
      const off = followOffset(fx * 1.5, fz * 1.0, cam.play.follow);
      const pose = cameraPose({ aspect: w / h, fov: cam.play.fov, pitch, target: [cam.play.target[0] + off[0], 0, cam.play.target[2] + off[1]], width: cam.play.width, height: cam.play.height });
      for (const d of DIRS) {
        const mk = exitPoint(d, cam.check.markerInset);
        for (const y of [0, 0.1]) {
          const [sx, sy] = project(pose, [mk[0], y, mk[1]]);
          worst = Math.max(worst, Math.abs(sx), Math.abs(sy));
          if (Math.abs(sx) > lim || Math.abs(sy) > lim) err(`camera ${w}x${h} pitch ${pitch} follow (${off.map((x) => x.toFixed(2))}): ${d} marker at (${sx.toFixed(3)}, ${sy.toFixed(3)}) beyond ±${lim}`);
        }
      }
      if (pitch === cam.play.pitch && !fx && !fz) {
        const s = project(pose, [0, 0, 1]), nth = project(pose, [0, 0, -1]), side = project(pose, [1.5, 0, 0.3]);
        const top = project(pose, [0, 0.35, 0]), bot = project(pose, [0, 0, 0]);
        Object.assign(row, { dist: pose.dist.toFixed(2), south: s[1].toFixed(2), north: nth[1].toFixed(2), side: Math.abs(side[0]).toFixed(2), pooh: `${(((top[1] - bot[1]) / 2) * 100).toFixed(0)}% (${(((top[1] - bot[1]) / 2) * h).toFixed(0)} px)` });
      }
    }
  }
  table.push(row);
}
notes.push(`camera: worst exit marker at ±${worst.toFixed(3)} (limit ±${lim})`);

// ---- models
let gl = 0;
for (const [id, m] of Object.entries(models)) {
  if (fs.existsSync(path.join(GAME, 'assets/models', m.file))) { gl++; if (m.status !== 'ready') warn(`model ${id}: ${m.file} is in assets/models but models.json says "${m.status}" (run tools/models-sync.mjs)`); }
  else if (m.status === 'ready') err(`model ${id}: status ready but ${m.file} is missing`);
}
notes.push(`models: ${Object.keys(models).length} in models.json, ${gl} GLBs present`);

console.log('Camera (28°, centred):');
for (const r of table) console.log(`  ${r.size.padEnd(9)} dist ${r.dist} m  south exit y ${r.south}  north edge y ${r.north}  side exit |x| ${r.side}  Pooh ${r.pooh}`);
for (const n of notes) if (VERBOSE || !/tales not written/.test(n)) console.log('  ' + n);
for (const w of warnings) console.log('WARN ' + w);
for (const e of errors) console.log('ERROR ' + e);
console.log(errors.length ? `\nFAIL: ${errors.length} errors, ${warnings.length} warnings` : `\nPASS (${warnings.length} warnings)`);
process.exit(errors.length ? 1 : 0);
