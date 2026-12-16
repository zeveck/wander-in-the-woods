// staging.js: staged tale moments, from data (tales.json "stages"). A stage is a timeline of ops, each starting at
// t seconds: puppets walk to marks and play clips, props appear, move, float and spin, the camera takes the tale shot,
// cards show, cues sound. Hold Do for a second to skip; a stage always ends (its own length, or 40 s at most), and
// skipping or ending puts every actor at its final mark, so nothing can be left half-done.
//
// ctx: { scene, layout(), you() (the walker), find(who) -> walker-like { pos, puppet, y? } | null, makePuppet(id),
//        instance(model, opts), modelInfo(id), cam, bubble(who, text, pos, h) / unbubble(), card(text) / uncard(),
//        cue(name), skipHint(on), done() }

import * as THREE from 'three';
import { clay } from '../vendor/claygen/kit/clay.js';
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
const TUFT = new THREE.IcosahedronGeometry(0.009, 1); TUFT.userData.shared = true;

const MAX = 40;
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);

export function prints(n, ring) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x6a5a40, roughness: 1 });
  const geo = new THREE.CircleGeometry(0.018, 8).rotateX(-Math.PI / 2).scale(1, 1, 1.5);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = ring ? [Math.cos(a) * 0.72, Math.sin(a) * 0.5 - 0.25] : [i * 0.08, 0];
    for (const side of [-1, 1]) {
      const d = new THREE.Mesh(geo, m);
      d.position.set(p[0] + side * 0.015 * Math.cos(a), 0.004, p[1] + side * 0.015 * Math.sin(a));
      d.rotation.y = -a;
      g.add(d);
    }
  }
  return g;
}

