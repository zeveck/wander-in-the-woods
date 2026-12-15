#!/usr/bin/env node
// tale-check.mjs: proves every tale can be finished by every friend it's for, by running the game's own tale engine
// (game/src/tales.js) against a model of the Forest: places and links in their current variants, crossings, the woods
// (any place with a woods edge can be come out at; South three times always goes home), NPC placement by the rule,
// bag items, flags, parked Roo, followers, perches, screen counters and mornings.
//
// A "player" follows the where-next thought (the hint) and does what it says; the checks:
//   1. New Game to the finale, for each friend, following the hints only.
//   2. Out of order: random wandering, Do-ing, talking and resting first (many seeds), then the hints to the end.
//   3. Each tale alone, from a fresh Forest; every pair of a friend's tales open at once; all of them open at once.
//   4. Interrupted: the save is written and read back (a new engine, nothing kept in memory) every few moves.
// A tale that can't be finished, a hint that leads nowhere, or a run that goes round in circles is an error.
//   node tools/tale-check.mjs [--verbose] [--seeds N] [--friend id]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from '../game/src/world.js';
import { makeTales } from '../game/src/tales.js';
import { freshFriend, freshSave } from '../game/src/save.js';
import { DIRS, makeRng } from '../game/src/util.js';

const GAME = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'game');
const args = process.argv.slice(2);
const VERBOSE = args.includes('--verbose');
const SEEDS = Number(args[args.indexOf('--seeds') + 1]) || (args.includes('--seeds') ? 10 : 12);
const ONLY = args.includes('--friend') ? args[args.indexOf('--friend') + 1] : null;
const W = await loadData(async (p) => JSON.parse(fs.readFileSync(path.join(GAME, p), 'utf8')));
const D = W.data, T = D.tales, FR = W.friends;
const FRIENDS = D.friends.playable.filter((f) => !ONLY || f === ONLY);
const errors = [], notes = [];
const err = (m) => { errors.push(m); if (VERBOSE) console.log('ERROR ' + m); };

