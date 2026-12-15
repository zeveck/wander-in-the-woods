// tales.js: lead-ins, the tale script runner (steps with triggers, lines and actions, per-friend variants) and the
// where-next thought. G is the game's small API: friend(), fs(), say(lines, done), bagHas/give/take, card(title).

import { DIRS, DIR_NAME, fill } from './util.js';

export function makeTales(W, G) {
  const T = W.data.tales;
  const order = () => T.orders[G.friend()] || [];
  const tale = (id) => T.tales[id];
  const st = (id) => G.fs().tales[id];
  const forMe = (t) => t && (t.for === 'all' || (Array.isArray(t.for) && t.for.includes(G.friend())));
  const steps = (id) => {
    const t = tale(id), v = t.variants?.[G.friend()];
    return (t.steps || []).map((s) => (v?.replace?.[s.id] ? v.replace[s.id] : s));
  };
  const nextClosed = () => order().find((id) => tale(id) && forMe(tale(id)) && !st(id));
  const openIds = () => order().filter((id) => st(id)?.state === 'open');
  const current = () => { const fs = G.fs(); if (fs.current && st(fs.current)?.state === 'open') return fs.current; return openIds()[0] || null; };
  const leadIn = (id) => { const l = tale(id)?.leadIn; return l?.[G.friend()] || l?.default || null; };
  const partner = (id) => {
    const s = st(id), t = tale(id);
    if (s?.by && s.by !== G.friend()) return s.by;
    return (t?.partner?.fallback || []).find((f) => f !== G.friend()) || 'robin';
  };
  const vars = () => ({ you: W.friends[G.friend()].name });

  function open(id, by = null) {
    const fs = G.fs();
    if (!fs.tales[id]) fs.tales[id] = { state: 'open', step: 0, by };
    fs.current = id;
    G.saved();
  }
  function stepOf(id) { const s = st(id); return s?.state === 'open' ? steps(id)[s.step] : null; }
  function advance(id, step) {
    const s = st(id), list = steps(id);
    if (step.actions?.some((a) => a.done)) { s.state = 'done'; G.fs().current = null; G.card(tale(id).title); }
    else s.step = step.next ? list.findIndex((x) => x.id === step.next) : s.step + 1;
    if (s.step < 0 || s.step >= list.length) s.state = 'done';
    G.saved();
  }
  function run(id, step) {
    const who = (w) => (w === '@partner' ? partner(id) : w === '@you' ? G.friend() : w);
    for (const a of step.actions || []) {
      if (a.give) G.give(a.give);
      if (a.take) G.take(a.take);
      if (a.count) { const [k1, k2] = a.count.split('.'); const fs = G.fs(); if (k1 === 'poohsticks') fs.poohsticks[k2] = (fs.poohsticks[k2] || 0) + 1; }
      if (a.countIfWon && Math.random() < 0.5) G.fs().poohsticks.won++;
    }
    G.fs().current = id;
    const lines = (step.say || []).map((l) => ({ who: who(l.who), text: fill(l.line, vars()) }));
    advance(id, step);
    G.say(lines);
  }
  // Triggers
  function onEnter(place) {
    for (const id of openIds()) { const s = stepOf(id); if (s?.trigger?.type === 'enter' && s.trigger.place === place) { run(id, s); return true; } }
    // arriving before a lead-in only offers
    for (const id of order()) { const t = tale(id); if (t && !st(id) && t.place === place && t.offer && forMe(t) && !t.stub) { G.say([{ who: G.friend(), text: fill(t.offer, vars()), thought: true }]); return true; } }
    return false;
  }
  function doTarget(place, pos) {
    const stands = W.place[place]?.stands || {};
    for (const id of openIds()) {
      const s = stepOf(id);
      if (s?.trigger?.type !== 'do' || s.trigger.place !== place) continue;
      const at = stands[s.trigger.spot]; if (!at) continue;
      if (Math.hypot(at[0] - pos[0], at[1] - pos[1]) < 0.3) return { id, step: s };
    }
    return null;
  }
  function onDo(place, pos) {
    const t = doTarget(place, pos); if (!t) return false;
    if (t.step.trigger.carry && !G.bagHas(t.step.trigger.carry)) { G.say([{ who: G.friend(), text: `I need a ${t.step.trigger.carry} first.`, thought: true }]); return true; }
    run(t.id, t.step); return true;
  }
  // Where the step is: its place.
  function stepPlace(id) { const s = stepOf(id); return s?.trigger?.place || tale(id)?.place; }
  function route(from, to) {
    if (!from || from === to) return null;
    const prev = { [from]: null }, q = [from];
    while (q.length) {
      const id = q.shift();
      for (const d of DIRS) {
        const e = W.edge(id, d, G.variantOf(id));
        if (!e.to || !(e.kind === 'path' || e.kind === 'crossing') || !W.canTake(G.friend(), e, { ignoreFlying: true })) continue;
        const nb = e.to[0];
        if (!(nb in prev)) { prev[nb] = [id, d]; q.push(nb); }
      }
    }
    if (!(to in prev)) return null;
    let n = to, first = null;
    while (prev[n]) { first = prev[n][1]; n = prev[n][0]; }
    return first;
  }
  function whereNext(loc) {
    const id = current();
    let text;
    const here = loc.type === 'path' ? loc.place : null;
    let target = null;
    if (id) target = stepPlace(id);
    else { const nc = nextClosed(); if (nc) target = tale(nc).place; }
    if (!target) text = W.data.talk.thoughts.nothingOpen;
    else {
      const name = W.place[target].name;
      if (here === target) text = `${name}. This is the place, I think.`;
      else if (here) { const d = route(here, target); text = d ? `${name}. That's ${DIR_NAME[d]} from here, I think.` : `${name}. Somewhere about the Forest.`; }
      else text = `${name}.`;
      if (!id) text = 'Somebody might need me at ' + text;
    }
    if (loc.type === 'woods') text += ' ' + W.data.talk.thoughts.lostHint;
    return text;
  }
  // Who the open tales put where (the placement rule's tale part): [{ npc, place, stand }]
  function cast() {
    const out = [];
    for (const id of openIds()) {
      const t = tale(id);
      for (const [role, c] of Object.entries(t.cast || {})) out.push({ npc: role === 'partner' ? partner(id) : role, place: c.at, stand: c.stand, tale: id });
    }
    return out;
  }
  return { open, current, nextClosed, leadIn, onEnter, onDo, doTarget, whereNext, cast, partner, stepOf, openIds, tale };
}
