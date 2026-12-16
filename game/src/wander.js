// wander.js: getting lost and found. The rules of the design's "Getting lost and found", exactly, as pure
// code: the game calls takeExit() for every exit, and tools/wander-sim.mjs runs the same function.

import { DIRS, OPP, GRID_VEC, makeRng, hash } from './util.js';
import { woodsBasics, woodsEdge } from './woods.js';

export function newVisit({ seed, friend }) {
  return { seed, friend, rng: makeRng(hash('visit:' + seed)), woods: {}, pathEdges: {}, streak: 0, N: 0, departure: null, vec: [0, 0], fresh: 0, log: [] };
}

const add = (a, d) => [a[0] + GRID_VEC[d][0], a[1] + GRID_VEC[d][1]];

function makeWoods(W, visit, { parent, dir, departure, N, vec, back }) {
  const id = hash(`${visit.seed}|${parent}|${dir}`).toString(36);
  const entry = OPP[dir];
  const depMood = W.place[departure]?.mood;
  // (the day's weather and the shared school-bag, as the game set them on the visit: never in wander-sim's rules)
  const basics = woodsBasics(W, { id, entry, friend: visit.friend, departureMood: depMood, N, snow: !!visit.isSnow?.(), schoolbag: visit.schoolbag?.() || null });
  // never the same name as the screen you came from (or the one before it): two "Bracken Hollow"s side by side
  // read as going round in a circle. Picked from the id, so a screen is named the same whenever it's made.
  const near = [];
  for (let k = visit.woods[parent], i = 0; k && i < 2; k = k.exits[k.entry]?.type === 'woods' ? visit.woods[k.exits[k.entry].id] : null, i++) near.push(k.basics.name);
  if (near.includes(basics.name)) {
    const names = W.data.woods.moods[basics.mood].names.filter((n) => !near.includes(n));
    if (names.length) basics.name = names[hash('name:' + id) % names.length];
  }
  const scr = { id, departure, N, vec, entry, basics, exits: { [entry]: back } };
  visit.woods[id] = scr;
  return scr;
}

// p(N), from woods.json.
export function pOut(W, N) {
  const t = W.data.woods.pOut;
  return t[Math.min(N, t.length) - 1];
}

// The path screens the woods may bring you out on: within N link-steps of the departure (widening if none),
// whose side opposite the exit is a woods edge in its current variant. Returns { list, n, widened }.
export function arrivalCandidates(W, { departure, N, dir, vec, friend, variantOf }) {
  const dist = W.distances(departure, friend, variantOf);
  const arrive = OPP[dir];
  const ww = W.data.woods.weights;
  let d = vec;
  if (!d[0] && !d[1]) d = GRID_VEC[dir];
  const dg = W.place[departure].grid;
  for (let n = N; n <= N + 20; n++) {
    const list = [];
    for (const [id, k] of Object.entries(dist)) {
      if (k > n) continue;
      if (W.edge(id, arrive, variantOf(id)).kind !== 'woods') continue;
      let w;
      if (id === departure) w = ww.departure;
      else {
        const g = W.place[id].grid, o = [g[0] - dg[0], g[1] - dg[1]];
        const cos = (o[0] * d[0] + o[1] * d[1]) / (Math.hypot(...o) * Math.hypot(...d));
        const ang = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
        if (ang <= ww.forwardAngle + 1e-9) w = k === N ? ww.forwardExactN : ww.forward;
        else if (ang < ww.sidewaysAngle - 1e-9) w = ww.sideways;
        else w = ww.backwards;
      }
      list.push({ id, dist: k, w });
    }
    if (list.length) return { list, n, widened: n - N };
  }
  return { list: [], n: N, widened: -1 };
}

// Rabbit down a burrow and up another (any burrow he knows): not an exit, not a path step. From the woods it
// counts as coming back to the paths; either way the South streak starts again.
export function takeBurrow(visit, place) {
  visit.streak = 0; visit.N = 0; visit.departure = null; visit.vec = [0, 0];
  return { loc: { type: 'path', place }, arrive: null, event: 'burrow' };
}

