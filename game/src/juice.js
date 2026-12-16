// juice.js: the small things that make it feel alive, all stepped on twos (they move only on stop-motion frames):
// a puff of clay crumbs on a find, dust puffs on bounces and landings, feathers from Owl's flaps, a golden glint
// when the South streak brings you home; and the screen's own life: leaves drifting in the woods, bees round the
// bee tree, butterflies, rain in the flood, fireflies at evening. The find flies to the journal icon in HTML.

import * as THREE from 'three';
import { clay } from '../vendor/claygen/kit/clay.js';
import { makeRng } from './util.js';
import { instance } from './models.js';

const sphere = new THREE.IcosahedronGeometry(1, 1);
const leafGeom = (() => { const g = new THREE.CircleGeometry(1, 7); g.scale(1, 0.55, 1); return g; })();
const wingGeom = (() => { const g = new THREE.CircleGeometry(1, 6); g.scale(1, 0.7, 1); g.translate(0.8, 0, 0); return g; })();
const mats = {};
const mat = (c, o = {}) => (mats[c + JSON.stringify(o)] ||= Object.assign(clay(c, { boil: 0, prints: 0, ...o }), o.side ? { side: THREE.DoubleSide } : {}));
const glow = (c) => (mats['glow' + c] ||= new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }));

