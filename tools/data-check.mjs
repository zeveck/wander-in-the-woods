#!/usr/bin/env node
// data-check.mjs: checks the game's data for what exists so far. Exits 1 on any error.
//   node tools/data-check.mjs [--verbose]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from '../game/src/world.js';
import { placeLayout, exitPoint, isOpenKind, colliderPolys, HW, HD } from '../game/src/layout.js';
import { walkMask, reachable, COLS, CELL, crossingCode } from '../game/src/grid.js';
import { cameraPose, project, followOffset } from '../game/src/camera-math.js';
import { DIRS, OPP, GRID_VEC } from '../game/src/util.js';
import { resolvedOrder } from '../game/src/tales.js';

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

// ---- every mood's music and ambience is a sound the game has
{
  const files = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(GAME, 'data/audio.json'), 'utf8')).files || {}));
  for (const [id, m] of Object.entries(D.woods.moods)) {
    if (m.ambience && !files.has(`ambience/${m.ambience}.mp3`)) err(`mood ${id}: no ambience/${m.ambience}.mp3`);
    if (m.music && !files.has(`music/${m.music}.mp3`)) err(`mood ${id}: no music/${m.music}.mp3`);
  }
}

// ---- stream edges agree with neighbours (for the map)
for (const id of places) for (const d of W.place[id].streamEdges || []) {
  const g = W.place[id].grid, v = GRID_VEC[d];
  const nb = places.find((q) => W.place[q].grid[0] === g[0] + v[0] && W.place[q].grid[1] === g[1] + v[1]);
  // a stream edge facing a map neighbour it isn't joined to (the bridge's north water, under the far bank) just runs
  // off there; where the two places are joined through those edges, both must show the stream
  const joined = W.edge(id, d).to?.[0] === nb;
  if (nb && joined && !(W.place[nb].streamEdges || []).includes(OPP[d])) warn(`stream: ${id}:${d} has no matching ${nb}:${OPP[d]}`);
  else if (nb && !joined && !(W.place[nb].streamEdges || []).includes(OPP[d])) notes.push(`stream runs off: ${id}:${d} (not joined to ${nb})`);
}

