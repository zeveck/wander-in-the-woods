// play-tales.js: the tales in the game. Hosts the tale engine (tales.js) and the staged moments (staging.js) in the
// play screen: plays their beats in order (lines, staged moments, a move to another place, a find, the tale card,
// a sound cue), places the friends where the placement rule says, shows tale props, holds a perched friend in
// place, walks a follower behind you, and picks what friends say when you talk to them (talk.json).
//
// main.js makes one with makeTaleHost(X) and calls: onScreen() after a screen is built, update(dt) each fixed step
// (true while a staged moment or a card holds the play), after(dt) after the walker moves, wanted() for the NPCs,
// talkLine(npc), arrival(place), holdExits(), followerBlocks(edge), speaker(who).

import { makeTales } from './tales.js';
import { makeStaging } from './staging.js';
import { fill, hash } from './util.js';
import { disposeObject } from './models.js';

export function makeTaleHost(X) {
  const { W, G, FR } = X;
  const T = W.data.tales, TK = W.data.talk;
  const fs = X.fs;
  const queue = [];
  let card = 0, waitTrans = false, busyWas = false, rebuilding = false, staged = null, loadingStage = false, resetGen = 0;
  let props = [], stays = [], screenVariant = null, perch = null;
  const last = {};

  const tales = makeTales(W, {
    friend: () => G.friend, fs, save: () => G.save, saved: X.saved,
    variantOf: X.variantOf, home: X.homeOf, random: () => Math.random(),
    setVariant: (p, v) => { if (v) fs().variants[p] = v; else delete fs().variants[p]; },
    knownFind: (id) => fs().finds.includes(id),
    play: (beats) => { queue.push(...beats); },
  });
  tales.on('cue', (name) => X.audio.sfx(name));

  // ---------------------------------------------------------------- staged moments
  const skipEl = document.createElement('div');
  // its words follow the device in hand (skipText, from main.js each frame): Space, the pad's button, or Do
  skipEl.innerHTML = 'Hold Do to skip';
  skipEl.id = 'skipHint';
  skipEl.hidden = true;
  (document.getElementById('hud') || document.body).appendChild(skipEl);
  const nameOf = (id) => FR[id]?.name || W.npcs[id]?.name || '';
  const staging = makeStaging({
    scene: X.scene, cam: X.cam, layout: () => G.layout, you: () => X.me(),
    find: (who) => {
      if (who === G.friend) return G.player;
      if (who === 'roo' && G.roo) return G.roo;
      return G.npcs.find((n) => n.id === who) || null;
    },
    makePuppet: X.makePuppet, instance: (m, o) => X.instance(m, o), modelInfo: X.modelInfo,
    makePuppetNow: X.makePuppetNow, instanceNow: X.instanceNow,
    ground: (x, z) => G.layout?.grid.deckAt(x, z) || 0,
    bubble: (who, text, pos, h) => X.UI.showBubble({ who: nameOf(who), text, more: false, thought: false, at: () => { const p = pos(); return X.toScreen([p[0], h() + 0.03, p[1]]); }, avoid: () => X.bubbleAvoid({ pos: pos() }) }),
    unbubble: () => { if (!G.lines.length) X.UI.hideBubble(); },
    card: (t, sub) => X.UI.showCard(t, sub), uncard: () => X.UI.hideCard(),
    cue: (n) => tales.cue(n), skipHint: (on) => { skipEl.hidden = !on; document.body.classList.toggle('staging', on); },
    doBtn: X.UI.el.doBtn, emit: (ev) => tales.emit(ev),
    stayed: (list) => { staged = list; },
    dispose: (o) => disposeObject(o),
    extra: X.stageExtra,
  });
  // A stage's data with its stand-ins filled: @partner (or the ops dropped if alone), @gift's model.
  function resolveStage(name, vars) {
    const def = T.stages?.[name];
    if (!def) return null;
    const tid = vars.tale;
    const partner = tid ? tales.partner(tid) : null;
    const gift = tid ? T.items[tales.itemOf('@gift', tid)]?.model : null;
    const sub = (v) => (typeof v === 'string' ? v.replace('@partner', partner || '').replace('@gift', gift || 'honey-pot') : v);
    const ops = (def.ops || []).filter((o) => partner || !(String(o.who || '').includes('@partner') || String(o.to || '').includes('@partner')))
      .map((o) => ({ ...o, who: o.who === G.friend ? '@you' : sub(o.who), model: sub(o.model), to: sub(o.to), at: sub(o.at), face: sub(o.face), attach: sub(o.attach) }));
    return { ...def, ops };
  }

  // ---------------------------------------------------------------- beats
  function runNext() {
    const b = queue.shift();
    if (b.cue) tales.cue(b.cue);
    if (b.fn) b.fn();
    if (b.say?.length) X.say(b.say.map((l) => ({ who: l.who, text: l.text, thought: l.thought })));
    if (b.card) { X.UI.showCard(b.card, b.sub ?? ''); card = 2.2; }
    if (b.stage) {
      const vars = { ...(b.vars || {}), alone: !(b.vars?.tale && tales.partner(b.vars.tale)), ['is_' + G.friend]: true };
      const def = resolveStage(b.stage, vars);
      // its models load first, so every actor is there from its first frame
      const models = def ? [...new Set(def.ops.filter((o) => o.who && o.who !== '@you' && o.model !== '@prints' && (o.model || !X.isLoaded(o.who))).map((o) => o.model || o.who))] : [];
      // and whoever the step now casts here is on the screen first (a step that moved on while you stood
      // still, like Eeyore's Hum after his shake: Pooh and Piglet come to the Gloomy Place for it)
      const cast = def ? def.ops.some((o) => o.who && o.who !== '@you' && !o.model && (FR[o.who] || W.npcs[o.who]) && !G.npcs.some((n) => n.id === o.who) && o.who !== G.friend) : false;
      if (def && (cast || models.some((m) => !X.isLoaded(FR[m]?.model || W.npcs[m]?.model || m)))) {
        loadingStage = true;
        const gen = resetGen;
        X.preload(models).catch(() => {}).then(() => (cast ? refreshNpcs() : null)).catch(() => {}).finally(() => { if (gen !== resetGen) return; loadingStage = false; staging.play(b.stage, def, vars); });
      } else if (def) staging.play(b.stage, def, vars);
    }
    if (b.find) giveFind(b.find, b.given);
    if (b.goto) {
      const loc = { type: 'path', place: b.goto };
      if (G.loc?.type === 'path' && G.loc.place === b.goto) { rebuilding = true; X.enter(loc, null, { keepPos: [...X.me().pos] }).finally(() => { rebuilding = false; }); }
      else { X.startTransition(loc, null, W.place[b.goto].name, null); waitTrans = true; }
    }
  }
  // given: already recorded when the step ran (tales.js), so only the chime, the flight and the line are left
  function giveFind(id, given = false) {
    const f = fs();
    const def = W.data.finds.finds.find((x) => x.id === id);
    if (!def || (!given && f.finds.includes(id))) return;
    if (!f.finds.includes(id)) { f.finds.push(id); X.saved(); }
    X.audio.chime(G.friend);
    X.flyToJournal?.(X.toScreen([X.me().pos[0], 0.3, X.me().pos[1]]));
    const lines = [{ who: G.friend, text: fill(def.line, { you: nameOf(G.friend) }) }];
    if (def.answer) lines.push({ who: G.friend, text: def.answer, thought: true });
    queue.unshift({ say: lines });
    tales.onFound(id);
  }
  const busy = () => queue.length > 0 || staging.active || card > 0 || waitTrans || rebuilding || loadingStage;

  // ---------------------------------------------------------------- each step
  function update(dt) {
    if (staging.active) { staging.update(dt); if (!staging.active) afterStage(); return true; }
    if (loadingStage) return true;
    if (card > 0) { card -= dt; if (card <= 0) X.UI.hideCard(); return true; }
    if (waitTrans) { if (!G.trans) waitTrans = false; else return true; }
    if (rebuilding || G.building) return true;
    while (queue.length && !X.UI.bubbleOpen() && !G.lines.length && !G.trans && !G.building && !staging.active && card <= 0 && !waitTrans && !rebuilding && !loadingStage) runNext();
    // (friends come and go only once everything said has been read, so nobody leaves mid-line)
    const b = busy() || G.lines.length > 0 || (busyWas && X.UI.bubbleOpen());
    if (busyWas && !b) refresh();
    busyWas = b;
    // the ring round the spinney, and other "moving about" steps
    if (G.loc?.type === 'path' && G.ctrl === 'player' && !b) tales.onMove(G.loc.place, X.me().pos);
    return staging.active || card > 0;
  }
  function tick(clock) { staging.tick(clock); }
  // after the stage: actors that stay become friends on the screen, or props
  function afterStage() {
    for (const a of staged || []) {
      if (a.puppet && (FR[a.id] || W.npcs[a.id])) {
        const old = G.npcs.find((n) => n.id === a.id);
        if (old && old.puppet !== a.puppet) { X.scene.remove(old.puppet.holder); disposeObject(old.puppet.holder); }
        if (old) G.npcs.splice(G.npcs.indexOf(old), 1);
        G.npcs.push({ id: a.id, pos: a.pos, puppet: a.puppet, height: (FR[a.id] || W.npcs[a.id]).height, y: a.y, tale: tales.current() });
      } else { a.obj.userData.taleProp = true; stays.push(a.obj); }
    }
    staged = null;
  }
  // When the beats are over: a new variant here rebuilds the screen; friends who've moved come and go.
  function refresh() {
    if (!G.loc || G.trans) return;
    if (G.loc.type === 'path' && (X.variantOf(G.loc.place) || null) !== screenVariant) {
      rebuilding = true;
      X.enter(G.loc, null, { keepPos: [...X.me().pos] }).finally(() => { rebuilding = false; });
      return;
    }
    refreshNpcs();
    placeProps();
    applyPerch();
  }
  const making = new Set();
  async function refreshNpcs() {
    const want = wanted();
    const ids = new Set(want.map((w) => w.id));
    for (const n of [...G.npcs]) if (!ids.has(n.id) && !n.met) { X.scene.remove(n.puppet.holder); disposeObject(n.puppet.holder); G.npcs.splice(G.npcs.indexOf(n), 1); }
    for (const w of want) {
      const n = G.npcs.find((x) => x.id === w.id);
      if (n) { dress(n, w); continue; }
      if (making.has(w.id)) continue;
      // at once if the model has loaded (so a friend is there on the frame they're wanted), else when it has
      let pup = X.makePuppetNow?.(w.id);
      if (!pup) { making.add(w.id); pup = await X.makePuppet(w.id).finally(() => making.delete(w.id)); }
      if (G.npcs.some((x) => x.id === w.id) || !wanted().some((x) => x.id === w.id)) continue;
      const pos = w.at;
      pup.facing = pup.faceTarget = Math.atan2(X.me().pos[0] - pos[0], X.me().pos[1] - pos[1]);
      pup.play('idle');
      X.scene.add(pup.holder);
      const e = { ...w, pos, puppet: pup, height: (FR[w.id] || W.npcs[w.id]).height };
      G.npcs.push(e); dress(e, w);
    }
  }
  // An NPC's clip, height and parts: Eeyore's tail only once it's back; Roo out of Kanga's pouch when he's elsewhere.
  function dress(n, w = n) {
    n.y = w.y || 0;
    if (w.clip && n.puppet.has(w.clip)) n.puppet.play(w.clip);
    if (n.id === 'eeyore') n.puppet.setNodeVisible('tail', !!tales.flags().tail);
    if (n.id === 'kanga') n.puppet.setNodeVisible(FR.kanga.rooNode || 'roo', !rooElsewhere());
  }
  const rooElsewhere = () => !!tales.flags().parked || !!tales.placement().at.roo;

  // The NPCs for this screen: [{ id, at, y, clip, tale, why, met? }]
  function wanted() {
    const L = G.layout, loc = G.loc;
    const list = tales.npcsAt(loc).filter((a) => a.id !== G.friend && !(G.friend === 'kanga' && a.id === 'kanga') && !a.hide);
    const out = [];
    const used = new Set();
    for (const a of list) {
      let at = null;
      if (a.stand === 'follow') { const p = X.me().pos; at = [p[0] + 0.28, p[1] + 0.12]; }
      else at = L.stands?.[a.stand] || (a.home ? L.stands?.[W.npcs[a.id]?.stand || 'door'] : null) || L.stands?.met || L.start;
      if (a.home) at = [at[0] + (out.length % 2 ? -0.32 : 0.28), at[1] + 0.12];
      used.add(a.id);
      out.push({ id: a.id, at: a.clip === 'swim' ? at : X.nearestOpen(G.masks.walk, at), y: a.y || 0, clip: a.clip || null, tale: a.tale || null, why: a.why, leadIn: a.why === 'lead-in', follow: a.stand === 'follow' });
    }
    // a chance meeting in the woods, if that friend isn't wanted by a tale somewhere else
    const met = loc.type === 'woods' && L.basics?.friendMet;
    if (met && !used.has(met) && met !== G.friend && !(G.friend === 'kanga' && met === 'kanga') && !tales.placement().at[met]?.tale && tales.flags().follow !== met) {
      out.push({ id: met, at: X.nearestOpen(G.masks.walk, L.stands.met || [0.3, -0.2]), met: true });
    }
    // Piglet's friend the Heffalump, after tale 18: now and then in Piglet's woods, sitting quietly (from the
    // screen's own id, so it's the same screen whenever you come back to it)
    if (loc.type === 'woods' && G.friend === 'piglet' && tales.flags()['heffalump-friend'] && !met && (hash('heff:' + loc.id) % 100) < 14) {
      out.push({ id: 'heffalump', at: X.nearestOpen(G.masks.walk, L.stands.met || [0.4, -0.25]), clip: 'sit', met: true });
    }
    return out.slice(0, 5);
  }

  // ---------------------------------------------------------------- props
  function whenOK(w = {}) {
    const f = fs(), fl = tales.flags();
    const st = (id) => f.tales[id];
    if (w.friend && w.friend !== G.friend) return false;
    if (w.notFriend && w.notFriend === G.friend) return false;
    if (w.flag && !fl[w.flag]) return false;
    if (w.notFlag && fl[w.notFlag]) return false;
    if (w.open && st(w.open)?.state !== 'open') return false;
    if (w.done && st(w.done)?.state !== 'done') return false;
    if (w.notDone && st(w.notDone)?.state === 'done') return false;
    if (w.weather !== undefined && (w.weather === 'snow') !== tales.snowing()) return false;
    if (w.schoolbagFull !== undefined && !!G.save.schoolbag?.fullSeen !== !!w.schoolbagFull) return false;
    if (w.notBag && f.bag.includes(w.notBag)) return false;
    if (w.bag && !f.bag.includes(w.bag)) return false;
    if (w.step) {
      const ok = [].concat(w.step).some((s) => { const [tid, sid] = s.split(':'); return st(tid)?.state === 'open' && tales.stepOf(tid)?.id === sid; });
      if (!ok) return false;
    }
    if (w.count) for (const [k, n] of Object.entries(w.count)) {
      const tid = [].concat(w.step || [])[0]?.split(':')[0];
      if (((tid && st(tid)?.n?.[k]) || 0) < n) return false;
    }
    return true;
  }
  let propGen = 0;
  async function placeProps() {
    const gen = ++propGen;
    for (const o of [...X.scene.children]) if (o.userData.taleProp) { X.scene.remove(o); disposeObject(o); }
    props = [];
    if (G.loc?.type !== 'path') return;
    const here = G.loc.place, L = G.layout;
    for (const p of T.props || []) {
      if (tales.resolvePlace(p.place) !== here || !whenOK(p.when)) continue;
      const at = p.stand ? L.stands?.[p.stand] : p.at;
      if (!at) continue;
      const obj = await X.instance(p.model);
      if (gen !== propGen || G.loc?.place !== here) return;
      obj.userData.taleProp = true;
      obj.position.set(at[0], (p.y || 0) + (L.grid.deckAt(at[0], at[1]) || 0), at[1]);
      obj.rotation.y = ((p.rot || 0) * Math.PI) / 180;
      if (p.scale) obj.scale.multiplyScalar(p.scale);
      const face = p.sign && X.modelInfo(p.model)?.signFace;
      if (face) obj.add(X.signPlane(p.sign, face, { bg: p.model === 'notice' ? '#ece2c8' : null }));
      obj.userData.bob = p.bob || 0; obj.userData.y0 = obj.position.y;
      X.scene.add(obj);
      props.push(obj);
    }
  }
  function bobProps(t) { for (const o of props) if (o.userData.bob) o.position.y = o.userData.y0 + Math.sin(t * 2.2) * o.userData.bob; }

  // ---------------------------------------------------------------- perches and followers
  function applyPerch() {
    const was = perch;
    perch = G.loc?.type === 'path' ? tales.perchFor(G.loc.place) : null;
    tales.setPerched(!!perch);
    // down from a perch: back on the ground
    if (!perch && was && G.player && !G.player.flying) G.player.y = G.player.yTarget = 0;
    if (!perch) return;
    const at = G.layout.stands?.[perch.stand];
    if (!at) { perch = null; tales.setPerched(false); return; }
    const w = G.player;
    w.pos = [...at]; w.path = null; w.vel = [0, 0]; w.y = w.yTarget = perch.y || 0;
    if (perch.clip && w.puppet.has(perch.clip)) w.puppet.play(perch.clip);
  }
  function after(dt) {
    // a perch ends the moment its step is done (not when the lines after it are)
    if (perch && !staging.active && !(G.loc?.type === 'path' && tales.perchFor(G.loc.place))) { perch = null; tales.setPerched(false); if (G.player && !G.player.flying) G.player.y = G.player.yTarget = 0; }
    if (perch && G.ctrl === 'player' && !staging.active) {
      const w = G.player, at = G.layout.stands[perch.stand];
      w.pos[0] = at[0]; w.pos[1] = at[1]; w.path = null; w.vel = [0, 0];
      if (!w.anim) w.y = w.yTarget = perch.y || 0;
    }
    const fo = tales.flags().follow;
    if (fo) {
      const n = G.npcs.find((x) => x.id === fo);
      if (n) {
        const p = X.me().pos, d = Math.hypot(p[0] - n.pos[0], p[1] - n.pos[1]);
        if (d > 0.32) {
          const sp = Math.min(d - 0.3, (FR[fo]?.speed || 0.5) * dt * 1.1);
          const nx = n.pos[0] + ((p[0] - n.pos[0]) / d) * sp, nz = n.pos[1] + ((p[1] - n.pos[1]) / d) * sp;
          if (G.masks.walk.open(nx, nz)) { n.pos[0] = nx; n.pos[1] = nz; }
          n.puppet.faceTarget = Math.atan2(p[0] - n.pos[0], p[1] - n.pos[1]);
          if (n._walk !== true) { n.puppet.play(FR[fo]?.gait || 'walk'); n._walk = true; }
          n.puppet.update(dt, sp / dt);
        } else if (n._walk) { n.puppet.play('idle'); n._walk = false; }
      }
    }
    bobProps(performance.now() / 1000);
  }
  // a follower who can't take a crossing (or a burrow) closes it while they're with you
  function followerBlocks(e) {
    const fo = tales.flags().follow;
    if (!fo || !e || !(e.kind === 'crossing' || e.kind === 'path')) return false;
    return !W.canTake(fo, e, { ignoreFlying: true });
  }

  // ---------------------------------------------------------------- a new screen
  function onScreen() {
    screenVariant = G.loc?.type === 'path' ? X.variantOf(G.loc.place) || null : null;
    for (const o of stays) { X.scene.remove(o); disposeObject(o); }
    stays = [];
    for (const n of G.npcs) dress(n);
    if (G.friend === 'eeyore' && G.player) G.player.puppet.setNodeVisible('tail', !!tales.flags().tail);
    if (G.friend === 'kanga' && G.player && G.ctrl === 'player' && !G.roo) G.player.puppet.setNodeVisible(FR.kanga.rooNode || 'roo', !tales.flags().parked);
    placeProps();
    applyPerch();
  }

  // ---------------------------------------------------------------- talk
  const timeNow = () => (G.lightName === 'evening' ? 'evening' : G.lightName === 'morning' ? 'morning' : 'day');
  function whenMatch(l, npc) {
    const w = l.when; if (!w) return 0;
    let score = 0;
    if (w.time) { if (w.time !== timeNow()) return -1; score++; }
    if (w.place) {
      const here = G.loc?.type === 'path' ? G.loc.place : null;
      const home = tales.npcHome(npc);
      const ok = w.place === 'home' ? here === home : w.place === 'away' ? here !== home && !!here : w.place === 'woods' ? G.loc?.type === 'woods' : here === w.place;
      if (!ok) return -1; score++;
    }
    if (w.tale) {
      const [id, done] = String(w.tale).split(':');
      const s = fs().tales[id];
      if (done ? s?.state !== 'done' : s?.state !== 'open') return -1; score += 2;
    }
    if (w.first) { if ((G.talkedToday ||= {})[npc]) return -1; score++; }
    // the weather ("snow", or "none"); again: a snowy day by the rhythm, not a tale's
    if (w.weather !== undefined) { if ((w.weather === 'snow') !== tales.snowing()) return -1; score += 2; }
    if (w.again !== undefined) { const ag = tales.snowing() && !tales.weather()?.tale; if (!!w.again !== ag) return -1; score++; }
    // the school-bag: "none" found yet, "some" in, "full"
    if (w.schoolbag) {
      const sb = G.save.schoolbag || {}, any = Object.keys(sb.found || {}).length > 0;
      const now = sb.full ? 'full' : (sb.given || []).length ? 'some' : any ? 'found' : 'none';
      if (w.schoolbag !== now && !(w.schoolbag === 'some' && now === 'found')) return -1; score += 2;
    }
    return score;
  }
  // Is Roo here to be spoken to: out hopping, in your pouch (playing Kanga), on the screen, or in Kanga's pouch
  // when you talk to her?
  function rooHere(npc) {
    if (G.roo || G.npcs.some((n) => n.id === 'roo')) return true;
    if (G.friend === 'kanga') return !tales.flags().parked && !tales.flags().pigletInPouch && !G.rooAway;
    return npc === 'kanga' && !rooElsewhere();
  }
  // a line that greets or speaks to Roo (or has him answer), which can't be said while he's away
  const TO_ROO = /\bRoo[,?]|Roo dear|(Hallo|[Mm]orning|[Nn]ight|Evening|day|And|Ask|Lucky),? Roo\b|Roo looks/;
  function talkLine(npc) {
    const you = G.friend;
    const out = [];
    const roo = rooHere(npc);
    // met in the woods: what they're doing
    if (npc === 'heffalump' && TK.heffalump) {
      const i = (last.heff = ((last.heff ?? Math.floor(Math.random() * TK.heffalump.length)) + 1) % TK.heffalump.length);
      return [{ who: npc, text: TK.heffalump[i] }];
    }
    if (G.loc?.type === 'woods' && TK.woods?.[npc]) {
      const ws = TK.woods[npc].filter((x) => !x.you || x.you === you);
      const i = (last['w:' + npc] = ((last['w:' + npc] ?? Math.floor(Math.random() * ws.length)) + 1) % ws.length);
      (G.talkedToday ||= {})[npc] = true;
      return [{ who: npc, text: fill(ws[i].line, { you: nameOf(you) }) }];
    }
    let best = [], bestScore = -1;
    for (const l of TK.lines) {
      if (l.speaker !== npc && l.speaker !== '*') continue;
      if (l.you && l.you !== you) continue;
      if (!roo && (TO_ROO.test(l.line) || (l.then || []).some((t) => t.who === 'roo'))) continue;
      const m = whenMatch(l, npc); if (m < 0) continue;
      const score = (l.speaker !== '*' ? 100 : 0) + (l.you ? 10 : 0) + m;
      if (score > bestScore) { bestScore = score; best = [l]; } else if (score === bestScore) best.push(l);
    }
    if (!best.length) return [{ who: npc, text: 'Hallo, ' + nameOf(you) + '.' }];
    const i = (last[npc] = ((last[npc] ?? -1) + 1) % best.length);
    const l = best[i];
    (G.talkedToday ||= {})[npc] = true;
    out.push({ who: npc, text: fill(l.line, { you: nameOf(you) }) });
    // a friend who answers only joins in if they're here to say it
    const here = (w) => w === npc || G.npcs.some((n) => n.id === w) || (w === 'roo' && (you === 'kanga' || G.roo));
    for (const t of l.then || []) if (t.who !== you && here(t.who)) out.push({ who: t.who, text: fill(t.line, { you: nameOf(you) }) });
    return out;
  }
  // The first time the friend reaches a place: a thought about it (if no tale had something to say)
  function arrival(place) {
    const f = fs(); f.arrived ||= [];
    if (f.arrived.includes(place)) {
      if (tales.snowing() && TK.arrivalsSnow?.[place] && place !== X.homeOf() && !(f.arrivedSnow ||= []).includes(place)) { f.arrivedSnow.push(place); X.saved(); return fill(TK.arrivalsSnow[place][G.friend] || TK.arrivalsSnow[place].default, { you: nameOf(G.friend) }); }
      return null;
    }
    f.arrived.push(place); X.saved();
    // the first time somewhere in the snow: what it looks like now (once a place, ever)
    if (tales.snowing() && TK.arrivalsSnow?.[place] && place !== X.homeOf() && !(f.arrivedSnow ||= []).includes(place)) { f.arrivedSnow.push(place); X.saved(); }
    const a = TK.arrivals?.[place];
    // your own home has its own line (never the visitor's)
    if (place === X.homeOf()) return a?.[G.friend] ? fill(a[G.friend], { you: nameOf(G.friend) }) : null;
    return a ? fill(a[G.friend] || a.default, { you: nameOf(G.friend) }) : null;
  }
  const pick = (list) => (list?.length ? list[Math.floor(Math.random() * list.length)] : null);
  const homeLine = (kind) => pick(TK.home?.[G.friend]?.[kind]);

  // Leaving play (to the title, or another friend): nothing of a staged moment, a card or a perch carries over.
  function reset() {
    resetGen++;
    queue.length = 0;
    if (staging.active) staging.end();
    for (const a of staged || []) { X.scene.remove(a.obj); disposeObject(a.obj); }
    staged = null;
    for (const o of stays) { X.scene.remove(o); disposeObject(o); }
    stays = [];
    for (const o of [...X.scene.children]) if (o.userData.taleProp) { X.scene.remove(o); disposeObject(o); }
    props = [];
    card = 0; X.UI.hideCard();
    waitTrans = false; loadingStage = false; busyWas = false;
    perch = null; tales.setPerched(false);
    X.cam.taleShot(false);
    skipEl.hidden = true; document.body.classList.remove('staging');
  }

  return {
    tales, staging, update, reset, tick, after, wanted, dress, talkLine, arrival, homeLine, onScreen, followerBlocks, refresh,
    holdExits: () => busy() || !!perch,
    get perched() { return perch; },
    get busy() { return busy(); },
    skip: () => staging.skip(),
    skipText: (html) => { if (skipEl.dataset.html !== html) { skipEl.dataset.html = html; skipEl.innerHTML = html; } },
    queue,
  };
}
