// main.js: boots the game, runs the loop (fixed-step update, the StopClock ticked in update, render every frame in
// play), and holds the screens: title, choose a friend, play (with pause and the journal). window.__game is the
// play-test's hook.

import * as THREE from 'three';
import { claySet, setupRenderer, StopClock, flicker, boil as clayBoil } from '../vendor/claygen/kit/clay.js';
import { clayLens } from '../vendor/claygen/kit/lens.js';
import { loadData } from './world.js';
import { placeLayout, exitPoint, HW, HD } from './layout.js';
import { woodsLayout } from './woods.js';
import { newVisit, takeExit, takeBurrow } from './wander.js';
import { walkMask, crossingCode, CELL } from './grid.js';
import { signPlane } from './signs.js';
import { initModels, instance, instanceNow, isLoaded, preload, modelInfo, disposeObject, loadModel } from './models.js';
import { buildStage, makeGlint } from './stage.js';
import { initSnow, setSnow } from './snow.js';
import { makePrints, makeTracker, feetOf } from './prints.js';
import * as Bag from './schoolbag.js';
import { makeCamera } from './camera.js';
import { makeInput } from './input.js';
import { Puppet, Walker } from './friends.js';
import { makeTaleHost } from './play-tales.js';
import { taleFinds } from './tales.js';
import * as UI from './ui.js';
import { audio } from './audio.js';
import * as Sound from './sound.js';
import { makeJuice, flyToJournal, rumble } from './juice.js';
import { makeWhereNext } from './wherenext.js';
import { mapSVG } from './map.js';
import { makeJournal, findIcon, itemIcon, noteMet } from './journal.js';
import { makeChoose } from './choose.js';
import { makeMarks } from './marks.js';
import { makeOccluder } from './occlude.js';
import { makeTitleOrbit } from './title-orbit.js';
const occluder = makeOccluder();
const whereNext = makeWhereNext();
import { loadSave, writeSave, clearSave, friendSave, freshSave } from './save.js';
import { DIRS, STAGE_VEC, fill, hash, clamp } from './util.js';

// Windows is a computer, whatever its browser says about touch (Chrome there can claim a touchscreen that isn't there, and no mouse)
const phone = !/Windows NT/.test(navigator.userAgent) && matchMedia('(pointer: coarse)').matches;
const bar = document.querySelector('#loading .bar i');
const setBar = (f) => { if (window.__loadBar) window.__loadBar.set(f); else bar.style.width = Math.round(f * 100) + '%'; };
setBar(0.05);
await document.fonts.load('20px "Patrick Hand"').catch(() => {});
await document.fonts.load('20px "IM Fell English"').catch(() => {});
const W = await loadData((p) => fetch(p).then((r) => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); }));
setBar(0.2);
initModels(W.data.models.models, { phone });
initSnow(W.data.weather?.snow?.dust);   // (before any model loads: the dusting is given to allow-listed templates as they load)
const cfg = W.data.camera, FR = W.friends;
Sound.init(W);

// ---------------------------------------------------------------- renderer, set, camera, lens, clock
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
let pixelRatio = Math.min(devicePixelRatio || 1, 1.5);
let lookRatio = null;   // (the pixel ratio while looking around the title: lookStep)
renderer.setPixelRatio(pixelRatio);
renderer.setSize(innerWidth, innerHeight, false);
const scene = new THREE.Scene();
const juice = makeJuice(scene, { phone, reduce: () => G.save?.settings.reduceMotion });
const marks = makeMarks(scene);
scene.background = new THREE.Color('#cfd9cf');
const set = claySet(scene, { light: 'morning', size: 3.4, backdrop: 0xcfe0e8 });
set.backdrop.visible = false;
set.key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
setupRenderer(renderer, set);
renderer.shadowMap.autoUpdate = false;
const cam = makeCamera(cfg);
const lensOpts = { focus: 0.45, band: cfg.lens.band, blur: phone ? cfg.lens.blurPhone : cfg.lens.blur, vignette: cfg.lens.vignette, grain: cfg.lens.grain };
const lens = clayLens(renderer, scene, cam.camera, lensOpts);
const clock = new StopClock({ fps: 12 });
function resize() {
  lookRatio = null;
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(innerWidth, innerHeight, false);
  lens.setSize();
  cam.resize(innerWidth, innerHeight);
  UI.el.turn.hidden = !(phone && innerHeight > innerWidth);
  titleOrbit?.relax();
  G.dirty = true;
}

// ---------------------------------------------------------------- game state
const G = {
  screen: 'loading', friend: null, save: loadSave(), visit: null, loc: null, layout: null, stage: null,
  player: null, roo: null, ctrl: 'player', rooAway: null, npcs: [], finds: [], leadIn: null,
  trans: null, lines: [], bubbleFrom: null, screens: 0, frozen: false, quiet: false, dirty: true, frameLog: [],
  cache: new Map(), lightName: 'morning', lightBase: null, title: null, seedOverride: null, notice: 0, knackHintShown: false,
  lastTalk: {}, flags: {},
};
audio.init(W.data.audio, G.save.settings);
// Mend older saves: a tale done whose find was lost (the page closed during the moment that gave it).
const TALE_FINDS = taleFinds(W.data.tales);
function mendSave(save) {
  let mended = false;
  for (const [fr, f] of Object.entries(save.friends || {})) for (const t of TALE_FINDS) {
    if ((t.friend && t.friend !== fr) || f.tales?.[t.tale]?.state !== 'done' || f.finds.includes(t.find)) continue;
    if (W.data.finds.finds.find((x) => x.id === t.find)?.friend !== fr) continue;
    f.finds.push(t.find); mended = true;
  }
  if (mended) writeSave(save);
  return save;
}
mendSave(G.save);
UI.setTextSize(G.save.settings.textSize);   // (from the start: the title is in the saved size too)
const fs = () => friendSave(G.save, G.friend);
const saved = () => { if (G.friend) G.save.last = G.friend; writeSave(G.save); };
const playerId = () => (G.ctrl === 'roo' ? 'roo' : G.friend);
const variantOf = (id) => (G.friend ? fs().variants[id] || null : null);
const homeOf = () => fs().home || FR[G.friend].home;
const known = (id) => G.friend && fs().visited.includes(id);

// the tales (play-tales.js hosts tales.js and the staged moments)
const host = makeTaleHost({
  stageExtra: {
    prints: (op, at) => stagePrints(op, at),
    puff: (p) => juice.puff(p, 0.06, 12),
    music: (kind) => audio.music(kind),
    hidePiece: (role, on) => { for (const o of G.stage?.pieces || []) if (o.userData.piece?.role === role) { o.visible = !on; const mend = o.getObjectByName('mend'); if (mend) mend.visible = !!G.save.schoolbag?.full; } },
    treasureRow: (at) => treasureRow(at),
  },
  W, G, FR, fs, saved, variantOf, homeOf, scene, cam, UI, audio, instance, modelInfo, flyToJournal, nearestOpen, toScreen, signPlane,
  makePuppet: (id) => makePuppet(id), makePuppetNow: (id) => makePuppetNow(id), instanceNow, preload: (ids) => preload(ids.map((id) => FR[id]?.model || W.npcs[id]?.model || id)), isLoaded,
  say: (l) => say(l), me: () => me(), bubbleAvoid: (sp) => bubbleAvoid(sp),
  enter: (loc, arrive, o) => enter(loc, arrive, o), startTransition: (...a) => startTransition(...a),
});
const tales = host.tales;
tales.on('done', () => audio.sting('fanfare'));
// the weather changed (a snowy tale opened, a snowy morning by the rhythm, the melt): the player's own puppet
// (made once per friend) is dressed for it again
// breath on a snowy day: each puppet's mouth (about four-fifths of its height, a little in front of its face)
juice.setBreathers(() => {
  if (!G.stage?.snow) return [];
  const out = [];
  const add = (id, pup, h) => {
    if (!pup?.holder?.parent) return;
    const f = pup.facing || 0, p = pup.holder.position;
    out.push({ id, at: [p.x + Math.sin(f) * h * 0.22, p.y + h * 0.78, p.z + Math.cos(f) * h * 0.22], dir: [Math.sin(f), Math.cos(f)], scale: Math.max(0.6, h / 0.35) });
  };
  if (G.player) add(G.friend, G.player.puppet, FR[G.friend].height);
  if (G.roo && G.rooAway) add('roo', G.roo.puppet, FR.roo?.height || 0.12);
  for (const n of G.npcs) add(n.id, n.puppet, n.height || 0.3);
  return out;
});
// a friend's snow shaken off (their snowy moment): gone for the day
for (const n of ['pooh', 'eeyore', 'tigger']) tales.on('clump:' + n, () => { (G.visit.clumpsOff ||= {})[n] = true; const p = G.npcs.find((x) => x.id === n)?.puppet; const c = p?.inner.getObjectByName('snow-clump'); if (c) c.parent.remove(c); });
tales.on('weather', () => { if (G.player) dressPuppet(G.player.puppet, G.friend); if (G.roo) dressPuppet(G.roo.puppet, 'roo'); });

// look around the title diorama (title-orbit.js): drag, wheel or pinch, the right stick; eases back to the framed shot
const titleOrbit = makeTitleOrbit({
  el: document.getElementById('title'), orbit: cam.state.orbit, hint: document.getElementById('lookHint'),
  reduce: () => !!G.save.settings.reduceMotion,
  active: () => G.screen === 'title' && UI.topScreen() === 'title' && !G.starting && !!G.title,
  onChange: () => { cam.replace(); G.dirty = true; },
});
const input = makeInput({ canvas, doBtn: UI.el.doBtn, knackBtn: UI.el.knackBtn, stickEl: UI.el.stick, onTap: (x, y) => onTap(x, y) });
UI.el.bubble.addEventListener('pointerdown', (e) => { e.stopPropagation(); input.press('do'); });
document.getElementById('btnPause').addEventListener('click', () => { if (G.screen === 'play' && !UI.topScreen()) openPause(); });
document.getElementById('btnJournal').addEventListener('click', () => { if (G.screen === 'play' && !UI.topScreen()) openJournal(); });
// the map button (and N, or a controller's View button) opens the journal at its map
const openMap = () => { journal.show('places'); openJournal(); };
document.getElementById('btnMap').addEventListener('click', (e) => { e.stopPropagation(); if (G.screen === 'play' && !UI.topScreen()) openMap(); });

// ---------------------------------------------------------------- frame log
function logFrame() {
  // (while a friend's first screen is built the picture is held, so the title is what's still showing)
  const parts = [G.starting ? 'title' : G.screen === 'play' ? 'play' : G.screen];
  const top = UI.topScreen(); if (top && top !== G.screen) parts.push(top);
  if (G.trans) parts.push('fade');
  if (UI.bubbleShown()) parts.push('bubble');
  const name = parts.join('>');
  const last = G.frameLog[G.frameLog.length - 1];
  if (last && last[0] === name) last[1]++;
  else { G.frameLog.push([name, 1]); if (G.frameLog.length > 200) G.frameLog.shift(); }
}

// ---------------------------------------------------------------- light and the day
const TINT = { morning: '#fff6e8', studio: '#ffffff', golden: '#ffe0b0', evening: '#c8a890' };
// The Forest's own light: bright, warm honey and soft cream (the mock pictures), never dim or olive.
// [key colour, key intensity, key direction, fill sky, fill ground, fill intensity, rim colour, rim intensity, exposure]
const LIGHT = {
  morning: [0xfff0d8, 3.2, [-3.6, 3.2, 2.6], 0xfff7ea, 0xead2a8, 1.7, 0xfff2da, 1.0, 1.08],
  studio: [0xfff5e6, 3.3, [-2.2, 4.2, 3.0], 0xfffaf0, 0xe9d3b0, 1.75, 0xfff4e4, 1.0, 1.08],
  golden: [0xffcf90, 3.2, [4.2, 2.2, 1.8], 0xfdebd2, 0xdcae7e, 1.45, 0xffd8a2, 1.3, 1.06],
};
// the winter light (weather.json snow.light): a warm key, the coolness in the fill and rim, exposure down to ~0.9
const WX = W.data.weather?.snow || {};

// the snow models made at #f4f6fa, tinted to sit with the snow on the ground
for (const [id, c] of Object.entries(WX.tint || {})) loadModel(id).then((t) => t.root.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) m.color.set(c); }));
const snowy = () => !!(G.friend && fs().weather?.kind === 'snow');
function winterLight(name) {
  const w = WX.light?.[name] || WX.light?.studio, base = LIGHT[name === 'evening' ? 'golden' : name] || LIGHT.studio;
  const h = (c) => new THREE.Color(c).getHex();
  return [h(w.key), w.keyI, base[2], h(w.fillSky), h(w.fillGround), w.fillI, h(w.rim), w.rimI, w.exposure];
}
function lightFor(n) { return n < 8 ? 'morning' : n < 20 ? 'studio' : n < 32 ? 'golden' : 'evening'; }
function setLight(name) {
  G.lightName = name;
  if (G.stage?.snow && WX.light) {
    set.setLight(winterLight(name));
    G.lightBase = { key: set.key.intensity, fill: set.fill.intensity };
    renderer.toneMappingExposure = set.exposure;
    G.stage?.setTint?.(name === 'evening' ? '#c4ccd8' : '#ffffff');
    scene.background.set(name === 'evening' ? '#8c929c' : WX.sky || '#dfe5ea');
    return;
  }
  set.setLight(LIGHT[name === 'evening' ? 'golden' : name] || name);
  if (name === 'evening') { set.key.intensity *= 0.62; set.fill.intensity *= 0.68; set.rim.intensity *= 0.75; set.key.color.set('#ffaa6a'); }
  G.lightBase = { key: set.key.intensity, fill: set.fill.intensity };
  renderer.toneMappingExposure = set.exposure;
  G.stage?.setTint?.(TINT[name]);
  scene.background.set(name === 'evening' ? '#8a8a8a' : '#cfd9cf');
}

// ---------------------------------------------------------------- building screens
const OPEN_FAR = 0.25;
async function stageFor(loc) {
  const id = loc.type === 'path' ? loc.place : loc.id;
  const sn = snowy() ? ':snow' : '';
  const key = (loc.type === 'path' ? `p:${id}:${variantOf(id) || ''}` : `w:${id}`) + sn + (id === 'christopher-robins' && G.save.schoolbag?.fullSeen ? ':full' : '');
  if (G.cache.has(key)) { const c = G.cache.get(key); G.cache.delete(key); G.cache.set(key, c); return c; }
  const L = loc.type === 'path' ? placeLayout(W, id, variantOf(id)) : woodsLayout(W, G.visit.woods[id].basics, G.friend);
  const st = await buildStage(L, { world: W, known, phone, scatter: G.scatter ?? 1, snow: sn ? WX : null, schoolbagFull: !!G.save.schoolbag?.fullSeen });
  G.cache.set(key, st);
  while (G.cache.size > 5) { const [k, old] = G.cache.entries().next().value; if (old === G.stage) break; G.cache.delete(k); disposeObject(old.root); }
  return st;
}
// Screens dropped from the cache free their GPU memory; the one showing is freed when it's replaced.
function clearCache() { for (const st of G.cache.values()) if (st !== G.stage) disposeObject(st.root); G.cache.clear(); }
function dropStage(st) { if (st && ![...G.cache.values()].includes(st)) disposeObject(st.root); }
const dropPuppet = (p) => { if (p) { scene.remove(p.holder); disposeObject(p.holder); } };