// ---- finds, tales
for (const f of D.finds.finds) {
  if (!models[f.model]) err(`find ${f.id}: model ${f.model} isn't in models.json`);
  if (f.kind === 'treasure') continue; // (Christopher Robin's things: checked below)
  if (!W.place[f.place]) err(`find ${f.id}: no place ${f.place}`);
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
// lead-ins: a "speaking of which" line's afterBy names friends; a lead-in that waits for the morning is a thought
for (const [id, t] of Object.entries(D.tales.tales)) for (const [fr, li] of Object.entries(t.leadIn || {})) {
  for (const who of li.afterBy || []) if (!W.friends[who] && !W.npcs?.[who]) err(`tale ${id} lead-in (${fr}): afterBy ${who} isn't a friend`);
  if (li.afterBy && !li.by) err(`tale ${id} lead-in (${fr}): afterBy on a thought (no by)`);
  if (li.morning && li.by) err(`tale ${id} lead-in (${fr}): a morning lead-in with a visitor (they come to the door anyway)`);
}
// tale steps: places and stands exist for every friend the step is for (an '@home' place is each such friend's home,
// '@home:owl' every home Owl can have); stages exist; and the last line said at a step names where the next step is
// (its place, or who to find), so the where-next thought is never the only way to know.
const T = D.tales, stageIds = new Set(Object.keys(T.stages || {}));
const forList = (t) => (t.for === 'all' ? D.friends.playable : t.for);
const homesOf = (who) => {
  const h = new Set([W.friends[who]?.home || W.npcs?.[who]?.home].filter(Boolean));
  for (const id of places) for (const [, v] of Object.entries(W.place[id].variants || {})) if (v.homeOf?.[who]) h.add(v.homeOf[who]);
  if (who === 'owl') h.add('hundred-acre-wood');
  return [...h];
};
const placesFor = (p, fr) => (!p ? [] : p === '@home' ? [W.friends[fr].home] : p.startsWith('@home:') ? homesOf(p.slice(6)) : p.startsWith('@') ? [] : [p]);
const nameOf = (id) => W.place[id]?.name || id;
const short = (n) => n.replace(/^(The|Eeyore's|Pooh's|Piglet's|Owl's|Rabbit's|Kanga's|Christopher Robin's)\s+/, '');
const npcName = (n) => W.friends[n]?.name || W.npcs?.[n]?.name || n;
const stepsFor = (t, fr) => {
  const v = t.variants?.[fr];
  if (v?.steps) return v.steps;
  return (t.steps || []).map((s) => (v?.replace?.[s.id] ? { ...v.replace[s.id], id: s.id } : s));
};
let stepsChecked = 0, linesChecked = 0;
const stageRefs = (s) => [s.stage, ...(s.actions || []).map((a) => a.stage), ...[].concat(s.laps || []).map((l) => l?.stage), ...[].concat(s.trigger?.laps || []).map((l) => l?.stage)].filter(Boolean);
for (const [tid, t] of Object.entries(T.tales)) {
  if (t.place && !W.place[t.place]) err(`tale ${tid}: no place ${t.place}`);
  for (const fr of forList(t)) {
    if (!W.friends[fr]) { err(`tale ${tid}: for unknown friend ${fr}`); continue; }
    // (and each older version, ifStarted, as tales.js steps() builds it)
    const alts = Object.values(t.ifStarted || {}).map((alt) => {
      const av = alt.variants?.[fr], base = stepsFor(t, fr);
      return base.map((s) => (av?.replace?.[s.id] ? { ...av.replace[s.id], id: s.id } : alt.replace?.[s.id] ? { ...alt.replace[s.id], id: s.id } : s));
    });
    for (const steps of [stepsFor(t, fr), ...alts]) steps.forEach((s, i) => {
      stepsChecked++;
      const tr = s.trigger || {};
      const ps = placesFor(tr.place, fr);
      if (tr.place && !tr.place.startsWith('@') && !W.place[tr.place]) err(`tale ${tid} step ${s.id}: no place ${tr.place}`);
      for (const p of ps) {
        if (!W.place[p]) { err(`tale ${tid} step ${s.id} (${fr}): no place ${p}`); continue; }
        for (const sp of [tr.spot, ...(tr.stands || [])].filter(Boolean)) if (!(W.place[p].stands || {})[sp]) err(`tale ${tid} step ${s.id} (${fr}): no stand "${sp}" at ${p}`);
      }
      for (const st of stageRefs(s)) if (!stageIds.has(st)) err(`tale ${tid} step ${s.id}: stage "${st}" isn't in tales.json stages`);
      for (const [role, c] of Object.entries(s.cast || {})) if (c && c.at && !c.at.startsWith('@') && !W.place[c.at]) err(`tale ${tid} step ${s.id}: cast ${role} at unknown place ${c.at}`);
      // the last line names the next step's place
      const next = steps[i + 1];
      if (!next) return;
      const ntr = next.trigger || {};
      const nps = placesFor(ntr.place, fr);
      const lines = (s.say || []).map((l) => (l.for && fr in l.for ? l.for[fr] : l.line)).filter(Boolean);
      const last = lines[lines.length - 1];
      if (!last) return;
      linesChecked++;
      const go = (s.actions || []).find((a) => a.goto);
      const here = go ? go.goto : ps[0] || null;
      if (!nps.length || nps.every((p) => p === here)) {
        if (ntr.type === 'talk' && ntr.npc && !ntr.place && !last.includes(npcName(ntr.npc)) && !lines.some((l) => l.includes(npcName(ntr.npc)))) warn(`tale ${tid} step ${s.id} (${fr}): the last line doesn't say to find ${npcName(ntr.npc)}: "${last}"`);
        return;
      }
      const ok = nps.some((p) => p === here || last.includes(nameOf(p)) || last.includes(short(nameOf(p)))) || (ntr.place === '@home' && /\bhome\b/i.test(last)) || (ntr.place?.startsWith('@home') && /\{(owl)?home\}/.test(last))
        || nps.some((p) => { const m = nameOf(p).match(/^(.+)'s (House|Home)$/); return m && last.includes(m[1]) && /\b(house|home)\b/i.test(last); }) || (ntr.place?.startsWith('@home:') && last.includes(npcName(ntr.place.slice(6))));
      if (!ok) err(`tale ${tid} step ${s.id} (${fr}): the last line doesn't name ${nps.map(nameOf).join(' or ')} (next: ${next.id}): "${last}"`);
    });
  }
  for (const st of [t.done?.stage, t.stage].filter(Boolean)) if (!stageIds.has(st)) err(`tale ${tid}: stage "${st}" isn't in tales.json stages`);
}
for (const [id, st] of Object.entries(T.stages || {})) {
  if (!Array.isArray(st.ops || st)) err(`stage ${id}: no ops`);
  for (const op of st.ops || st) if (op.model && !op.model.startsWith('@') && !models[op.model]) err(`stage ${id}: model ${op.model} isn't in models.json`);
}
for (const [fr, src] of Object.entries(T.homeSources || {})) {
  for (const p of placesFor(src.place || '@home', fr)) if (W.place[p] && src.stand && !(W.place[p].stands || {})[src.stand]) err(`home source for ${fr}: no stand ${src.stand} at ${p}`);
}
// talk: speakers exist, places named in when.place exist, tales named exist, every when key is one the game knows
const TK = D.talk || {};
const TALK_WHEN = ['time', 'place', 'tale', 'first', 'weather', 'again', 'schoolbag'];
const PROP_WHEN = ['friend', 'notFriend', 'flag', 'notFlag', 'open', 'done', 'notDone', 'notBag', 'bag', 'step', 'count', 'weather', 'schoolbagFull'];
const TOY_WHEN = ['done', 'notDone', 'flag', 'weather'];
for (const l of TK.lines || []) for (const k of Object.keys(l.when || {})) if (!TALK_WHEN.includes(k)) err(`talk "${l.line.slice(0, 30)}": unknown when key "${k}"`);
for (const p of T.props || []) for (const k of Object.keys(p.when || {})) if (!PROP_WHEN.includes(k)) err(`prop ${p.model} at ${p.place}: unknown when key "${k}"`);
for (const t of T.toys || []) for (const k of Object.keys(t.when || {})) if (!TOY_WHEN.includes(k)) err(`toy at ${t.place}: unknown when key "${k}"`);
for (const l of TK.lines || []) {
  if (l.when?.place && !['home', 'away', 'woods'].includes(l.when.place) && !W.place[l.when.place]) err(`talk "${l.line.slice(0, 30)}": no place ${l.when.place}`);
  if (l.when?.tale && !T.tales[String(l.when.tale).split(':')[0]]) err(`talk "${l.line.slice(0, 30)}": no tale ${l.when.tale}`);
}
for (const p of Object.keys(TK.arrivals || {})) if (!W.place[p]) err(`talk arrivals: no place ${p}`);
notes.push(`tales: ${Object.keys(T.tales).length} tales, ${stepsChecked} friend-steps, ${linesChecked} step endings checked for the next place; ${stageIds.size} staged moments; talk ${(TK.lines || []).length} lines`);

// ---- sign texts fit their faces (Patrick Hand averages about 0.5 em a character)
const signed = [...places.flatMap((id) => (W.place[id].pieces || []).map((pc) => [id, pc])), ...(T.props || []).map((pc) => ['tale prop at ' + pc.place, pc])];
for (const [id, pc] of signed) {
  if (!pc.sign) continue;
  const face = models[pc.model]?.signFace;
  if (!face) { err(`${id}: ${pc.model} carries "${pc.sign}" but has no sign face in models.json`); continue; }
  const lines = pc.sign.split('\n'), longest = Math.max(...lines.map((l) => l.length));
  const em = Math.min(face.size[1] / lines.length / 1.15, face.size[0] / (longest * 0.5));
  if (em * (pc.scale ?? 1) < 0.008) warn(`${id}: "${pc.sign.replace(/\n/g, ' / ')}" would be ${(em * 1000).toFixed(1)} mm high on ${pc.model}`);
}

const spotFriend = (s) => { const f = D.finds.finds.find((x) => x.id === s.find); return f ? (f.needs === 'roo' ? 'roo' : f.friend) : null; };
// ---- every collider has a size: a circle its radius, a box at least one box with a width and a depth (a model with
// none has "collider": null, and is walked through)
const num = (v) => typeof v === 'number' && Number.isFinite(v);
for (const [id, m] of Object.entries(models)) {
  const c = m.collider;
  if (!c) continue;
  if (c.type === 'circle') { if (!(num(c.r) && c.r > 0)) err(`model ${id}: its circle collider has no size (r)`); }
  else if (c.type === 'box') {
    if (!c.boxes?.length) err(`model ${id}: its box collider has no size (boxes: [{ x, z, w, d }])`);
    for (const b of c.boxes || []) if (![b.x, b.z, b.w, b.d].every(num) || !(b.w > 0 && b.d > 0)) err(`model ${id}: a collider box with no size (${JSON.stringify(b)})`);
  } else err(`model ${id}: collider type "${c.type}"`);
}

// ---- layouts: every open exit, spot, start, find, stand and burrow reachable for each friend who can be there, and
// every piece with a collider solid on the grid
let layouts = 0, solid = 0;
for (const id of places) {
  for (const v of [null, ...Object.keys(W.place[id].variants || {})]) {
    const L = placeLayout(W, id, v); layouts++;
    for (const pc of L.pieces) {
      if (!pc.collider || pc.role === 'gap' || pc.collider.r < CELL * 0.71) continue;   // (a thin pole can fall between cells)
      const mids = pc.collider.boxes ? colliderPolys(pc).map((q) => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]) : [pc.at];
      for (const p of mids) {
        if (Math.abs(p[0]) > HW || Math.abs(p[1]) > HD) continue;   // (a tree just off the stage)
        solid++;
        if (!L.grid.cells[L.grid.cz(p[1]) * COLS + L.grid.cx(p[0])]) err(`${id}${v ? ` (${v})` : ''}: the ${pc.model} at ${pc.at} can be walked through`);
      }
    }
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
      // how far a point is from the nearest the friend can stand: a find is picked up from 0.35 m, a stand works from
      // 0.3 m, and up a burrow you come out 0.15 m in front of it
      const gap = (p) => { let best = 9; for (let i = 0; i < seen.length; i++) if (seen[i]) { const c = L.grid.centre(i % COLS, (i / COLS) | 0); best = Math.min(best, Math.hypot(Math.max(0, Math.abs(c[0] - p[0]) - CELL / 2), Math.max(0, Math.abs(c[1] - p[1]) - CELL / 2))); } return best; };
      const here = `${id}${v ? ` (${v})` : ''}: ${fid}`;
      for (const x of D.finds.finds) if (x.place === id && x.needs !== 'tale' && (!x.variant || x.variant === v) && (x.needs === 'roo' ? 'roo' : x.friend) === fid && gap(x.at) > 0.3) err(`${here} can't get to ${x.id} (${gap(x.at).toFixed(2)} m off)`);
      for (const [n, p] of Object.entries(L.stands)) if (gap(p) > 0.3) err(`${here} can't get to the stand "${n}" (${gap(p).toFixed(2)} m off)`);
      if (f.burrows && L.burrow && gap([L.burrow[0], L.burrow[1] + 0.15]) > 0.1) err(`${here} can't come up the burrow`);
      if (L.homeEdge && (W.place[id].homeOf || []).includes(fid) && L.start && !at(L.start)) err(`${id}: ${fid} can't walk from their start`);
    }
  }
}
// every sound cue a stage, step or toy names is a sound file the game has
{
  const cues = new Set();
  const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (typeof v.cue === 'string') cues.add(v.cue); Object.values(v).forEach(walk); } };
  walk(D.tales);
  for (const c of cues) if (!fs.existsSync(path.join(GAME, `assets/audio/sfx/${c}.mp3`))) err(`sound cue "${c}" has no assets/audio/sfx/${c}.mp3`);
}
notes.push(`walk grids: ${layouts} place layouts, every takeable exit, spot, find, stand and burrow reachable for each friend; ${solid} solid pieces`);

// ---- Christopher Robin's school-bag (Change 1): exactly 12 treasures, 3 of them in the woods; each of the nine
// on the paths is placed once, needs no knack, is on no crossing-only place, and is reachable on foot by all seven
// (and Roo) in every variant of its place; each has its found line and his line when it goes in, and its icons.
{
  const tr = D.finds.finds.filter((f) => f.kind === 'treasure');
  if (tr.length !== 12) err(`school-bag: ${tr.length} treasures, not 12`);
  if (tr.filter((f) => f.woods).length !== 3) err(`school-bag: ${tr.filter((f) => f.woods).length} woods treasures, not 3`);
  const seenPl = new Set();
  for (const f of tr) {
    if (f.friend !== 'all') err(`treasure ${f.id}: friend should be "all"`);
    if (f.needs) err(`treasure ${f.id}: needs ${f.needs} (treasures need no knack)`);
    if (!f.line || !f.given) err(`treasure ${f.id}: needs a found line and a given line`);
    for (const ic of [f.model, f.model + '-sil']) if (!fs.existsSync(path.join(GAME, 'assets/img/icons', ic + '.webp'))) err(`treasure ${f.id}: no icon ${ic}.webp`);
    if (f.woods) { if (f.place) err(`treasure ${f.id}: a woods treasure has no place`); continue; }
    if (!W.place[f.place]) { err(`treasure ${f.id}: no place ${f.place}`); continue; }
    if (seenPl.has(f.id)) err(`treasure ${f.id} placed twice`); seenPl.add(f.id);
    if (W.isCrossingOnly(f.place)) err(`treasure ${f.id}: ${f.place} is crossing-only`);
    for (const v of [null, ...Object.keys(W.place[f.place].variants || {})]) {
      const L = placeLayout(W, f.place, v);
      for (const fid of [...D.friends.playable, 'roo']) {
        const fr = W.friends[fid], crossCodes = (fr.crosses || []).map(crossingCode);
        const m = walkMask(L.grid, { radius: fr.radius, canCross: (c) => crossCodes.includes(c), flying: false });
        // (Roo hops out where Kanga is: he walks from her way in)
        const takeable = DIRS.filter((d) => W.canTake(fid === 'roo' ? 'kanga' : fid, L.edges[d], { ignoreFlying: true }));
        if (!takeable.length) { err(`treasure ${f.id}: ${fid} has no way into ${f.place}${v ? ` (${v})` : ''}`); continue; }
        const seen = reachable(m, exitPoint(takeable[0], 0.2));
        let ok = false;
        for (let r = 0; r <= 0.14 && !ok; r += 0.02) for (let a = 0; a < 12 && !ok; a++) { const x = f.at[0] + Math.cos(a / 2) * r, z = f.at[1] + Math.sin(a / 2) * r; if (seen[L.grid.cz(z) * COLS + L.grid.cx(x)]) ok = true; }
        if (!ok) err(`treasure ${f.id}: ${fid} can't walk to it at ${f.place}${v ? ` (${v})` : ''}`);
      }
    }
    // every friend can get to the place itself, from their home, in the plain variants
    for (const fid of D.friends.playable) if (W.distances(W.friends[fid].home, fid, () => null)[f.place] == null) err(`treasure ${f.id}: ${fid} can't get to ${f.place}`);
  }
  notes.push(`school-bag: ${tr.length} treasures (${tr.filter((f) => f.woods).length} in the woods), every one on the paths reachable by all seven and Roo in every variant`);
}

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

// ---- tale orders: every friend's order as the game resolves it (new game, and old-save shapes), needsDone pointing
// back along it, no two weather tales side by side, 3S only where 3 isn't, and the bonus 3S after 3
const isWx = (id) => !!T.tales[id]?.weather;
// node names in a model's GLB (its JSON chunk)
const glbNodes = {};
const nodesOf = (model) => {
  if (glbNodes[model]) return glbNodes[model];
  const f = path.join(GAME, 'assets/models', models[model]?.file || model + '.glb');
  if (!fs.existsSync(f)) return (glbNodes[model] = []);
  const b = fs.readFileSync(f), len = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + len).toString('utf8'));
  return (glbNodes[model] = (j.nodes || []).map((n) => n.name).filter(Boolean));
};
const shapes = { new: {}, '3 open': { 3: { state: 'open' } }, '3 done': { 3: { state: 'done' } }, '3 and 3S done': { 3: { state: 'done' }, '3S': { state: 'done' } } };
for (const fr of D.friends.playable) {
  for (const [shape, tales] of Object.entries(shapes)) {
    const ord = resolvedOrder(T, fr, { tales });
    if (new Set(ord).size !== ord.length) err(`order ${fr} (${shape}): a tale twice (${ord.join(' ')})`);
    for (const id of ord) {
      const t = T.tales[id];
      if (!t) { err(`order ${fr}: no tale ${id}`); continue; }
      if (t.for !== 'all' && !t.for.includes(fr)) err(`order ${fr}: tale ${id} isn't for ${fr}`);
      for (const n of t.needsDone || []) if (ord.includes(n) && ord.indexOf(n) > ord.indexOf(id)) err(`order ${fr} (${shape}): ${id} needs ${n}, which comes after it`);
    }
    ord.forEach((id, i) => { if (i && isWx(id) && isWx(ord[i - 1]) && shape === 'new') err(`order ${fr}: weather tales ${ord[i - 1]} and ${id} side by side`); });
    if (T.orders[fr].includes('3S')) {
      if (shape === 'new' && ord.includes('3')) err(`order ${fr}: tale 3 in a new game beside 3S`);
      if (shape === '3 open' && ord.includes('3S')) err(`order ${fr}: 3S while 3 is open`);
      if (shape === '3 done' && ord[ord.indexOf('3') + 1] !== '3S') err(`order ${fr}: the bonus 3S isn't straight after 3`);
    }
    if (T.tales['13']?.requiresAllDone && ord[ord.length - 1] !== '13') err(`order ${fr}: the finale isn't last`);
  }
  for (const id of ['17', '6']) if (T.orders[fr].includes('17') && T.orders[fr].indexOf('6') !== T.orders[fr].indexOf('17') + 1) err(`order ${fr}: 17 isn't directly before 6`);
}
const co = T.conflictOrder || [];
for (const id of Object.keys(T.tales)) if (!co.includes(id)) err(`conflictOrder: tale ${id} missing`);