// Take an exit. loc: { type: 'path', place } or { type: 'woods', id }. ctx: { variantOf(placeId), home (place id),
// canTake(edge) for path edges (the friend's crossings, flying, Roo) }.
// Returns { loc, arrive, event, ... } or null if the exit can't be taken.
export function takeExit(W, visit, loc, dir, ctx) {
  const homeStep = () => {
    const home = ctx.home;
    const he = W.homeEdge(home, ctx.variantOf(home));
    visit.streak = 0; visit.N = 0; visit.departure = null; visit.vec = [0, 0];
    delete visit.pathEdges[`${home}:${he}`];      // walking back out through it is a fresh step into the woods
    return { loc: { type: 'path', place: home }, arrive: he, event: 'home' };
  };
  const streakLimit = W.data.woods.streakForHome;

  if (loc.type === 'path') {
    const P = loc.place;
    const e = W.edge(P, dir, ctx.variantOf(P));
    if (e.kind === 'blocked' || e.impassable) return null;
    if (e.kind === 'path' || e.kind === 'crossing') {
      if (!(ctx.canTake ? ctx.canTake(e) : W.canTake(visit.friend, e, { ignoreFlying: true }))) return null;
      visit.streak = 0; visit.N = 0; visit.departure = null; visit.vec = [0, 0];
      return { loc: { type: 'path', place: e.to[0] }, arrive: e.to[1], event: e.kind };
    }
    // a woods edge from a path screen
    visit.streak = dir === 's' ? visit.streak + 1 : 0;
    if (visit.streak >= streakLimit) return homeStep();
    const key = `${P}:${dir}`;
    let scr = visit.woods[visit.pathEdges[key]];
    if (!scr) {
      scr = makeWoods(W, visit, { parent: `${P}#${visit.fresh++}`, dir, departure: P, N: 1, vec: [...GRID_VEC[dir]], back: { type: 'path', place: P, edge: dir } });
      visit.pathEdges[key] = scr.id;
    }
    visit.N = scr.N; visit.departure = scr.departure; visit.vec = scr.vec;
    return { loc: { type: 'woods', id: scr.id }, arrive: OPP[dir], event: 'woods', screen: scr };
  }

  // from a woods screen
  const Wd = visit.woods[loc.id];
  if (woodsEdge(Wd.basics, dir).kind === 'blocked') return null;
  visit.streak = dir === 's' ? visit.streak + 1 : 0;
  if (visit.streak >= streakLimit) return homeStep();
  const r = Wd.exits[dir];
  if (r) {
    if (r.type === 'woods') {
      const s = visit.woods[r.id];
      visit.N = s.N; visit.departure = s.departure; visit.vec = s.vec;
      return { loc: { type: 'woods', id: s.id }, arrive: OPP[dir], event: 'woods', screen: s };
    }
    visit.N = 0; visit.departure = null; visit.vec = [0, 0];
    return { loc: { type: 'path', place: r.place }, arrive: r.edge, event: 'back' };
  }
  let p = pOut(W, Wd.N);
  if (dir === 's' && (visit.streak === 1 || visit.streak === 2)) p *= W.data.woods.southStreakFactor;
  const vec = add(Wd.vec, dir);
  if (visit.rng() < p) {
    const c = arrivalCandidates(W, { departure: Wd.departure, N: Wd.N, dir, vec, friend: visit.friend, variantOf: ctx.variantOf });
    if (c.list.length) {
      const pick = visit.rng.weighted(c.list, (x) => x.w);
      const arrive = OPP[dir];
      Wd.exits[dir] = { type: 'path', place: pick.id, edge: arrive };
      visit.pathEdges[`${pick.id}:${arrive}`] = Wd.id;
      const out = { loc: { type: 'path', place: pick.id }, arrive, event: 'out', N: Wd.N, departure: Wd.departure, dist: pick.dist, widened: c.widened, candidates: c.list.length };
      if (c.widened) visit.log.push(`widened by ${c.widened} from ${Wd.departure} at N=${Wd.N}`);
      visit.N = 0; visit.departure = null; visit.vec = [0, 0];
      return out;
    }
  }
  const s = makeWoods(W, visit, { parent: Wd.id, dir, departure: Wd.departure, N: Wd.N + 1, vec, back: { type: 'woods', id: Wd.id } });
  Wd.exits[dir] = { type: 'woods', id: s.id };
  visit.N = s.N; visit.departure = s.departure; visit.vec = s.vec;
  return { loc: { type: 'woods', id: s.id }, arrive: OPP[dir], event: 'new-woods', screen: s };
}

// The open exits of a woods screen.
export function woodsOpen(visit, id) {
  const b = visit.woods[id].basics;
  return DIRS.filter((d) => woodsEdge(b, d).kind !== 'blocked');
}