function masksFor(L, who) {
  const f = FR[who];
  const codes = (f.crosses || []).map(crossingCode);
  const walkCodes = f.crossesFlying ? [] : codes;
  const m = { walk: walkMask(L.grid, { radius: f.radius, canCross: (c) => walkCodes.includes(c) }) };
  if (f.flySpeed) m.fly = walkMask(L.grid, { radius: f.radius, canCross: (c) => codes.includes(c), flying: true });
  return m;
}
// The nearest open point to p within reach (rings a cell apart, points about a cell apart round each), else p
// (or null with orNull).
function nearestOpen(mask, p, { reach = 0.8, orNull = false } = {}) {
  if (mask.open(p[0], p[1])) return p;
  for (let r = CELL; r < reach; r += CELL) {
    const n = Math.max(16, Math.ceil((Math.PI * 2 * r) / CELL));
    for (let a = 0; a < n; a++) {
      const q = [p[0] + Math.cos((a / n) * Math.PI * 2) * r, p[1] + Math.sin((a / n) * Math.PI * 2) * r];
      if (Math.abs(q[0]) < HW - 0.05 && Math.abs(q[1]) < HD - 0.05 && mask.open(q[0], q[1])) return q;
    }
  }
  return orNull ? null : p;
}

async function makePuppet(id) {
  return puppetFrom(id, await instance(FR[id]?.model || W.npcs[id]?.model || id));
}
// The same at once, if the model has loaded (else null).
function makePuppetNow(id) { const h = instanceNow(FR[id]?.model || W.npcs[id]?.model || id); return h ? puppetFrom(id, h) : null; }
function puppetFrom(id, h) {
  const info = modelInfo(FR[id]?.model || W.npcs[id]?.model || id) || {};
  const p = new Puppet(h, info, { maxRate: W.data.friends.maxClipRate, airLift: W.data.friends.airborneLift?.y });
  p.id = p.id || id;
  dressPuppet(p, id);
  return p;
}
// Hidden parts, and on a snowy day the ones shown for it (Piglet's scarf; Christopher Robin's muffler and boots,
// with his sandals hidden): every node of a name (the boots are a node per foot). Done whenever a puppet is made,
// and again on every morning and melt for the player's own puppet, which lives across mornings.
function dressPuppet(p, id) {
  const def = FR[id] || W.npcs[id] || {};
  const on = snowy();
  const set = (n, v) => p.inner?.traverse((o) => { if (o.name === n) o.visible = v; });
  for (const n of def.hide || []) set(n, false);
  if (on) { for (const n of def.snowShow || []) set(n, true); for (const n of def.snowHide || []) set(n, false); }
  else for (const n of def.snowHide || []) set(n, true);
}

// A day's visit knows the weather and the shared school-bag (for the woods screens it makes)
const visitOf = (v) => Object.assign(v, { isSnow: () => snowy(), schoolbag: () => G.save.schoolbag });
// snow sliding off a tree now and then (with its sound, sound.js): a puff from a crown on this screen
G.onFlump = () => { const t = (G.stage?.pieces || []).filter((o) => ['tree', 'house'].includes(o.userData.piece?.kind)); if (!t.length) return; const o = t[Math.floor(Math.random() * t.length)]; juice.puff([o.position.x + 0.1, o.position.z + 0.12], (modelInfo(o.userData.piece.model)?.height || 0.8) * 0.6, 14); };

// ---------------------------------------------------------------- footprints in the snow (prints.js)
const tracker = makeTracker((p) => G.prints?.add(p));
const screenKey = (loc) => (loc.type === 'path' ? 'p:' + loc.place : 'w:' + loc.id);
function setupPrints(st, loc) {
  if (G.prints) { scene.remove(G.prints.mesh); G.prints.dispose(); G.prints = null; }
  tracker.reset();
  if (!st.snow) return;
  const vp = (G.visit.prints ||= {});
  const list = (vp[screenKey(loc)] ||= []);
  const P = WX.prints || {};
  G.prints = makePrints(list, { cap: Math.round((P.cap ?? 260) * (G.printScale ?? 1)), merge: P.merge, colour: P.colour, rim: P.rim, ground: (x, z) => st.field.h(x, z) });
  scene.add(G.prints.mesh);
  if (loc.type === 'path') trails(st.layout);
}
// a line of a walker's prints from a to b (kept: made by a tale)
function printLine(id, a, b, kept = true) {
  const f = feetOf(id), d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 0.01) return;
  const rot = Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI;
  const shape = f.shape || id, n = Math.floor(d / f.stride);
  for (let i = 0; i <= n; i++) {
    const k = i / Math.max(1, n), x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k;
    const side = (i % 2 ? 1 : -1) * f.gap * 0.5, cx = Math.cos(rot), sx = Math.sin(rot);
    const put = (sd) => G.prints?.add({ x: x + cx * sd, z: z - sx * sd, rot, shape: ['pooh', 'piglet', 'eeyore', 'owl', 'rabbit', 'kanga', 'roo', 'tigger', 'robin', 'heffalump'].includes(shape) ? shape : 'pooh', size: f.size, kept, t: clock.t });
    if (f.pair) { put(f.gap * 0.5); put(-f.gap * 0.5); } else put(side);
  }
}
// Friends' trails: a friend whose home this is, gone elsewhere for a tale, leaves prints from the door to the way
// they went; in a step that follows trails (tale 17's warm), each friend's own prints lead from the door to them.
function trails(L) {
  const { at } = tales.placement();
  const door = L.stands?.door || L.stands?.step || L.start || [0, 0];
  const cur = tales.current(), s = cur && tales.stepOf(cur);
  for (const [n, a] of Object.entries(at)) {
    if (n === G.friend || !W.npcs[n] && !FR[n]) continue;
    const home = tales.npcHome(n);
    if (home === L.id && a.place !== L.id && a.place && !a.place.startsWith('@')) {
      const dir = tales.route(L.id, a.place);
      if (dir && L.markers?.[dir]) printLine(n, door, L.markers[dir]);
    } else if (s?.trails && a.place === L.id && (s.trigger.npcs || []).includes(n)) {
      const to = L.stands?.[a.stand] || door;
      const ex = Object.entries(L.markers || {}).filter(([d]) => L.edges[d]?.kind === 'path').map(([, m]) => m)[0] || [door[0] + 0.6, door[1] + 0.3];
      if (n === 'owl') printLine(n, door, [(door[0] + to[0]) / 2, (door[1] + to[1]) / 2]);   // (he took off half-way)
      else { printLine(n, ex, door); printLine(n, door, to); }
    }
  }
}
// staged prints: a ring round the spinney's stumps (Pooh's, for Piglet; the joke's extra tracks), or a line
function stagePrints(op, at) {
  // (not snowing: a tale's prints still show, pressed into the earth: the Heffalump's at the Trap)
  if (!G.prints && G.stage && G.loc) {
    const list = ((G.visit.prints ||= {})[screenKey(G.loc) + ':earth'] ||= []), st = G.stage;
    G.prints = makePrints(list, { cap: 80, merge: 0.02, colour: '#5c4630', rim: '#9a8160', ground: (x, z) => st.field.h(x, z) });
    G.prints.earth = true;
    scene.add(G.prints.mesh);
  }
  if (!G.prints) return;
  const id = op.who || 'pooh', L = G.layout;
  if (op.prints === 'line') { printLine(id, at(op.from), at(op.to)); return; }
  if (op.prints === 'ring') {
    const ids = ['stump-1', 'stump-2', 'stump-3', 'stump-4'].map((k) => L.stands?.[k]).filter(Boolean);
    if (ids.length < 3) return;
    const cx = ids.reduce((t, p) => t + p[0], 0) / ids.length, cz = ids.reduce((t, p) => t + p[1], 0) / ids.length;
    const ring = ids.map((p) => { const dx = p[0] - cx, dz = p[1] - cz, l = Math.hypot(dx, dz) || 1; return [p[0] + (dx / l) * 0.16, p[1] + (dz / l) * 0.16]; });
    ring.forEach((p, i) => printLine(id, p, ring[(i + 1) % ring.length]));
  }
}
// The school-bag's twelve laid out in a row on the grass (the full moment)
async function treasureRow(at) {
  const ids = W.data.finds.finds.filter((f) => f.kind === 'treasure').map((f) => f.model);
  const objs = await Promise.all(ids.map((m) => instance(m)));
  // (a shallow arc on the grass at his feet, its ends a little nearer him, so all twelve sit in the picture with him)
  const n = ids.length;
  objs.forEach((o, i) => { const k = (i - (n - 1) / 2) / ((n - 1) / 2); o.position.set(at[0] + k * 0.42, (G.stage?.field?.h(at[0], at[1]) || 0) + 0.002, at[1] - k * k * 0.08 + (i % 2) * 0.025); o.rotation.y = (i % 3 - 1) * 0.3; });
  return objs;
}
function trackPrints() {
  if (!G.prints || !G.layout || G.prints.earth) return;
  const sk = G.printScale ?? 1;
  const cur = tales.current(), s = cur && tales.stepOf(cur);
  const kept = host.staging.active || s?.trigger?.type === 'ring';
  // (from the walkers' own positions: a puppet's holder is only moved when it's drawn)
  const go = (key, id, pup, pos, y = 0, flying = false) => {
    if (!pup?.holder?.parent || !pos) return;
    tracker.step({ key, id, x: pos[0], z: pos[1], rot: (pup.facing || 0) + Math.PI, grounded: !flying && y < 0.03, kept, t: clock.t }, sk);
  };
  if (G.player && !(G.ctrl === 'roo' && G.rooAway)) go('you', G.friend, G.player.puppet, G.player.pos, G.player.y || 0, G.player.flying);
  if (G.roo) go('roo', 'roo', G.roo.puppet, G.roo.pos, G.roo.y || 0);
  for (const n of G.npcs) go('npc:' + n.id, n.id, n.puppet, n.walker?.pos || n.pos, n.y || 0);
  for (const a of host.staging.actors) if (a.puppet && !a.real) go('st:' + a.id, a.puppet.id || a.id, a.puppet, a.pos, a.y || 0);
}

// Swap in a screen. arrive: the edge arrived by (or null for the start spot).
async function enter(loc, arrive, opts = {}) {
  // (while a screen is being built, nothing is said: whoever says it may not be on it yet)
  G.building = (G.building || 0) + 1;
  try { return await enterNow(loc, arrive, opts); } finally { G.building--; }
}
async function enterNow(loc, arrive, { event = null, keepPos = null } = {}) {
  const st = await stageFor(loc);
  if (G.stage) { scene.remove(G.stage.root); if (G.stage !== st) dropStage(G.stage); }
  scene.add(st.root);
  for (const s of st.signposts) s.visible = known(s.userData.to);
  G.stage = st; G.layout = st.layout; G.loc = loc;
  const L = G.layout;
  G.masks = masksFor(L, G.friend);
  const gy = (x, z) => L.grid.deckAt(x, z);
  G.player.ground = gy; if (G.roo) G.roo.ground = gy;
  if (G.ctrl === 'roo') G.rooMasks = masksFor(L, 'roo');
  // the friend arrives
  const who = G.ctrl === 'roo' ? G.roo : G.player;
  let p = keepPos || (arrive ? exitPoint(arrive, 0.22) : L.start);
  p = nearestOpen(G.ctrl === 'roo' ? G.rooMasks.walk : who.flying ? G.masks.fly : G.masks.walk, p);
  who.pos = [...p]; who.vel = [0, 0]; who.path = null; who.anim = null;
  if (arrive) { const v = STAGE_VEC[arrive]; who.puppet.faceTarget = who.puppet.facing = Math.atan2(-v[0], -v[1]); }
  else who.puppet.faceTarget = who.puppet.facing = 0;
  scene.add(who.puppet.holder);
  if (G.ctrl === 'roo' && G.rooAway) scene.remove(G.player.puppet.holder);
  else scene.add(G.player.puppet.holder);
  await placeNpcs();
  await placeFinds();
  setupPrints(st, loc);
  host.onScreen();
  showMarkers();
  if (loc.type === 'path') {
    const f = fs();
    if (!f.visited.includes(loc.place)) f.visited.push(loc.place);
    if (!G.rooAway) f.stopped = { place: loc.place };
  } else if (!G.rooAway) fs().stopped = { place: G.visit.woods[loc.id].departure };
  saved();
  G.screens++;
  whereNext.screen();
  setSnow(st.snow);
  if (st.snow !== G.lightSnow) { G.lightSnow = st.snow; G.lightName = null; }
  const ln = lightFor(G.screens); if (ln !== G.lightName) setLight(ln); else if (!st.snow) st.setTint(TINT[ln]);
  await Sound.screen(G, L, loc);
  const bee = (L.pieces || []).find((p) => p.role === 'bee-tree');
  await juice.setScreen(L, { evening: G.lightName === 'evening', rain: L.weather === 'rain' && !st.snow, snow: st.snow ? WX : null, beeTree: bee && !st.snow ? bee.at : null, field: st.field });
  cam.update(who.pos, 0, true, who.flying ? 0 : who.y || 0);
  UI.showPlaceName(L.name);
  renderer.shadowMap.needsUpdate = true;
  G.dirty = true;
}

async function placeNpcs() {
  for (const n of G.npcs) dropPuppet(n.puppet);
  G.npcs = [];
  if (G.ctrl === 'roo' && G.rooAway) return;
  const L = G.layout;
  // who's here by the placement rule (tales.js): the current tale's cast first, a lead-in visitor at your door,
  // a follower, parked Roo, then friends at home; and a chance meeting in the woods
  for (const w of host.wanted()) {
    const pup = await makePuppet(w.id);
    if (G.npcs.some((n) => n.id === w.id)) continue;
    const pos = w.at;
    pup.facing = pup.faceTarget = Math.atan2(G.player.pos[0] - pos[0], G.player.pos[1] - pos[1]) * 0.5;
    pup.play('idle');
    pup.place(pos[0], pos[1], L.grid.deckAt(pos[0], pos[1]) + (w.y || 0));
    scene.add(pup.holder);
    // a snowy day at home: their snowy thing (Piglet sweeping, Rabbit digging), and snow on Pooh's head and
    // Eeyore's back until it comes off in their moment
    const sn = G.stage?.snow && w.why === 'at home' ? WX.npcs?.[w.id] : null;
    if (sn?.clip && pup.clips?.some?.((c) => c.name === sn.clip)) pup.play(sn.clip);
    if (sn?.attach && !(G.visit.clumpsOff ||= {})[w.id]) {
      const node = pup.inner.getObjectByName(sn.attach), c = await instance(WX.attach?.model || 'snow-clump');
      if (node && c) { node.updateWorldMatrix(true, false); const sc = new THREE.Vector3(); node.getWorldScale(sc); c.scale.divide(sc); node.add(c); c.name = 'snow-clump'; }
    }
    G.npcs.push({ ...w, pos, puppet: pup, height: (FR[w.id] || W.npcs[w.id]).height });
  }
}

