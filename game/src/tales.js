// tales.js: the tales as data-driven scripts. Lead-ins, offers, steps with triggers (enter, do, knack, talk, talks,
// visits, woods, found, ring, morning, auto), actions (give, take, flags, variants, stages, parking Roo, followers,
// finds, moves), the placement rule (who stands where), home sources and tale sources, nudges, toys, the current
// tale and the where-next thought. Pure (no three.js, no DOM), so tools/tale-check.mjs runs the same code in node.
//
// G is the host: friend(), fs(), save(), saved(), variantOf(place), setVariant(place, v), home(), play(beats),
// gotFind(id), knownFind(id). play(beats) runs [{ say: lines } | { stage, vars } | { goto: place } | { find: id } |
// { cue } | { card }] in order (in node: at once).

import { DIRS, DIR_NAME, fill } from './util.js';

const FRIENDS = ['pooh', 'piglet', 'eeyore', 'owl', 'rabbit', 'kanga', 'tigger'];
const NPCS = [...FRIENDS, 'roo', 'robin', 'heffalump'];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const REACH = 0.3;
// a count said in a friend's own words ("Two more Things to Try"), never as a figure
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const inWords = (n) => WORDS[n] || String(n);

// Every find a tale gives: [{ tale, friend (null: whoever plays it), find }] (for mending old saves).
export function taleFinds(T) {
  const out = [];
  const scan = (tale, friend, steps) => { for (const s of steps || []) for (const a of s.actions || []) if (a.find) out.push({ tale, friend, find: a.find }); };
  for (const [id, t] of Object.entries(T.tales || {})) {
    scan(id, null, t.steps);
    for (const [fr, v] of Object.entries(t.variants || {})) { scan(id, fr, v.steps); scan(id, fr, Object.values(v.replace || {})); }
  }
  return out;
}

// The order a friend really has, from their listed order (tales.json orders) and their save. A tale that takes
// another's place (insteadOf: Pooh's and Piglet's snowy Woozle hunt, 3S, instead of tale 3) gives the place back
// when the save already has that tale (open or done); once that one is done, it comes straight after it as a
// bonus. Everything that walks a friend's tales (tales.js, journal.js, play-tales.js, tale-check, data-check)
// reads this, never orders or for directly.
export function resolvedOrder(T, friend, f) {
  const has = f?.tales || {};
  const out = [];
  for (const id of T.orders?.[friend] || []) {
    const inst = T.tales?.[id]?.insteadOf;
    if (inst && has[inst]) {
      out.push(inst);
      if (has[inst].state === 'done' || has[id]) out.push(id);
      continue;
    }
    out.push(id);
  }
  return out;
}
// A bonus tale: one that came back after the tale it stood in for (never waited for by the finale).
export const isBonus = (T, f, id) => { const inst = T.tales?.[id]?.insteadOf; return !!(inst && f?.tales?.[inst]); };

