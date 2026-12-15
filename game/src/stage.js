// stage.js: builds a diorama from a layout (layout.js): the clay ground slab with its paths and moss in vertex
// colours, water with ripples that scroll on twos, banks, the set pieces and dressing, exit markers, signposts,
// crossing glints, the far bank with its trees and the painted backdrop card. Nothing here boils.

import * as THREE from 'three';
import { clay } from '../vendor/claygen/kit/clay.js';
import { instance, instanced, modelInfo } from './models.js';
import { signPlane } from './signs.js';
import { DIRS, STAGE_VEC, makeRng, hash, inPoly } from './util.js';
import { HW, HD } from './layout.js';

const texLoader = new THREE.TextureLoader();
const backdropCache = {};
function backdropTexture(id) {
  if (!backdropCache[id]) {
    const t = texLoader.load(`assets/img/backdrop-${id}.jpg`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.MirroredRepeatWrapping;
    backdropCache[id] = t;
  }
  return backdropCache[id];
}

let rippleTex = null;
function rippleTexture() {
  if (rippleTex) return rippleTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  g.fillStyle = '#d8dcd4'; g.fillRect(0, 0, 128, 128);
  const rng = makeRng(7);
  g.strokeStyle = '#f4f2ea'; g.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const x = rng() * 128, y = rng() * 128, l = 8 + rng() * 18;
    g.lineWidth = 1.5 + rng() * 2.5; g.globalAlpha = 0.5 + rng() * 0.5;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke();
  }
  rippleTex = new THREE.CanvasTexture(cv);
  rippleTex.wrapS = rippleTex.wrapT = THREE.RepeatWrapping;
  rippleTex.colorSpace = THREE.SRGBColorSpace;
  return rippleTex;
}

let glintTex = null;
function glintTexture() {
  if (glintTex) return glintTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  g.translate(32, 32); g.fillStyle = '#fff8dc';
  g.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? 7 : 28, a = (i / 8) * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill();
  glintTex = new THREE.CanvasTexture(cv); glintTex.colorSpace = THREE.SRGBColorSpace;
  return glintTex;
}
export function makeGlint(size = 0.08) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTexture(), transparent: true, depthWrite: false, opacity: 0.9 }));
  s.scale.setScalar(size);
  s.userData.glint = true;
  return s;
}

function shapeFrom(poly, hole) {
  const sh = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)));
  if (hole) sh.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z))));
  return sh;
}

// Distance from a point to a polyline.
function distToPath(x, z, pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}

function groundSlab(L, pathColour, edgeColour) {
  const W = HW * 2 + 0.3, D = HD * 2 + 0.3, sx = 96, sz = 64;
  const geom = new THREE.PlaneGeometry(W, D, sx, sz).rotateX(-Math.PI / 2);
  const pos = geom.attributes.position, col = new Float32Array(pos.count * 3);
  const base = new THREE.Color(L.ground), moss = base.clone().lerp(new THREE.Color('#6f8a48'), 0.45), path = new THREE.Color(pathColour), dark = base.clone().multiplyScalar(0.72);
  const low = base.clone().lerp(new THREE.Color('#4f5a34'), 0.45).multiplyScalar(0.7);
  const rng = makeRng(hash('ground:' + L.id));
  const blobs = Array.from({ length: 9 }, () => [rng.range(-1.5, 1.5), rng.range(-1, 1), rng.range(0.15, 0.4)]);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const ex = Math.max(0, Math.abs(x) - HW), ez = Math.max(0, Math.abs(z) - HD), out = Math.hypot(ex, ez);
    // a pillowy rounded edge: the slab falls away just past the stage
    let y = -Math.min(0.12, (out / 0.15) ** 2 * 0.06);
    y += 0.004 * Math.sin(x * 7.1 + z * 3.3) * Math.cos(z * 5.7 - x * 2.1);
    pos.setY(i, y);
    c.copy(base);
    let m = 0; for (const [bx, bz, r] of blobs) m = Math.max(m, 1 - Math.hypot(x - bx, z - bz) / r);
    c.lerp(moss, Math.max(0, m) * 0.7);
    let pd = Infinity; for (const p of L.paths) pd = Math.min(pd, distToPath(x, z, p));
    if (pd < 0.2) c.lerp(path, Math.min(1, (0.2 - pd) / 0.08) * 0.85);
    if (L.water.some((w) => inPoly(x, z, w.poly) && !(w.hole && inPoly(x, z, w.hole)))) c.lerp(dark, 0.6);
    for (const w of L.walls) if (w.kind === 'pit' && inPoly(x, z, w.poly)) c.lerp(new THREE.Color('#4a3a28'), 0.8);
    if (out > 0) c.lerp(low, Math.min(1, out / 0.12));
    col.set([c.r, c.g, c.b], i * 3);
  }
  geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geom.computeVertexNormals();
  const top = new THREE.Mesh(geom, clay(0xffffff, { boil: 0, vertexColors: true, scale: 6, prints: 0.4 }));
  top.receiveShadow = true;
  // the apron: the Forest floor carries on all round, lower and darker, out of focus
  const ax = 96, az = 60, AW = 9, AD = 6;
  const outPaths = DIRS.filter((d) => L.edges[d].kind === 'path' || L.edges[d].kind === 'crossing');
  const ag = new THREE.PlaneGeometry(AW, AD, ax, az).rotateX(-Math.PI / 2);
  const ap = ag.attributes.position, acol = new Float32Array(ap.count * 3);
  for (let i = 0; i < ap.count; i++) {
    const x = ap.getX(i), z = ap.getZ(i) + 0.4;
    ap.setZ(i, z);
    const inside = Math.abs(x) < W / 2 - 0.05 && Math.abs(z) < D / 2 - 0.05;
    ap.setY(i, inside ? -0.2 : -0.125 + 0.012 * Math.sin(x * 3.1) * Math.cos(z * 2.3) + Math.max(0, -z - 1.5) * 0.08);
    c.copy(low).lerp(moss, 0.15 + 0.15 * Math.sin(x * 1.7 + z * 2.9));
    for (const d of outPaths) {
      const [vx, vz] = STAGE_VEC[d], ox = vx * (W / 2), oz = vz * (D / 2);
      const along = (x - ox) * vx + (z - oz) * vz, across = Math.abs((x - ox) * vz - (z - oz) * vx);
      if (along > -0.2 && across < 0.17) c.lerp(path, 0.55 * Math.min(1, (0.17 - across) / 0.07) * Math.max(0, 1 - along / 2.5));
    }
    acol.set([c.r, c.g, c.b], i * 3);
  }
  ag.setAttribute('color', new THREE.BufferAttribute(acol, 3));
  ag.computeVertexNormals();
  const apron = new THREE.Mesh(ag, clay(0xffffff, { boil: 0, vertexColors: true, scale: 6, prints: 0 }));
  apron.receiveShadow = true;
  const g = new THREE.Group(); g.add(top, apron); g.name = 'ground';
  return g;
}