const FIND_BY_ID = Object.fromEntries(W.data.finds.finds.map((f) => [f.id, f]));
async function placeFinds() {
  for (const f of G.finds) { scene.remove(f.obj); disposeObject(f.obj); }
  G.finds = [];
  const L = G.layout, list = [];
  const owner = G.friend;
  if (G.loc.type === 'path') {
    // Christopher Robin's things, until any friend has found them (the same save for all)
    const sb = G.save.schoolbag;
    for (const f of W.data.finds.finds) if (f.kind === 'treasure' && f.place === G.loc.place && !sb.found[f.id]) list.push({ id: f.id, model: f.model, at: f.at, y: 0, needs: null, def: f, treasure: true });
    for (const f of W.data.finds.finds) if (f.place === G.loc.place && f.friend === owner && f.needs !== 'tale' && f.needs !== 'balloon' && !fs().finds.includes(f.id) && (!f.variant || f.variant === variantOf(f.place))) list.push({ id: f.id, model: f.model, at: f.at, y: f.height || 0, needs: f.needs || null, spot: f.spot, def: f });
  } else {
    const b = L.basics, done = G.visit.found || (G.visit.found = {});
    const ownModel = FR[owner].collects?.model || 'feather';
    const curModel = (cid) => W.data.curiosities.curiosities.find((c) => c.id === cid)?.model || 'feather';
    const tr = L.wildFind?.treasure && W.data.finds.finds.find((f) => f.id === L.wildFind.treasure);
    if (tr) { if (!G.save.schoolbag.found[tr.id]) list.push({ id: tr.id, model: tr.model, at: L.wildFind.at, y: 0, needs: null, def: tr, treasure: true }); }
    else if (L.wildFind && !done[b.id + ':wild']) list.push({ id: b.id + ':wild', model: L.wildFind.kind === 'own' ? ownModel : curModel(L.wildFind.curiosity), at: L.wildFind.at, y: 0, needs: null, woods: L.wildFind });
    const sp = L.spots[0];
    if (sp && !done[b.id + ':spot']) list.push({ id: b.id + ':spot', model: sp.findKind === 'own' ? ownModel : curModel(sp.curiosity), at: sp.at, y: 0, needs: sp.knack === 'think' ? 'think' : sp.knack === 'roo' ? 'roo' : sp.knack === 'fly' ? 'fly' : sp.knack, spot: 'woods-spot', woods: { kind: sp.findKind, curiosity: sp.curiosity } });
  }
  for (const f of list) {
    const obj = await instance(f.model);
    // on the ground where it lies (a bank's top, too), or at its own height (a branch)
    obj.position.set(f.at[0], f.y || Math.max(0, G.stage?.field?.h(f.at[0], f.at[1]) || 0), f.at[1]);
    // the glint is a child of the find, so undo the find's own scale on it
    const k = 1 / (obj.scale.x || 1);
    // (Christopher Robin's things glint with a little blue paper star, not the gold)
    const g = makeGlint(0.07 * k, f.treasure ? '#6f9be8' : null); g.position.set(0, (modelInfo(f.model)?.height ?? 0.12) + 0.05 * k, 0); g.userData.k = k; obj.add(g);
    obj.visible = f.needs !== 'think';
    obj.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    scene.add(obj);
    G.finds.push({ ...f, obj, glint: g });
  }
}

// ---------------------------------------------------------------- speech and thought
function say(lines) {
  if (!lines.length) return;
  for (const l of lines) G.lines.push(...UI.inParts({ who: l.thought ? '' : FR[l.who]?.name || W.npcs[l.who]?.name || '', text: l.text, thought: l.thought }).map((text) => ({ ...l, text })));
  if (!UI.bubbleOpen()) nextLine();
}
function think(text) { say([{ who: G.friend, text, thought: true }]); }
function nextLine() {
  const l = G.lines.shift();
  if (!l) { UI.hideBubble(); G.bubbleSince = null; G.speaking = null; return; }
  const who = l.who;
  G.speaking = l.thought ? null : who;
  const name = FR[who]?.name || W.npcs[who]?.name || '';
  if (!l.thought) audio.pip(FR[who]?.pip || W.npcs[who]?.pip || 'music-box');
  const speaker = () => {
    if (who === G.friend || who === 'roo') { const w = who === 'roo' && G.roo ? G.roo : G.player; return { pos: w.pos, h: w.def.height, y: w.puppet.holder.position.y }; }
    const n = G.npcs.find((x) => x.id === who); if (n) return { pos: n.pos, h: n.height, y: n.puppet.holder.position.y };
    // whoever is in Kanga's pouch (Roo, or Piglet being Roo) speaks from it
    if ((who === 'roo' || (who === 'piglet' && tales.flags().pigletInPouch)) && G.friend === 'kanga') return { pos: G.player.pos, h: G.player.def.height, y: G.player.puppet.holder.position.y };
    return null;
  };
  // (for the play-test: a line from someone who isn't on the screen)
  if (!speaker()) (G.offscreen ||= []).push({ who, text: l.text.slice(0, 50), at: G.loc?.place || G.loc?.id || null });
  G.bubbleFrom = { pos: [...(G.ctrl === 'roo' ? G.roo.pos : G.player.pos)], t: 0, thought: !!l.thought };
  UI.showBubble({ who: l.thought ? '' : name, text: l.text, more: G.lines.length > 0, thought: l.thought,
    at: () => { const s = speaker(); return s ? toScreen([s.pos[0], s.y + s.h + 0.03, s.pos[1]]) : null; },
    avoid: () => bubbleAvoid(speaker()) });
}
// Screen boxes the bubble must keep off: every friend on the screen, the finds, and the set piece next to the
// speaker (the bridge they lean on, the door they stand at).
function screenBox(pos, y0, h, wide = 0.55) {
  const a = toScreen([pos[0], y0, pos[1]]), b = toScreen([pos[0], y0 + h, pos[1]]), r = Math.abs(a[1] - b[1]) * wide * 0.5 + 6;
  return { x0: Math.min(a[0], b[0]) - r, x1: Math.max(a[0], b[0]) + r, y0: Math.min(a[1], b[1]) - 6, y1: Math.max(a[1], b[1]) + 4 };
}
const pieceBox = new THREE.Box3(), pieceV = new THREE.Vector3();
function bubbleAvoid(sp) {
  const out = [];
  // the speaker's own box a little; every other friend a great deal (a bubble must never cover the friend you visit)
  const self = (pos) => !!sp && sp.pos === pos;
  for (const w of [G.player, G.roo]) if (w && w.puppet.holder.parent) out.push({ ...screenBox(w.pos, w.puppet.holder.position.y, w.def.height, w.def.height < 0.3 ? 1 : 0.6), weight: self(w.pos) ? 3 : 40, friend: !self(w.pos), self: self(w.pos) });
  for (const n of G.npcs) out.push({ ...screenBox(n.pos, n.puppet.holder.position.y, n.height, 0.6), weight: self(n.pos) ? 3 : 40, friend: !self(n.pos), self: self(n.pos) });
  for (const f of G.finds) if (f.obj.visible) out.push(screenBox(f.at, f.y || 0, 0.12, 1.2));
  // a staged moment's own props on the ground (the treasure row laid out on the grass): the bubble keeps off them
  if (host.staging.active) for (const a of host.staging.actors) if (a.own && !a.puppet && a.obj?.visible && a.obj.parent && a.pos) out.push({ ...screenBox(a.pos, a.y || 0, 0.06, 1.4), weight: 20 });
  if (sp && G.stage) {
    for (const o of G.stage.pieces) {
      const pc = o.userData.piece; if (!pc || pc.dressing || pc.kind === 'tree') continue;
      if (Math.hypot(pc.at[0] - sp.pos[0], pc.at[1] - sp.pos[1]) > 0.55) continue;
      pieceBox.setFromObject(o);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < 8; i++) {
        pieceV.set(i & 1 ? pieceBox.max.x : pieceBox.min.x, i & 2 ? Math.min(pieceBox.max.y, 0.6) : pieceBox.min.y, i & 4 ? pieceBox.max.z : pieceBox.min.z);
        const s = toScreen([pieceV.x, pieceV.y, pieceV.z]); x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
      }
      if ((x1 - x0) * (y1 - y0) < innerWidth * innerHeight * 0.3) out.push({ x0, y0, x1, y1, weight: 1 });
    }
  }
  return out;
}
const tmpV = new THREE.Vector3();
function toScreen([x, y, z]) {
  tmpV.set(x, y, z).project(cam.camera);
  return [(tmpV.x + 1) / 2 * innerWidth, (1 - tmpV.y) / 2 * innerHeight];
}

// ---------------------------------------------------------------- starting and stopping
async function startFriend(id, { carryOn = false } = {}) {
  host.reset();
  G.friend = id; G.ctrl = 'player'; G.roo = null; G.rooAway = null;
  const f = fs();
  G.save.last = id;
  G.visit = visitOf(newVisit({ seed: G.seedOverride ?? ((Date.now() ^ hash(id)) >>> 0), friend: id }));
  G.screens = 0; G.lightName = null; G.lines = []; UI.hideBubble(true);
  if (G.stage) { scene.remove(G.stage.root); const old = G.stage; G.stage = null; clearCache(); disposeObject(old.root); } else clearCache();
  if (G.player) dropPuppet(G.player.puppet);
  if (G.roo) dropPuppet(G.roo.puppet);
  const pup = await makePuppet(id);
  await Promise.race([audio.need(Sound.friendSounds(id)), new Promise((r) => setTimeout(r, 2500))]);
  audio.stream(Sound.restSounds());
  G.player = new Walker(FR[id], pup);
  if (G.title) { scene.remove(G.title.root); for (const p of G.title.cast) scene.remove(p.holder); }
  if (G.player) { for (const n of G.npcs) dropPuppet(n.puppet); G.npcs = []; }
  const home = homeOf();
  const first = !f.started;
  let loc = { type: 'path', place: home };
  if (carryOn && f.stopped?.place && W.place[f.stopped.place]) loc = { type: 'path', place: f.stopped.place };
  const morning = !carryOn || loc.place === home;
  G.leadIn = null; G.talkedToday = {}; G.leftHome = false; host.queue.length = 0; G.toBed = null;
  f.started = true; saved();
  G.screen = 'play';
  cam.stillShot(null);
  lens.set({ blur: lensOpts.blur });
  lens.track(G.player.puppet.holder);
  if (first) host.queue.push({ say: FR[id].firstMorning.map((t) => ({ who: id, text: t, thought: true })) });
  if (morning) tales.onMorning();
  await enter(loc, null);
  UI.closeAll();
  UI.el.hud.hidden = false;
  if (first) {
    UI.el.knackBtn.classList.add('pulse'); setTimeout(() => UI.el.knackBtn.classList.remove('pulse'), 2000);
    G.knackPulse = 1.8;
  }
}
// Bed: "And so to bed." over tonight's screen first; only once the card is done does the night go by (a fade) and
// the morning come, with its light and its weather (a snowy morning is never seen under the bedtime card).
function morning() {
  if (G.toBed) return G.toBed;
  return (G.toBed = new Promise((resolve) => {
    UI.hideBubble(); G.lines = [];
    host.queue.push({ card: 'And so to bed.', sub: host.homeLine('bed') || '' }, { fn: () => {
      G.visit = visitOf(newVisit({ seed: (Date.now() ^ 0x5bd1e995) >>> 0, friend: G.friend }));
      G.screens = 0; G.lightName = null;
      fs().day = (fs().day || 1) + 1; saved();
      G.leadIn = null; G.talkedToday = {}; G.leftHome = false;
      clearCache();
      // (the morning's own beats, its card and lead-in, wait in the queue until the new screen is in)
      tales.onMorning();
      startTransition({ type: 'path', place: homeOf() }, null, '', () => { G.toBed = null; resolve(); });
    } });
  }));
}

// ---------------------------------------------------------------- exits
function edgeOK(who, dir) {
  const L = G.layout, e = L.edges[dir];
  if (who === 'roo') return W.canTake('roo', e, { asRoo: true });
  if (host.holdExits() || host.followerBlocks(e)) return false;
  if (G.loc.type === 'woods') return e.kind !== 'blocked';
  return W.canTake(G.friend, e, { flying: G.player.flying });
}
function exitLabel(dir) {
  const L = G.layout, e = L.edges[dir];
  if (G.ctrl === 'roo') return edgeOK('roo', dir) ? (known(e.to?.[0]) ? W.place[e.to[0]].name : 'Somewhere new') : null;
  if (e.kind === 'blocked' || e.impassable) return null;
  if (e.kind === 'crossing' && !edgeOK(G.friend, dir)) {
    if (FR[G.friend].crossesFlying && (FR[G.friend].crosses || []).includes(e.crossing)) return 'Fly over';
    return null;
  }
  if (e.kind === 'path' || e.kind === 'crossing') return known(e.to[0]) ? W.place[e.to[0]].name : 'Somewhere new';
  // a woods edge: where it went before, if it went to a path screen
  const r = G.loc.type === 'woods' ? G.visit.woods[G.loc.id].exits[dir] : null;
  if (r?.type === 'path' && known(r.place)) return W.place[r.place].name;
  return 'Into the woods';
}
function onExit(dir) {
  if (G.trans) return;
  if (G.ctrl === 'roo') return rooExit(dir);
  const before = G.loc;
  tales.onLeave();
  const res = takeExit(W, G.visit, G.loc, dir, { variantOf, home: homeOf(), canTake: (e) => W.canTake(G.friend, e, { flying: G.player.flying }) });
  if (!res) return;
  const name = res.loc.type === 'path' ? W.place[res.loc.place].name : G.visit.woods[res.loc.id].basics.name;
  // stepping out of your own home for the first time today
  const leaving = before?.type === 'path' && before.place === homeOf() && !G.leftHome;
  if (leaving) G.leftHome = true;
  startTransition(res.loc, res.arrive, name, () => {
    if (leaving) { const l = host.homeLine('leave'); if (l) think(l); }
    if (res.event === 'home') { audio.sfx('home-chime'); juice.sparkle(me().pos, 0.15, true); think(FR[G.friend].homeThought); }
    else if (res.event === 'out') think(`Oh! ${W.place[res.loc.place].name}.`);
    const said = tales.onEnter(res.loc);
    // (an offer alone waits for the arrival thought: the tale's offer comes second)
    const a = (!said || said === 'offer') && res.loc.type === 'path' && !['home', 'out'].includes(res.event) && host.arrival(res.loc.place);
    if (a) think(a);
    // the school-bag filled while he was away: the moment waits for him to be at home
    if (!said && res.loc.type === 'path' && res.loc.place === 'christopher-robins' && G.save.schoolbag.full && !G.save.schoolbag.fullSeen && robinHere()) fullMoment();
  });
  G.lastExit = { from: before, dir, event: res.event };
}
function startTransition(loc, arrive, name, after, opts = {}) {
  G.trans = { phase: 'out', t: 0, loc, arrive, name, after, opts, p: null, done: false };
  audio.sfx('paper-rustle', { vol: 0.7, vary: 0.1 });
  UI.hideBubble(); G.lines = [];
  G.player.stop(); G.roo?.stop?.();
}
function updateTransition(dt) {
  const T = G.trans, D = 0.25;
  T.t += dt;
  if (T.phase === 'out') {
    UI.fadeTo(Math.min(1, T.t / D), T.name);
    if (T.t >= D) {
      T.phase = 'wait';
      T.p = enter(T.loc, T.arrive, T.opts).then(() => { T.done = true; }, (e) => { console.error(e); T.done = true; });
    }
  } else if (T.phase === 'wait') {
    if (T.done) { T.phase = 'in'; T.t = 0; }
  } else {
    UI.fadeTo(Math.max(0, 1 - T.t / D));
    if (T.t >= D) { G.trans = null; UI.fadeTo(0); T.after?.(); }
  }
}