// ---------------------------------------------------------------- a model game
function makeGame(friend, seed, save = null) {
  const rng = makeRng(seed);
  const g = { friend, save: save || freshSave(), loc: null, log: [], said: [], moves: 0 };
  g.fs = () => (g.save.friends[friend] ||= freshFriend());
  const G = {
    friend: () => friend, fs: g.fs, save: () => g.save, saved: () => {},
    variantOf: (id) => g.fs().variants[id] || null,
    setVariant: (id, v) => { if (v) g.fs().variants[id] = v; else delete g.fs().variants[id]; },
    home: () => g.fs().home || FR[friend].home,
    random: () => rng(),
    knownFind: (id) => g.fs().finds.includes(id),
    play: (beats) => {
      for (const b of beats) {
        if (b.say) g.said.push(...b.say.map((l) => `${l.who}: ${l.text}`));
        if (b.find && !g.fs().finds.includes(b.find)) { g.fs().finds.push(b.find); }
        if (b.goto) { g.loc = { type: 'path', place: b.goto }; }
        if (b.stage && !T.stages?.[b.stage]) err(`${friend}: stage "${b.stage}" isn't in tales.json stages`);
      }
    },
  };
  g.T = makeTales(W, G);
  g.rng = rng;
  g.G = G;
  return g;
}
// reload: a fresh engine on a copy of the save (only the save survives), at the same place
function reload(g) {
  const save = JSON.parse(JSON.stringify(g.save));
  const n = makeGame(g.friend, (g.rng() * 1e9) >>> 0, save);
  n.loc = g.loc; n.moves = g.moves; n.log = g.log;
  return n;
}
const here = (g) => (g.loc?.type === 'path' ? g.loc.place : null);
const stand = (place, s) => W.place[place]?.stands?.[s];
// Can the friend walk the links from a to b (in the current variants)? Following someone closes what they can't cross.
function pathFrom(g, from, to) {
  const f = g.friend, fo = g.T.flags().follow;
  const prev = { [from]: null }, q = [from];
  while (q.length) {
    const id = q.shift(); if (id === to) break;
    for (const d of DIRS) {
      const e = W.edge(id, d, g.G.variantOf(id));
      if (!e.to || !(e.kind === 'path' || e.kind === 'crossing')) continue;
      if (!W.canTake(f, e, { ignoreFlying: true })) continue;
      if (fo && FR[fo] && !W.canTake(fo, e, { ignoreFlying: true })) continue;
      if (!(e.to[0] in prev)) { prev[e.to[0]] = id; q.push(e.to[0]); }
    }
  }
  if (!(to in prev)) return null;
  const out = []; for (let n = to; n !== from; n = prev[n]) out.unshift(n);
  return out;
}
const hasWoods = (g, id) => DIRS.some((d) => W.edge(id, d, g.G.variantOf(id)).kind === 'woods');
function enter(g, loc, as = null) {
  g.loc = loc; g.moves++;
  if (loc.type === 'path' && !g.fs().visited.includes(loc.place)) g.fs().visited.push(loc.place);
  g.T.onLeave();
  // perches: the friend is held there while that step is on
  g.T.setPerched(!!(loc.type === 'path' && g.T.perchFor(loc.place)));
  g.T.npcsAt(loc);
  g.T.onEnter(loc, as);
  g.T.setPerched(!!(g.loc?.type === 'path' && g.T.perchFor(g.loc.place)));
}
// Go to a place: along the links if we can, else out through the woods (2 woods screens) and in by its woods edge,
// else home by South three times and on from there. Returns false if the place can't be reached at all.
function goTo(g, place, as = null) {
  if (here(g) === place) return true;
  if (here(g) && g.T.perchFor(here(g))) return false;   // held up a tree: can't walk off
  if (as === 'roo') {
    // Roo alone: to the place by a gap crossing from a place Kanga can reach
    for (const d of DIRS) {
      const e = W.edge(place, d, g.G.variantOf(place));
      if (e.kind === 'crossing' && e.crossing === 'gap' && e.to) {
        if (!goTo(g, e.to[0])) continue;
        enter(g, { type: 'path', place }, 'roo');
        enter(g, { type: 'path', place: e.to[0] });  // and back to Kanga
        return 'roo';
      }
    }
    return false;
  }
  const from = here(g);
  let p = from && pathFrom(g, from, place);
  if (p) { for (const id of p) enter(g, { type: 'path', place: id }); return true; }
  // the woods: from a place with a woods edge (here, or home by South x3), come out anywhere with a woods edge
  const fo = g.T.flags().follow;
  const starts = [from, g.G.home()].filter((x) => x && hasWoods(g, x));
  if (!starts.length && !from) return false;
  const targets = W.data.places.places.filter((id) => hasWoods(g, id) && (id === place || pathFrom(g, id, place)));
  if (!targets.length || (!starts.length && from)) {
    if (!from || !hasWoods(g, from)) return false;
  }
  const tgt = targets.includes(place) ? place : targets.sort((a, b) => pathFrom(g, a, place).length - pathFrom(g, b, place).length)[0];
  if (!tgt) return false;
  if (from && !hasWoods(g, from) && from !== g.G.home()) {
    // walk to some place with a woods edge first
    const w = W.data.places.places.find((id) => hasWoods(g, id) && pathFrom(g, from, id));
    if (!w) return false;
    for (const id of pathFrom(g, from, w)) enter(g, { type: 'path', place: id });
  }
  enter(g, { type: 'woods' }); enter(g, { type: 'woods' });
  enter(g, { type: 'path', place: tgt });
  if (tgt !== place) for (const id of pathFrom(g, tgt, place)) enter(g, { type: 'path', place: id });
  if (fo && !g.T.flags().follow) {} // a follower lost on the way is the tale's business (tale 15)
  return here(g) === place;
}
function goHome(g) {
  if (here(g) === g.G.home()) return true;
  if (here(g) && g.T.perchFor(here(g))) return false;
  // South three times from any woods edge (or the paths)
  if (goTo(g, g.G.home())) return true;
  enter(g, { type: 'woods' }); enter(g, { type: 'woods' }); enter(g, { type: 'path', place: g.G.home() });
  return true;
}
function morning(g) { if (!goHome(g)) return false; g.moves++; g.fs().day++; g.T.onMorning(); return true; }
const doAt = (g, s, as = null) => { const at = stand(here(g), s); if (!at) return false; g.moves++; return g.T.onDo(here(g), at, as); };
const knackAt = (g, s) => { const at = stand(here(g), s) || [0, 0]; g.moves++; return g.T.onKnack(here(g), at); };
function talkTo(g, npc) {
  const loc = g.loc || { type: 'path', place: g.G.home() };
  const there = g.T.npcsAt(loc).some((n) => n.id === npc);
  if (!there) return false;
  g.moves++; g.T.onTalk(npc, here(g)); return true;
}
function lap(g, tr) { for (const s of [...tr.stands, tr.stands[0]]) g.T.onMove(here(g), stand(here(g), s)); g.moves++; }
function collectOne(g) {
  // the nearest unfound find of this friend that a player can just pick up (not tale-given)
  const mine = D.finds.finds.filter((f) => f.friend === g.friend && !['tale', 'balloon'].includes(f.needs) && !g.fs().finds.includes(f.id) && f.kind !== 'relation' && (!f.variant || f.variant === g.G.variantOf(f.place)));
  for (const f of mine) {
    if (!goTo(g, f.place)) continue;
    g.fs().finds.push(f.id); g.moves++; g.T.onFound(f.id); return true;
  }
  return false;
}

