// friends.js: a puppet (clips on twos, or a stand-in that bobs on twos) and a walker that moves it on the walk
// grid: acceleration 0.15 s, sliding along obstacles, tap-to-walk by A*, exits at the edges, Owl's flying,
// Tigger's bounce and the other knacks' little staged moves.

import * as THREE from 'three';
import { seekClip } from '../vendor/claygen/kit/clay.js';
import { findPath, lineOpen } from './grid.js';
import { HW, HD, EXIT_HALF } from './layout.js';
import { clamp } from './util.js';

const AIRBORNE = ['fall', 'float', 'jump', 'glide', 'flap', 'bounce'];

export class Puppet {
  constructor(holder, info = {}, opts = {}) {
    this.holder = holder; this.info = info; this.inner = holder.userData.inner;
    this.clips = holder.userData.clips || [];
    this.mixer = this.clips.length ? new THREE.AnimationMixer(this.inner) : null;
    this.want = 'idle'; this.cur = null; this.action = null; this.since = 0; this.clipTime = 0; this.rate = 1;
    this.facing = 0; this.faceTarget = 0; this.lift = 0; this.y = 0; this.bob = 0; this.speed = 0;
    this.maxRate = opts.maxRate ?? 1.6; this.airLift = opts.airLift ?? 0.015;
    this.hidden = {};
  }
  has(name) { return this.clips.some((c) => c.name === name); }
  play(name, { restart = false } = {}) {
    if (!this.has(name)) name = name === 'run' && this.has('walk') ? 'walk' : this.has('idle') ? 'idle' : name;
    if (this.want === name && !restart) return;
    this.want = name; if (restart) this.cur = null;
  }
  // Seconds of the current clip at natural speed; gait clips advance by distance.
  update(dt, speed) {
    this.speed = speed;
    const gait = this.info.gaitSpeed?.[this.cur];
    if (gait) this.clipTime += dt * Math.min(speed / gait, this.maxRate);
    else this.clipTime += dt;
  }
  // On each new stop-motion frame.
  tick(clock) {
    if (this.mixer) {
      if (this.want !== this.cur) {
        const clip = this.clips.find((c) => c.name === this.want);
        if (clip) {
          if (this.action) this.action.stop();
          this.action = this.mixer.clipAction(clip);
          if (clip.userData?.loop === false || ['jump', 'fall', 'flinch', 'cheer', 'lift', 'give', 'flap', 'squeeze', 'think', 'dig', 'hop-out', 'hop-in', 'bounce', 'plod', 'dive'].includes(clip.name) && clip.userData?.loop !== true) { this.action.setLoop(THREE.LoopOnce, 1); this.action.clampWhenFinished = true; }
          this.action.reset().play();
          this.cur = this.want; this.clipTime = 0;
        } else this.cur = this.want;
      }
      if (this.action) seekClip(this.mixer, this.action, this.clipTime);
      this.lift = AIRBORNE.includes(this.cur) ? this.airLift : 0;
    } else {
      // a stand-in: a little hop on twos when moving, a slow breath when still
      this.cur = this.want;
      const f = clock.frame;
      this.bob = this.speed > 0.02 ? Math.abs(Math.sin(f * 1.3)) * 0.012 : 0;
      this.inner.scale.y = this.speed > 0.02 ? 1 : 1 + 0.012 * Math.sin(f * 0.4);
      this.inner.rotation.z = this.speed > 0.02 ? Math.sin(f * 1.3) * 0.06 : 0;
    }
    // turn on stop-motion frames, at most 50° a frame
    let d = this.faceTarget - this.facing;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.facing += clamp(d, -0.87, 0.87);
  }
  done() { return this.action ? this.clipTime >= this.action.getClip().duration : true; }
  place(x, z, y = 0) {
    this.holder.position.set(x, y + this.lift + this.bob, z);
    this.holder.rotation.y = this.facing;
  }
  setNodeVisible(name, v) { const n = this.inner.getObjectByName(name); if (n) n.visible = v; }
}

