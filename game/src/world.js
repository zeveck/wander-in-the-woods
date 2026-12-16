// world.js: the Forest as data: places, their edges in each variant, who can cross what, distances along
// the links. No three.js, so tools/wander-sim.mjs and tools/data-check.mjs run the same code under node.

import { DIRS, OPP } from './util.js';

const DATA_FILES = ['places', 'links', 'friends', 'woods', 'finds', 'curiosities', 'tales', 'talk', 'camera', 'models', 'audio', 'weather'];

// Loads every data file with getJson(path) (fetch in the browser, fs in node).
export async function loadData(getJson) {
  const d = {};
  await Promise.all(DATA_FILES.map(async (n) => { d[n] = await getJson(`data/${n}.json`); }));
  d.place = {};
  await Promise.all(d.places.places.map(async (id) => { d.place[id] = await getJson(`data/places/${id}.json`); }));
  return makeWorld(d);
}

export function makeWorld(data) {
  const W = { data, place: data.place, friends: data.friends.friends, npcs: data.friends.npcs || {} };
  // link index: "place:dir" -> { to: [place, dir], kind, crossing }
  const linkAt = {};
  for (const l of data.links.links) {
    const [a, ae] = l.from, [b, be] = l.to;
    linkAt[`${a}:${ae}`] = { to: [b, be], kind: l.kind, crossing: l.crossing };
    linkAt[`${b}:${be}`] = { to: [a, ae], kind: l.kind, crossing: l.crossing };
  }
  W.linkAt = linkAt;

  // A place's variant data (or {}).
  W.variantData = (placeId, variant) => (variant && W.place[placeId]?.variants?.[variant]) || {};

  // The edge as it is in the given variant: { kind: path | woods | blocked | crossing, reason, crossing, to, dress }.
  W.edge = (placeId, dir, variant = null) => {
    const p = W.place[placeId];
    const link = linkAt[`${placeId}:${dir}`];
    let e;
    if (link) e = { kind: link.kind, crossing: link.crossing, to: link.to };
    else e = { ...(p.edges?.[dir] || { kind: 'woods' }) };
    const v = W.variantData(placeId, variant).edges?.[dir];
    if (v) e = { ...v, to: v.to ?? e.to };
    if (e.kind === 'crossing' && !e.to) e.impassable = true;
    return e;
  };

  W.homeEdge = (placeId, variant = null) => {
    const v = W.variantData(placeId, variant);
    return 'homeEdge' in v ? v.homeEdge : W.place[placeId].homeEdge ?? null;
  };

  // Can this friend take this edge? opts: { flying, asRoo, ignoreFlying }.
  W.canTake = (friendId, e, opts = {}) => {
    const f = W.friends[friendId];
    if (!e || e.kind === 'blocked' || e.impassable) return false;
    if (opts.asRoo) {
      // Roo alone: only a gap that leads to a path screen (and back), never the woods.
      return e.kind === 'crossing' && e.crossing === 'gap' && !!e.to;
    }
    if (e.kind === 'path' || e.kind === 'woods') return true;
    if (e.kind === 'crossing') {
      if (!(f.crosses || []).includes(e.crossing)) return false;
      if (f.crossesFlying && !opts.flying && !opts.ignoreFlying) return false;
      return true;
    }
    return false;
  };

  // Shortest link-steps from a place, along the links this friend can use, in the current variants.
  // variantOf(placeId) -> variant name or null.
  W.distances = (from, friendId, variantOf) => {
    const dist = { [from]: 0 }, q = [from];
    while (q.length) {
      const id = q.shift();
      for (const d of DIRS) {
        const e = W.edge(id, d, variantOf(id));
        if (!e.to || (e.kind !== 'path' && e.kind !== 'crossing')) continue;
        if (!W.canTake(friendId, e, { ignoreFlying: true })) continue;
        const nb = e.to[0];
        if (dist[nb] == null) { dist[nb] = dist[id] + 1; q.push(nb); }
      }
    }
    return dist;
  };

  W.isCrossingOnly = (placeId) => {
    const p = W.place[placeId];
    return DIRS.every((d) => { const e = W.edge(placeId, d); return e.kind !== 'woods' && e.kind !== 'path'; });
  };
  W.OPP = OPP;
  return W;
}