// ---- weather.json: the cards, models, backdrops and sounds exist; the dusting allow-list; no summer left on in snow
const WX = D.weather?.snow;
if (!WX) err('weather.json: no snow');
else {
  for (const k of ['card', 'againCard', 'stillCard', 'meltCard']) if (!WX[k]) err(`weather.json: snow.${k} missing`);
  // (the set only: houses have roofs, heather and grass tufts tops; never puppets, creatures or finds)
  const okKinds = ['tree', 'set', 'undergrowth', 'house', 'ground-cover'];
  for (const k of WX.dust?.kinds || []) if (!okKinds.includes(k)) err(`weather.json: dusting kind "${k}" isn't a set kind (tree, set, undergrowth, house, ground cover)`);
  for (const [from, to] of Object.entries(WX.swap || {})) { if (!models[from]) err(`weather.json swap: no model ${from}`); if (!models[to]) err(`weather.json swap: no model ${to}`); }
  if (WX.cover?.add && !models[WX.cover.add]) err(`weather.json cover: no model ${WX.cover.add}`);
  if (WX.attach?.model && !models[WX.attach.model]) err(`weather.json attach: no model ${WX.attach.model}`);
  for (const [, card] of Object.entries(WX.backdrops || {})) if (!fs.existsSync(path.join(GAME, `assets/img/backdrop-${card}.jpg`))) err(`weather.json: no backdrop-${card}.jpg`);
  const moodsBd = new Set([...Object.values(D.woods.moods).map((m) => m.backdrop), ...places.map((id) => W.place[id].backdrop).filter(Boolean)]);
  for (const b of moodsBd) if (!WX.backdrops?.[b]) err(`weather.json: no winter card for backdrop ${b}`);
  const audioHas = (n) => fs.existsSync(path.join(GAME, `assets/audio/${n}.mp3`));
  for (const m of Object.values(WX.music || {})) if (!audioHas('music/' + m)) err(`weather.json: no music/${m}.mp3`);
  for (const a of Object.values(WX.ambience || {})) if (!audioHas('ambience/' + a)) err(`weather.json: no ambience/${a}.mp3`);
  for (const c of WX.footsteps?.crunch || []) if (!audioHas('sfx/' + c)) err(`weather.json: no sfx/${c}.mp3`);
  const SUMMER = ['bees', 'boggy-frogs', 'evening-crickets', 'birdsong-morning', 'summer-woods', 'rain', 'blustery-wind'];
  for (const a of SUMMER) if (!WX.ambience?.[a] || SUMMER.includes(WX.ambience[a])) err(`weather.json: ambience ${a} isn't replaced in snow`);
  for (const m of Object.values(D.woods.moods)) if (m.ambience && !WX.ambience?.[m.ambience]) err(`weather.json: mood ambience ${m.ambience} has no snowy entry`);
  for (const w of ['butterflies', 'rainbow', 'fireflies']) if (!WX.wonders?.off?.includes(w)) err(`weather.json: wonder ${w} left on in snow`);
  for (const l of ['bees', 'fly', 'fireflies']) if (!WX.life?.off?.includes(l)) err(`weather.json: juice life ${l} left on in snow`);
  for (const [n, v] of Object.entries(WX.npcs || {})) for (const part of v.show || []) if (!nodesOf(W.friends[n]?.model || W.npcs?.[n]?.model).includes(part)) err(`weather.json npcs.${n}: no node ${part} on its puppet`);
  notes.push('weather: snow cards, ' + Object.keys(WX.backdrops || {}).length + ' winter cards, ambience map, allow-list ' + (WX.dust?.kinds || []).join('/'));
}
// shown and hidden parts name real nodes
for (const [id, f] of Object.entries({ ...W.friends, ...(W.npcs || {}) })) {
  const nodes = nodesOf(f.model);
  for (const k of ['hide', 'snowShow', 'snowHide']) for (const part of f[k] || []) if (!nodes.includes(part)) err(`friends.json ${id}.${k}: no node ${part} on ${f.model}`);
}