export function makeJuice(scene, { phone = false, reduce = () => false } = {}) {
  const root = new THREE.Group(); root.name = 'juice'; scene.add(root);
  const bursts = [];      // short-lived particles
  let life = [];          // the screen's own life (cleared on each screen)
  const rng = makeRng(99);
  // snow: the falling flakes and everyone's breath (one InstancedMesh each), halved at the game's first step-down
  let snowK = 1, breathers = () => [], breath = null;
  const flakeGeom = new THREE.IcosahedronGeometry(1, 0);

  // A burst: n little clay bits flung out and falling, fading by shrinking.
  function burst(at, { n = 10, colours = ['#c9a878'], size = 0.012, speed = 0.5, up = 0.6, y = 0.03, life: L = 0.7, gravity = 1.6, drift = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(sphere, mat(colours[i % colours.length]));
      const a = rng() * Math.PI * 2, s = speed * (0.4 + rng() * 0.6);
      m.position.set(at[0], y, at[1]); m.scale.setScalar(size * (0.6 + rng() * 0.8));
      root.add(m);
      bursts.push({ m, v: [Math.cos(a) * s, up * (0.5 + rng() * 0.7), Math.sin(a) * s], t: 0, L: L * (0.7 + rng() * 0.5), s0: m.scale.x, g: gravity, drift });
    }
  }
  const api = {
    root,
    crumbs(at, y = 0.05) { burst(at, { n: 12, colours: ['#d8b070', '#b08a58', '#f0dca8', '#8fa860'], size: 0.011, speed: 0.45, up: 0.9, y }); api.sparkle(at, y + 0.05); },
    dust(at, big = false) { burst(at, { n: big ? 12 : 8, colours: ['#cbb894', '#b9a57e', '#ddd0b0'], size: big ? 0.02 : 0.015, speed: big ? 0.5 : 0.35, up: 0.18, y: 0.01, life: 0.6, gravity: 0.1 }); },
    splash(at) { burst(at, { n: 10, colours: ['#cfe3e0', '#9fc4c0', '#ffffff'], size: 0.01, speed: 0.35, up: 1.0, y: 0.0 }); },
    feathers(at, y = 0.2) {
      for (let i = 0; i < 2; i++) {
        const m = new THREE.Mesh(leafGeom, mat('#8a6a4a', { side: true }));
        m.scale.setScalar(0.014); m.position.set(at[0] + (rng() - 0.5) * 0.08, y, at[1] + (rng() - 0.5) * 0.06);
        root.add(m);
        bursts.push({ m, v: [(rng() - 0.5) * 0.15, 0.05, (rng() - 0.5) * 0.1], t: 0, L: 1.6, s0: 0.014, g: 0.12, drift: 1, spin: true });
      }
    },
    // a soft puff of snow (a clump falling off, Roo into a drift, a shake)
    puff(at, y = 0.05, n = 10) { burst(at, { n, colours: ['#eef0f2', '#e2e4e6', '#f6f6f4'], size: 0.014, speed: 0.3, up: 0.5, y, life: 0.8, gravity: 0.8 }); },
    setBreathers(fn) { breathers = fn; },
    setSnowScale(k) { snowK = k; },
    sparkle(at, y = 0.12, gold = false) {
      for (let i = 0; i < (gold ? 14 : 6); i++) {
        const m = new THREE.Mesh(sphere, glow(gold ? '#ffd870' : '#fff4c8'));
        const a = (i / (gold ? 14 : 6)) * Math.PI * 2;
        m.position.set(at[0], y, at[1]); m.scale.setScalar(gold ? 0.012 : 0.008); root.add(m);
        bursts.push({ m, v: [Math.cos(a) * (gold ? 0.35 : 0.25), gold ? 0.25 : 0.15, Math.sin(a) * (gold ? 0.35 : 0.25)], t: 0, L: gold ? 1.0 : 0.6, s0: m.scale.x, g: 0, drift: 0 });
      }
    },
    // the screen's own life
    async setScreen(L, { evening = false, rain = false, snow = null, beeTree = null, field = null } = {}) {
      for (const x of life) { root.remove(x.m); if (x.kind === 'rain' || x.kind === 'flakes' || x.kind === 'breath') x.m.dispose(); }
      life = []; breath = null;
      const r = makeRng((L.id || 'x').length * 977 + 13);
      // falling snow: slow flakes, a little sideways, on twos (a few even with Reduce motion)
      if (snow) {
        const fk = snow.flakes || {};
        const n = Math.round((reduce() ? fk.reduced ?? 40 : phone ? fk.phone ?? 90 : fk.desktop ?? 160) * (reduce() ? 1 : snowK));
        const im = new THREE.InstancedMesh(flakeGeom, glow('#f8f8f6'), n); im.material.opacity = 0.92;
        const flakes = Array.from({ length: n }, () => [r.range(-2.0, 2.0), r.range(0, 1.5), r.range(-1.3, 1.6), r() * 6, r.range(0.7, 1.3)]);
        life.push({ m: im, kind: 'flakes', flakes, fall: fk.fall ?? 0.09, sway: fk.sway ?? 0.04, size: fk.size ?? 0.012 });
        root.add(im);
        if (!reduce()) {
          const B = snow.breath || {};
          const im2 = new THREE.InstancedMesh(sphere, glow('#ffffff'), 3 * 12); im2.material.opacity = 0.45; im2.count = 0;
          breath = { m: im2, kind: 'breath', B, next: new Map(), puffs: [] };
          life.push(breath); root.add(im2);
        }
      }
      if (reduce()) { api.step(0); return; }
      const off = new Set(snow?.life?.off || []);
      rain = rain && !snow;
      const h = (x, z) => (field ? field.h(x, z) : 0);
      // leaves drifting down in the woods and under trees
      const leafy = L.kind === 'woods' || (L.pieces || []).some((p) => p.kind === 'tree' || p.kind === 'house');
      if (leafy && !rain && !off.has('leaves')) for (let i = 0; i < (phone ? 4 : 7); i++) {
        const m = new THREE.Mesh(leafGeom, mat(['#a8a050', '#c09048', '#8a9a48'][i % 3], { side: true }));
        m.scale.setScalar(0.016);
        life.push({ m, kind: 'leaf', x: r.range(-1.6, 1.6), z: r.range(-1.0, 0.8), y: r.range(0.1, 0.9), ph: r() * 6 });
      }
      // butterflies on sunny screens
      if (!evening && !rain && !off.has('fly') && r.chance(L.kind === 'woods' ? 0.4 : 0.3)) for (let i = 0; i < 2; i++) {
        const g = new THREE.Group(), c = ['#f0d070', '#f4f0e4', '#e8a0b0'][r.int(3)];
        for (const s of [-1, 1]) { const w = new THREE.Mesh(wingGeom, mat(c, { side: true })); w.scale.set(s * 0.02, 0.02, 0.02); w.rotation.x = -Math.PI / 2; g.add(w); }
        life.push({ m: g, kind: 'fly', cx: r.range(-1.2, 1.2), cz: r.range(-0.7, 0.6), ph: r() * 6, sp: 0.6 + r() * 0.5 });
      }
      // fireflies at evening
      if (evening && !off.has('fireflies')) for (let i = 0; i < (phone ? 8 : 14); i++) {
        const m = new THREE.Mesh(sphere, glow('#f8f0a0')); m.scale.setScalar(0.007);
        life.push({ m, kind: 'firefly', cx: r.range(-1.5, 1.5), cz: r.range(-1.0, 0.9), cy: r.range(0.05, 0.4), ph: r() * 6 });
      }
      // rain
      if (rain) {
        const n = phone ? 60 : 120, geo = new THREE.CylinderGeometry(0.0012, 0.0012, 0.06, 3);
        const im = new THREE.InstancedMesh(geo, glow('#cfdde8'), n); im.material.opacity = 0.55;
        const drops = Array.from({ length: n }, () => [r.range(-1.9, 1.9), r.range(0, 1.4), r.range(-1.2, 1.5)]);
        life.push({ m: im, kind: 'rain', drops });
      }
      // bees round the bee tree
      if (beeTree && !off.has('bees')) {
        for (let i = 0; i < 5; i++) {
          const b = await instance('bee').catch(() => null); if (!b) break;
          life.push({ m: b, kind: 'bee', cx: beeTree[0], cz: beeTree[1], cy: 0.75 + r.range(-0.1, 0.12), rad: r.range(0.12, 0.28), ph: r() * 6, sp: 1.2 + r() });
        }
      }
      for (const x of life) if (x.m.parent !== root) root.add(x.m);
      api.step(0);
    },
    // move everything on one stop-motion frame (12 a second); t is the clock's time
    step(t, dt = 1 / 12) {
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i]; b.t += dt;
        b.v[1] -= b.g * dt;
        b.m.position.x += b.v[0] * dt; b.m.position.y = Math.max(0.004, b.m.position.y + b.v[1] * dt); b.m.position.z += b.v[2] * dt;
        if (b.drift) { b.m.position.x += Math.sin(b.t * 5) * 0.004; }
        if (b.spin) { b.m.rotation.z += 0.9; b.m.rotation.x += 0.5; }
        const k = b.t / b.L; b.m.scale.setScalar(b.s0 * Math.max(0, 1 - k * k));
        if (b.t >= b.L) { root.remove(b.m); bursts.splice(i, 1); }
      }
      for (const x of life) {
        if (x.kind === 'leaf') {
          x.y -= 0.03 * dt * 12 / 12 * 1.0; x.ph += 0.5;
          if (x.y < 0.01) { x.y = 0.9 + Math.random() * 0.2; x.x = (Math.random() - 0.5) * 3.2; x.z = -1 + Math.random() * 1.8; }
          x.m.position.set(x.x + Math.sin(x.ph) * 0.04, x.y, x.z + Math.cos(x.ph * 0.7) * 0.02);
          x.m.rotation.set(Math.sin(x.ph) * 0.9, x.ph * 0.3, Math.cos(x.ph) * 0.6);
        } else if (x.kind === 'fly') {
          const a = t * 0.5 * x.sp + x.ph;
          x.m.position.set(x.cx + Math.sin(a) * 0.35, 0.18 + Math.sin(a * 2.3) * 0.06, x.cz + Math.sin(a * 1.3) * 0.2);
          x.m.rotation.y = -a; const flap = Math.sin(t * 24 + x.ph) > 0 ? 0.9 : -0.2;
          x.m.children[0].rotation.y = flap; x.m.children[1].rotation.y = -flap;
        } else if (x.kind === 'firefly') {
          const a = t * 0.4 + x.ph;
          x.m.position.set(x.cx + Math.sin(a) * 0.1, x.cy + Math.sin(a * 1.7) * 0.04, x.cz + Math.cos(a * 0.8) * 0.1);
          x.m.scale.setScalar(0.007 * (Math.sin(a * 3) > 0.2 ? 1 : 0.35));
        } else if (x.kind === 'bee') {
          const a = t * x.sp + x.ph;
          x.m.position.set(x.cx + Math.cos(a) * x.rad, x.cy + Math.sin(a * 2.1) * 0.04, x.cz + Math.sin(a) * x.rad * 0.8);
          x.m.rotation.y = -a;
        } else if (x.kind === 'flakes') {
          // (with Reduce motion the few flakes hang still, set once: snow in the air, nothing moving)
          const still = reduce();
          if (still && x.placed) continue;
          x.placed = true;
          const M4 = new THREE.Matrix4(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Vector3();
          x.flakes.forEach((d, i) => {
            if (!still) { d[1] -= x.fall * dt * d[4]; d[3] += 0.35; }
            if (d[1] < 0) { d[1] += 1.5; d[0] = (Math.random() - 0.5) * 4; }
            P.set(d[0] + Math.sin(d[3]) * x.sway, d[1], d[2] + Math.cos(d[3] * 0.7) * x.sway * 0.5);
            S.setScalar(x.size * (0.7 + 0.3 * d[4]));
            x.m.setMatrixAt(i, M4.compose(P, Q, S));
          });
          x.m.instanceMatrix.needsUpdate = true;
        } else if (x.kind === 'breath') {
          // a small white puff from each mouth every 2.5 to 3.5 s: three soft balls that grow and fade
          const [a0, a1] = x.B.every || [2.5, 3.5];
          for (const b of breathers()) {
            const nx = x.next.get(b.id) ?? t + Math.random() * a1;
            if (t >= nx) { x.next.set(b.id, t + a0 + Math.random() * (a1 - a0)); for (let k = 0; k < 3; k++) x.puffs.push({ p: [...b.at], v: [b.dir[0] * 0.05, 0.01, b.dir[1] * 0.05], t: -k * 0.12, L: x.B.life ?? 1.2, s: (x.B.size ?? 0.018) * b.scale }); }
            else if (!x.next.has(b.id)) x.next.set(b.id, nx);
          }
          const M4 = new THREE.Matrix4(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Vector3();
          let n = 0;
          for (let i = x.puffs.length - 1; i >= 0; i--) {
            const p = x.puffs[i]; p.t += dt;
            if (p.t >= p.L) { x.puffs.splice(i, 1); continue; }
            if (p.t < 0 || n >= 36) continue;
            const k = p.t / p.L;
            P.set(p.p[0] + p.v[0] * p.t * 12, p.p[1] + p.v[1] * p.t * 12, p.p[2] + p.v[2] * p.t * 12);
            S.setScalar(p.s * (0.5 + k * 1.2) * (1 - k * k));
            x.m.setMatrixAt(n++, M4.compose(P, Q, S));
          }
          x.m.count = n; x.m.instanceMatrix.needsUpdate = true;
        } else if (x.kind === 'rain') {
          const M4 = new THREE.Matrix4();
          x.drops.forEach((d, i) => { d[1] -= 0.11; if (d[1] < 0) d[1] += 1.4; M4.makeTranslation(d[0], d[1], d[2]); x.m.setMatrixAt(i, M4); });
          x.m.instanceMatrix.needsUpdate = true;
        }
      }
    },
  };
  return api;
}

