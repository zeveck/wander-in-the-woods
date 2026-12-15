// camera.js: the play shot from data/camera.json (the kit's frame(), the same numbers as camera-math.js), a
// critically damped follow of at most ±0.10 m, and the tale shot (look-at raised, 22° down) eased in.

import * as THREE from 'three';
import { frame } from '../vendor/claygen/kit/clay.js';
import { followOffset } from './camera-math.js';

export function makeCamera(cfg) {
  const cam = new THREE.PerspectiveCamera(cfg.play.fov, 16 / 9, 0.05, 40);
  const st = { off: [0, 0], vel: [0, 0], tale: 0, taleTarget: 0, taleX: 0, taleLift: 0, lift: 0, aspect: 16 / 9, still: null, reduce: false };
  // Critically damped spring towards a target (smooth time T).
  const damp = (cur, vel, target, T, dt) => {
    const w = 2 / T, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const ch = cur - target, tmp = (vel + w * ch) * dt;
    const nv = (vel - w * tmp) * e;
    return [target + (ch + tmp) * e, nv];
  };
  function place() {
    const p = cfg.play, t = cfg.tale, k = st.tale;
    if (st.still) { frame(cam, st.aspect, st.still); return; }
    const pitch = p.pitch + (t.pitch - p.pitch) * k;
    const tx = p.target[0] + st.off[0] + (st.taleX - p.target[0]) * k;
    const ty = t.lookY * k + Math.max(st.taleLift * k, st.lift);
    const tz = p.target[2] + st.off[1] + (0 - p.target[2]) * k;
    const r = (pitch * Math.PI) / 180;
    frame(cam, st.aspect, { target: [tx, ty, tz], dir: [0, Math.sin(r), Math.cos(r)], width: p.width, height: p.height, fov: p.fov, tallFov: p.fov });
  }
  return {
    camera: cam, state: st,
    resize(w, h) { st.aspect = w / h; place(); },
    // friend position [x, z]; dt seconds
    // y: the friend's height off the ground (up a tree, perched): the camera looks up to keep them in
    update(pos, dt, snap = false, y = 0) {
      const lt = Math.max(0, y - 0.25) * 0.75;
      st.lift = snap ? lt : st.lift + (lt - st.lift) * Math.min(1, dt / 0.4);
      const [gx, gz] = st.reduce ? [0, 0] : followOffset(pos[0], pos[1], cfg.play.follow);
      if (snap) { st.off = [gx, gz]; st.vel = [0, 0]; }
      else for (let i = 0; i < 2; i++) [st.off[i], st.vel[i]] = damp(st.off[i], st.vel[i], [gx, gz][i], cfg.play.followTime, dt);
      const tk = st.taleTarget;
      st.tale += Math.sign(tk - st.tale) * Math.min(Math.abs(tk - st.tale), dt / cfg.tale.ease);
      place();
    },
    // the tale shot: x across the stage, and lift (metres) to look higher (someone up a tree)
    taleShot(on, x = 0, lift = 0) { st.taleTarget = on ? 1 : 0; st.taleX = x; if (on) st.taleLift = lift; },
    stillShot(opts) { st.still = opts; place(); },
  };
}