// A walker: position on the stage, moved by a vector or along a tapped path.
export class Walker {
  constructor(def, puppet) {
    this.def = def; this.puppet = puppet;
    this.pos = [0, 0]; this.vel = [0, 0]; this.path = null; this.y = 0; this.yTarget = 0;
    this.flying = false; this.anim = null; this.onArrive = null;
  }
  get radius() { return this.def.radius; }
  speedNow() { return this.flying ? this.def.flySpeed : this.def.speed; }
  setPath(mask, target, onArrive = null, beyond = null) {
    const p = findPath(mask, this.pos, target);
    this.path = p ? p.slice(1) : null;
    if (this.path && beyond) this.path.push(beyond);
    this.onArrive = p ? onArrive : null;
    return !!p;
  }
  stop() { this.path = null; this.vel = [0, 0]; this.onArrive = null; }
  // A little staged move: { kind, t, dur, from, to, hop } moves the puppet without walking.
  stage(kind, dur, { to = null, hop = 0, clip = null, then = null } = {}) {
    this.anim = { kind, t: 0, dur, from: [...this.pos], to, hop, then };
    this.path = null; this.vel = [0, 0];
    if (clip) this.puppet.play(clip, { restart: true });
  }
  // move: [mx, my] (north up). ctx: { mask (open(x, z)), exitOK(dir) -> bool, onExit(dir), onBlockedExit(dir) }
  update(dt, move, ctx) {
    if (this.anim) {
      const a = this.anim; a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      if (a.to) { this.pos[0] = a.from[0] + (a.to[0] - a.from[0]) * k; this.pos[1] = a.from[1] + (a.to[1] - a.from[1]) * k; }
      this.y = this.yTarget + (a.hop ? a.hop * 4 * k * (1 - k) : 0);
      this.puppet.update(dt, 0);
      if (k >= 1) { this.anim = null; this.y = this.yTarget; a.then?.(); }
      return;
    }
    let dx = move[0], dz = -move[1];
    if (Math.hypot(dx, dz) > 0.05) this.path = null;
    else if (this.path?.length) {
      const [tx, tz] = this.path[0];
      const vx = tx - this.pos[0], vz = tz - this.pos[1], l = Math.hypot(vx, vz);
      if (l < 0.03) { this.path.shift(); if (!this.path.length) { this.path = null; const f = this.onArrive; this.onArrive = null; f?.(); } }
      else { dx = vx / l; dz = vz / l; const slow = Math.min(1, l / 0.12); dx *= Math.max(0.35, slow); dz *= Math.max(0.35, slow); }
    }
    // near an edge and pushing at it: drift toward the gap (so a stick pushed South finds the way out)
    if (!this.path && Math.hypot(dx, dz) > 0.3) {
      for (const d of ['n', 's', 'e', 'w']) {
        const [vx, vz] = d === 'n' ? [0, -1] : d === 's' ? [0, 1] : d === 'e' ? [1, 0] : [-1, 0];
        const lim = vx ? HW : HD, depth = lim - (vx ? this.pos[0] * vx : this.pos[1] * vz);
        const push = dx * vx + dz * vz, along = vx ? this.pos[1] : this.pos[0];
        if (push > 0.7 && depth < 0.45 && Math.abs(along) > EXIT_HALF - 0.12 && Math.abs(along) < EXIT_HALF + 0.45 && ctx.exitOK(d)) {
          const lat = -Math.sign(along) * 0.8;
          if (vx) dz = lat; else dx = lat;
          const l = Math.hypot(dx, dz); dx /= l; dz /= l;
        }
      }
    }
    const sp = this.speedNow();
    this._clock = (this._clock || 0) + dt;
    const k = Math.min(1, dt / 0.15);
    this.vel[0] += (dx * sp - this.vel[0]) * k; this.vel[1] += (dz * sp - this.vel[1]) * k;
    let [x, z] = this.pos;
    const nx = x + this.vel[0] * dt, nz = z + this.vel[1] * dt;
    // slide along obstacles: blocked, go the way turned a little to one side (the tangent of a round stump, along
    // a wall) instead of stopping: the smallest turn that's open, slower the more it turns (but never below 40%,
    // so pushing straight at a stump still slides round it), keeping to the side it slid last
    if (ctx.open(nx, nz)) { x = nx; z = nz; }
    else {
      // (by the way you're asking to go, at full speed, so the slide doesn't die away frame by frame)
      const mv = Math.hypot(dx, dz) > 0.05 ? [dx * sp * dt, dz * sp * dt] : [nx - x, nz - z];
      const ml = Math.hypot(mv[0], mv[1]), ang = Math.atan2(mv[1], mv[0]);
      const sliding = this._clock - (this.slideAt ?? -9) < 0.3;
      const side = this.slideSide || 1;
      let slid = false;
      if (ml > 1e-6) {
        for (const a of [0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.57, 1.75]) {
          for (const sgn of sliding ? [side] : [side, -side]) {
            const t = ang + sgn * a, d = ml * Math.max(0.4, Math.cos(a));
            const px = x + Math.cos(t) * d, pz = z + Math.sin(t) * d;
            if (!ctx.open(px, pz)) continue;
            x = px; z = pz; this.vel = [(Math.cos(t) * d) / dt, (Math.sin(t) * d) / dt];
            this.slideSide = sgn; this.slideAt = this._clock; slid = true; break;
          }
          if (slid) break;
        }
      }
      if (!slid) {
        if (ctx.open(nx, z)) { x = nx; this.vel[1] *= 0.5; }
        else if (ctx.open(x, nz)) { z = nz; this.vel[0] *= 0.5; }
        else { this.vel = [0, 0]; if (this.path) this.path = null; }
      }
    }
    // edges: exits in the 0.6 m gaps
    const out = x > HW - 0.02 ? 'e' : x < -HW + 0.02 ? 'w' : z > HD - 0.02 ? 's' : z < -HD + 0.02 ? 'n' : null;
    if (out) {
      const along = out === 'n' || out === 's' ? x : z;
      if (Math.abs(along) < EXIT_HALF && ctx.exitOK(out)) { this.pos = [x, z]; ctx.onExit(out); return; }
      if (Math.abs(along) < EXIT_HALF) ctx.onBlockedExit?.(out);
      x = clamp(x, -HW + 0.03, HW - 0.03); z = clamp(z, -HD + 0.03, HD - 0.03);
      this.path = null;
    }
    this.pos = [x, z];
    const v = Math.hypot(this.vel[0], this.vel[1]);
    if (v > 0.03) this.puppet.faceTarget = Math.atan2(this.vel[0], this.vel[1]);
    this.y += (this.yTarget - this.y) * Math.min(1, dt / 0.25);
    this.puppet.update(dt, v);
    if (!this.anim) {
      if (this.flying) this.puppet.play(this.puppet.has('glide') ? 'glide' : 'idle');
      else this.puppet.play(v > 0.04 ? (this.def.gait || 'walk') : 'idle');
    }
  }
  draw() { this.puppet.place(this.pos[0], this.pos[1], this.y + (this.ground ? this.ground(this.pos[0], this.pos[1]) : 0)); }
}
export { lineOpen };