// ---------------------------------------------------------------- Roo on his own
async function rooOut() {
  const k = G.player;
  const pup = await makePuppet('roo');
  G.roo = new Walker(FR.roo, pup);
  G.roo.ground = G.player.ground;
  const fwd = [Math.sin(k.puppet.facing), Math.cos(k.puppet.facing)];
  G.rooMasks = masksFor(G.layout, 'roo');
  G.roo.pos = nearestOpen(G.rooMasks.walk, [k.pos[0] + fwd[0] * 0.18, k.pos[1] + fwd[1] * 0.18]);
  pup.facing = pup.faceTarget = k.puppet.facing;
  scene.add(pup.holder);
  k.puppet.setNodeVisible(FR.kanga.rooNode || 'roo', false);
  pup.play('hop-out', { restart: true });
  G.ctrl = 'roo';
  k.stop(); k.puppet.play('idle');
  lens.track(pup.holder);
}
function rooIn(line = null) {
  if (!G.roo) return;
  audio.sfx('roo-hop-in');
  dropPuppet(G.roo.puppet);
  G.player.puppet.setNodeVisible(FR.kanga.rooNode || 'roo', true);
  G.roo = null; G.ctrl = 'player';
  lens.track(G.player.puppet.holder);
  if (line) say([{ who: 'kanga', text: line }]);
}
function rooExit(dir) {
  if (edgeOK('roo', dir)) {
    const e = G.layout.edges[dir];
    if (!G.rooAway) {
      G.rooAway = { loc: G.loc, kangaPos: [...G.player.pos], gapDir: dir };
      const line = W.data.talk.thoughts.rooWait;
      startTransition({ type: 'path', place: e.to[0] }, e.to[1], W.place[e.to[0]].name, () => { if (!tales.onEnter({ type: 'path', place: e.to[0] }, 'roo')) say([{ who: 'kanga', text: line }]); });
    } else {
      const back = G.rooAway; G.rooAway = null;
      startTransition(back.loc, null, W.place[back.loc.place].name, () => rooIn('In you get, dear.'), { keepPos: back.kangaPos });
      G.pendingRooPos = exitPoint(back.gapDir, 0.25);
    }
    return;
  }
  if (G.rooAway) { say([{ who: 'roo', text: W.data.talk.thoughts.rooNoMama }]); G.roo.pos = exitPoint(dir, 0.3); return; }
  // leaving by any other edge as Roo: he hops back in first
  rooIn(W.data.talk.thoughts.rooHopIn);
}

// ---------------------------------------------------------------- Do and Knack
const me = () => (G.ctrl === 'roo' ? G.roo : G.player);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function doTarget() {
  const w = me(), p = w.pos;
  if (UI.bubbleOpen()) return { kind: 'next', label: 'Next' };
  // a find right at your feet comes before a tale's stand nearby
  const close = G.finds.find((x) => x.obj.visible && !x.needs && dist(x.at, p) < 0.16);
  if (close) return { kind: 'find', find: close, label: 'Pick up' };
  // right at your own door: bed (or a rest), even with a friend standing by or a toy beside it
  const atDoor = G.loc.type === 'path' && G.loc.place === homeOf() && G.ctrl === 'player' && dist(G.layout.stands.door || G.layout.start, p) < 0.16;
  // (an offer is for the whole screen: a friend beside you is talked to instead, so a step's talk line for them,
  // like tale 17's "Warm, Rabbit?", wins over a lead-in; and talking to the offer's own friend takes it)
  // (likewise the school-bag, when you stand at it)
  const bagAt = G.loc.type === 'path' && G.loc.place === 'christopher-robins' && G.ctrl === 'player' && G.layout.stands['school-bag'];
  const bagClose = !!bagAt && dist(bagAt, p) < 0.2 && ((fs().pocket || []).length > 0 || G.save.schoolbag.full);
  const npcClose = G.npcs.some((n) => dist(n.pos, p) < 0.42);
  // (and a friend an open step wants a word with is talked to, not set off on their snowy moment: Rabbit in tale 17)
  const wanted = G.npcs.find((n) => dist(n.pos, p) < 0.42 && tales.wantsTalk(n.id));
  if (G.loc.type === 'path') { const t = tales.doTarget(G.loc.place, p, G.ctrl === 'roo' ? 'roo' : null); if (t && !(atDoor && (t.kind === 'toy' || t.kind === 'offer')) && !((npcClose || bagClose) && t.kind === 'offer') && !(wanted && t.kind === 'toy' && t.toy?.npc === wanted.id)) return { kind: 'tale', label: t.label || 'Do' }; }
  if (atDoor) return { kind: 'bed', label: G.lightName === 'evening' ? 'Go to bed' : 'Have a rest' };
  // the school-bag on Christopher Robin's gate
  if (bagClose && !host.busy) {
    if ((fs().pocket || []).length) return { kind: 'schoolbag', label: 'Put Christopher Robin\'s things in' };
    if (G.save.schoolbag.full) return { kind: 'schoolbag-look', label: 'Look in the school-bag' };
  }
  const npc = G.npcs.filter((n) => dist(n.pos, p) < 0.42).sort((a, b) => dist(a.pos, p) - dist(b.pos, p))[0];
  const f = G.finds.filter((x) => x.obj.visible && dist(x.at, p) < 0.35).sort((a, b) => dist(a.at, p) - dist(b.at, p))[0];
  if (npc && (!f || dist(npc.pos, p) < dist(f.at, p))) return { kind: 'talk', npc, label: 'Talk' };
  if (f) {
    const ok = !f.needs || f.needs === 'think' || (f.needs === 'fly' && G.player.flying) || (f.needs === 'roo' && G.ctrl === 'roo');
    return ok ? { kind: 'find', find: f, label: 'Pick up' } : { kind: 'needknack', find: f, label: 'Look' };
  }
  if (G.loc.type === 'path' && G.loc.place === homeOf() && G.ctrl === 'player') {
    const door = G.layout.stands.door || G.layout.start;
    if (dist(door, p) < 0.3) return { kind: 'bed', label: G.lightName === 'evening' ? 'Go to bed' : 'Have a rest' };
  }
  return null;
}
function doAction() {
  const t = doTarget();
  if (!t) return;
  if (t.kind === 'next') { nextLine(); return; }
  me().stop();
  if (t.kind === 'talk') {
    const n = t.npc;
    me().puppet.faceTarget = Math.atan2(n.pos[0] - me().pos[0], n.pos[1] - me().pos[1]);
    n.puppet.faceTarget = Math.atan2(me().pos[0] - n.pos[0], me().pos[1] - n.pos[1]);
    if (tales.onTalk(n.id, G.loc.type === 'path' ? G.loc.place : null)) return;
    say(host.talkLine(n.id));
    return;
  }
  if (t.kind === 'tale') { tales.onDo(G.loc.place, me().pos, G.ctrl === 'roo' ? 'roo' : null); return; }
  if (t.kind === 'find') { collect(t.find); return; }
  if (t.kind === 'schoolbag') { giveThings(); return; }
  // (a look in the mended bag: a short thought, not the full moment again)
  if (t.kind === 'schoolbag-look') { think(W.data.talk.thoughts.schoolbagLook); return; }
  if (t.kind === 'needknack') { think(G.friend === 'kanga' ? 'Roo could get that, if he hopped out.' : 'I could get that with my knack, I think.'); return; }
  if (t.kind === 'bed') {
    audio.sfx('bed-chime');
    // a rest in the day only moves the day on when something's waiting for the morning
    if (G.lightName !== 'evening' && !tales.whereNextInfo(G.loc).action?.type?.startsWith('morning')) { think(host.homeLine('rest') || 'A little rest.'); return; }
    morning();
  }
}
function collect(f) {
  scene.remove(f.obj); disposeObject(f.obj);
  G.finds = G.finds.filter((x) => x !== f);
  const fr = fs();
  let line, extra = null;
  if (f.treasure) {
    // into this friend's pocket; found for everyone at once
    // (Roo, out of the pouch, finds it for Kanga: it goes in her pocket, and the page says Roo found it)
    const r = Bag.find(G.save, G.friend, f.id, G.loc.type === 'path' ? G.loc.place : 'woods');
    if (G.ctrl === 'roo') G.save.schoolbag.found[f.id] = 'roo';
    line = f.def.line;
    if (r?.first) extra = W.data.talk.thoughts.treasureFirst;
  }
  else if (f.def) { fr.finds.push(f.id); line = fill(f.def.line, { you: FR[G.friend].name }); }
  else {
    G.visit.found[f.id] = true;
    if (f.woods.kind === 'own') { fr.woodsFinds = (fr.woodsFinds || 0) + 1; line = `A ${FR[G.friend].collects.one}! One to keep.`; }
    else { const c = W.data.curiosities.curiosities.find((x) => x.id === f.woods.curiosity); if (c && !fr.curiosities.includes(c.id)) fr.curiosities.push(c.id); line = `${c?.name || 'Something curious'}. How very interesting.`; }
  }
  saved();
  if (f.treasure) audio.sfx('find-chime', { rate: (audio.data?.chime?.[G.ctrl === 'roo' ? 'roo' : G.friend] ?? 1) * 1.1225, vol: 0.8, minGap: 0.2 });
  else audio.chime(G.ctrl === 'roo' ? 'roo' : G.friend);
  audio.sfx('pop-crumbs', { vol: 0.8 });
  const fp = f.obj?.position;
  // (a treasure flies into the pocket, which is put up first: on the first find there was none yet to fly to)
  if (f.treasure) showBag();
  const pocketEl = f.treasure ? UI.el.bag.querySelector('.item:last-child') : null;
  if (fp) { juice.crumbs([fp.x, fp.z], fp.y + 0.03); flyToJournal(toScreen([fp.x, fp.y + 0.05, fp.z]), undefined, f.treasure ? `assets/img/icons/${f.model}.webp` : findIcon(W, G.friend, f), pocketEl); }
  rumble(G.save.settings.vibration, 0.35, 90);
  const clip = f.def?.verdict && me().puppet.has('taste') ? 'taste' : 'cheer';
  if (clip === 'taste') audio.sfx('tigger-taste');
  me().puppet.play(clip, { restart: true });
  me().stage(clip, 0.8, { clip });
  say([{ who: G.ctrl === 'roo' ? 'roo' : G.friend, text: line, thought: !!f.treasure }, ...(extra ? [{ who: G.friend, text: extra, thought: true }] : []), ...(f.def?.answer ? [{ who: G.friend, text: f.def.answer, thought: true }] : [])]);
  if (f.def && !f.treasure) tales.onFound(f.id);
}

// ---------------------------------------------------------------- Christopher Robin's school-bag
const robinHere = () => G.npcs.some((n) => n.id === 'robin');
function giveThings() {
  const here = robinHere();
  const { given: things, moment } = Bag.give(G.save, G.friend, W, here);
  for (const id of things) {
    const def = W.data.finds.finds.find((f) => f.id === id);
    host.queue.push({ stage: 'schoolbag-give' });
    if (here && def?.given) host.queue.push({ say: [{ who: 'robin', text: def.given }] });
  }
  if (!here) host.queue.push({ say: [{ who: G.friend, text: W.data.talk.thoughts.treasureAway, thought: true }] });
  saved();
  if (moment) fullMoment();
}
// the bag at the top of the screen: the tale things carried, and the pocket of Christopher Robin's things
function showBag() {
  const pk = (fs().pocket || []).length;
  UI.setBag([...fs().bag.map((it) => ({ id: it, name: W.data.tales.items?.[it]?.name || it, icon: itemIcon(W, it) })), ...(pk ? [{ id: 'cr-things:' + pk, name: `Christopher Robin's things (${pk})`, icon: 'assets/img/icons/school-bag-56.webp', count: pk }] : [])]);
}
// the school-bag's stand as a tap target, like a tale's stand (tapping the bag walks you to its front and does it)
function bagSpot() {
  const at = G.loc?.place === 'christopher-robins' && G.ctrl === 'player' && G.layout.stands['school-bag'];
  if (!at || !((fs().pocket || []).length || G.save.schoolbag.full)) return [];
  return [{ at, kind: 'schoolbag', label: 'School-bag', spot: 'school-bag' }];
}
// the twelfth in: he tips it out, counts them, mends it with the string, and a gold star for everybody
function fullMoment() {
  const sb = G.save.schoolbag;
  host.queue.push({ stage: 'schoolbag-full' }, { say: [{ who: 'robin', text: 'I get a gold star at school when I\'ve been good. This one\'s for everybody.' }] }, { fn: () => {
    // the bag on the gate is mended from now on, and the THANK YOU notice is up
    Bag.sawFull(G.save); saved();
    G.stage?.root.traverse((o) => { if (o.name === 'mend') o.visible = true; });
    for (const k of [...G.cache.keys()]) if (k.startsWith('p:christopher-robins')) { const c = G.cache.get(k); if (c !== G.stage) { G.cache.delete(k); disposeObject(c.root); } }
    host.refresh?.();
  } });
}