// Build the stage for a layout. opts: { world, known(placeId), mood, phone, tint }
export async function buildStage(L, opts) {
  const W = opts.world, wd = W.data.woods;
  const mood = wd.moods[L.mood] || wd.moods.beech;
  const root = new THREE.Group(); root.name = 'stage:' + L.id;
  const out = { root, layout: L, markers: {}, glints: {}, water: [], pieces: [], signposts: [], spots: {} };
  root.add(groundSlab(L, wd.pathColour, mood.groundEdge || '#7a6a48'));

  // water
  for (const w of L.water) {
    const geom = new THREE.ShapeGeometry(shapeFrom(w.poly, w.hole), 6).rotateX(-Math.PI / 2);
    const tex = rippleTexture().clone(); tex.needsUpdate = true; tex.repeat.set(2.5, 2.5);
    const m = clay(0x7f9ea4, { boil: 0, shine: 0.9, prints: 0.1, scale: 6 });
    m.map = tex; m.needsUpdate = true;
    const mesh = new THREE.Mesh(geom, m); mesh.position.y = 0.012; mesh.receiveShadow = true;
    root.add(mesh);
    out.water.push({ tex, flow: w.flow || [0.03, 0] });
  }
  // visible walls: banks, rocks and logs as raised clay; pits as a dark hollow with sticks over
  for (const w of L.walls) {
    if (w.invisible || ['band', 'water', 'crossing', 'spinney', 'pit'].includes(w.kind)) continue;
    const colour = { bank: '#b09468', rock: '#9a9890', log: '#7a5a40' }[w.kind] || '#9a8a6a';
    const geom = new THREE.ExtrudeGeometry(shapeFrom(w.poly), { depth: Math.max(0.03, w.height), bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 6 }).rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geom, clay(colour, { boil: 0, scale: 6 }));
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }
  // set pieces and dressing
  const jobs = L.pieces.map(async (pc) => {
    const o = await instance(pc.model, { scale: pc.scale });
    o.position.set(pc.at[0], pc.y ?? 0, pc.at[1]);
    o.rotation.y = (pc.rot * Math.PI) / 180;
    if (pc.tilt) o.rotation.z = (pc.tilt * Math.PI) / 180;
    const info = modelInfo(pc.model) || {};
    if (pc.sign && info.signFace) o.add(signPlane(pc.sign, info.signFace, { bg: o.userData.standIn || pc.model === 'notice' ? '#ece2c8' : null }));
    const casts = info.kind === 'puppet' || info.kind === 'house' || (info.kind === 'tree' && !pc.dressing) || (info.kind === 'tree' && !opts.phone);
    o.traverse((m) => { if (m.isMesh && m.name !== 'sign') m.castShadow = casts; });
    o.userData.piece = pc;
    out.pieces.push(o);
    root.add(o);
  });
  // ground cover, instanced
  if (L.cover?.length) {
    const byKind = {};
    for (const c of L.cover) (byKind[c.model] ||= []).push(c);
    for (const [k, list] of Object.entries(byKind)) jobs.push(instanced(k, list).then((g) => root.add(g)));
  }
  // signposts, for path edges (shown once the place is known)
  for (const s of L.signs) {
    jobs.push(instance('signpost').then((o) => {
      o.position.set(s.at[0], 0, s.at[1]);
      o.rotation.y = s.dir === 'e' ? -0.5 : s.dir === 'w' ? 0.5 : 0;
      const face = modelInfo('signpost')?.signFace;
      if (face) o.add(signPlane(W.place[s.to].name, face, { bg: '#d8c6a0' }));
      o.userData.to = s.to;
      o.visible = opts.known ? opts.known(s.to) : true;
      out.signposts.push(o); root.add(o);
    }));
  }
  // exit markers: a little paper arrow on a peg, pointing out; and a glint for crossings
  for (const d of DIRS) {
    const g = new THREE.Group();
    const [mx, mz] = L.markers[d];
    g.position.set(mx, 0, mz);
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.07, 6), clay(0x8a6a48, { boil: 0 }));
    peg.position.y = 0.035; g.add(peg);
    const tri = new THREE.Shape([new THREE.Vector2(0.045, 0), new THREE.Vector2(-0.025, 0.03), new THREE.Vector2(-0.012, 0), new THREE.Vector2(-0.025, -0.03)]);
    const arrow = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.004, bevelEnabled: false }), clay(0xf1e6cc, { boil: 0, prints: 0.2 }));
    arrow.rotation.x = -Math.PI / 2 + 0.55;
    const [vx, vz] = STAGE_VEC[d];
    const holder = new THREE.Group(); holder.add(arrow); holder.position.y = 0.075;
    holder.rotation.y = Math.atan2(-vz, vx);
    g.add(holder);
    g.castShadow = true;
    out.markers[d] = g; root.add(g);
    const e = L.edges[d];
    if (e.kind === 'crossing') { const gl = makeGlint(0.09); gl.position.set(L.markers[d][0] + vx * 0.06, 0.12, L.markers[d][1] + vz * 0.06); gl.visible = false; out.glints[d] = gl; root.add(gl); }
  }
  // far bank, far trees and the backdrop card
  const bank = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 3.6, 6, 16).rotateZ(Math.PI / 2), clay(new THREE.Color(L.ground).multiplyScalar(0.85), { boil: 0, scale: 6 }));
  bank.scale.set(1, 0.6, 1); bank.position.set(0, 0.06, -HD - 0.32); bank.receiveShadow = true;
  root.add(bank);
  const rng = makeRng(hash('far:' + L.id));
  const kinds = { pine: 'far-pine', heath: 'far-pine', birch: 'far-birch', stream: 'far-birch' }[L.mood] || 'far-beech';
  const fars = []; for (let x = -2.1; x <= 2.1; x += rng.range(0.22, 0.36)) fars.push({ at: [x, -HD - 0.38 - rng.range(0, 0.12)], y: 0.13, rot: rng.int(360), scale: rng.range(0.5, 0.75) });
  jobs.push(instanced(rng.chance(0.3) ? 'far-beech' : kinds, fars).then((g) => root.add(g)));
  const flank = { trees: [], under: [] };
  for (const side of [-1, 1]) {
    for (let z = -1.2; z <= 1.6; z += rng.range(0.45, 0.7)) flank.trees.push({ at: [side * rng.range(2.0, 2.6), z], y: -0.12, rot: rng.int(360), scale: rng.range(0.8, 1.1) });
    for (let z = -1.1; z <= 1.8; z += rng.range(0.18, 0.3)) flank.under.push({ at: [side * rng.range(1.72, 1.95), z], y: -0.12, rot: rng.int(360), scale: rng.range(0.9, 1.4) });
  }
  jobs.push(instanced(mood.trees?.[0] || 'beech-tree', flank.trees).then((g) => root.add(g)));
  jobs.push(instanced((mood.undergrowth || ['fern']).find((u) => u !== 'log') || 'fern', flank.under).then((g) => root.add(g)));
  const bd = (W.place[L.id]?.backdrop) || mood.backdrop || L.mood;
  const tex = backdropTexture(bd);
  const cardH = 1.333, cardW = 6.8;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false }));
  card.material.map = tex; tex.repeat.set(cardW / (cardH * 2.667), 1);
  card.position.set(0, -0.2 + cardH / 2, -2.2);
  root.add(card);
  out.card = card;
  await Promise.all(jobs);
  out.setTint = (c) => card.material.color.set(c);
  // Water ripples scroll on twos (called on each new stop-motion frame).
  out.tick = (frame) => { for (const w of out.water) { w.tex.offset.x -= w.flow[0] / 12 * 2.5; w.tex.offset.y += w.flow[1] / 12 * 2.5; } };
  return out;
}