export function makeTales(W, G) {
  const T = W.data.tales;
  const FR = W.friends;
  const listeners = {};
  const emit = (ev, ...a) => (listeners[ev] || []).forEach((f) => { try { f(...a); } catch (e) { console.error(e); } });
  const me = () => G.friend();
  const fs = () => G.fs();
  const order = () => resolvedOrder(T, me(), fs());
  const tale = (id) => T.tales[id];
  const st = (id) => fs().tales[id];
  const forMe = (t) => t && (t.for === 'all' || (Array.isArray(t.for) && t.for.includes(me())));
  const isDone = (id) => st(id)?.state === 'done';
  const nameOf = (id) => FR[id]?.name || W.npcs[id]?.name || id;
  const placeName = (p) => W.place[p]?.name || p;
  const flags = () => fs().flags || (fs().flags = {});
  // ---------------------------------------------------------------- the weather (snow is a Forest-wide state)
  const WX = () => W.data.weather?.snow || {};
  const isWeather = (id) => !!tale(id)?.weather;
  const isSnowTale = (id) => tale(id)?.weather?.kind === 'snow';
  const weather = () => fs().weather || null;
  const snowing = () => weather()?.kind === 'snow';
  const days = () => (fs().snowDays ||= {});
  // The friend's own snowy tale is done (3S, 17, or tale 3 where 3S stood in an old save): the snow comes back now and then.
  const ownSnowDone = () => order().some((id) => (isSnowTale(id) || Object.values(T.tales).some((t) => t.insteadOf === id && t.weather?.kind === 'snow')) && isDone(id));
  // A weather tale waits while another is open, while snow lies for a tale (17 through 6), on a snowy day of the
  // rhythm, and on the morning the snow melted.
  function weatherWaits(id) {
    if (!isWeather(id)) return false;
    if (openIds().some((o) => o !== id && isWeather(o))) return true;
    const w = weather(), d = fs().day || 1;
    if (w && w.until === 'tale' && w.tale !== id) return true;
    if (w && !w.tale && w.day === d) return true;
    return days().melt === d;
  }
  const openWeather = () => openIds().find(isWeather) || (weather()?.until === 'tale' ? weather().tale : null);
  // Snow from a snowy tale: until that tale (or its snowUntil) is done, then until the next morning.
  function setSnow(id) {
    const t = tale(id), alt = st(id)?.alt && t.ifStarted?.[st(id).alt];
    const until = alt ? (alt.snowUntil ?? id) : (t.snowUntil || id);
    fs().weather = { kind: 'snow', until: 'tale', tale: isDone(until) ? id : until, day: fs().day || 1 };
  }
  // Snow every fifth morning, once the friend's own snowy tale is done, unless a weather tale (or tale 12 or 13)
  // is open or next.
  function rhythmDue(d) {
    if (!ownSnowDone()) return false;
    const sd = days(), R = WX().rhythm || {};
    if (sd.from == null) { sd.from = d; return false; }
    if (d <= sd.from || (d - sd.from) % (R.every || 5)) return false;
    const nc = nextClosed();
    if (openIds().some(isWeather) || (nc && isWeather(nc))) return false;
    if ((R.skipWhile || ['12', '13']).some((x) => st(x)?.state === 'open' || nc === x)) return false;
    return true;
  }
  // The weather of a new day (only once a day: a reload, or carrying on at home, changes nothing). -> { card } | null
  function weatherMorning() {
    const f = fs(), d = f.day || 1, sd = days();
    if (sd.morning === d) return null;
    sd.morning = d;
    const w = f.weather;
    if (w && w.day !== d) {
      if (w.until === 'morning') { f.weather = null; sd.melt = d; G.saved(); emit('weather', null); return { card: WX().meltCard, melt: true }; }
      w.day = d; G.saved(); return { card: WX().stillCard, still: true };
    }
    if (!w && rhythmDue(d)) { f.weather = { kind: 'snow', until: 'morning', tale: null, day: d }; sd.last = d; G.saved(); emit('weather', 'snow'); return { card: WX().againCard, again: true }; }
    return null;
  }
  // A tale done: snow lying for it can melt on the next morning; a snowy tale starts the rhythm.
  function weatherDone(id) {
    const w = weather();
    if (w && w.until === 'tale' && w.tale === id) w.until = 'morning';
    if (isSnowTale(id) && days().from == null) days().from = fs().day || 1;
  }
  // {at_pooh} and the like: where that friend really is just now (the placement rule may have moved them)
  const vars = (extra = {}) => {
    const v = { you: nameOf(me()), home: placeName(G.home()), owlhome: placeName(npcHome('owl')) };
    for (const n of NPCS) Object.defineProperty(v, 'at_' + n, { get: () => placeName(whereIs(n) || npcHome(n)), enumerable: false });
    return Object.assign(v, extra);
  };
  const H = { visitor: null, offered: null, lastProgress: 0, here: null, linger: null };

  // ---------------------------------------------------------------- steps, places
  function steps(id) {
    const t = tale(id), v = t?.variants?.[me()];
    const alt = st(id)?.alt && t?.ifStarted?.[st(id).alt];
    const av = alt?.variants?.[me()];
    const base = av?.steps || v?.steps || t?.steps || [];
    return base.map((s) => (av?.replace?.[s.id] ? { ...av.replace[s.id], id: s.id } : alt?.replace?.[s.id] ? { ...alt.replace[s.id], id: s.id } : v?.replace?.[s.id] ? { ...v.replace[s.id], id: s.id } : s));
  }
  const stepOf = (id) => { const s = st(id); return s?.state === 'open' ? steps(id)[s.step] || null : null; };
  // The home of an NPC in this Forest: a place whose current variant says they live there, else their own.
  function npcHome(id) {
    if (id === me()) return G.home();
    if (id === 'roo') return npcHome('kanga');
    for (const pid of W.data.places.places) {
      const v = G.variantOf(pid); if (!v) continue;
      const vd = W.variantData(pid, v);
      if (vd.homeOf?.includes(id)) return pid;
    }
    return FR[id]?.home || W.npcs[id]?.home;
  }
  function resolvePlace(p) {
    if (!p) return null;
    if (p === '@home') return G.home();
    if (p.startsWith('@home:')) return npcHome(p.slice(6));
    if (p === '@here') return H.here;
    return p;
  }
  function itemOf(item, id) {
    if (Array.isArray(item)) return item.find((x) => fs().bag.includes(itemOf(x, id))) ? itemOf(item.find((x) => fs().bag.includes(itemOf(x, id))), id) : itemOf(item[0], id);
    const sub = tale(id)?.itemsFor?.[me()]?.[item];
    if (sub) return sub;
    if (item !== '@gift') return item;
    const g = tale(id)?.gifts?.[me()];
    return g?.item || T.homeSources[me()]?.item;
  }

  // ---------------------------------------------------------------- tale states
  // needsDone: ids that must be done first (ids not in this friend's order are ignored)
  const needsMet = (id, ord = order()) => (tale(id)?.needsDone || []).every((n) => !ord.includes(n) || isDone(n));
  // While a weather tale is open, or snow lies for a tale (17's snow through 6), nothing further down the order
  // opens: no lead-in, no offer on arriving, no "speaking of which". (Weather tales never stack, and 17 comes
  // directly before 6.) -> the order index nothing may open beyond, or Infinity
  function weatherCap(ord = order()) {
    let cap = Infinity;
    for (const id of ord) if (st(id)?.state === 'open' && isWeather(id)) cap = Math.min(cap, ord.indexOf(id));
    const w = weather();
    if (w?.until === 'tale' && w.tale && ord.includes(w.tale)) cap = Math.min(cap, ord.indexOf(w.tale));
    return cap;
  }
  const beyondWeather = (id, ord = order()) => ord.indexOf(id) > weatherCap(ord);
  const nextClosed = () => {
    const ord = order();
    return ord.find((id) => {
      const t = tale(id);
      if (!t || !forMe(t) || st(id) || t.stub || !needsMet(id, ord) || beyondWeather(id, ord)) return false;
      if (t.requiresAllDone) return ord.every((o) => o === id || !tale(o) || !forMe(tale(o)) || isDone(o) || isBonus(T, fs(), o));
      return true;
    }) || null;
  };
  const openIds = () => order().filter((id) => st(id)?.state === 'open');
  function current() {
    const f = fs();
    // held up a tree or in a fallen house: that tale is the one that matters
    if (H.perched && H.here) { const p = perchFor(H.here); if (p) return p.tale; }
    // shut in (the flood all round Piglet's house): the tale whose step is here
    if (H.here && W.place[H.here] && !DIRS.some((d) => W.canTake(me(), W.edge(H.here, d, G.variantOf(H.here)), { ignoreFlying: true }))) {
      const t = openIds().find((id) => resolvePlace(stepOf(id)?.trigger?.place) === H.here);
      if (t) return t;
    }
    if (f.current && st(f.current)?.state === 'open') return f.current;
    return openIds()[0] || null;
  }
  const leadIn = (id) => { const l = tale(id)?.leadIn; return l?.[me()] || l?.default || null; };
  // A tale's offer, as this friend thinks it: their own line if the tale has one (null: none for them), else the
  // default, unless the default is about them (Eeyore at home doesn't think "Eeyore is looking at himself").
  function offerOf(id) {
    const o = tale(id)?.offer;
    if (!o) return null;
    if (typeof o === 'object' && me() in o) return o[me()];
    const text = typeof o === 'string' ? o : o.default;
    if (!text) return null;
    const names = [nameOf(me()), FR[me()]?.fullName].filter(Boolean);
    return names.some((n) => new RegExp(`\\b${n}\\b`).test(text)) ? null : text;
  }
  function touch(id) { fs().current = id; H.lastProgress = 0; }

  // ---------------------------------------------------------------- the placement rule
  // Every open tale's cast (the tale's, then the current step's), the current tale first, then the fixed order.
  function priority() {
    const cur = current(), co = T.conflictOrder;
    const ids = openIds().sort((a, b) => (co.indexOf(a) + 1 || 99) - (co.indexOf(b) + 1 || 99));
    return cur ? [cur, ...ids.filter((x) => x !== cur)] : ids;
  }
  function castOf(id) {
    const t = tale(id), s = stepOf(id), out = {};
    for (const [role, c] of Object.entries(t.cast || {})) out[role] = c;
    const v = t.variants?.[me()];
    for (const [role, c] of Object.entries(v?.cast || {})) out[role] = c;
    for (const [role, c] of Object.entries(s?.cast || {})) out[role] = c;
    // a talk step at a place needs its NPC there
    const tr = s?.trigger;
    if (tr?.type === 'talk' && tr.place && !out[tr.npc]) out[tr.npc] = { at: tr.place, stand: resolvePlace(tr.place) === npcHome(tr.npc) ? (W.npcs[tr.npc]?.stand || 'door') : 'friend-a' };
    for (const k of Object.keys(out)) if (!out[k]) delete out[k];
    return out;
  }
  function partnerOf(id) {
    const s = st(id);
    if (s?.partner !== undefined) return s.partner;
    return null;
  }
  function choosePartner(id, by, claimed = new Set()) {
    const t = tale(id);
    if (!t.partner) return null;
    const ok = (f) => f && f !== me() && !(me() === 'kanga' && (f === 'roo' || f === 'kanga'));
    if (ok(by)) return by;
    return (t.partner.fallback || []).find(ok) || null;
  }
  const isNpc = (id) => id !== me() && !(me() === 'kanga' && id === 'kanga');
  // -> { npc: { place, stand, y, clip, tale, why } }, blocked: [{ tale, npc, place }]
  function placement() {
    const at = {}, blocked = [];
    const claim = (npc, c, why, taleId) => {
      if (!npc || !isNpc(npc)) return true;
      if (npc === 'roo' && me() === 'kanga' && !flags().parked) return true;
      const place = resolvePlace(c.at);
      if (at[npc]) { if (at[npc].place !== place) { blocked.push({ tale: taleId, npc, place: at[npc].place, stand: c.stand }); return false; } return true; }
      at[npc] = { place, stand: c.stand, y: c.y || 0, clip: c.clip || null, tale: taleId, why, hide: c.hide || null };
      return true;
    };
    const pk = flags().parked;
    if (pk) claim('roo', pk, 'parked', pk.tale);
    const fo = flags().follow;
    // (a follower only within one place, like Piglet round the spinney, waits there if you walk off)
    const fw = flags().followWithin;
    if (fo) claim(fo, fw && H.here !== fw ? { at: fw, stand: flags().followStand || 'follow' } : { at: '@here', stand: 'follow' }, 'following', current());
    const pri = priority();
    // a lead-in visitor stays at your door until you set off
    if (H.visitor) claim(H.visitor.by, { at: G.home(), stand: 'visitor' }, 'lead-in', H.visitor.tale);
    // the cast of the step just played stays until you walk off, before any other tale can call them away (Pooh at
    // Poohsticks Bridge, whose lead-in for tale 2 wants him at the Heffalump Trap, says it there, not off screen);
    // only that tale's own next step may move them
    const lingerOwn = H.linger && st(H.linger.id)?.state === 'open' ? castOf(H.linger.id) : {};
    if (H.linger) for (const [role, c] of Object.entries(H.linger.cast)) {
      if (lingerOwn[role]) continue;
      const npc = role === 'partner' ? partnerOf(H.linger.id) : role;
      if (npc && !at[npc]) claim(npc, c, 'lingering', null);
    }
    pri.forEach((id) => {
      const cast = castOf(id);
      for (const [role, c] of Object.entries(cast)) {
        const npc = role === 'partner' ? partnerOf(id) : role;
        if (role === 'partner' && !npc) continue;
        claim(npc, c, `tale ${id}`, id);
      }
    });
    if (H.linger) for (const [role, c] of Object.entries(H.linger.cast)) {
      const npc = role === 'partner' ? partnerOf(H.linger.id) : role;
      if (npc && !at[npc]) claim(npc, c, 'lingering', null);
    }
    // the gathering at Galleons Lap, once all seven have been there
    const sv = G.save?.();
    if (sv && FRIENDS.every((f) => sv.friends?.[f]?.tales?.['13']?.state === 'done')) {
      FRIENDS.concat('robin').forEach((n, i) => { if (!at[n] && isNpc(n)) at[n] = { place: 'enchanted-place', stand: `g-${(i % 7) + 1}`, clip: 'sit', why: 'the gathering' }; });
    }
    for (const n of NPCS) {
      if (at[n] || !isNpc(n)) continue;
      if (n === 'roo') continue;  // in the pouch, wherever Kanga is
      if (!npcHome(n)) continue;  // the Heffalump lives nowhere in particular
      // (on a snowy day, at their snowy thing: Piglet sweeping his step, Rabbit at his patch, Tigger under the beech)
      const ws = snowing() && WX().npcs?.[n]?.stand, hp = npcHome(n);
      at[n] = { place: hp, stand: ws && W.place[hp]?.stands?.[ws] ? ws : W.npcs[n]?.stand || 'door', why: 'at home', home: true, snowy: !!snowing() };
    }
    // Roo goes where Kanga goes, unless a tale has him
    if (!at.roo && me() !== 'kanga' && at.kanga) at.kanga.withRoo = true;
    return { at, blocked };
  }
  // NPCs on a screen: [{ id, stand, y, clip, why, tale, home }]
  function npcsAt(loc) {
    H.here = loc.type === 'path' ? loc.place : '@woods';
    const { at } = placement();
    const place = loc.type === 'path' ? loc.place : '@woods';
    return Object.entries(at).filter(([, a]) => a.place === place).map(([id, a]) => ({ id, ...a }));
  }
  function whereIs(npc) { H.here = H.here || null; return placement().at[npc]?.place || null; }

  // ---------------------------------------------------------------- running steps
  const sayLines = (id, lines, extra = {}) => (lines || []).map((l) => {
    let who = l.who;
    let text = l.for && me() in l.for ? l.for[me()] : l.line;
    if (snowing() && (l.snow != null || l.snowFor?.[me()] !== undefined)) text = l.snowFor && me() in l.snowFor ? l.snowFor[me()] : l.snow ?? text;
    // (a line for where you happen to be standing: "And here we are at Christopher Robin's", not "Now his house")
    if (l.here?.[H.here] != null) text = l.here[H.here];
    if (text == null) return null;
    if (who === '@npc') who = extra.npc;
    if (who === '@partner') { who = partnerOf(id); if (!who) { who = me(); if (l.alone) text = l.alone; } }
    else if (who === '@you') who = me();
    if (who === 'roo' && me() === 'kanga' && !flags().parked && !l.thought) who = 'roo';
    return { who, text: fill(text, vars({ ...(id && st(id)?.n) || {}, ...extra })), thought: !!l.thought };
  }).filter(Boolean);
  function open(id, by = null, { silent = false } = {}) {
    const f = fs();
    if (f.tales[id]) return;
    f.tales[id] = { state: 'open', step: 0, by, n: {} };
    const t = tale(id);
    // an older version, when a tale it leads to is already under way (17's Hum at Pooh Corner, where 6 is started)
    const alt = Object.keys(t.ifStarted || {}).find((k) => f.tales[k]);
    if (alt) f.tales[id].alt = alt;
    if (t.weather?.kind === 'snow') { setSnow(id); emit('weather', 'snow'); }
    f.tales[id].partner = choosePartner(id, by, new Set(Object.keys(placement().at).filter((n) => placement().at[n].tale && placement().at[n].tale !== id)));
    for (const [p, v] of Object.entries(t.weather?.variants || {})) G.setVariant(p, v);
    for (const a of t.onOpen || []) applyAction(id, a, []);
    touch(id);
    emit('open', id);
    G.saved();
    if (!silent) autoRun(id);
  }
  function autoRun(id) {
    const s = stepOf(id);
    if (s?.trigger?.type === 'auto') run(id, s);
  }
  function applyAction(id, a, beats, ctx = {}) {
    const f = fs();
    if (a.give) { const it = itemOf(a.give, id); if (!f.bag.includes(it)) f.bag.push(it); beats.push({ cue: 'bag-in' }); }
    if (a.take) { const it = itemOf(a.take, id); const i = f.bag.indexOf(it); if (i >= 0) f.bag.splice(i, 1); }
    if (a.flag) flags()[a.flag] = a.value ?? true;
    if (a.unflag) delete flags()[a.unflag];
    if (a.variant) G.setVariant(a.variant.place, a.variant.to ?? null);
    if (a.weatherEnd) { for (const p of Object.keys(tale(id).weather?.variants || {})) G.setVariant(p, (tale(id).weather.after || {})[p] ?? null); }
    if (a.home) f.home = a.home;
    if (a.follow) { flags().follow = a.follow; if (a.within) { flags().followWithin = a.within; flags().followStand = a.stand || null; } }
    if (a.unfollow) { delete flags().follow; delete flags().followWithin; delete flags().followStand; }
    if (a.park) flags().parked = { ...a.park, tale: id };
    if (a.unpark) delete flags().parked;
    if (a.stage) beats.push({ stage: a.stage, vars: { ...ctx, tale: id } });
    if (a.say) beats.push({ say: sayLines(id, a.say, ctx) });
    if (a.cue) beats.push({ cue: a.cue });
    // a tale's find is the friend's at once (saved with the step), so it's kept even if the page closes during the
    // moment that shows it; the beat only plays its chime, its flight to the journal and its line
    if (a.find) { if (!f.finds.includes(a.find)) f.finds.push(a.find); G.saved(); beats.push({ find: a.find, given: true }); }
    if (a.goto) beats.push({ goto: resolvePlace(a.goto) });
    if (a.count) { const [k1, k2] = a.count.split('.'); if (k1 === 'poohsticks') f.poohsticks[k2] = (f.poohsticks[k2] || 0) + 1; else { const s = st(id); s.n[a.count] = (s.n[a.count] || 0) + 1; } }
    if (a.countIfWon && ctx.won) f.poohsticks.won = (f.poohsticks.won || 0) + 1;
  }
  // Run a step: its actions (in order), its lines, then move on. Chained auto steps follow. Returns the beats.
  function runBeats(id, step, beats) {
    const s = st(id);
    const ctx = { won: step.actions?.some((a) => a.countIfWon) ? G.random() < 0.5 : false };
    // the step's cast stays where it is until you walk off (so they're there for what they say after it)
    H.linger = { id, cast: castOf(id) };
    touch(id);
    for (const a of step.actions || []) applyAction(id, a, beats, ctx);
    const repeat = step.repeat && (s.n[step.repeat.count] || 0) < step.repeat.n;
    const lines = repeat ? step.repeatSay : step.say;
    if (lines) beats.push({ say: sayLines(id, lines, ctx) });
    const finished = step.actions?.some((a) => a.done);
    if (finished) {
      s.state = 'done'; fs().current = null; weatherDone(id);
      beats.push({ card: tale(id).title, cue: 'tale-stamp' });
      emit('done', id);
      // what's next: the next lead-in, said by the last speaker
      const nc = nextClosed();
      const lastWho = [...beats].reverse().find((b) => b.say?.length)?.say.slice(-1)[0]?.who;
      // (a tale that ends at night, like 17 at the fire: what's next waits for the morning)
      if (tale(id).nextOnMorning) fs().restDay = fs().day || 1;
      else if (nc) leadInBeats(nc, lastWho, true, beats);
    } else if (!repeat) {
      const list = steps(id);
      s.step = step.next ? list.findIndex((x) => x.id === step.next) : s.step + 1;
      s.since = 0; s.woods = 0; s.talked = []; s.visited = []; s.ring = null;
      if (s.step < 0 || s.step >= list.length) { s.state = 'done'; fs().current = null; weatherDone(id); }
    }
    G.saved();
    const nxt = stepOf(id);
    if (!finished && (nxt?.trigger?.type === 'auto' || startsHere(id, nxt))) runBeats(id, nxt, beats);
    return beats;
  }
  // A step that opens at the place you're already standing in (an "enter" there: Christopher Robin's fire in 17,
  // when he was the last friend to ask "Warm?"): it begins at once, as if you had just walked in. (Not one that
  // wants some screens walked first, nor one whose cast another tale has elsewhere.)
  function startsHere(id, s) {
    const tr = s?.trigger;
    if (!tr || tr.type !== 'enter' || tr.after || tr.as || !H.here || H.here === '@woods') return false;
    return trigPlace(id, s) === H.here && !blockedFor(id, H.here);
  }
  function run(id, step, extraBeats = []) { G.play(runBeats(id, step, [...extraBeats])); return true; }
  // Can this friend say a lead-in's "speaking of which" line? The visitor it was written for can; so can those its
  // afterBy names (a line in the first person: "Piglet and I have been Thinking" is Pooh's); with no afterBy,
  // anyone it isn't about ("Eeyore has lost his tail" isn't Eeyore's to say, nor "Christopher Robin's going up to
  // Galleons Lap" his).
  function suitsAfter(li, who) {
    if (who === li.by) return true;
    if (li.afterBy) return li.afterBy.includes(who);
    const text = fill(li.after || li.line, vars());
    return ![nameOf(who), FR[who]?.fullName].filter(Boolean).some((n) => new RegExp(`\\b${n}\\b`).test(text));
  }
  // The lead-in for a tale as beats: weather tales wait for a morning at home; others open now.
  function leadInBeats(id, speaker, after, beats) {
    const t = tale(id), li = leadIn(id);
    if (t.weather) { beats.push({ say: [{ who: me(), text: weatherWaits(id) ? waitWeatherLine() : W.data.talk.thoughts.restForWeather, thought: true }] }); return beats; }
    if (!li) return beats;
    const by = li.by && li.by !== me() ? li.by : null;
    const here = (n) => !!n && placement().at[n]?.place === H.here;
    let who = here(by) ? by : null;
    if (after) {
      // "Speaking of which": a lead-in that is a morning thought (18's, Piglet waking up thinking of the Heffalump)
      // waits for the morning; one that is a thought (no visitor) stays a thought, whoever spoke last; one with a
      // visitor is said by the last speaker only if it suits them, else by the visitor if they're here, else it
      // waits for the morning, when the visitor comes to your door with it
      if (li.morning) return beats;
      if (by) {
        who = speaker && speaker !== me() && here(speaker) && suitsAfter(li, speaker) ? speaker : who;
        if (!who) return beats;
      }
    }
    const text = fill(after ? (li.after || ('Speaking of which: ' + li.line)) : li.line, vars());
    open(id, by, { silent: true });
    beats.push({ say: [who ? { who, text } : { who: me(), text, thought: true }] });
    const s = stepOf(id);
    if (s?.trigger?.type === 'auto' || startsHere(id, s)) runBeats(id, s, beats);
    return beats;
  }

  // ---------------------------------------------------------------- triggers
  function blockedFor(id, place) {
    // a step's cast at this place that another tale has (the step waits and says so)
    const { at } = placement();
    for (const [role, c] of Object.entries(castOf(id))) {
      const npc = role === 'partner' ? partnerOf(id) : role;
      if (!npc || !isNpc(npc) || (npc === 'roo' && me() === 'kanga' && !flags().parked)) continue;
      if (resolvePlace(c.at) !== place) continue;
      const a = at[npc];
      if (a && a.tale && a.tale !== id && a.place !== place && a.why !== 'lead-in') return { npc, place: a.place };
    }
    return null;
  }
  const waitLine = (b) => `${nameOf(b.npc)} is at ${placeName(b.place)} just now.`;
  // the weather tale that has to finish first ("Tale 17's snow first"), said in the friend's words
  function waitWeatherLine() {
    const o = openWeather();
    const tt = W.data.talk.thoughts;
    return fill(tt.weatherWaits || 'The {weather} first, I think. Then perhaps another morning.', vars({ weather: o && isSnowTale(o) || snowing() ? 'snow' : 'weather', tale: o ? tale(o).title : '' }));
  }
  function trigPlace(id, s) { return resolvePlace(s?.trigger?.place); }
  // A screen was entered. loc: { type: 'path', place } | { type: 'woods' }; as: 'roo' when Roo is alone.
  function onEnter(loc, as = null) {
    const place = loc.type === 'path' ? loc.place : null;
    H.here = place || '@woods';
    H.lastProgress++;
    const beats = [];
    // counters and carried things that change on the way
    for (const id of openIds()) {
      const s = st(id); s.since = (s.since || 0) + 1;
      if (loc.type === 'woods') s.woods = (s.woods || 0) + 1;
      for (const c of tale(id).carry || []) {
        if (c.friend && c.friend !== me()) continue;
        const it = itemOf(c.item, id);
        if (!fs().bag.includes(it)) continue;
        s.n['carry:' + it] = (s.n['carry:' + it] || 0) + 1;
        if (s.n['carry:' + it] >= c.after || (c.place && c.place === place)) {
          fs().bag.splice(fs().bag.indexOf(it), 1, c.to);
          if (c.stage) beats.push({ stage: c.stage, vars: { tale: id } });
          beats.push({ say: sayLines(id, c.say) });
        }
      }
    }
    G.saved();
    const ids = priority();
    for (const id of ids) {
      const s = stepOf(id), tr = s?.trigger; if (!tr) continue;
      if (tr.as && tr.as !== as) continue;
      if (!tr.as && as === 'roo') continue;
      if (tr.type === 'enter' && trigPlace(id, s) === place) {
        const b = blockedFor(id, place); if (b) { beats.push({ say: [{ who: me(), text: waitLine(b), thought: true }] }); break; }
        if (tr.after && (st(id).since || 0) <= tr.after) { if (s.early) beats.push({ say: sayLines(id, s.early) }); touch(id); break; }
        run(id, s, beats); return true;
      }
      if (tr.type === 'woods') {
        const n = st(id).woods || 0;
        if ((loc.type === 'woods' && n >= tr.n) || (loc.type === 'path' && tr.orPath && st(id).since > 0)) { run(id, s, beats); return true; }
      }
      if (tr.type === 'visits' && place && tr.places.includes(place)) {
        const sv = st(id); sv.visited ||= [];
        if (!sv.visited.includes(place)) {
          sv.visited.push(place); touch(id);
          const lines = tr.lines?.[place];
          if (sv.visited.length >= (tr.n || tr.places.length)) { run(id, s, [...beats, ...(lines ? [{ say: sayLines(id, lines) }] : [])]); return true; }
          if (lines) beats.push({ say: sayLines(id, [...lines, ...(s.progress ? [{ who: '@you', line: s.progress, thought: true }] : [])]) });
          G.saved(); break;
        }
      }
    }
    // arriving before a lead-in only offers
    let offered = false;
    if (!beats.length && place) {
      for (const id of order()) {
        const t = tale(id);
        if (!t || st(id) || !forMe(t) || t.stub || (t.place !== place) || !needsMet(id) || fs().restDay === (fs().day || 1)) continue;
        if (beyondWeather(id)) break;
        if (t.weather || t.requiresAllDone) { if (t.notYet) beats.push({ say: [{ who: me(), text: fill(t.notYet, vars({})), thought: true }] }); break; }
        const offer = offerOf(id);
        if (offer) { H.offered = { id, place }; beats.push({ say: [{ who: me(), text: fill(offer, vars()), thought: true }] }); offered = true; }
        break;
      }
    }
    // only an offer: the host's own arrival line (a homecoming) goes first
    if (beats.length) { G.play(beats); return offered && beats.length === 1 ? 'offer' : true; }
    return false;
  }
  // When the friend leaves a screen
  function onLeave() { H.offered = null; H.linger = null; if (H.visitor) H.visitor = null; }
  const standAt = (place, spot) => W.place[place]?.stands?.[spot];
  // What Do would do here: { kind, label, id?, step?, source? } or null.
  function doTarget(place, pos, as = null) {
    if (!place) return null;
    for (const id of priority()) {
      const s = stepOf(id), tr = s?.trigger;
      if (!tr || (tr.type !== 'do') || trigPlace(id, s) !== place) continue;
      if ((tr.as || null) !== as) continue;
      if (s.perch && H.perched) return { kind: 'step', id, step: s, label: s.label || tr.label || 'Do' };
      const at = standAt(place, tr.spot); if (!at) continue;
      if (dist(at, pos) < (tr.reach || REACH)) return { kind: 'step', id, step: s, label: s.label || tr.label || 'Do' };
    }
    if (as) return null;
    // tale sources and home sources, when an open step needs their thing
    for (const src of sources()) if (src.place === place && dist(standAt(place, src.stand) || [9, 9], pos) < REACH) return { kind: 'source', source: src, label: src.label };
    // nudges (a Do that says why not yet)
    for (const id of openIds()) for (const n of tale(id).nudges || []) {
      if ((n.friend && n.friend !== me()) || resolvePlace(n.place) !== place) continue;
      if (n.step && stepOf(id)?.id !== n.step) continue;
      if (dist(standAt(place, n.stand) || [9, 9], pos) < REACH) return { kind: 'nudge', id, nudge: n, label: n.label || 'Look' };
    }
    for (const t of toys()) if (!t.knack && t.place === place && dist(standAt(place, t.stand) || [9, 9], pos) < REACH) return { kind: 'toy', toy: t, label: t.label };
    if (H.offered && H.offered.place === place) return { kind: 'offer', id: H.offered.id, label: 'Find out' };
    return null;
  }
  // (fix-look) every stand a Do works at here now, for taps and their glints: [{ at, kind, label, spot }]
  function doSpots(place, as = null) {
    const out = [];
    if (!place) return out;
    for (const id of priority()) {
      const s = stepOf(id), tr = s?.trigger;
      if (!tr || tr.type !== 'do' || trigPlace(id, s) !== place || (tr.as || null) !== as) continue;
      const at = standAt(place, tr.spot); if (at) out.push({ at, kind: 'step', label: s.label || tr.label || 'Do', spot: tr.spot });
    }
    if (as) return out;
    for (const src of sources()) if (src.place === place) { const at = standAt(place, src.stand); if (at) out.push({ at, kind: 'source', label: src.label, spot: src.stand }); }
    for (const t of toys()) if (!t.knack && t.place === place) { const at = standAt(place, t.stand); if (at) out.push({ at, kind: 'toy', label: t.label, spot: t.stand }); }
    return out;
  }
  function need(id, s, item) {
    const it = T.items[item] || {};
    const isGift = [].concat(s.trigger.carry).includes('@gift');
    const text = isGift ? (T.homeSources[me()]?.need || 'Something of my own, from home, first.') : (it.need || `I need ${it.name ? 'the ' + it.name.toLowerCase() : 'something'} first.`);
    return [{ who: me(), text: fill(text, vars()), thought: true }];
  }
  function onDo(place, pos, as = null) {
    const t = doTarget(place, pos, as); if (!t) return false;
    if (t.kind === 'step') {
      const tr = t.step.trigger;
      const b = blockedFor(t.id, place); if (b) { G.play([{ say: [{ who: me(), text: waitLine(b), thought: true }] }]); return true; }
      if (tr.carry) { const it = itemOf(tr.carry, t.id); if (!fs().bag.includes(it)) { G.play([{ say: need(t.id, t.step, it) }]); touch(t.id); return true; } }
      return run(t.id, t.step);
    }
    if (t.kind === 'source') {
      const src = t.source;
      fs().bag.push(src.item); touch(src.tale); G.saved();
      G.play([{ cue: src.cue || 'bag-in' }, ...(src.stage ? [{ stage: src.stage }] : []), { say: [{ who: me(), text: fill(src.line || `${T.items[src.item]?.name || src.item}. Just the thing.`, vars()), thought: !src.said }] }]);
      return true;
    }
    if (t.kind === 'nudge') { touch(t.id); G.play([{ say: sayLines(t.id, t.nudge.say || [{ who: '@you', line: t.nudge.line, thought: true }]) }]); return true; }
    if (t.kind === 'toy') { playToy(t.toy); return true; }
    if (t.kind === 'offer') return takeOffer(t.id);
    return false;
  }
  function takeOffer(id, npc = null) {
    H.offered = null;
    const li = leadIn(id);
    const by = npc || (li?.by && li.by !== me() && placement().at[li.by]?.place === H.here ? li.by : null);
    open(id, by, { silent: true });
    const beats = [];
    const line = tale(id).taken || li?.line;
    if (line) beats.push({ say: [by ? { who: by, text: fill(line, vars()) } : { who: me(), text: fill(line, vars()), thought: true }] });
    const s = stepOf(id);
    if (s?.trigger?.type === 'auto' || (s?.trigger?.type === 'enter' && trigPlace(id, s) === H.here && !s.trigger.after)) runBeats(id, s, beats);
    G.play(beats);
    return true;
  }
  // The sources that are live now: [{ place, stand, item, label, line, tale }]
  function sources() {
    const out = [], bag = fs().bag;
    for (const id of openIds()) {
      const s = stepOf(id), carry = s?.trigger?.carry;
      const list = carry ? (Array.isArray(carry) ? carry : [carry]) : [];
      if (list.some((x) => bag.includes(itemOf(x, id)))) continue;
      const needs = new Set(list.map((x) => itemOf(x, id)));
      for (const it of needs) {
        if (!it || bag.includes(it)) continue;
        const g = tale(id).gifts?.[me()], hs = T.homeSources[me()];
        if (list.includes('@gift') && it === itemOf('@gift', id)) {
          const src = g || hs;
          out.push({ place: resolvePlace(src.place || hs.place), stand: src.stand || hs.stand, item: it, label: src.label || hs.label, line: src.line || hs.line, tale: id });
        }
        for (const src of tale(id).sources || []) if (src.item === it && (!src.friend || src.friend === me())) out.push({ ...src, place: resolvePlace(src.place), tale: id });
      }
    }
    return out;
  }
  function toys() {
    // (a friend's snowy moment plays once a day, and only with that friend there; then Do talks to them)
    const today = days().toys?.day === (fs().day || 1) ? days().toys.ids : [];
    const { at } = (T.toys || []).some((t) => t.npc) ? placement() : { at: {} };
    return (T.toys || []).map((t, i) => ({ ...t, _i: i })).filter((t) => (!t.npc || (at[t.npc]?.place === resolvePlace(t.place) && !today.includes(t._i) && t.npc !== me())) && (!t.notFriend || t.notFriend !== me()) && (!t.friend || t.friend === me()) && (!t.when?.done || isDone(t.when.done)) && (!t.when?.notDone || !isDone(t.when.notDone)) && (!t.when?.flag || flags()[t.when.flag]) && (t.when?.weather === undefined || (t.when.weather === 'snow') === snowing())).map((t) => ({ ...t, place: resolvePlace(t.place) }));
  }
  function playToy(t) {
    const beats = [];
    if (t.npc) { const d = fs().day || 1, sd = days(); if (sd.toys?.day !== d) sd.toys = { day: d, ids: [] }; sd.toys.ids.push(t._i); G.saved(); }
    if (t.stage) beats.push({ stage: t.stage });
    if (t.find && !G.knownFind(t.find)) { fs().finds.push(t.find); G.saved(); beats.push({ find: t.find, given: true }); }
    if (t.say) beats.push({ say: sayLines(null, t.say) });
    G.play(beats);
  }
  // Knack at a spot (or while perched). Returns true if a tale used it.
  function onKnack(place, pos, as = null) {
    for (const id of priority()) {
      const s = stepOf(id), tr = s?.trigger;
      if (tr?.type !== 'knack' || trigPlace(id, s) !== place || (tr.as || null) !== as) continue;
      const at = standAt(place, tr.spot);
      if (!(s.perch && H.perched) && (!at || dist(at, pos) > (tr.reach || 0.45))) continue;
      const b = blockedFor(id, place); if (b) { G.play([{ say: [{ who: me(), text: waitLine(b), thought: true }] }]); return true; }
      if (tr.carry) { const it = itemOf(tr.carry, id); if (!fs().bag.includes(it)) { G.play([{ say: need(id, s, it) }]); return true; } }
      return run(id, s);
    }
    // perched: the step says what the knack does up there
    const p = perchFor(place);
    if (p && H.perched && p.knackSay) { G.play([{ say: sayLines(p.tale, p.knackSay) }]); return true; }
    for (const t of toys()) if (t.knack && t.place === place && dist(standAt(place, t.stand) || [9, 9], pos) < 0.45) { playToy(t); return true; }
    const pk = flags().parked;
    if (me() === 'kanga' && pk && !as) { G.play([{ say: sayLines(pk.tale, pk.peek ? [{ who: '@you', line: pk.peek }] : [{ who: '@you', line: `Roo is at ${placeName(pk.at)} just now.`, thought: true }]) }]); return true; }
    return false;
  }
  // Talking to an NPC: a tale's talk step, a "talks" count, an offer, or nothing (the host picks a talk line).
  function onTalk(npc, place) {
    for (const id of priority()) {
      const s = stepOf(id), tr = s?.trigger; if (!tr) continue;
      // the friend the step names, or anyone in that step's cast standing with them
      const withThem = Object.keys(castOf(id)).includes(npc) && placement().at[npc]?.place === placement().at[tr.npc]?.place;
      if (tr.type === 'talk' && (tr.npc === npc || withThem) && (!tr.place || trigPlace(id, s) === place)) {
        if (tr.carry) { const it = itemOf(tr.carry, id); if (!fs().bag.includes(it)) { G.play([{ say: need(id, s, it) }]); return true; } }
        return run(id, s);
      }
      if (tr.type === 'talks' && (!tr.npcs || tr.npcs.includes(npc))) {
        const sv = st(id); sv.talked ||= [];
        if (!sv.talked.includes(npc)) {
          sv.talked.push(npc); touch(id); G.saved();
          const line = tr.lines?.[npc] || tr.lines?.default;
          if (sv.talked.length >= tr.n) return run(id, s, line ? [{ say: sayLines(id, line, { npc }) }] : []);
          G.play([{ say: sayLines(id, [...(line || []), ...(s.progress ? [{ who: '@you', line: s.progress, thought: true }] : [])], { npc, left: inWords(tr.n - sv.talked.length) }) }]);
          return true;
        }
      }
    }
    // a tale this NPC is waiting in: their line for that step
    const a = placement().at[npc];
    if (a?.tale && stepOf(a.tale)?.npcSay?.[npc]) { touch(a.tale); G.play([{ say: sayLines(a.tale, stepOf(a.tale).npcSay[npc]) }]); return true; }
    if (H.offered && H.offered.place === place) {
      const t = tale(H.offered.id), li = leadIn(H.offered.id);
      if (li?.by === npc || Object.keys(t.cast || {}).includes(npc)) return takeOffer(H.offered.id, npc);
    }
    return false;
  }
  // Does an open step want a word with this friend (a talk step for them, or a "talks" count they're not in yet)?
  // Then talking to them wins over a screen's offer or their own snowy moment.
  function wantsTalk(npc) {
    for (const id of priority()) {
      const tr = stepOf(id)?.trigger; if (!tr) continue;
      if (tr.type === 'talk' && tr.npc === npc) return true;
      if (tr.type === 'talks' && (!tr.npcs || tr.npcs.includes(npc)) && !(st(id).talked || []).includes(npc)) return true;
    }
    return false;
  }
  // A find was collected (for "found" triggers).
  function onFound(findId) {
    for (const id of priority()) {
      const s = stepOf(id), tr = s?.trigger;
      if (tr?.type !== 'found') continue;
      const f = W.data.finds.finds.find((x) => x.id === findId);
      if (!f || (tr.friend && f.friend !== tr.friend)) continue;
      const n = fs().finds.filter((x) => { const d = W.data.finds.finds.find((y) => y.id === x); return d && d.friend === me() && !(tr.exclude || []).includes(x); }).length;
      if (n >= tr.n) return run(id, s);
      if (s.progress) G.play([{ say: sayLines(id, [{ who: '@you', line: s.progress, thought: true }], { left: inWords(tr.n - n) }) }]);
    }
    return false;
  }
  // Moving about (for "ring" triggers: the stumps round the spinney).
  function onMove(place, pos) {
    for (const id of openIds()) {
      const s = stepOf(id), tr = s?.trigger;
      if (tr?.type !== 'ring' || trigPlace(id, s) !== place) continue;
      const stands = tr.stands.map((n) => standAt(place, n));
      const k = stands.findIndex((p) => p && dist(p, pos) < (tr.reach || 0.32));
      if (k < 0) continue;
      const sv = st(id); sv.ring ||= { last: null, dir: 0, passed: 0, laps: 0 };
      const r = sv.ring;
      if (r.last === k) continue;
      const N = stands.length;
      if (r.last == null) { r.last = k; G.saved(); continue; }
      const step = ((k - r.last) % N + N) % N;
      const d = step === 1 ? 1 : step === N - 1 ? -1 : 0;
      r.last = k;
      if (!d) { G.saved(); continue; }
      if (r.dir && d !== r.dir) { r.dir = d; r.passed = 1; } else { r.dir = d; r.passed++; }
      touch(id);
      if (r.passed >= N) {
        r.passed = 0; r.laps++;
        G.saved();
        if (r.laps >= tr.laps) return run(id, s);
        const lap = (s.laps || [])[r.laps - 1];
        const lb = [];
        for (const a of lap?.actions || []) applyAction(id, a, lb, { lap: r.laps });
        G.saved();
        G.play([...lb, ...(lap?.stage ? [{ stage: lap.stage, vars: { lap: r.laps, tale: id } }] : []), { say: sayLines(id, lap?.say || []) }]);
        return true;
      }
      G.saved();
      const left = N - r.passed;
      G.play([{ say: [{ who: me(), text: left === 1 ? 'One stump to go.' : `${['', 'One', 'Two', 'Three', 'Four'][left]} stumps to go.`, thought: true }] }]);
      return true;
    }
    return false;
  }
  // A morning at home: the weather tale, or the next lead-in. Returns { card?, visitor? } and plays the beats.
  function onMorning() {
    const beats = [];
    H.visitor = null; H.linger = null;
    const wx = weatherMorning();
    const wxBeats = wx?.card ? [{ card: wx.card, sub: '' }] : [];
    for (const id of priority()) { const s = stepOf(id); if (s?.trigger?.type === 'morning') { run(id, s, wxBeats); return { weather: wx }; } }
    const nc = nextClosed();
    if (!nc || (isWeather(nc) && weatherWaits(nc))) { if (wxBeats.length) G.play(wxBeats); return { weather: wx }; }
    const t = tale(nc), li = leadIn(nc);
    if (t.weather) {
      open(nc, li?.by && li.by !== me() ? li.by : null, { silent: true });
      if (li?.by && li.by !== me()) H.visitor = { by: li.by, tale: nc };
      const card = t.weather.cards?.[me()] || t.weather.card;
      beats.push({ card, sub: '' });
      if (li) beats.push({ say: [li.by && li.by !== me() ? { who: li.by, text: fill(li.line, vars()) } : { who: me(), text: fill(li.line, vars()), thought: true }] });
      const s = stepOf(nc);
      if (s?.trigger?.type === 'auto' || startsHere(nc, s)) runBeats(nc, s, beats);
      G.play(beats);
      return { card };
    }
    if (!li) { if (wxBeats.length) G.play(wxBeats); return { weather: wx }; }
    const by = li.by && li.by !== me() ? li.by : null;
    open(nc, by, { silent: true });
    if (by) H.visitor = { by, tale: nc };
    const text = snowing() && li.snow ? li.snow : li.line;
    const beats2 = [...wxBeats, { say: [by ? { who: by, text: fill(text, vars()) } : { who: me(), text: fill(text, vars()), thought: true }] }];
    const s = stepOf(nc);
    if (s?.trigger?.type === 'auto' || startsHere(nc, s)) runBeats(nc, s, beats2);
    G.play(beats2);
    return { visitor: by, weather: wx };
  }
  // Perching: a step that holds the friend up a tree or in a fallen house (no walking; Do and Knack still work).
  function perchFor(place) {
    for (const id of openIds()) { const s = stepOf(id); if (s?.perch && resolvePlace(s.perch.place) === place) return { ...s.perch, tale: id, knackSay: s.perch.knackSay }; }
    return null;
  }

  // ---------------------------------------------------------------- where next
  function route(from, to) {
    if (!from || from === to || !W.place[from]) return null;
    const prev = { [from]: null }, q = [from];
    const who = me();
    while (q.length) {
      const id = q.shift();
      for (const d of DIRS) {
        const e = W.edge(id, d, G.variantOf(id));
        if (!e.to || !(e.kind === 'path' || e.kind === 'crossing') || !W.canTake(who, e, { ignoreFlying: true })) continue;
        const nb = e.to[0];
        if (!(nb in prev)) { prev[nb] = [id, d]; q.push(nb); }
      }
    }
    if (!(to in prev)) return null;
    let n = to, first = null;
    while (prev[n]) { first = prev[n][1]; n = prev[n][0]; }
    return first;
  }
  const near = (from, places) => {
    if (!places.length) return null;
    if (!from || !W.place[from]) return places[0];
    const d = W.distances(from, me(), G.variantOf);
    return [...places].sort((a, b) => (d[a] ?? 99) - (d[b] ?? 99))[0];
  };
  // -> { tale, step, place, action: { type, stand?, npc?, as? }, text, waiting }
  // (the school-bag's line comes second, after a tale's, when a tale or a morning is what's next)
  const pocketAfter = () => fs().pocket?.length && W.data.talk.thoughts.schoolbagNext && !current() && !!nextClosed();
  function whereNextInfo(loc) {
    const here = loc?.type === 'path' ? loc.place : null;
    H.here = here || '@woods';
    const id = current();
    let place = null, action = null, text = null, waiting = false;
    if (id) {
      const s = stepOf(id), tr = s.trigger, sv = st(id);
      place = trigPlace(id, s);
      action = { type: tr.type, stand: tr.spot, npc: tr.npc, as: tr.as || null };
      const carryList = tr.carry ? (Array.isArray(tr.carry) ? tr.carry : [tr.carry]) : [];
      const has = carryList.some((x) => fs().bag.includes(itemOf(x, id)));
      const carry = carryList.length && !has ? itemOf(carryList[carryList.length - 1], id) : null;
      const src = carry ? sources().find((x) => x.tale === id) : null;
      const b = place && blockedFor(id, place);
      if (src) { place = src.place; action = { type: 'source', stand: src.stand, item: src.item }; text = s.hintNeed || (carryList.includes('@gift') ? T.homeSources[me()]?.need : T.items[carry]?.need) || null; if (text) text = fill(text, vars()); }
      else if (b) { waiting = true; text = waitLine(b); place = b.place; action = { type: 'wait' }; }
      else if (tr.type === 'talk') {
        place = place || whereIs(tr.npc);
        if (place === '@woods' || place === H.here && here === null) { place = null; text = text || fill(s.hint || '{who} is here somewhere.', vars({ who: nameOf(tr.npc) })); }
        // a hint that names their home, when the placement rule has them somewhere else: name where they are
        else if (s.hint && place && place !== npcHome(tr.npc)) { const hn = placeName(npcHome(tr.npc)); text = fill(s.hint, vars()).split(hn).join(placeName(place)); }
      }
      else if (tr.type === 'talks') {
        const told = sv.talked || [];
        const { at } = placement();
        const left0 = (tr.npcs || NPCS).filter((n) => !told.includes(n) && at[n] && at[n].place !== '@woods' && at[n].place !== '@here' && isNpc(n));
        const left = left0.some((n) => at[n].home) ? left0.filter((n) => at[n].home) : left0;   // friends at home stay put
        const pl = near(here || G.home(), left.map((n) => at[n].place));
        const who = left.find((n) => at[n].place === pl);
        place = pl; action = { type: 'talk', npc: who };
        text = who ? fill(s.hint || '{who}, at {place}.', vars({ who: nameOf(who), place: placeName(pl), left: String(tr.n - told.length) })) : null;
      } else if (tr.type === 'visits') {
        const left = tr.places.filter((p) => !(sv.visited || []).includes(p));
        place = near(here || G.home(), left); action = { type: 'enter' };
        text = fill(s.hint || 'Somewhere I haven\'t asked yet: {list}.', vars({ list: left.map(placeName).join(', ') }));
      } else if (tr.type === 'woods') { place = null; action = { type: 'woods' }; text = s.hint || 'Into the woods. Any woods.'; }
      else if (tr.type === 'morning') { place = G.home(); action = { type: 'morning' }; text = W.data.talk.thoughts.restForWeather; waiting = true; }
      else if (tr.type === 'enter' && tr.after && (sv.since || 0) <= tr.after && place) {
        waiting = true; action = { type: 'away', n: tr.after - (sv.since || 0) + 1 };
        text = (s.wait ? fill(s.wait, vars()) + ' ' : '') + `(${tr.after - (sv.since || 0) + (here === place ? 1 : 0)} more ${tr.after - (sv.since || 0) === 1 ? 'place' : 'places'}.)`;
      } else if (tr.type === 'found') {
        // the nearest find of theirs still lying about (one a friend can just go and get)
        const who = tr.friend || me();
        const left = W.data.finds.finds.filter((f) => f.friend === who && f.kind !== 'relation' && !['tale', 'balloon'].includes(f.needs) && !(tr.exclude || []).includes(f.id) && !fs().finds.includes(f.id) && (!f.variant || f.variant === G.variantOf(f.place)));
        const pl = near(here || G.home(), [...new Set(left.map((f) => f.place))].filter((p) => W.distances(here || G.home(), me(), G.variantOf)[p] != null));
        action = { type: 'find', find: left.find((f) => f.place === pl)?.id || null };
        text = s.hint ? fill(s.hint, vars()) : null; place = pl || s.hintPlace || null; waiting = !pl;
      }
      if (!text) text = s.hint ? fill(s.hint, vars()) : null;
      if (s.wait && !text) { text = fill(s.wait, vars()); }
      if (place && !waiting) {
        const name = placeName(place);
        // (fix-look) at the place: name the thing to do it at (place data standNames), else only when nothing else is said
        const sn = action?.stand && W.place[place]?.standNames?.[action.stand];
        const way = here === place ? (sn ? fill(sn, vars()) : text ? '' : 'This is the place, I think.') : here ? (route(here, place) ? `That's ${DIR_NAME[route(here, place)]} from here, I think.` : 'Somewhere about the Forest.') : '';
        text = here === place && sn ? `${text ? text + ' ' : ''}${way}`.trim() : `${text ? text + ' ' : ''}${text?.includes(name) ? '' : name + '. '}${way}`.trim();
      }
    } else {
      const nc = nextClosed();
      // Christopher Robin's things in your pocket: to his house (never instead of a tale; after a lead-in's line)
      const pocket = fs().pocket?.length && W.data.talk.thoughts.schoolbagNext;
      if (pocket && !nc) { text = pocket; place = 'christopher-robins'; action = { type: 'schoolbag' }; }
      else
      if (nc && tale(nc).weather) { text = weatherWaits(nc) && openWeather() ? waitWeatherLine() : W.data.talk.thoughts.restForWeather; place = G.home(); action = { type: 'morning' }; waiting = true; }
      else if (nc && fs().restDay === (fs().day || 1)) { text = W.data.talk.thoughts.restTonight || W.data.talk.thoughts.morningNext; place = G.home(); action = { type: 'morning' }; waiting = true; }
      else if (nc) { text = W.data.talk.thoughts.morningNext || 'Perhaps I\'ll go home and have a rest, and see what the morning brings.'; place = G.home(); action = { type: 'morning' }; waiting = true; }
      else {
        const unseen = W.data.places.places.filter((p) => !fs().visited.includes(p));
        // only the woods ones left of his things (and nowhere new to see): into the woods, properly far
        const sb = G.save().schoolbag, tr = W.data.finds.finds.filter((f) => f.kind === 'treasure' && !sb?.found?.[f.id]);
        const woodsOnly = sb && tr.length && tr.every((f) => f.woods);
        const pl = near(here || G.home(), unseen.filter((p) => W.distances(here || G.home(), me(), G.variantOf)[p] != null));
        text = pl ? `${W.data.talk.thoughts.nothingOpen} ${placeName(pl)}, perhaps. I haven't been there.` : W.data.talk.thoughts.nothingOpen;
        place = pl; action = pl ? { type: 'enter' } : null;
        if (!pl && woodsOnly && W.data.talk.thoughts.schoolbagWoods) { text = W.data.talk.thoughts.schoolbagWoods; action = { type: 'woods' }; }
      }
    }
    if (pocketAfter()) text = `${text} ${W.data.talk.thoughts.schoolbagNext}`;
    if (loc?.type === 'woods') text += ' ' + W.data.talk.thoughts.lostHint;
    const dir = here && place && place !== here && !place.startsWith('@') ? route(here, place) || null : null;
    return { tale: id, step: id ? stepOf(id)?.id : null, place, action, text, waiting, dir };
  }
  const whereNext = (loc) => whereNextInfo(loc).text;

  return {
    on: (ev, fn) => { (listeners[ev] ||= []).push(fn); },
    emit, open, current, nextClosed, beyondWeather, wantsTalk, leadIn, offerOf, order, needsMet, weatherWaits, weather, snowing, isWeather, onEnter, onLeave, onDo, onKnack, onTalk, onFound, onMove, onMorning, doTarget, doSpots,
    whereNext, whereNextInfo, npcsAt, placement, whereIs, npcHome, stepOf, openIds, tale, steps, perchFor, sources, toys,
    partner: partnerOf, isDone, flags, resolvePlace, itemOf,
    route,
    get state() { return H; },
    get lastProgress() { return H.lastProgress; },
    setPerched: (v) => { H.perched = v; },
    // a cue from a staged moment or a step, for the sounds
    cue: (name) => emit('cue', name),
  };
}