function nearestSpot(knack, r = 0.55) {
  const p = me().pos;
  return (G.layout.spots || []).filter((s) => s.knack === knack && dist(s.at, p) < r).sort((a, b) => dist(a.at, p) - dist(b.at, p))[0];
}
function findAtSpot(s) { return G.finds.find((f) => f.spot === s.id); }
function forward(d) { const w = me(), f = w.puppet.facing; return [w.pos[0] + Math.sin(f) * d, w.pos[1] + Math.cos(f) * d]; }
function nearCrossing() {
  const p = me().pos;
  return DIRS.find((d) => G.layout.edges[d].kind === 'crossing' && dist(exitPoint(d, 0.2), p) < 0.5);
}
function knack() {
  const w = me(), id = G.ctrl === 'roo' ? 'roo' : G.friend, k = FR[id].knack.id;
  if (G.loc.type === 'path' && tales.onKnack(G.loc.place, w.pos, G.ctrl === 'roo' ? 'roo' : null)) return;
  if (host.perched) return;
  glance();
  if (G.ctrl === 'roo') {
    if (G.rooAway) { const back = G.rooAway; G.rooAway = null; startTransition(back.loc, null, W.place[back.loc.place].name, () => rooIn('In you get, dear.'), { keepPos: back.kangaPos }); return; }
    w.stage('hop', 0.35, { hop: 0.1, to: G.player.pos, clip: 'hop-in', then: () => rooIn() });
    return;
  }
  // a crossing nearby that this friend can take: go over it
  const cd = nearCrossing();
  if (cd && k !== 'fly' && edgeOK(G.friend, cd)) { Sound.knack(k, { crossing: cd, layout: G.layout }); const ep = exitPoint(cd, -0.1); w.setPath(G.masks.walk, exitPoint(cd, 0.1), null, ep); w.puppet.play(k === 'bounce' ? 'bounce' : 'walk', { restart: true }); return; }
  // Rabbit at a burrow: down it, and up whichever burrow he chooses
  if (k === 'dig' && FR[G.friend].burrows) { const b = burrowHere(); if (b) { burrowDive(b); return; } }
  const spot = nearestSpot(k);
  const sf = spot && findAtSpot(spot);
  Sound.knack(k, { flying: w.flying, spot });
  switch (k) {
    case 'think': {
      w.stage('think', 1.4, { clip: w.puppet.has('think') ? 'think' : 'idle' });
      const hidden = G.finds.filter((f) => f.needs === 'think' && !f.obj.visible);
      hidden.forEach((f) => { f.obj.visible = true; });
      // he turns his head to it, and says where
      if (hidden[0]) { w.puppet.faceTarget = Math.atan2(hidden[0].at[0] - w.pos[0], hidden[0].at[1] - w.pos[1]); }
      const near = G.finds.filter((f) => f.obj.visible).sort((a, b) => dist(a.at, w.pos) - dist(b.at, w.pos))[0];
      think(hidden.length ? "There's a smell of honey somewhere about. Over there, I think." : near ? 'Something over there, I think. Think, think, think.' : 'Think, think, think. Nothing much here, I think.');
      return;
    }
    case 'fly': {
      if (!w.flying) { w.flying = true; w.yTarget = FR.owl.flyHeight; w.puppet.play(w.puppet.has('flap') ? 'flap' : 'jump', { restart: true }); }
      else {
        // land on the nearest dry ground anywhere on the stage (never in the water)
        const at = nearestOpen(G.masks.walk, w.pos, { reach: 4, orNull: true });
        if (!at) { think(W.data.talk.thoughts.noLanding || 'Nowhere to land here. I shall stay up a little longer.'); return; }
        w.flying = false; w.yTarget = 0;
        if (at !== w.pos) w.stage('land', 0.4, { to: at, clip: w.puppet.has('glide') ? 'glide' : null }); else w.pos = at;
      }
      return;
    }
    case 'roo': {
      if (spot && sf) { rooOut().then(() => { G.roo.setPath(G.rooMasks.walk, spot.at); }); return; }
      rooOut(); return;
    }
    case 'squeeze': case 'plod': case 'dig': case 'bounce': {
      const clip = { squeeze: 'squeeze', plod: 'plod', dig: 'dig', bounce: 'bounce' }[k];
      const hop = k === 'bounce' ? 0.22 : 0;
      if (spot && sf) {
        const back = [...w.pos];
        w.stage(k, 0.6, { to: spot.at, hop, clip, then: () => { collect(sf); w.stage('back', 0.4, { to: back }); } });
        return;
      }
      const d = { squeeze: 0.25, plod: 0.15, dig: 0.3, bounce: 0.12 }[k];
      let to = forward(d);
      if (!G.masks.walk.open(to[0], to[1])) to = [...w.pos];
      w.stage(k, k === 'bounce' ? 0.6 : 0.5, { to, hop, clip: w.puppet.has(clip) ? clip : 'jump' });
      return;
    }
  }
}
// ---------------------------------------------------------------- Rabbit's burrows
// The burrow here, if Rabbit is at one: a place's burrow, or a woods burrow spot (once its find is picked up).
function burrowHere() {
  const p = me().pos, L = G.layout;
  if (G.loc.type === 'path') return L.burrow && dist(L.burrow, p) < 0.35 ? { at: L.burrow } : null;
  const s = (L.spots || []).find((x) => x.kind === 'burrow' && dist(x.at, p) < 0.35);
  return s && !findAtSpot(s) ? { at: s.at, woods: true } : null;
}
const burrowPlaces = () => W.data.places.places.filter((id) => W.place[id].burrow && !(G.loc.type === 'path' && G.loc.place === id) && known(id));
function burrowDive(b) {
  const w = me();
  // while a tale's beats wait on this screen, the burrow is as closed as the exits
  if (host.holdExits()) return;
  // nobody following you fits in a burrow
  const fo = tales.flags().follow;
  if (fo) {
    const text = fo === 'tigger' ? "Tiggers don't fit in burrows." : `${FR[fo]?.name || W.npcs[fo]?.name || 'They'} wouldn't fit in a burrow.`;
    say([G.npcs.some((n) => n.id === fo) ? { who: fo, text } : { who: G.friend, text, thought: true }]);
    return;
  }
  const list = burrowPlaces();
  if (!list.length) { think("This burrow only comes up at places I don't know yet."); return; }
  audio.sfx('burrow-dive');
  w.puppet.faceTarget = Math.atan2(b.at[0] - w.pos[0], b.at[1] - w.pos[1]);
  w.stage('dive', 0.6, { to: [b.at[0], b.at[1] + 0.04], clip: w.puppet.has('dive') ? 'dive' : 'dig', then: () => { w.puppet.holder.visible = false; openBurrow(list, b); } });
}
// The little ring of burrows he knows, with "Stay here" in the middle (keys, stick, mouse and touch, like any menu).
function openBurrow(list, b) {
  G.burrowAt = b;
  let s = document.getElementById('burrow');
  if (!s) {
    s = document.createElement('section');
    s.id = 'burrow'; s.className = 'screen paper small'; s.setAttribute('data-screen', ''); s.hidden = true;
    s.innerHTML = '<div class="sheet"><h2 class="fell">Down the burrow</h2><p class="sub" style="margin:0">Which way up?</p><div class="menu" role="menu"></div></div>';
    document.getElementById('pause').after(s);
  }
  const ring = s.querySelector('.menu'), n = list.length;
  // on a short screen (a phone on its side) the ring has no room: two columns, "Stay here" last across both
  const short = innerHeight < 520;
  ring.style.cssText = short ? 'position:relative;display:grid;grid-template-columns:1fr 1fr;gap:6px 10px;width:auto;height:auto;margin:6px auto 0'
    : 'position:relative;display:block;width:min(calc(460px * var(--ts, 1)),84vw);height:min(calc(260px * var(--ts, 1)),50vh);margin:6px auto 0';
  const at = (x, y) => (short ? '' : `position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);`);
  const btn = (act, text, x, y) => `<button data-act="${act}" style="${at(x, y)}min-width:0;white-space:nowrap;padding:4px 14px;font-size:calc(18px * var(--ts, 1))${short && (act === 'stay' || (n % 2 && act === 'go:' + list[n - 1])) ? ';grid-column:1 / -1;justify-self:center;min-width:180px' : ''}">${text}</button>`;
  // round the ring, stretched to fill its height (top 10%, bottom 88%), "Stay here" in the middle of it
  const pos = list.map((id, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [50 + Math.cos(a) * 34, Math.sin(a)]; });
  const s0 = Math.min(...pos.map((p) => p[1])), s1 = Math.max(...pos.map((p) => p[1]));
  const yOf = (v) => (s1 - s0 < 0.01 ? 30 : 10 + ((v - s0) / (s1 - s0)) * 78);
  ring.innerHTML = list.map((id, i) => btn('go:' + id, W.place[id].name, pos[i][0], yOf(pos[i][1]))).join('') + btn('stay', 'Stay here', 50, n > 1 ? 49 : 72);
  UI.openScreen('burrow');
  input.take('confirm'); input.take('back');
}
function burrowStay() {
  UI.closeScreen('burrow');
  const w = me(), b = G.burrowAt;
  w.puppet.holder.visible = true;
  w.pos = nearestOpen(G.masks.walk, [b.at[0], b.at[1] + 0.15]);
  audio.sfx('burrow-pop');
  w.stage('pop', 0.35, { hop: 0.08, clip: 'jump' });
}
function burrowTo(place) {
  UI.closeScreen('burrow');
  const before = G.loc;
  tales.onLeave();
  const res = takeBurrow(G.visit, place);
  const bp = W.place[place].burrow;
  startTransition(res.loc, null, W.place[place].name, () => {
    const w = me();
    w.puppet.holder.visible = true;
    audio.sfx('burrow-pop');
    w.stage('pop', 0.35, { hop: 0.08, clip: 'jump' });
    const said = tales.onEnter(res.loc);
    const a = (!said || said === 'offer') && host.arrival(place);
    if (a) think(a);
  }, { keepPos: [bp[0], bp[1] + 0.15] });
  G.lastExit = { from: before, dir: 'burrow', event: 'burrow' };
}

function glance() {
  const w = me();
  const f = G.finds.filter((x) => x.obj.visible).sort((a, b) => dist(a.at, w.pos) - dist(b.at, w.pos))[0];
  if (f) w.puppet.faceTarget = Math.atan2(f.at[0] - w.pos[0], f.at[1] - w.pos[1]);
}
function knackLabel() {
  if (G.ctrl === 'roo') return FR.roo.knack.label;
  const k = FR[G.friend].knack;
  if (k.id === 'dig' && FR[G.friend].burrows && G.layout && G.loc && burrowHere()) return 'Down the burrow';
  // Kanga with Roo away (or Piglet in the pouch being Roo): the knack peeks in the pouch
  if (k.id === 'roo' && tales.flags().parked) return 'Peek in the pouch';
  if (k.id === 'fly' && G.player?.flying) return k.labelOff;
  return k.label;
}

// ---------------------------------------------------------------- taps
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
// left standing in something solid (a staged moment ended there): out of it, to the nearest open ground
function stepOut(w) {
  const mask = G.ctrl === 'roo' ? G.rooMasks.walk : w.flying ? G.masks.fly : G.masks.walk;
  if (!w.anim && !host.perched && !mask.open(w.pos[0], w.pos[1])) w.pos = [...nearestOpen(mask, w.pos, { reach: 4 })];
}
function onTap(x, y) {
  if (G.screen === 'title' && !UI.topScreen()) return;
  if (G.screen !== 'play' || UI.topScreen() || G.trans) return;
  if (UI.bubbleOpen() && !G.bubbleFrom?.thought) { input.press('do'); return; }
  const w = me();
  stepOut(w);   // (from inside something solid no path is found, and a tap would do nothing)
  // a friend or a find: walk over and do it
  const things = [...G.npcs.map((n) => ({ at: n.pos, h: n.height * 0.6 })), ...G.finds.filter((f) => f.obj.visible).map((f) => ({ at: f.at, h: 0.06 }))];
  for (const t of things) {
    const s = toScreen([t.at[0], t.h, t.at[1]]);
    if (Math.hypot(s[0] - x, s[1] - y) < 44) {
      const mask = G.ctrl === 'roo' ? G.rooMasks.walk : w.flying ? G.masks.fly : G.masks.walk;
      const dir = [w.pos[0] - t.at[0], w.pos[1] - t.at[1]], l = Math.hypot(...dir) || 1;
      w.setPath(mask, [t.at[0] + (dir[0] / l) * 0.2, t.at[1] + (dir[1] / l) * 0.2], () => { G.pendingDo = true; });
      return;
    }
  }
  // a tale's stand, or the thing at it (the bath, the cupboard, the pile of sticks): walk there and do it
  const stand = G.loc?.type === 'path' && marks.tapped(x, y, toScreen, G.stage?.pieces);
  if (stand) { const mask = G.ctrl === 'roo' ? G.rooMasks.walk : w.flying ? G.masks.fly : G.masks.walk; w.setPath(mask, nearestOpen(mask, stand.at), () => { G.pendingDo = true; }); return; }
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, cam.camera);
  const hit = new THREE.Vector3();
  if (!ray.ray.intersectPlane(groundPlane, hit)) return;
  let tx = hit.x, tz = hit.z, beyond = null;
  // a tap at an exit walks out through it
  for (const d of DIRS) {
    const ep = exitPoint(d, 0.1);
    if (Math.hypot(tx - ep[0], tz - ep[1]) < 0.32 || (d === 'n' && tz < -HD && Math.abs(tx) < 0.4) || (d === 's' && tz > HD && Math.abs(tx) < 0.4) || (d === 'e' && tx > HW && Math.abs(tz) < 0.4) || (d === 'w' && tx < -HW && Math.abs(tz) < 0.4)) { [tx, tz] = ep; beyond = exitPoint(d, -0.12); break; }
  }
  tx = clamp(tx, -HW, HW); tz = clamp(tz, -HD, HD);
  const mask = G.ctrl === 'roo' ? G.rooMasks.walk : w.flying ? G.masks.fly : G.masks.walk;
  w.setPath(mask, [tx, tz], null, beyond);
}