export function makeStaging(ctx) {
  let cur = null;
  let held = 0;
  const keys = new Set();
  addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') keys.add(e.code); });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  let touchDown = false;
  ctx.doBtn?.addEventListener('pointerdown', () => { touchDown = true; });
  addEventListener('pointerup', () => { touchDown = false; });
  addEventListener('pointercancel', () => { touchDown = false; });
  const padDown = () => { for (const p of navigator.getGamepads?.() || []) if (p?.buttons?.[0]?.pressed) return true; return false; };
  const doHeld = () => keys.size > 0 || touchDown || padDown();

  function where(v, fallback = [0, 0], S = cur) {
    if (!v) return fallback;
    if (typeof v === 'string' && v.startsWith('by:')) {
      const [who, dx = 0, dz = 0] = v.slice(3).split(',');
      const a = S?.actors[who] || (who === '@you' ? { pos: ctx.you().pos } : ctx.find(who));
      const p = a ? a.pos : fallback;
      return [p[0] + Number(dx), p[1] + Number(dz)];
    }
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') {
      if (v === 'you') return [...ctx.you().pos];
      if (v.startsWith('stand:')) return ctx.layout().stands?.[v.slice(6)] || fallback;
      if (v.startsWith('off:')) { const [dx, dz] = v.slice(4).split(',').map(Number); return [fallback[0] + dx, fallback[1] + dz]; }
    }
    return fallback;
  }
  // An actor: a puppet or a prop that the stage moves. { obj (Object3D), puppet?, pos [x,z], y, rot, own (spawned by us) }
  function actor(S, op) {
    const id = op.who;
    if (S.actors[id]) return Promise.resolve(S.actors[id]);
    // one actor per name, even when two ops for it start at once (a skip starts them all)
    return (S.making[id] ||= makeActor(S, op));
  }
  async function makeActor(S, op) {
    const id = op.who;
    if (id === '@you') { const w = ctx.you(); return (S.actors[id] = { pos: w.pos, walker: w, puppet: w.puppet, obj: w.puppet.holder, y: w.y || 0, real: true }); }
    const found = !op.model && ctx.find(id);
    if (found) return (S.actors[id] = { pos: found.pos, walker: found, puppet: found.puppet, obj: found.puppet.holder, y: found.y || 0, real: true });
    const model = op.model || id;
    const info = ctx.modelInfo(model) || {};
    let obj, puppet = null;
    if (model === '@prints') obj = prints(op.count || 6, op.ring);
    else if (info.kind === 'puppet' || info.kind === 'creature') { puppet = await ctx.makePuppet(model); obj = puppet.holder; }
    else obj = await ctx.instance(model, { scale: op.scale || 1 });
    return newActor(S, op, obj, puppet);
  }
  function newActor(S, op, obj, puppet) {
    const id = op.who;
    if (op.scale && puppet) obj.scale.multiplyScalar(op.scale);
    const a = { pos: [...where(op.at, [0, 0], S)], y: op.y || 0, rot: op.rot ? [...op.rot] : [0, op.face ?? 0, 0], obj, puppet, own: true, id, stay: !!op.stay };
    if (puppet) { puppet.facing = puppet.faceTarget = op.face ?? 0; puppet.play(op.clip || 'idle'); }
    ctx.scene.add(obj);
    S.actors[id] = a;
    place(a);   // at its mark from the first frame, moving or not
    return a;
  }
  // a few footprints round the spinney
  function place(a) {
    // held (a balloon in a hand): it goes where the hand goes, kept upright and at its own size
    if (a.attached) { a.attached.updateWorldMatrix(true, false); a.attached.matrixWorld.decompose(_p, _q, _s); a.obj.quaternion.copy(_q).invert(); a.obj.scale.setScalar((a.heldScale || 1) / (_s.x || 1)); return; }
    if (a.walker) { a.walker.pos[0] = a.pos[0]; a.walker.pos[1] = a.pos[1]; if (a.walker.y !== undefined) a.walker.y = a.y; if (a.walker.yTarget !== undefined && a.real) a.walker.yTarget = a.y; }
    if (a.puppet && !a.walker) { a.puppet.place(a.pos[0], a.pos[1], a.y + (ctx.ground?.(a.pos[0], a.pos[1]) || 0)); if (a.tilt) a.obj.rotation.x = a.tilt; if (a.roll) a.obj.rotation.z = a.roll; }
    else if (!a.puppet) { a.obj.position.set(a.pos[0], a.y, a.pos[1]); a.obj.rotation.set(a.rot[0], a.rot[1], a.rot[2]); }
    else if (a.walker && (a.tilt || a.roll)) { a.obj.rotation.x = a.tilt || 0; a.obj.rotation.z = a.roll || 0; }
  }
  // An actor that needs nothing loaded: one already on the stage, you, or a friend already on the screen.
  function readyActor(S, op) {
    if (S.actors[op.who]) return S.actors[op.who];
    if (S.making[op.who]) return null;
    if (op.who === '@you') { const w = ctx.you(); return (S.actors[op.who] = { pos: w.pos, walker: w, puppet: w.puppet, obj: w.puppet.holder, y: w.y || 0, real: true }); }
    const found = !op.model && ctx.find(op.who);
    if (found) return (S.actors[op.who] = { pos: found.pos, walker: found, puppet: found.puppet, obj: found.puppet.holder, y: found.y || 0, real: true });
    // a model that has loaded already: made at once
    const model = op.model || op.who;
    if (model === '@prints') return newActor(S, op, prints(op.count || 6, op.ring), null);
    const info = ctx.modelInfo(model) || {};
    if (info.kind === 'puppet' || info.kind === 'creature') { const p = ctx.makePuppetNow?.(model); return p ? newActor(S, op, p.holder, p) : null; }
    const o = ctx.instanceNow?.(model, { scale: op.scale || 1 });
    return o ? newActor(S, op, o, null) : null;
  }
  // Start an op (once, at its time): at once if its actor is ready, else when its model has loaded.
  function begin(S, op) {
    if (op.cue) ctx.cue(op.cue);
    if (op.card != null) ctx.card(op.card, op.sub || '');
    if (op.uncard) ctx.uncard();
    if (op.shot !== undefined) ctx.cam.taleShot(op.shot !== null, op.shot ?? 0);
    if (op.emit) ctx.emit?.(op.emit);
    // Change 1: footprints in the snow (a ring, a line), a puff of snow, a piece of music, a set piece hidden for
    // the moment (put back at the end), the school-bag's treasures laid out in a row
    const X = ctx.extra || {};
    const at = (v) => (v === '@you' ? [...ctx.you().pos] : where(v, [0, 0], S));
    if (op.prints) X.prints?.(op, at);
    if (op.puff) X.puff?.(at(op.puff));
    if (op.music) X.music?.(op.music);
    if (op.hidePiece) { X.hidePiece?.(op.hidePiece, true); (S.hiddenPieces ||= []).push(op.hidePiece); }
    if (op.treasureRow && X.treasureRow) {
      S.pending++;
      X.treasureRow(at(op.treasureRow)).then((objs) => objs.forEach((o, i) => { S.actors['row' + i] = { obj: o, own: true, pos: [o.position.x, o.position.z], y: o.position.y, rot: [0, o.rotation.y, 0], id: 'row' + i }; ctx.scene.add(o); }))
        .catch((e) => console.warn(e)).finally(() => { S.pending--; });
    }
    if (!op.who) return;
    // a friend the stage only gestures with (no model, no mark) who isn't on this screen: nothing to do
    if (!op.model && !op.at && op.who !== '@you' && !S.actors[op.who] && !S.making[op.who] && !ctx.find(op.who)) return;
    const ready = readyActor(S, op);
    if (ready) { apply(S, op, ready); return; }
    S.pending++;
    actor(S, op).then((a) => apply(S, op, a)).catch((e) => console.warn(e)).finally(() => { S.pending--; });
  }
  function apply(S, op, a) {
    if (op.hide) a.obj.visible = false;
    if (op.show) a.obj.visible = true;
    if (op.node) a.puppet?.setNodeVisible(op.node, op.visible !== false);
    // a coloured wool tuft at one end (Poohsticks: yours and theirs)
    if (op.tuft && !a.tuft) {
      a.obj.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(a.obj), end = new THREE.Vector3(b.max.x - 0.006, b.max.y, (b.min.z + b.max.z) / 2);
      const t = new THREE.Group(), m = clay(op.tuft, { boil: 0, prints: 0.3 });
      for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(TUFT, m); p.position.set(Math.cos(i * 2.1) * 0.005, 0.004 + i * 0.002, Math.sin(i * 2.1) * 0.005); t.add(p); }
      a.obj.worldToLocal(end); t.position.copy(end);
      const k = 1 / (a.obj.getWorldScale(_s).x || 1); t.scale.setScalar(k);
      a.obj.add(t); a.tuft = t;
    }
    if (op.clip && a.puppet) a.puppet.play(op.clip, { restart: true });
    if (op.face !== undefined && a.puppet && !op.model) {
      const f = op.face;
      if (typeof f === 'number') a.puppet.faceTarget = f;
      else { const p = where(f, a.pos, S); a.puppet.faceTarget = Math.atan2(p[0] - a.pos[0], p[1] - a.pos[1]); }
    }
    if (op.tilt !== undefined) a.tilt = op.tilt;
    if (op.roll !== undefined) a.roll = op.roll;
    if (op.attach) {
      // (you may not have been moved yet when the attach comes first: take you as you are)
      const host = S.actors[op.attach] || (op.attach === '@you' && readyActor(S, { who: '@you' })) || (ctx.find(op.attach) && { obj: ctx.find(op.attach).puppet.holder, puppet: ctx.find(op.attach).puppet });
      const node = host?.puppet?.inner.getObjectByName(op.node || 'HeadTop') || host?.obj;
      if (node) {
        a.heldScale = a.obj.scale.x; node.add(a.obj); a.obj.position.set(0, 0, 0); a.attached = node;
        // off: [x, y, z] in metres from the node (Small on Pooh's shoulder, behind his head)
        if (op.off) { node.updateWorldMatrix(true, false); node.matrixWorld.decompose(_p, _q, _s); a.obj.position.set(op.off[0] / _s.x, op.off[1] / _s.y, op.off[2] / _s.z); }
        place(a);
      }
    }
    if (op.say) ctx.bubble(op.who, op.say, () => a.pos, () => (a.puppet?.info?.height || 0.3) + a.y);
    if (op.to || op.y2 !== undefined || op.spin) {
      const to = op.to ? where(op.to, a.pos, S) : null;
      const mv = { a, from: [...a.pos], to, y0: a.y, y1: op.y2 ?? a.y, t: 0, dur: op.dur || 1, hop: op.hop || 0, spin: op.spin || 0, bob: op.bob || 0, walk: op.walk !== false && !!to && !!a.puppet && op.y2 === undefined };
      if (mv.walk && a.puppet) { a.puppet.play(op.gait || (a.walker?.def?.gait) || 'walk'); if (op.face === undefined) a.puppet.faceTarget = Math.atan2(to[0] - a.pos[0], to[1] - a.pos[1]); }
      S.moves.push(mv);
    }
  }
  function settle(mv) {
    const a = mv.a;
    if (mv.to) { a.pos[0] = mv.to[0]; a.pos[1] = mv.to[1]; }
    a.y = mv.y1;
    if (mv.walk && a.puppet) a.puppet.play('idle');
    place(a);
  }

  return {
    get active() { return !!cur; },
    get name() { return cur?.name || null; },
    get t() { return cur ? cur.t : 0; },
    get dur() { return cur ? cur.dur : 0; },
    // the actors on the stage now (for footprints)
    get actors() { return cur ? Object.values(cur.actors) : []; },
    // the friends this stage brings on as its own puppets (by name), loaded or still loading
    get ownCast() { return cur ? new Set((cur.ops || []).filter((o) => o.model && o.who && o.who !== '@you').map((o) => o.who)) : new Set(); },
    // Play a stage by its data. Returns a promise that resolves when it ends (or is skipped).
    play(name, def, vars = {}) {
      if (!def) { console.warn('no stage', name); return Promise.resolve(); }
      return new Promise((resolve) => {
        const ops = (def.ops || []).filter((o) => !o.if || (o.if.startsWith('!') ? !vars[o.if.slice(1)] : vars[o.if]));
        const dur = Math.min(MAX, def.dur || Math.max(0.5, ...ops.map((o) => (o.t || 0) + (o.dur || 0) + 0.3)));
        cur = { name, def, ops: ops.map((o) => ({ ...o, started: false })), t: 0, dur, actors: {}, making: {}, moves: [], resolve, pending: 0 };
        held = 0;
        ctx.skipHint(true);
        if (def.shot !== undefined) ctx.cam.taleShot(def.shot !== null, def.shot ?? 0, def.lift || 0);
        const you = ctx.you(); you.stop?.(); you.anim = null;
      });
    },
    // Each fixed step. Returns true while a stage runs (the play update then does nothing else).
    update(dt) {
      const S = cur; if (!S) return false;
      S.t += dt;
      if (doHeld()) held += dt; else held = 0;
      const skip = held >= 1 || S.skip;
      for (const op of S.ops) if (!op.started && (S.t >= (op.t || 0) || skip)) { op.started = true; begin(S, op); }
      for (const mv of S.moves) {
        if (mv.done) continue;
        mv.t += dt;
        const k = Math.min(1, mv.t / mv.dur), e = ease(k), a = mv.a;
        if (mv.to) { a.pos[0] = lerp(mv.from[0], mv.to[0], mv.walk ? k : e); a.pos[1] = lerp(mv.from[1], mv.to[1], mv.walk ? k : e); }
        a.y = lerp(mv.y0, mv.y1, e) + (mv.hop ? mv.hop * 4 * k * (1 - k) : 0) + (mv.bob ? Math.sin(S.t * 5) * mv.bob : 0);
        if (mv.spin) { if (a.puppet) a.puppet.faceTarget = a.puppet.facing + mv.spin * dt * 6; else a.rot[1] += mv.spin * dt; }
        if (a.puppet) a.puppet.update(dt, mv.walk ? Math.hypot(mv.to[0] - mv.from[0], mv.to[1] - mv.from[1]) / mv.dur : 0);
        place(a);
        if (k >= 1 || skip) { mv.done = true; settle(mv); }
      }
      for (const a of Object.values(S.actors)) if (!a.walker && a.puppet && !S.moves.some((m) => m.a === a && !m.done)) { a.puppet.update(dt, 0); place(a); }
      for (const a of Object.values(S.actors)) if (a.attached) place(a);
      if ((S.t >= S.dur || skip) && S.pending === 0) this.end();
      return true;
    },
    tick(clock) { if (!cur) return; for (const a of Object.values(cur.actors)) if (a.own && a.puppet) a.puppet.tick(clock); },
    skip() { if (cur) cur.skip = true; },
    end() {
      const S = cur; if (!S) return;
      for (const mv of S.moves) if (!mv.done) { mv.done = true; settle(mv); }
      const stays = [];
      for (const a of Object.values(S.actors)) {
        if (a.own && !a.stay) { if (a.attached) a.attached.remove(a.obj); else ctx.scene.remove(a.obj); ctx.dispose?.(a.obj); }
        else if (a.own && a.stay) stays.push(a);
        if (a.real && a.puppet) { a.obj.rotation.x = 0; a.obj.rotation.z = 0; a.obj.visible = true; a.puppet.play('idle'); }
      }
      for (const r of S.hiddenPieces || []) ctx.extra?.hidePiece?.(r, false);
      ctx.unbubble();
      if (S.def.card !== false) ctx.uncard();
      if (!S.def.keepShot) ctx.cam.taleShot(false);
      ctx.skipHint(false);
      cur = null;
      ctx.stayed?.(stays.map((a) => ({ id: a.id, obj: a.obj, puppet: a.puppet, pos: a.pos, y: a.y })));
      S.resolve();
    },
  };
}