// The find flies up into the journal icon (HTML), and the icon gives a little wobble.
export function flyToJournal(from, colour = '#e8c060', icon = null, to = null) {
  // (to: another element to fly into, such as the pocket at the top of the screen)
  const target = to || document.getElementById('btnJournal');
  if (!target || !from) return;
  const r = target.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'flyer';
  el.style.left = from[0] + 'px'; el.style.top = from[1] + 'px';
  // the find itself, as its clay icon, flies into the journal (a golden spark if it has none)
  if (icon) { el.classList.add('icon'); el.style.backgroundImage = `url(${icon})`; } else el.style.background = colour;
  document.getElementById('game').appendChild(el);
  const dx = r.left + r.width / 2 - from[0], dy = r.top + r.height / 2 - from[1];
  // stepped on twos: 12 positions a second along a curve
  const frames = 9;
  let i = 0;
  const tick = () => {
    i++;
    const k = i / frames, e = k * k * (3 - 2 * k);
    el.style.transform = `translate(${dx * e}px, ${dy * e - Math.sin(k * Math.PI) * 60}px) scale(${1 - 0.5 * k})`;
    if (i < frames) setTimeout(tick, 83);
    else { el.remove(); target.classList.remove('wobble'); void target.offsetWidth; target.classList.add('wobble'); }
  };
  setTimeout(tick, 83);
}

// Controller rumble, small, if the player allows it.
export function rumble(allowed, strong = 0.5, ms = 110) {
  if (!allowed) return;
  try {
    const pad = [...(navigator.getGamepads?.() || [])].find(Boolean);
    pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: strong * 0.5 });
  } catch (e) { /* no rumble */ }
}