// ---------------------------------------------------------------- the play update
function playUpdate(dt) {
  const w = me();
  if (host.update(dt)) { input.take('do'); input.take('knackTap'); input.take('knackHold'); if (G.stage && G.layout) showMarkers(); return; }
  if (input.take('journal')) { openJournal(); return; }
  if (input.take('map')) { openMap(); return; }
  if (input.take('pause')) { openPause(); return; }
  if (input.take('back') && UI.bubbleOpen()) { G.lines = []; nextLine(); }
  if (input.take('do') || G.pendingDo) { G.pendingDo = false; doAction(); }
  if (input.take('knackHold')) { whereNext.asked(); think(tales.whereNext(G.loc)); }
  whereNext.progress(`${tales.lastProgress}|${fs().current}|${fs().finds.length}|${Object.keys(fs().tales || {}).length}`);
  if (whereNext.update(dt, UI.bubbleOpen() || !UI.el.card.hidden || G.lines.length > 0 || !!w.anim || cam.state.taleTarget > 0 || G.ctrl === 'roo' && G.rooAway == null)) {
    const first = !fs().flags?.['seen-where-next'];
    if (first) { (fs().flags ||= {})['seen-where-next'] = true; saved(); }
    think(tales.whereNext(G.loc));
    if (first) UI.showHoldHint(input.device(), input.state.padKind);
  }
  if (input.take('knackTap') && !w.anim) knack();
  const mask = G.ctrl === 'roo' ? G.rooMasks.walk : w.flying ? G.masks.fly : G.masks.walk;
  const who = G.ctrl === 'roo' ? 'roo' : G.friend;
  // left standing in something solid (a staged moment ended there): the first step is out of it, to the nearest open
  // ground, or nothing would move them
  if (w.path || Math.hypot(...input.move) > 0.05) stepOut(w);
  w.update(dt, input.move, {
    open: (x, z) => mask.open(x, z),
    exitOK: (d) => edgeOK(who, d),
    onExit: (d) => onExit(d),
    onBlockedExit: (d) => {
      if (performance.now() - G.notice < 4000) return;
      G.notice = performance.now();
      const e = G.layout.edges[d];
      if (G.ctrl === 'roo') { if (e.kind === 'woods' || e.kind === 'path') { if (G.rooAway) say([{ who: 'roo', text: W.data.talk.thoughts.rooNoMama }]); else rooIn(W.data.talk.thoughts.rooHopIn); } return; }
      if (e.kind === 'crossing' && FR[G.friend].crossesFlying && (FR[G.friend].crosses || []).includes(e.crossing)) think('I could fly over that.');
      else if (e.kind === 'crossing' || e.kind === 'blocked') think(W.data.talk.thoughts.cantCross);
    },
  });
  if (G.pendingRooPos && G.roo) { G.roo.pos = G.pendingRooPos; G.pendingRooPos = null; }
  // friends are solid: you walk round them, not through them
  if (!w.flying && !w.anim) for (const n of G.npcs) {
    if ((n.y || 0) > 0.1) continue;
    const dx = w.pos[0] - n.pos[0], dz = w.pos[1] - n.pos[1], d = Math.hypot(dx, dz), R = 0.12;
    if (d >= R) continue;
    const ux = d > 1e-4 ? dx / d : 0, uz = d > 1e-4 ? dz / d : 1;
    const np = [n.pos[0] + ux * R, n.pos[1] + uz * R];
    if (mask.open(np[0], np[1])) { w.pos[0] = np[0]; w.pos[1] = np[1]; }
    // a walk that ends inside them ends here
    const end = w.path?.[w.path.length - 1];
    if (end && Math.hypot(end[0] - n.pos[0], end[1] - n.pos[1]) < R + 0.03) { const f = w.onArrive; w.stop(); f?.(); }
  }
  host.after(dt);
  // other walkers (Roo out: Kanga stands; Roo walking to a spot)
  if (G.ctrl === 'roo' && G.player && !G.rooAway) G.player.update(dt, [0, 0], { open: () => true, exitOK: () => false, onExit() {} });
  // bubbles close when you walk away; thoughts after a while
  if (UI.bubbleOpen() && G.bubbleFrom) {
    G.bubbleFrom.t += dt;
    if (dist(G.bubbleFrom.pos, w.pos) > (G.bubbleFrom.thought ? 0.5 : 0.7) || (G.bubbleFrom.thought && G.bubbleFrom.t > 6 && !G.lines.length)) { G.lines = []; nextLine(); }
  }
  // the where-next thought by itself after 40 s on one screen
  for (const n of G.npcs) n.puppet.update(dt, 0);
  // glints, crossing glints
  const t = performance.now() / 1000;
  showMarkers();
}
function showMarkers() {
  for (const d of DIRS) {
    const lbl = exitLabel(d);
    // (a marker right in front of the friend, as on arriving by the south edge, would stand over them: it waits)
    const m = G.layout.markers[d], w = me(), over = !!w && m[1] > w.pos[1] && Math.hypot(m[0] - w.pos[0], m[1] - w.pos[1]) < 0.16;
    // (and none in a staged moment: it is a picture, not a way out)
    const staged = host.staging.active;
    G.stage.markers[d].visible = !!lbl && lbl !== 'Fly over' && !over && !staged;
    if (G.stage.glints[d]) G.stage.glints[d].visible = G.layout.edges[d].kind === 'crossing' && !!lbl && !staged;
  }
}
// HTML over the 3D: exit label, bubble, prompts.
function overlays() {
  if (G.screen !== 'play' || !G.layout) { UI.showExitLabel(null); return; }
  const w = me();
  // the exit label: only while walking toward an exit, beside its paper arrow, never with a bubble or the place name up
  let best = null;
  const sp = Math.hypot(w.vel[0], w.vel[1]), head = sp > 0.05 ? [w.vel[0] / sp, w.vel[1] / sp] : null;
  if (head && !UI.bubbleOpen() && !UI.placeNameUp()) for (const d of DIRS) {
    const ep = exitPoint(d, 0.12), dd = dist(ep, w.pos), v = STAGE_VEC[d];
    if (dd < cfg.stage.labelReach && head[0] * v[0] + head[1] * v[1] > 0.5 && (!best || dd < best.dd)) { const l = exitLabel(d); if (l) best = { d, dd, l }; }
  }
  if (best && !G.trans && !UI.topScreen()) {
    const m = G.layout.markers[best.d], s = toScreen([m[0], 0.09, m[1]]);
    UI.showExitLabel(best.l, s[0], s[1], bubbleAvoid(null));
  } else UI.showExitLabel(null);
  UI.placeBubble();
  const t = !G.trans && !UI.topScreen() ? doTarget() : null;
  UI.setPrompts(input.device(), input.state.padKind, t?.label || '', knackLabel());
  host.skipText(UI.skipText(input.device(), input.state.padKind));
  const menu = !!UI.topScreen();
  UI.el.prompts.style.visibility = menu ? 'hidden' : '';
  UI.el.touch.style.visibility = menu ? 'hidden' : '';
  showBag();
  // (on a snowy screen the cream HUD text sits on paper pills: cream on snow doesn't read)
  const sn = !!G.stage?.snow; if (sn !== G.snowHud) { G.snowHud = sn; document.body.classList.toggle('snowy', sn); }
  noteMet(fs(), G.npcs);
}

// ---------------------------------------------------------------- menus
UI.onAction(async (screen, act) => {
  if (screen === 'title') {
    if (act === 'wander') openChoose();
    else if (act === 'howto' || act === 'settings' || act === 'credits') openSub(act);
    else if (act === 'back') {}
  } else if (screen === 'choose') {
    if (act === 'back') { UI.closeScreen('choose'); }
    else if (act?.startsWith('pick:')) choosePick(act.slice(5));
    else if (act === 'start' || act === 'carry') await startChosen(act);
  } else if (screen === 'pause') {
    if (act === 'resume' || act === 'back') { UI.closeScreen('pause'); audio.paused(false); window.gameReport?.resumed(); }
    else if (act === 'journal') { UI.closeScreen('pause'); audio.paused(false); window.gameReport?.resumed(); openJournal(); }
    else if (act === 'howto' || act === 'settings') openSub(act);
    else if (act === 'report') window.gameReport?.open();
    else if (act === 'choose') { UI.closeAll(); audio.paused(false); toTitle(); openChoose(); }
    else if (act === 'title') { UI.closeAll(); audio.paused(false); toTitle(); }
  } else if (screen === 'burrow') {
    if (act?.startsWith('go:')) burrowTo(act.slice(3));
    else burrowStay();
  } else if (screen === 'journal') {
    if (act?.startsWith('page:')) { journal.show(act.slice(5)); audio.sfx('page-turn'); }
    else { UI.closeScreen('journal'); audio.sfx('journal-close'); }
  }
  else if (screen === 'settings') {
    const s = G.save.settings;
    const vol = (k, d) => { s[k] = Math.round(Math.max(0, Math.min(1, (s[k] ?? 0.8) + d)) * 10) / 10; };
    if (act === 'music' || act === 'sounds') { vol(act, (s[act] ?? 0.8) >= 1 ? -1 : 0.2); }
    else if (act === 'music:-' || act === 'sounds:-') vol(act.slice(0, -2), -0.1);
    else if (act === 'music:+' || act === 'sounds:+') vol(act.slice(0, -2), 0.1);
    else if (act === 'mute') s.mute = !s.mute;
    else if (act === 'vibration') { s.vibration = !s.vibration; rumble(s.vibration, 0.4, 120); }
    else if (act === 'controls') { openSub('howto'); return; }
    else if (act === 'install') { await window.gamePwa?.install(); }
    else if (act === 'update') { window.gamePwa?.check(true); setTimeout(settingsLabels, 1500); }
    else if (act === 'report') { window.gameReport?.open(); return; }
    else if (act === 'reduce') { s.reduceMotion = !s.reduceMotion; cam.state.reduce = s.reduceMotion; }
    else if (act === 'text') s.textSize = UI.nextTextSize(UI.setTextSize(s.textSize));
    else if (act === 'erase') { if (G.eraseAsk) { clearSave(); G.save = freshSave(); G.eraseAsk = false; } else G.eraseAsk = true; }
    else if (act === 'back') { UI.closeScreen('settings'); return; }
    // (after Erase, G.save and its settings are new: use those, not the old ones)
    const ns = G.save.settings;
    writeSave(G.save); settingsLabels(); audio.setSettings(ns); muteIcon();
    cam.state.reduce = !!ns.reduceMotion; UI.setTextSize(ns.textSize); UI.keepFocusInView();
  } else if (act === 'back') UI.closeScreen(screen);
});
function settingsLabels() {
  const s = G.save.settings, q = (a) => document.querySelector(`#settings [data-act="${a}"]`);
  const dots = (v) => '<span class="dots">' + '●'.repeat(Math.round((v ?? 0.8) * 5)) + '○'.repeat(5 - Math.round((v ?? 0.8) * 5)) + '</span>';
  q('music').innerHTML = 'Music ' + dots(s.music);
  q('sounds').innerHTML = 'Sounds ' + dots(s.sounds);
  q('mute').textContent = s.mute ? 'Mute all: on' : 'Mute all: off';
  q('vibration').textContent = s.vibration === false ? 'Vibration (controller): off' : 'Vibration (controller): on';
  const P = window.gamePwa, app = document.querySelector('#settings .app-sec');
  app.hidden = !P?.showApp();
  if (P) {
    q('install').hidden = !P.canInstall();
    app.querySelector('.ios').hidden = !P.iosHint();
    q('update').hidden = P.state === 'dev' || P.state === 'none';
    app.querySelector('.status').textContent = P.statusLine?.() || '';
    app.querySelector('.version').textContent = P.versionLine?.() || '';
  }
  q('report').hidden = !window.gameReport?.shown();
  q('reduce').textContent = s.reduceMotion ? 'Reduce motion: on' : 'Reduce motion: off';
  q('text').textContent = `Text size: ${UI.TEXT_SIZES[s.textSize] ? s.textSize : 'normal'}`;
  q('erase').textContent = G.eraseAsk ? 'Really erase everything?' : 'Erase all progress';
}
function openSub(id) {
  if (id === 'settings') { G.eraseAsk = false; settingsLabels(); }
  if (id === 'howto') {
    const d = input.device();
    document.querySelector('#howto .howto-body').innerHTML = d === 'touch'
      ? '<p>Tap the ground to walk there, or drag on the left for a stick.</p><p>Tap a friend or a find to walk over to it.</p><p><b>Do</b> talks, picks up and uses. <b>Knack</b> is your special thing; hold it to wonder where&nbsp;next.</p>'
      : d === 'gamepad'
        ? (() => {
          const k = input.state.padKind, n = k === 'ps' ? ['✕', '○', '□', '△', 'Options', 'Create'] : k === 'nintendo' ? ['B', 'A', 'Y', 'X', '+', 'Minus'] : ['A', 'B', 'X', 'Y', 'Menu', 'View'];
          return `<p>Left stick or d-pad to walk.</p><p>${n[0]}: Do. ${n[2]}: Knack (hold it to wonder where&nbsp;next).</p><p>${n[3]}: Journal. ${n[5]}: Map. ${n[4]}: Pause. ${n[1]}: Back.</p>`
            + (input.state.padStandard === false ? '<p>Controllers work best in Chrome or Edge.</p>' : '');
        })()
        : '<p>WASD or the arrow keys to walk; or click the ground.</p><p>Space, E or Enter: Do. Q, K or X: Knack (hold it to wonder where&nbsp;next).</p><p>J: Journal. N: Map. Esc or P: Pause. M: Mute.</p>';
    if (window.gameReport?.shown()) document.querySelector('#howto .howto-body').innerHTML += `<p>Found a bug? Pause and pick Report a bug, ${d === 'gamepad' && input.state.padStandard !== false ? `or hold ${{ ps: 'Create', nintendo: 'Minus' }[input.state.padKind] || 'View'} for a second` : 'or press Ctrl+Shift+F'}.</p>`;
  }
  UI.openScreen(id);
}
function muteIcon() { document.getElementById('btnMute').classList.toggle('muted', !!G.save.settings.mute); }
document.getElementById('btnMute').addEventListener('click', (e) => { e.stopPropagation(); G.save.settings.mute = !G.save.settings.mute; writeSave(G.save); audio.setSettings(G.save.settings); muteIcon(); });
function openPause(note = '') {
  if (UI.topScreen() === 'pause') return;
  render(); window.gameReport?.snapshot();
  document.querySelector('#pause [data-act="report"]').hidden = !window.gameReport?.shown();
  let n = document.querySelector('#pause .note'); if (!n) { n = document.createElement('p'); n.className = 'note'; document.querySelector('#pause h2').after(n); }
  n.textContent = note; n.hidden = !note;
  audio.paused(true); UI.openScreen('pause'); G.player?.stop(); input.take('back'); input.take('confirm'); }
let stampList = null;
fetch('assets/img/stamps/stamps.json').then((r) => (r.ok ? r.json() : [])).then((l) => { stampList = l; }).catch(() => { stampList = []; });
// the journal (journal.js): five pages, clay icons
const journal = makeJournal({ W, G, fs, tales, mapSVG, stamps: () => stampList, UI });
function openJournal() {
  journal.open(); audio.sfx('journal-open');
  G.player?.stop(); input.take('back'); input.take('confirm');
}

// choose a friend (choose.js): the clay friends in the clearing, their sprites along a strip
async function startChosen(act) {
  // the choose screen stays up until the friend's first screen is ready (startFriend closes it)
  if (G.starting) return;
  G.starting = true;
  try { await startFriend(G.chosen, { carryOn: act === 'carry' }); } finally { G.starting = false; G.dirty = true; }
}
// while choosing, the camera looks a little lower so the friends stand clear above the strip
const TITLE_SHOT = { target: [0.05, 0.22, -0.05], dir: [0, Math.sin(0.33), Math.cos(0.33)], width: 2.7, height: 1.1, fov: 30, tallFov: 30 };
const CHOOSE_SHOT = { target: [-0.06, 0.0, 0.36], dir: [0, Math.sin(0.3), Math.cos(0.3)], width: 2.75, height: 1.25, fov: 30, tallFov: 30 };
const chooser = makeChoose({ W, G, UI, audio, start: startChosen, shot: (on) => { if (G.screen === 'title') { titleOrbit.reset(); cam.stillShot(on ? CHOOSE_SHOT : TITLE_SHOT); G.dirty = true; } } });
function openChoose() { chooser.open(); }
function choosePick(id, preview = false) { chooser.pick(id, preview); }

