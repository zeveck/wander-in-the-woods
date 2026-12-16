// solver.js: pasted into the page (window.__game must be there). Plays the current friend's tales by following the
// where-next thought with the game's own inputs: walking (the tap path-finder) to stands, exits and friends,
// Do and Knack presses, resting in bed. Where the hint can only say "the woods" (no path from here), it walks out
// into the woods and, failing a way back, uses goTo (counted as a shortcut in the log).
//   await __solve.run({ tales: ['1'], max: 300, shots: async (name) => {} })  -> { done, log, shortcuts }
(() => {
  const g = window.__game;
  const EXIT = { n: [0, -0.98], s: [0, 0.98], e: [1.48, 0], w: [-1.48, 0] };
  const inner = { n: [0, -0.8], s: [0, 0.8], e: [1.25, 0], w: [-1.25, 0] };
  const log = [];
  let shortcuts = 0;
  const S = () => g.state();
  let pauseAt = 0, paused = null;
  async function settle() { await g.settle(); const r = await g.beats(60, pauseAt); if (r.paused) { paused = r.paused; throw new Error('PAUSED'); } return r; }
  async function walkOut(dir) {
    const before = S().place || S().woods;
    // Owl flies over what she can't walk across
    if (S().exits?.[dir]?.label === 'Fly over' && !S().flying) { g.knack(); g.step(0.6); }
    g.walkTo(...inner[dir], 8);
    // then push at the gap with the walker's own path (beyond the edge)
    const st = S();
    if (!st.transition) {
      const { G } = g.three();
      const w = G.player; w.path = [[...EXIT[dir]], [EXIT[dir][0] * 1.1, EXIT[dir][1] * 1.1]];
      g.step(2.5);
    }
    await settle();
    if ((S().place || S().woods) === before) { await g.exit(dir); await settle(); }
    return (S().place || S().woods) !== before;
  }
  const near = (p, d = 0.16) => { const st = S().position; const dx = st[0] - p[0], dz = st[1] - p[1], l = Math.hypot(dx, dz) || 1; return [p[0] + (dx / l) * d, p[1] + (dz / l) * d]; };
  async function doAt(stand, knack = false, off = 0.1) {
    const L = g.layout(); const at = L.stands[stand];
    if (!at) return false;
    if (S().flying && !knack) { g.knack(); g.step(0.6); }
    if (!S().perched) g.walkTo(...near(at, off), 10);
    if (knack) g.knack(); else g.do();
    await settle();
    return true;
  }
  async function talkTo(npc) {
    const n = g.npcs().find((x) => x.id === npc);
    if (!n) return false;
    g.walkTo(...near(n.at, 0.14), 10);
    g.do();
    await settle();
    return true;
  }
  async function goPlace(place, info) {
    for (let hop = 0; hop < 14; hop++) {
      const st = S();
      if (st.place === place) return true;
      const i = g.whereNext();
      const dir = i.place === place && i.dir ? i.dir : g.route(place);
      if (dir) { await walkOut(dir); continue; }
      // in the woods: South three times is always home, and the paths go on from there
      if (st.woods && S().exits?.s?.label) { await walkOut('s'); continue; }
      // the woods, or no path: shortcut
      shortcuts++; log.push(`shortcut to ${place}`);
      await g.goTo(place); await settle();
      return S().place === place;
    }
    return S().place === place;
  }
  async function home() {
    const { G } = g.three();
    const h = g.whereNext().place;
    return goPlace(h);
  }
  async function act() {
    const i = g.whereNext(), a = i.action || {};
    log.push(`${i.tale}:${i.step} ${a.type} ${i.place || ''}`);
    if (S().bubble) { g.do(); await settle(); return; }
    // Roo still out when the next thing is Kanga's: back in the pouch first (Knack brings him home)
    if (S().control === 'roo' && a.as !== 'roo') { g.knack(); g.step(0.6); await settle(); return; }
    if (a.type === 'morning') { await goPlace(i.place); await doAt('door', false, 0.02); return; }
    if (a.type === 'woods') { const ex = Object.entries(S().exits).find(([, e]) => e.kind === 'woods' && e.label); if (ex) await walkOut(ex[0]); else { const ex2 = Object.entries(S().exits).find(([, e]) => e.label); if (ex2) await walkOut(ex2[0]); } return; }
    if (a.type === 'away') { const ex = Object.entries(S().exits).find(([, e]) => e.label && e.kind !== 'woods') || Object.entries(S().exits).find(([, e]) => e.label); if (ex) await walkOut(ex[0]); return; }
    if (a.type === 'find') {
      if (i.place && S().place !== i.place) { await goPlace(i.place); return; }
      const f = S().findsHere.find((x) => x.id === a.find) || S().findsHere[0];
      if (!f) { shortcuts++; log.push('no find here'); return; }
      g.walkTo(...near(f.at, f.needs ? 0.3 : 0.06), 10);
      if (f.needs && f.needs !== 'think') { g.knack(); await settle(); g.step(1.5); }
      if (S().findsHere.some((x) => x.id === f.id)) { if (f.needs === 'think') { g.knack(); await settle(); } g.walkTo(...near(f.at, 0.06), 10); g.do(); }
      await settle(); return;
    }
    if (a.type === 'wait') { await home(); await doAt('door'); return; }
    // Roo on his own: from the place beside the gap, hop out, through, Do, and back to Mama
    if (a.as === 'roo' && i.place && S().place !== i.place && S().control !== 'roo') {
      const gap = ['n', 'e', 's', 'w'].map((d) => [d, g.edge(i.place, d)]).find(([, e]) => e.kind === 'crossing' && e.to);
      if (gap) {
        const [from, back] = gap[1].to;
        await goPlace(from); g.knack(); g.step(0.8); await settle();
        await walkOut(back);
        if (S().place === i.place) { await doAt(a.stand); g.knack(); g.step(0.5); await settle(); }
        return;
      }
    }
    if (i.place && i.place !== '@woods' && S().place !== i.place) { await goPlace(i.place, i); return; }
    if (a.type === 'enter' || a.type === 'visits') { const ex = Object.entries(S().exits).find(([, e]) => e.label && e.kind !== 'woods'); if (ex) { await walkOut(ex[0]); await goPlace(i.place); } return; }
    if (a.type === 'do' || a.type === 'source') { if (a.as === 'roo' && S().control !== 'roo') { g.knack(); await settle(); } await doAt(a.stand); return; }
    if (a.type === 'knack') { await doAt(a.stand, true); return; }
    if (a.type === 'talk' || a.type === 'talks') { if (!(await talkTo(a.npc))) { log.push('no ' + a.npc); shortcuts++; } return; }
    if (a.type === 'ring') {
      const t = g.tale(i.tale).step.trigger;
      for (let lap = 0; lap < t.laps; lap++) for (const s of [...t.stands, t.stands[0]]) { const at = g.layout().stands[s]; g.walkTo(at[0], at[1] + 0.05, 8); await settle(); }
      return;
    }
    shortcuts++; log.push('?? ' + JSON.stringify(i));
  }
  // pause: stop (with the stage on screen) when a staged moment has run that long, for a screenshot; run again to go on
  // A tale that opens while an earlier one in the friend's order is still unstarted (and could start: its needsDone
  // are done) is a detour, such as a lead-in taken in the middle of a weather tale: the run fails on it.
  let seen = null;
  function outOfOrder(tales, needs) {
    const now = S().tales;
    if (!tales || !seen) { seen = new Set(Object.keys(now)); return null; }
    for (const id of Object.keys(now)) {
      if (seen.has(id)) continue;
      seen.add(id);
      const i = tales.indexOf(id); if (i < 0) continue;
      const skipped = tales.slice(0, i).filter((o) => !now[o] && (needs[o] || []).every((n) => !tales.includes(n) || now[n]?.state === 'done'));
      if (skipped.length) return `tale ${id} opened before ${skipped.join(', ')}`;
    }
    return null;
  }
  async function run({ tales = null, needs = {}, max = 300, pause = 0 } = {}) {
    g.quiet(true); pauseAt = pause; paused = null;
    const want = () => (tales || Object.keys(S().tales));
    for (let k = 0; k < max; k++) {
      const st = S();
      const ooo = outOfOrder(tales, needs);
      if (ooo) { log.push('OUT OF ORDER: ' + ooo); return { done: false, error: ooo, log: log.slice(-12), shortcuts }; }
      if (want().every((id) => st.tales[id]?.state === 'done')) return { done: true, moves: k, log, shortcuts };
      try { if (st.stage || st.taleBusy || st.bubble) await settle(); else await act(); }
      catch (e) { if (e.message === 'PAUSED') return { done: false, paused, log: log.slice(-6), shortcuts }; throw e; }
    }
    return { done: false, log: log.slice(-40), shortcuts };
  }
  window.__solve = { run, act, walkOut, doAt, talkTo, goPlace, log };
})();