// One move by the hint. Returns a short description, or null if the hint can't be followed.
function followHint(g) {
  const info = g.T.whereNextInfo(g.loc || { type: 'path', place: g.G.home() });
  const a = info.action || {};
  const tid = info.tale, s = tid && g.T.stepOf(tid), tr = s?.trigger;
  const desc = `${tid || '-'}:${info.step || '-'} ${a.type || 'none'} ${info.place || ''}`;
  if (!a.type) return null;
  if (a.type === 'morning') return morning(g) ? desc : null;
  if (a.type === 'source') return goTo(g, info.place) && doAt(g, a.stand) ? desc : null;
  if (a.type === 'woods') { if (here(g) && g.T.perchFor(here(g))) return null; if (here(g) && !hasWoods(g, here(g)) && !goTo(g, W.data.places.places.find((id) => hasWoods(g, id) && pathFrom(g, here(g), id)))) return null; enter(g, { type: 'woods' }); return desc; }
  if (a.type === 'away') {
    // away from the place for a while, then back (any neighbour, or the woods)
    const nb = DIRS.map((d) => W.edge(here(g) || g.G.home(), d, g.G.variantOf(here(g)))).find((e) => e.to && W.canTake(g.friend, e, { ignoreFlying: true }) && (e.kind === 'path' || e.kind === 'crossing'));
    if (nb && here(g) === info.place) enter(g, { type: 'path', place: nb.to[0] });
    else enter(g, { type: 'woods' });
    return desc;
  }
  if (a.type === 'find') return collectOne(g) ? desc : null;
  if (a.type === 'wait') return null;
  if (!info.place && a.type !== 'talk') return null;
  if (tr?.as === 'roo') { if (!goTo(g, info.place, 'roo')) return null; }
  else if (info.place && !goTo(g, info.place)) return null;
  if (a.type === 'enter' || a.type === 'visits') {
    if (here(g) === info.place && tr?.type === 'enter' && !(tr.after)) {
      // already here: out and back in
      const nb = DIRS.map((d) => W.edge(here(g), d, g.G.variantOf(here(g)))).find((e) => e.to && W.canTake(g.friend, e, { ignoreFlying: true }) && (e.kind === 'path' || e.kind === 'crossing'));
      if (nb) { enter(g, { type: 'path', place: nb.to[0] }); enter(g, { type: 'path', place: info.place }); }
      else { enter(g, { type: 'woods' }); goTo(g, info.place); }
    }
    return desc;
  }
  if (a.type === 'do') return (tr?.as === 'roo' ? true : doAt(g, a.stand)) ? desc : null;
  if (a.type === 'knack') return knackAt(g, a.stand) ? desc : null;
  if (a.type === 'talk' || a.type === 'talks') {
    const npc = a.npc;
    if (!npc) return null;
    const p = info.place;
    if (p && p !== '@here' && p !== '@woods' && !goTo(g, p)) return null;
    // the friend may have moved on with another tale meanwhile (arriving moved the tales on): ask again
    return talkTo(g, npc) ? desc : (g.T.placement().at[npc]?.place !== here(g) ? desc + ' (moved)' : null);
  }
  if (a.type === 'ring') { lap(g, tr); return desc; }
  return null;
}
// A Roo-alone Do (tale 11 for Kanga): done inside goTo's Roo visit, so do it there
function rooDo(g, tid) {
  const s = g.T.stepOf(tid), tr = s.trigger;
  const place = g.T.resolvePlace(tr.place);
  for (const d of DIRS) {
    const e = W.edge(place, d, g.G.variantOf(place));
    if (e.kind === 'crossing' && e.crossing === 'gap' && e.to) {
      if (!goTo(g, e.to[0])) return false;
      enter(g, { type: 'path', place }, 'roo');
      g.T.onDo(place, stand(place, tr.spot), 'roo');
      enter(g, { type: 'path', place: e.to[0] });
      return true;
    }
  }
  return false;
}
const doneAll = (g, ids) => ids.every((id) => g.fs().tales[id]?.state === 'done');
const forFriend = (f) => T.orders[f].filter((id) => T.tales[id] && (T.tales[id].for === 'all' || T.tales[id].for.includes(f)));
// Follow the hints until the given tales are done. opts: { reloadEvery, max, switchCurrent }
function finish(g, ids, label, opts = {}) {
  const max = opts.max || 1500;
  let stuck = 0, lastKey = '';
  for (let i = 0; i < max; i++) {
    if (doneAll(g, ids)) return g;
    if (opts.reloadEvery && i % opts.reloadEvery === opts.reloadEvery - 1) g = reload(g);
    if (opts.switchCurrent && g.rng() < 0.3) { const open = g.T.openIds(); if (open.length) g.fs().current = open[Math.floor(g.rng() * open.length)]; }
    g.T.setPerched(!!(here(g) && g.T.perchFor(here(g))));
    const cur = g.T.current(), s = cur && g.T.stepOf(cur);
    let r;
    if (s?.trigger?.as === 'roo' && s.trigger.type === 'do') r = rooDo(g, cur) ? `${cur}:${s.id} roo-do` : null;
    else r = followHint(g);
    g.T.setPerched(!!(here(g) && g.T.perchFor(here(g))));
    g.log.push(r || 'STUCK');
    const key = JSON.stringify([g.fs().tales, g.fs().bag, g.fs().flags, g.fs().variants, g.fs().finds.length]);
    if (!r) { err(`${label}: ${g.friend} can't follow the hint "${g.T.whereNext(g.loc || { type: 'path', place: g.G.home() })}" (tale ${cur}, step ${s?.id}) at ${here(g) || 'the woods'}`); return g; }
    if (key === lastKey) { if (++stuck > 40) { err(`${label}: ${g.friend} goes round in circles at tale ${cur} step ${s?.id}: "${g.T.whereNext(g.loc)}"`); return g; } }
    else { stuck = 0; lastKey = key; }
  }
  if (!doneAll(g, ids)) err(`${label}: ${g.friend} didn't finish ${ids.filter((id) => g.fs().tales[id]?.state !== 'done').join(', ')} in ${max} moves`);
  return g;
}
function start(friend, seed) {
  const g = makeGame(friend, seed);
  g.fs().started = true;
  g.loc = { type: 'path', place: g.G.home() };
  g.T.npcsAt(g.loc);
  g.T.onMorning();
  return g;
}
// Random wandering: places, woods, Do at random stands, talks, rests.
function wander(g, n) {
  const places = W.data.places.places;
  for (let i = 0; i < n; i++) {
    const r = g.rng();
    if (r < 0.35) { const p = places[Math.floor(g.rng() * places.length)]; goTo(g, p); }
    else if (r < 0.45) { if (here(g) && !g.T.perchFor(here(g))) enter(g, { type: 'woods' }); }
    else if (r < 0.7 && here(g)) { const st = Object.keys(W.place[here(g)].stands || {}); if (st.length) doAt(g, st[Math.floor(g.rng() * st.length)]); }
    else if (r < 0.8 && here(g)) { const st = Object.keys(W.place[here(g)].stands || {}); if (st.length) knackAt(g, st[Math.floor(g.rng() * st.length)]); }
    else if (r < 0.95) { const ns = g.T.npcsAt(g.loc || { type: 'path', place: g.G.home() }); if (ns.length) talkTo(g, ns[Math.floor(g.rng() * ns.length)].id); }
    else morning(g);
  }
}