// ---------------------------------------------------------------- the title diorama
async function buildTitle() {
  const L = placeLayout(W, 'pooh-house', null);
  const st = await buildStage(L, { world: W, known: () => false, phone });
  for (const d of DIRS) st.markers[d].visible = false;
  for (const s of st.signposts) s.visible = false;
  // the backdrop card and its sky twice as wide (the same painting, more of it, centred as before), so looking
  // around the title (title-orbit.js) never sees past their ends
  { const k = 2, map = st.card.material.map, r = map.repeat.x;
    st.card.scale.x = k; st.sky.scale.x = k; map.repeat.x = r * k; map.offset.x -= (r * (k - 1)) / 2; map.needsUpdate = true; }
  // and under the card, its bottom colour (as the sky above it is its top colour): turned to the side, past the
  // ground's edge, the eye would otherwise go under the card into the empty background
  { const img = st.card.material.map.image, cv = document.createElement('canvas'); cv.width = 32; cv.height = 4;
    const c = new THREE.Color(0x7a8a5a);
    try { const x = cv.getContext('2d'); x.drawImage(img, 0, img.height * 0.97, img.width, img.height * 0.03, 0, 0, 32, 4); const d = x.getImageData(0, 0, 32, 4).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; c.setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace); } catch {}
    const ch = st.card.geometry.parameters.height, skirt = new THREE.Mesh(new THREE.PlaneGeometry(st.card.geometry.parameters.width * 2, 3), new THREE.MeshBasicMaterial({ color: c.clone(), toneMapped: false, fog: false }));
    skirt.position.set(0, st.card.position.y - ch / 2 - 1.5 + 0.01, st.card.position.z - 0.01);
    skirt.userData.base = c; st.root.add(skirt); st.skirt = skirt; }
  const spots = { pooh: [0.15, 0.05], piglet: [0.42, 0.12], eeyore: [-1.0, -0.1], owl: [-0.45, -0.25], rabbit: [-0.25, 0.3], kanga: [0.75, 0.15], tigger: [-0.55, 0.45], robin: [1.05, -0.15] };
  const cast = [];
  for (const [id, at] of Object.entries(spots)) {
    const p = await makePuppet(id); p.id = id;
    p.facing = p.faceTarget = Math.atan2(-at[0] * 0.4, 1);
    p.play('idle'); p.place(at[0], at[1]);
    cast.push(p);
  }
  G.title = { root: st.root, stage: st, cast };
}
function showTitleScene() {
  audio.music('title'); audio.ambience('birdsong-morning');
  scene.add(G.title.root);
  for (const p of G.title.cast) scene.add(p.holder);
  titleOrbit.reset();
  cam.stillShot(TITLE_SHOT);
  lens.set({ blur: cfg.lens.blurStill });
  lens.track(new THREE.Vector3(0.1, 0.18, 0.1));
  setLight('golden'); G.title.stage.setTint(TINT.golden);
  { const k = G.title.stage.skirt; k.material.color.copy(k.userData.base).multiply(G.title.stage.card.material.color); }
}
function toTitle() {
  window.gameReport?.resumed();
  host.reset();
  G.screen = 'title';
  if (G.stage) { scene.remove(G.stage.root); dropStage(G.stage); }
  if (G.player) scene.remove(G.player.puppet.holder);
  if (G.roo) dropPuppet(G.roo.puppet);
  for (const n of G.npcs) dropPuppet(n.puppet);
  for (const f of G.finds) { scene.remove(f.obj); disposeObject(f.obj); }
  marks.hide();
  G.stage = null; G.npcs = []; G.finds = []; G.roo = null; G.ctrl = 'player'; G.rooAway = null; G.trans = null;
  UI.el.hud.hidden = true; UI.el.touch.hidden = true; UI.el.prompts.hidden = true; UI.hideBubble(true); UI.showExitLabel(null);
  UI.fadeTo(0);
  showTitleScene();
  UI.openScreen('title');
  renderer.shadowMap.needsUpdate = true;
}

// ---------------------------------------------------------------- update and render
let lastLightFrame = -1;
// dust when a friend lands from a hop or bounce, feathers when Owl flaps
function landings() {
  for (const w of [G.player, G.roo]) {
    if (!w) continue;
    const up = w.y - (w.yTarget || 0) > 0.025 || w.flying;
    if (w._wasUp && !up) { if (G.stage?.snow) juice.puff(w.pos, 0.01, 6); else juice.dust(w.pos, w === G.player && ['tigger', 'kanga'].includes(G.friend)); rumble(G.save.settings.vibration, 0.25, 70); }
    if (w.flying && clock.frame % 9 === 0 && Math.random() < 0.4) juice.feathers(w.pos, w.y + 0.15);
    w._wasUp = up;
  }
}
// "Update ready: Restart" (and "Installed!") on calm screens only, never in play
function pwaNote() {
  const P = window.gamePwa, el = document.getElementById('pwaNote');
  if (!P || !el) return;
  const calm = G.screen !== 'play' || !!UI.topScreen();
  const text = P.currentNotice?.() || (P.ready ? 'Update ready: Restart' : null);
  const show = calm && !!text;
  if (el.hidden !== !show) el.hidden = !show;
  if (show && el.textContent !== text) el.textContent = text;
  if (!show) return;
  // on a paper menu it's part of the sheet, under its buttons; on the title (and choosing) it sits in the top corner,
  // clear of the buttons along the bottom
  const top = UI.topScreen(), sec = top && document.getElementById(top);
  const home = sec?.querySelector(':scope > .sheet') || sec?.querySelector(':scope > .page') || document.body;
  if (el.parentElement !== home) { home.appendChild(el); el.classList.toggle('in-sheet', home !== document.body); }
}
document.getElementById('pwaNote').addEventListener('click', () => { if (window.gamePwa?.ready) window.gamePwa.restart(() => writeSave(G.save)); });
// A controller can't start the sound (browsers wait for a key, click or tap): say so, small, on the title.
let soundNoteEl = null;
function soundNote() {
  const show = G.screen === 'title' && input.device() === 'gamepad' && audio.state !== 'running' && !G.save.settings.mute;
  if (show && !soundNoteEl) {
    soundNoteEl = document.createElement('p');
    soundNoteEl.id = 'soundNote';
    soundNoteEl.textContent = 'Press any key or tap to start the sound';
    Object.assign(soundNoteEl.style, { position: 'fixed', left: '0', right: '0', top: '10px', margin: '0', textAlign: 'center', fontSize: 'calc(15px * var(--ts, 1))', color: '#fff8e8', textShadow: '0 1px 3px rgba(40,30,20,0.7)', opacity: '0.85', pointerEvents: 'none', zIndex: '30' });
    document.body.appendChild(soundNoteEl);
  }
  if (soundNoteEl) soundNoteEl.hidden = !show;
}
function update(dt) {
  G.sinceRender = (G.sinceRender || 0) + dt;
  input.poll(dt);
  soundNote();
  if (input.take('mute')) { G.save.settings.mute = !G.save.settings.mute; writeSave(G.save); audio.setSettings(G.save.settings); muteIcon(); }
  if (input.peek('any')) audio.unlock();
  // while a friend's first screen loads behind the choose screen, Back and Pause wait (they'd open Pause after)
  if (G.starting) { input.take('pause'); input.take('back'); }
  // a controller unplugged mid-game pauses, and says so
  if (input.padGone() && G.screen === 'play' && !UI.topScreen()) openPause('Controller disconnected');
  pwaNote();
  const ticked = clock.tick(dt);
  // the puppets' boil is re-touched on every other stop-motion frame (6 a second), not every one: at 12 a second
  // friends standing still seemed to ripple
  if (ticked) clayBoil(Math.floor(clock.frame / 2));
  if (ticked && G.screen === 'play' && G.player && !G.trans) Sound.tick(G, me(), clock.frame);
  if (G.screen === 'play') {
    // pause comes first: during a staged moment, a card or a screen change too (they wait behind the menu)
    if (!UI.topScreen() && G.player && !G.starting && input.take('pause')) openPause();
    if (UI.topScreen()) UI.menuInput(input);
    else if (G.trans) { updateTransition(dt); input.take('do'); input.take('knackTap'); }
    else if (G.masks && G.layout && G.stage) playUpdate(dt);
    if (ticked) {
      for (const w of [G.player, G.roo]) if (w) w.puppet.tick(clock);
      for (const n of G.npcs) n.puppet.tick(clock);
      host.tick(clock);
      G.stage?.tick(clock.frame);
      marks.update(G.loc?.type === 'path' && G.layout && !host.busy ? [...tales.doSpots(G.loc.place, G.ctrl === 'roo' ? 'roo' : null), ...bagSpot()] : [], clock.frame, G.layout?.grid.deckAt);
      juice.step(clock.t);
      trackPrints();
      landings();
      for (const f of G.finds) { const ph = (clock.frame % 36) / 36; f.glint.material.opacity = ph < 0.25 ? Math.sin((ph / 0.25) * Math.PI) : 0; f.glint.scale.setScalar((0.04 + 0.05 * Math.sin(Math.min(1, ph / 0.25) * Math.PI)) * (f.glint.userData.k || 1)); }
      renderer.shadowMap.needsUpdate = true;
    }
  } else {
    if (G.screen === 'title' && UI.topScreen() === 'title' && input.peek('any')) document.getElementById('pressAny').style.visibility = 'hidden';
    UI.menuInput(input);
    titleOrbit.update(dt, input.look);
    if (ticked && G.title) { for (const p of G.title.cast) p.tick(clock); renderer.shadowMap.needsUpdate = true; G.dirty = true; }
  }
  // gentle light: at most every other frame, about ±4%
  if (ticked && G.lightBase && clock.frame % 2 === 0 && clock.frame !== lastLightFrame) {
    lastLightFrame = clock.frame;
    set.key.intensity = G.lightBase.key * flicker(clock.frame, { every: 4, amount: 0.04, seed: 1 });
  }
  input.take('any');
  // clear presses nothing used this update
  for (const k of ['do', 'knackTap', 'knackHold', 'journal', 'map', 'pause', 'back', 'up', 'down', 'left', 'right', 'confirm', 'pgup', 'pgdn', 'home', 'end']) if (G.screen !== 'play' || !UI.topScreen()) input.take(k);
  if (G.knackPulse > 0) G.knackPulse -= dt;
  UI.tickBubble();
  logFrame();
}
function render() {
  if (G.screen === 'play' && G.player) {
    G.player.draw(); G.roo?.draw();
    // (a friend a staged moment brings on as its own puppet, like Piglet running up to Pooh, waits out of sight)
    const own = host.staging.active ? host.staging.ownCast : null;
    for (const n of G.npcs) {
      const away = !!own?.has(n.id);
      if (away !== !!n.awayForStage) { n.awayForStage = away; n.puppet.holder.visible = !away; }
      n.puppet.place(n.pos[0], n.pos[1], G.layout.grid.deckAt(n.pos[0], n.pos[1]) + (n.y || 0));
    }
    // (eased by the time since the last frame drawn: one a frame in play; the play-test's stepped frames, drawn once
    // at the end, get the whole of it, so its screenshots show the tale shot and the fades as a player sees them)
    const rdt = Math.min(1, G.sinceRender || 1 / 60); G.sinceRender = 0;
    cam.update(me().pos, rdt, false, me().flying ? 0 : me().y || 0);
    { const w = me(), h = w.puppet.holder; const cast = host.staging.active ? host.staging.actors.filter((a) => a.puppet && a.walker !== w && a.obj?.parent).map((a) => ({ pos: a.pos, y: a.obj.position.y, h: a.puppet.info?.height || 0.3 })) : [];
      // (and while a bubble is up: the friend speaking, and a tale's cast on this screen)
      if (UI.bubbleOpen()) for (const n of G.npcs) if (n.id === G.speaking || n.tale) cast.push({ pos: n.pos, y: n.puppet.holder.position.y, h: n.height });
      occluder.update(cam.camera, h.parent ? { pos: w.pos, y: h.position.y, h: w.def.height, holder: h } : null, G.stage?.pieces, G.npcs, rdt, host.staging.active, cast); }
    overlays();
  } else if (G.title) for (const p of G.title.cast) p.place(p.holder.position.x, p.holder.position.z);
  lens.render(clock.frame);
  G.dirty = false;
}

// ---------------------------------------------------------------- the loop, with frame-time step-down
// Step down when slow: pixel ratio 1 if frames run over 25 ms; then blur 0 and half the scatter if still over 33 ms.
let last = performance.now(), acc = 0, slowT = 0, slowStep = 0;
const fpsBox = new URLSearchParams(location.search).has('fps') ? Object.assign(document.body.appendChild(document.createElement('div')), { id: 'fps' }) : null;
function stepDown(dt) {
  G.frameMs = (G.frameMs || 16) * 0.95 + dt * 1000 * 0.05;
  if (fpsBox && clock.frame % 6 === 0) fpsBox.textContent = `${G.frameMs.toFixed(1)} ms  ×${pixelRatio}${G.scatter < 1 ? '  low' : ''}`;
  if (G.screen !== 'play' || G.trans || document.hidden) { slowT = 0; return; }
  const limit = slowStep === 0 ? 25 : 33;
  slowT = G.frameMs > limit ? slowT + dt : 0;
  if (slowT < 2) return;
  slowT = 0; G.frameMs = 16;
  // (snow's flakes, prints and breath are halved at the first step)
  if (slowStep === 0) { juice.setSnowScale(0.5); G.printScale = 0.5; }
  if (slowStep === 0 && pixelRatio > 1) { pixelRatio = 1; resize(); slowStep = 1; }
  else if (slowStep <= 1) { slowStep = 2; lens.set({ blur: 0 }); lensOpts.blur = 0; G.scatter = 0.5; clearCache(); }
}
// while the title is being looked around: one pixel per CSS pixel (the scene pages' step-down), back after
function lookStep() {
  const want = G.screen === 'title' && titleOrbit.busy() ? Math.min(1, pixelRatio) : pixelRatio;
  if (want === (lookRatio ?? pixelRatio)) return;
  lookRatio = want; renderer.setPixelRatio(want); renderer.setSize(innerWidth, innerHeight, false); lens.setSize(); G.dirty = true;
}
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!G.frozen) { acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 6) { update(1 / 60); acc -= 1 / 60; } if (n >= 6) acc = 0; }
  lookStep();
  const still = G.screen !== 'play';
  // (while a friend's first screen is being built, the last picture stays: no half-built frames between screens)
  if (!G.quiet && !G.starting && (!still || G.dirty)) render();
  if (!G.quiet && !G.frozen) stepDown(dt);
}
addEventListener('resize', resize);
// sound may start only from a real press
for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => audio.unlock(), { capture: true });
addEventListener('orientationchange', resize);
document.addEventListener('visibilitychange', () => {
  // no sound from a hidden tab: the context sleeps, and wakes where it was
  audio.hidden(document.hidden);
  if (document.hidden && G.screen === 'play' && !UI.topScreen()) openPause();
});