// ---- triangle targets for Change 1's models (by kind, as the design sets them), with the ones accepted over target
// at the art review listed with their counts (a model that grows past its listed count fails)
const C1_TARGET = { treasure: 2000, 'school-bag': 3000, 'gold-star': 1000, drift: 1500, 'snow-clump': 1500 };
const C1_OVER = { 'log-snowy': 2688, 'cr-pencil': 2024, 'cr-string': 2280, 'cr-hanky': 2344, 'cr-marble': 2488, 'cr-boat': 2852, 'cr-copybook': 3288, 'cr-top': 3424, 'cr-ruler': 3472, 'school-bag': 4820, 'gold-star': 1084, 'signpost-snowy': 5664 };
let triChecked = 0, treasureTris = 0;
for (const [id, m] of Object.entries(models)) {
  let target = null;
  if (/^cr-/.test(id)) { target = C1_TARGET.treasure; treasureTris += m.triangles || 0; }
  else if (C1_TARGET[id]) target = C1_TARGET[id];
  else if (/-snowy$/.test(id)) { const base = models[id.replace(/-snowy$/, '')]; target = base?.triangles ? Math.round(base.triangles * 1.5) : 3000; }
  if (target == null || m.triangles == null) continue;
  triChecked++;
  const cap = Math.max(target, C1_OVER[id] || 0);
  if (m.triangles > cap) err(`model ${id}: ${m.triangles} triangles, over its target of ${cap}`);
}
if (treasureTris > 30000) err(`the twelve treasures: ${treasureTris} triangles, over 30,000`);
notes.push(`triangles: ${triChecked} Change 1 models within their targets (${Object.keys(C1_OVER).length} accepted over at the art review); treasures ${treasureTris}`);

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