// ---------------------------------------------------------------- the checks
let runs = 0;
const t0 = Date.now();
for (const f of FRIENDS) {
  const mine = forFriend(f);
  // 1. New Game to the finale, by the hints
  {
    let g = start(f, 1);
    g = finish(g, mine, 'new game', { max: 3000 });
    runs++;
    notes.push(`${f}: new game to the finale in ${g.moves} moves, ${g.fs().day} days (${mine.length} tales)`);
    if (VERBOSE) console.log(`${f} new game: ${g.log.filter((x, i, a) => x !== a[i - 1]).slice(0, 400).join(' | ')}`);
  }
  // 2. Out of order, and interrupted
  for (let s = 0; s < SEEDS; s++) {
    let g = start(f, 1000 + s);
    wander(g, 30 + s * 5);
    g = finish(g, mine, `out of order (seed ${s})`, { max: 3000, reloadEvery: 7 + (s % 5), switchCurrent: s % 2 === 1 });
    runs++;
  }
  // 3. Each tale alone (opened straight away, from a fresh Forest), each pair, all at once
  const plain = mine.filter((id) => !T.tales[id].requiresAllDone);
  for (const id of plain) {
    let g = start(f, 7);
    for (const o of plain) if (o !== id && g.fs().tales[o]?.state === 'open') delete g.fs().tales[o];   // only this one open
    g.fs().current = null;
    for (const [p] of Object.entries(g.fs().variants)) delete g.fs().variants[p];
    g.T.open(id, T.tales[id].leadIn?.[f]?.by ?? T.tales[id].leadIn?.default?.by ?? null);
    g = finish(g, [id], `tale ${id} alone`, { max: 800 });
    runs++;
  }
  for (let i = 0; i < plain.length; i++) for (let j = i + 1; j < plain.length; j++) {
    let g = start(f, 31 + i * 17 + j);
    for (const o of Object.keys(g.fs().tales)) delete g.fs().tales[o];
    g.fs().variants = {}; g.fs().current = null;
    g.T.open(plain[i], null); g.T.open(plain[j], null);
    g = finish(g, [plain[i], plain[j]], `tales ${plain[i]} and ${plain[j]} at once`, { max: 1200, switchCurrent: true, reloadEvery: 9 });
    runs++;
  }
  {
    let g = start(f, 99);
    for (const o of Object.keys(g.fs().tales)) delete g.fs().tales[o];
    g.fs().variants = {}; g.fs().current = null;
    for (const id of plain) g.T.open(id, null);
    g = finish(g, plain, 'all open at once', { max: 4000, switchCurrent: true, reloadEvery: 11 });
    runs++;
    // and then the finale, by its lead-in
    if (doneAll(g, plain)) { morning(g); g = finish(g, mine, 'finale after all at once', { max: 400 }); }
  }
  if (!VERBOSE) process.stdout.write(`${f} ok (${((Date.now() - t0) / 1000).toFixed(1)} s)\n`);
}
for (const n of notes) console.log('  ' + n);
for (const e of [...new Set(errors)].slice(0, 60)) console.log('ERROR ' + e);
console.log(errors.length ? `\nFAIL: ${new Set(errors).size} errors in ${runs} runs` : `\nPASS: ${runs} runs (every tale for every friend it's for: new game, out of order, interrupted, alone, in pairs, all at once)`);
process.exit(errors.length ? 1 : 0);