// ---------------------------------------------------------------- the debug hook
async function bedSteps() {
  let done = false; const p = morning().then(() => { done = true; });
  for (let i = 0; i < 1800 && !done && G.frozen; i++) { update(1 / 60); if (G.trans?.phase === 'wait') await new Promise((r) => setTimeout(r, 20)); }
  await p;
  if (!G.quiet) render();
}
function frictionless(fn) { return (...a) => fn(...a); }
window.__game = {
  // the title look-around: yaw, pitch, zoom, the drag in hand, the pixel ratio drawn at
  orbit: (set, free) => { if (set) titleOrbit.set(set, free); return { ...titleOrbit.state(), ratio: renderer.getPixelRatio(), cam: cam.camera.position.toArray().map((v) => +v.toFixed(3)) }; },
  state: () => ({
    screen: G.screen, top: UI.topScreen(), place: G.loc?.type === 'path' ? G.loc.place : null, woods: G.loc?.type === 'woods' ? G.loc.id : null,
    woodsName: G.loc?.type === 'woods' ? G.layout?.name : null, variant: G.loc?.type === 'path' ? variantOf(G.loc.place) : null,
    friend: G.friend, control: G.ctrl, rooAway: !!G.rooAway, position: me() ? me().pos.map((v) => +v.toFixed(3)) : null, flying: !!G.player?.flying,
    N: G.visit?.N ?? 0, departure: G.visit?.departure ?? null, southStreak: G.visit?.streak ?? 0, bag: G.friend ? [...fs().bag] : [],
    tales: G.friend ? JSON.parse(JSON.stringify(fs().tales)) : {}, currentTale: G.friend ? tales.current() : null, leadIn: tales.state.visitor,
    stage: host.staging.name, stageT: +host.staging.t.toFixed(2), taleBusy: host.busy, perched: !!host.perched, card: !UI.el.card.hidden ? UI.el.card.querySelector('.title').textContent : null,
    finds: G.friend ? [...fs().finds] : [], findsHere: G.finds.map((f) => ({ id: f.id, at: f.at, visible: f.obj.visible, needs: f.needs })),
    npcsHere: G.npcs.map((n) => n.id), bubble: UI.bubbleOpen() ? document.querySelector('#bubble .text').textContent : null,
    exits: G.layout ? Object.fromEntries(DIRS.map((d) => [d, { kind: G.layout.edges[d].kind, label: exitLabel(d) }])) : null,
    light: G.lightName, screens: G.screens, input: input.device(), pad: input.state.padId, settings: { ...G.save.settings }, transition: G.trans?.phase || null, ready: !G.trans && !!G.stage,
    lastExit: G.lastExit || null,
  }),
  frames: () => G.frameLog,
  offscreen: () => G.offscreen || [],
  faded: () => occluder.faded(),
  step: (seconds = 0, draw = false) => { G.frozen = true; const n = Math.round(seconds * 60); for (let i = 0; i < n; i++) update(1 / 60); if (!G.quiet || draw) render(); return window.__game.state(); },
  resume: () => { G.frozen = false; last = performance.now(); },
  quiet: (on = true) => { G.quiet = on; },
  // wait (by stepping) until a screen change has finished
  settle: async (max = 400) => { G.frozen = true; for (let i = 0; i < max && (G.trans || !G.stage); i++) { update(1 / 60); if (G.trans?.phase === 'wait') await new Promise((r) => setTimeout(r, 20)); } if (!G.quiet) render(); return window.__game.state(); },
  goTo: async (placeId, edge = null) => { if (G.ctrl === 'roo') rooIn(); tales.onLeave();
    // as a real exit does: the last screen's thoughts (an offer, an arrival) don't follow him to the next
    UI.hideBubble(); G.lines = []; for (let i = host.queue.length - 1; i >= 0; i--) { const b = host.queue[i]; if (b.say && Object.keys(b).length === 1 && b.say.every((l) => l.thought)) host.queue.splice(i, 1); }
    G.visit.streak = 0; G.visit.N = 0; G.visit.departure = null; await enter({ type: 'path', place: placeId }, edge); tales.onEnter({ type: 'path', place: placeId }); if (!G.quiet) render(); return window.__game.state(); },
  setFriend: async (id, carryOn = false) => { UI.closeAll(); await startFriend(id, { carryOn }); if (!G.quiet) render(); return window.__game.state(); },
  seed: (n) => { G.seedOverride = n; if (G.friend) G.visit = visitOf(newVisit({ seed: n, friend: G.friend })); return n; },
  exit: async (dir) => { onExit(dir); return window.__game.settle(); },
  talk: () => { const t = doTarget(); if (t?.kind === 'talk') doAction(); return window.__game.state(); },
  do: () => { input.press('do'); return window.__game.step(1 / 30); },
  knack: (hold = false) => { input.press(hold ? 'knackHold' : 'knack'); return window.__game.step(1 / 30); },
  give: (item) => { fs().bag.push(item); saved(); return fs().bag; },
  flags: () => ({ ...fs().flags }),
  npcs: () => G.npcs.map((n) => ({ id: n.id, at: n.pos, why: n.tale ? `tale ${n.tale}` : n.leadIn ? 'lead-in' : n.met ? 'met in the woods' : 'at home' })),
  openTale: (id, step = 0, by = null) => { tales.open(String(id), by, { silent: true }); fs().tales[id].step = step; fs().current = String(id); saved(); return fs().tales[id]; },
  // the tales: where next (text and what to do), the step, who's where, and skipping a staged moment
  whereNext: () => tales.whereNextInfo(G.loc),
  edge: (place, dir) => W.edge(place, dir, variantOf(place)),
  route: (place) => (G.loc?.type === 'path' ? tales.route(G.loc.place, place) : null),
  tale: (id) => { id = String(id ?? tales.current()); return { id, title: W.data.tales.tales[id]?.title, save: fs().tales[id], step: tales.stepOf(id) }; },
  placement: () => tales.placement(),
  skipStage: () => { host.skip(); return window.__game.step(0.1); },
  // play a staged moment by name (a def replaces the data's, for trying a change)
  playStage: (name, def = null) => { if (def) W.data.tales.stages[name] = def; host.queue.push({ stage: name }); return window.__game.step(1 / 30); },
  // step until the tale's beats (lines, staged moments, cards, moves) are all over, pressing Do for each line
  beats: async (max = 60, pauseAt = 0) => { G.frozen = true; for (let i = 0; i < max * 60; i++) { if (pauseAt && host.staging.active && host.staging.t >= Math.min(pauseAt, host.staging.dur * 0.6) && G.pausedStage !== host.staging.name + host.staging.dur) { G.pausedStage = host.staging.name + host.staging.dur; render(); return { ...window.__game.state(), paused: host.staging.name }; } if (UI.bubbleOpen() && i % 20 === 0) input.press('do'); update(1 / 60); if (G.trans?.phase === 'wait') await new Promise((r) => setTimeout(r, 20)); if (!host.busy && !UI.bubbleOpen() && !G.trans && !G.lines.length) break; } if (!G.quiet) render(); return window.__game.state(); },
  doAt: (stand) => { const s = G.layout.stands[stand]; if (!s) return null; window.__game.walkTo(s[0], s[1] + 0.12); return window.__game.do(); },
  // (a morning plays out by steps when the play-test holds the clock: the bedtime card, the fade, the new screen)
  morning: async () => { await bedSteps(); return window.__game.state(); },
  // a screen's worth of footprints (the cap), for the budget and frame-time checks in the snow
  fillPrints: (n = 400) => { if (!G.prints) return 0; const sh = ['pooh', 'piglet', 'tigger', 'robin', 'kanga']; for (let i = 0; i < n; i++) G.prints.add({ x: Math.random() * 2.4 - 1.2, z: Math.random() * 1.6 - 0.8, rot: Math.random() * 6.3, shape: sh[i % 5], size: 0.05, kept: false, t: i }); return G.prints.list.length; },
  // the weather: 'snow' or null (a Forest-wide state, as a morning sets it; the stage cache is cleared), and a
  // snowy morning by the rhythm (the next day snows, whatever the count)
  weather: async (kind = 'snow') => {
    fs().weather = kind ? { kind, until: 'morning', tale: null, day: fs().day || 1 } : null; saved();
    clearCache(); if (G.player) dressPuppet(G.player.puppet, G.friend); if (G.roo) dressPuppet(G.roo.puppet, 'roo');
    if (G.loc) { const loc = G.loc; await enter(loc, null, { keepPos: me()?.pos }); }
    if (!G.quiet) render(); return window.__game.state();
  },
  // the shared school-bag; schoolbag({ find: [ids] }) puts things in this friend's pocket as if found here
  schoolbag: (o = {}) => { const sb = G.save.schoolbag; for (const id of o.find || []) { if (!sb.found[id]) { sb.found[id] = G.friend; (fs().pocket ||= []).push(id); } } if (o.find) { saved(); placeFinds(); } return { ...sb, pocket: [...(fs().pocket || [])] }; },
  snowMorning: async () => { const sd = (fs().snowDays ||= {}); sd.from = (fs().day || 1) + 1 - 5 * 1; delete sd.morning; await bedSteps(); return { weather: fs().weather, state: window.__game.state() }; },
  // renderer.info for this screen: counted across the whole frame (the lens's passes included), once without the
  // shadow pass and once with it, beside the models.json sum for what's on the stage
  budget: () => {
    const read = (shadow) => {
      renderer.info.autoReset = false; renderer.info.reset(); renderer.shadowMap.needsUpdate = shadow;
      lens.render(clock.frame);
      const r = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
      renderer.info.autoReset = true; return r;
    };
    if (G.player) { G.player.draw(); G.roo?.draw(); }
    const main = read(false), all = read(true);
    renderer.shadowMap.needsUpdate = true;
    let tris = 0, meshes = 0;
    scene.traverse((o) => { if (o.isMesh && o.visible) { meshes++; const g = o.geometry; const n = (g.index ? g.index.count : g.attributes.position.count) / 3; tris += n * (o.isInstancedMesh ? o.count : 1); } });
    const M = W.data.models.models, tri = (id) => M[id]?.triangles || 0;
    const st = G.stage, puppets = [G.friend, ...G.npcs.map((n) => n.id), G.roo ? 'roo' : null].filter(Boolean).map((id) => FR[id]?.model || W.npcs[id]?.model || id);
    const sum = st ? (st.pieceTris || 0) + (st.cover?.triangles || 0) + (st.reedTris || 0) + (st.extraTris || 0) + puppets.reduce((t, id) => t + tri(id), 0) + G.finds.reduce((t, f) => t + tri(f.model), 0) : 0;
    return { main, shadow: { calls: all.calls - main.calls, triangles: all.triangles - main.triangles }, total: all,
      scene: { meshes, triangles: Math.round(tris) }, models: { sum, puppets: puppets.length }, pixelRatio, scatter: G.scatter ?? 1, blur: lensOpts.blur, frameMs: +(G.frameMs || 0).toFixed(1) };
  },
  three: () => ({ scene, camera: cam.camera, cam, renderer, lens, G, THREE, set, render, input }),
  // where a world point is on the screen, in CSS pixels (for play-tests that tap or click on the ground)
  screenOf: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam.camera), r = renderer.domElement.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
  stageInfo: () => G.stage && { cover: G.stage.cover?.list.length, coverTris: G.stage.cover?.triangles, pieces: G.stage.pieces.length, water: G.stage.water.length },
  clearSave: () => { clearSave(); G.save = freshSave(); return true; },
  audioState: () => ({ context: audio.state, musicMuted: G.save.settings.mute || !G.save.settings.music, sfxMuted: G.save.settings.mute || !G.save.settings.sounds,
    music: audio.cur.music?.kind || null, ambience: audio.cur.amb?.kind || null, wanted: { ...audio.wanted }, ducked: audio.ducked, loaded: audio.buffers.size, screen: G.sound || null }),
  visit: () => G.visit && { seed: G.visit.seed, woods: Object.keys(G.visit.woods).length, pathEdges: { ...G.visit.pathEdges } },
  layout: () => G.layout && { id: G.layout.id, edges: G.layout.edges, spots: G.layout.spots, stands: G.layout.stands, markers: G.layout.markers },
  screenOf: (x, y, z) => toScreen([x, y, z]),
  // for the text-size check: say lines as the game does, clear them, show a card (null puts it away)
  say: (lines) => { say(lines); overlays(); return UI.bubbleOpen(); },
  hush: () => { G.lines = []; UI.hideBubble(true); },
  card: (title, sub = '') => (title ? UI.showCard(title, sub) : UI.hideCard()),
  light: (name) => { setLight(name); renderer.shadowMap.needsUpdate = true; if (!G.quiet) render(); return G.lightName; },
  // walk (by the same path-finding a tap uses) to a point; steps until there or stuck
  open: (x, z) => nearestOpen(G.masks.walk, [x, z]),
  walkTo: (x, z, max = 12) => {
    const w = me(), mask = G.ctrl === 'roo' ? G.rooMasks.walk : w.flying ? G.masks.fly : G.masks.walk;
    w.setPath(mask, [x, z]);
    G.frozen = true;
    for (let i = 0; i < max * 60 && (w.path || w.anim) && !G.trans; i++) update(1 / 60);
    if (!G.quiet) render();
    return window.__game.state();
  },
};

// ---------------------------------------------------------------- boot
resize();
const castIds = [...W.data.friends.playable.map((f) => FR[f].model), 'roo', 'robin'];
let loaded = 0;
await Promise.all(castIds.map((id) => preload([id]).then(() => setBar(0.2 + (0.5 * ++loaded) / castIds.length))));
await buildTitle();
await Promise.race([audio.need(['music/title', 'ambience/birdsong-morning', 'sfx/ui-move', 'sfx/ui-select', 'sfx/ui-back']), new Promise((r) => setTimeout(r, 4000))]);
setBar(1);
G.screen = 'title';
showTitleScene();
renderer.shadowMap.needsUpdate = true;
UI.openScreen('title');
document.getElementById('pressAny').textContent = phone ? 'Tap Wander to begin' : 'Press any key or button';
requestAnimationFrame(loop);
render();
UI.el.loading.classList.add('gone');
setTimeout(() => UI.el.loading.remove(), 500);
muteIcon();
window.gameReport?.setup({ game: 'A Wander in the Woods', key: 'waw', visibility: 'on', state: () => window.__game.state(),
  pause: () => { if (G.screen === 'play' && !UI.topScreen()) openPause(); },
  grab: () => { render(); return new Promise((r) => renderer.domElement.toBlob(r, 'image/png')); },
  releaseAll: () => input.releaseAll() });
// offline copy and updates: registered once the first screen and its sounds are in
setTimeout(() => window.gamePwa?.registerWorker(), 3000);
// load the rest of the models in the background
preload(Object.entries(W.data.models.models).filter(([, m]) => m.status === 'ready').map(([id]) => id));
