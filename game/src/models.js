// models.js: every model by name from data/models.json. A model whose GLB is ready is loaded once and cloned
// (SkeletonUtils for puppets); anything missing gets a stand-in made of clay shapes at the same height, so the
// real models drop in later by name. Everything goes through applyClay: set pieces never boil.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { applyClay, bead, clay } from '../vendor/claygen/kit/clay.js';
import { makeRng, hash } from './util.js';
import { dustKind, dustObject } from './snow.js';

const loader = new GLTFLoader();
const cache = new Map();   // id -> Promise<{ root, clips, standIn }>
let MODELS = {}, CLAY_OPTS = {};
export const UNIT = 0.35;  // the scene's clay unit: Pooh's height
// How far a puppet's clay surface crawls between boil frames: well under claygen's 0.004, which made friends
// standing still seem to ripple (the set doesn't boil at all)
const PUPPET_BOIL = 0.0015;

export function initModels(models, { phone = false } = {}) { MODELS = models; CLAY_OPTS = phone ? { prints: 0 } : {}; }
export const modelInfo = (id) => MODELS[id];

const isPuppet = (m) => m && (m.kind === 'puppet' || m.kind === 'creature');

// Small parts (eyes, noses, buttons, pegs) cast no shadow: each caster costs a draw call per primitive in the
// shadow pass, and at this size their shadows can't be seen.
function smallPartsNoShadow(root) {
  const parts = [];
  root.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingSphere(); const s = new THREE.Vector3(); o.getWorldScale(s); parts.push([o, o.geometry.boundingSphere.radius * Math.max(s.x, s.y, s.z)]); } });
  const big = Math.max(0, ...parts.map((p) => p[1]));
  for (const [o, r] of parts) if (r < big * 0.3) o.castShadow = false;
}

// Load (once) and clay a model's template.
export function loadModel(id) {
  if (cache.has(id)) return cache.get(id);
  const m = MODELS[id];
  const p = (async () => {
    if (ARRANGE[id]) { const root = await ARRANGE[id](); return { root, clips: [], standIn: false }; }
    if (m && m.status === 'ready') {
      try {
        const gltf = await loader.loadAsync(`assets/models/${m.file}`);
        const root = gltf.scene;
        root.updateWorldMatrix(true, true);
        if (isPuppet(m)) applyClay(root, { unit: UNIT, boil: PUPPET_BOIL, ...CLAY_OPTS });
        else applyClay(root, { still: true, boil: 0, unit: UNIT, ...CLAY_OPTS });
        // (models.json tint: [r, g, b] multiplied into the mid-tone materials only, so a buckle or a string keeps its
        // colour: the school-bag's leather made darker and redder, to read against the gate and the snow)
        if (m.tint) root.traverse((o) => { for (const mt of o.isMesh ? [].concat(o.material) : []) { const c = mt.color; if (c && !mt.userData.tinted && Math.max(c.r, c.g, c.b) > 0.1 && Math.max(c.r, c.g, c.b) < (m.tintMax ?? 0.6)) { c.r *= m.tint[0]; c.g *= m.tint[1]; c.b *= m.tint[2]; mt.userData.tinted = true; } } });
        if (dustKind(m.kind) && !m.noDust) dustObject(root);   // snow on top, on a snowy day (uSnow)
        smallPartsNoShadow(root);
        return { root, clips: gltf.animations || [], standIn: false };
      } catch (e) { console.warn(`model ${id}: ${e.message}; using a stand-in`); }
    }
    const root = standIn(id, m);
    if (isPuppet(m)) applyClay(root, { still: false, boil: PUPPET_BOIL, ...CLAY_OPTS });
    else applyClay(root, { still: true, boil: 0, ...CLAY_OPTS });
    if (m && dustKind(m.kind) && !m.noDust) dustObject(root);
    return { root, clips: [], standIn: true };
  })();
  cache.set(id, p);
  // a template's geometry and materials are shared by every copy of it: copies are never freed by disposeObject
  p.then((t) => { markShared(t.root); ready.set(id, t); });
  return p;
}
const ready = new Map();   // id -> template, once loaded (for placing a copy at once)
export const isLoaded = (id) => ready.has(id);

export function preload(ids) { return Promise.all([...new Set(ids)].map((id) => loadModel(id))); }

// A placed copy: { object, clips, standIn }. scale multiplies the model's own size (and its `show` scale).
export async function instance(id, opts = {}) {
  return copyOf(id, await loadModel(id), opts);
}
// The same, at once, if the model has already loaded (else null).
export function instanceNow(id, opts = {}) { const t = ready.get(id); return t ? copyOf(id, t, opts) : null; }
function copyOf(id, t, { scale = 1 } = {}) {
  const m = MODELS[id] || {};
  const object = isPuppet(m) && !t.standIn ? SkeletonUtils.clone(t.root) : t.root.clone(true);
  const holder = new THREE.Group();
  holder.name = id;
  holder.add(object);
  holder.scale.setScalar(scale * (m.show ?? 1));
  holder.userData = { model: id, standIn: t.standIn, clips: t.clips, inner: object };
  return holder;
}

function markShared(root) {
  root.traverse((o) => { o.userData.shared = true; if (o.material) for (const m of [].concat(o.material)) m.userData.shared = true; });
}
// Free what a dropped object holds on the GPU: its own geometry, materials and their textures (never a model
// template's, which its copies share, nor a texture marked keep), instance buffers, and puppets' bone textures.
export function disposeObject(root) {
  if (!root) return;
  root.traverse((o) => {
    if (o.skeleton) o.skeleton.dispose();
    if (o.isInstancedMesh) o.dispose();
    if (o.userData.shared) return;
    if ((o.isMesh || o.isLine || o.isPoints) && o.geometry && !o.geometry.userData?.shared) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) {
      if (m.userData?.shared) continue;
      for (const k of ['map', 'alphaMap', 'normalMap', 'roughnessMap', 'emissiveMap', 'aoMap', 'bumpMap']) { const t = m[k]; if (t && !t.userData?.keep) t.dispose(); }
      m.dispose();
    }
    if (o.customDepthMaterial && !o.customDepthMaterial.userData?.shared) o.customDepthMaterial.dispose();
  });
}

// Many copies of a small model as InstancedMeshes, one per primitive; transforms: [{ at:[x,z], rot, scale, y }].
export async function instanced(id, transforms, { shadow = false } = {}) {
  const t = await loadModel(id);
  const m = MODELS[id] || {};
  const g = new THREE.Group();
  t.root.updateWorldMatrix(true, true);
  const meshes = [];
  t.root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (const mesh of meshes) {
    const im = new THREE.InstancedMesh(mesh.geometry, mesh.material, transforms.length);
    im.castShadow = shadow; im.receiveShadow = true;
    transforms.forEach((tr, i) => {
      q.setFromAxisAngle(up, ((tr.rot ?? 0) * Math.PI) / 180);
      s.setScalar((tr.scale ?? 1) * (m.show ?? 1));
      p.set(tr.at[0], tr.y ?? 0, tr.at[1]);
      M4.compose(p, q, s).multiply(mesh.matrixWorld);
      im.setMatrixAt(i, M4);
    });
    im.instanceMatrix.needsUpdate = true;
    g.add(im);
  }
  return g;
}

// ------------------------------------------------------------------------------------------------ arrangements
// Set pieces made by arranging another model in code, instanced (the design's "made once"): Poohsticks' pile, the
// stick heap in the pine wood, Eeyore's house of sticks, Rabbit's vegetable patch of carrots.
async function arrangeOf(base, place) {
  const t = await loadModel(base);
  t.root.updateWorldMatrix(true, true);
  const meshes = []; t.root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  const mats = place();
  const g = new THREE.Group();
  for (const mesh of meshes) {
    const im = new THREE.InstancedMesh(mesh.geometry, mesh.material, mats.length);
    mats.forEach((M, i) => im.setMatrixAt(i, M.clone().multiply(mesh.matrixWorld)));
    im.instanceMatrix.needsUpdate = true; im.castShadow = true; im.receiveShadow = true;
    im.computeBoundingSphere();
    g.add(im);
  }
  return g;
}
const E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3();
const tr = (x, y, z, rx, ry, rz, s = 1) => new THREE.Matrix4().compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YZX')), S3.setScalar(s));
// A stick model lies along x, about 0.2 m long and 0.024 m thick.
function heap(n, spread, s, seed) {
  const rng = makeRng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const layer = Math.floor(i / 5), r = spread * (1 - layer * 0.22) * Math.sqrt(rng());
    const a = rng() * Math.PI * 2;
    out.push(tr(Math.cos(a) * r, layer * 0.018 * s, Math.sin(a) * r, 0, rng() * Math.PI * 2, (rng() - 0.5) * 0.25 + layer * 0.05, s * (0.85 + rng() * 0.3)));
  }
  return out;
}
const ARRANGE = {
  'stick-pile': () => arrangeOf('stick', () => heap(9, 0.05, 0.8, 7)),
  'stick-heap': () => arrangeOf('stick', () => heap(16, 0.09, 1.25, 11)),
  'stick-house': () => arrangeOf('stick', () => {
    // Eeyore's house: sticks leaning in from both sides to a ridge pole, a lean-to tent with an open front
    const rng = makeRng(21), out = [], s = 1.7, half = 0.17, ridge = 0.27;
    out.push(tr(0, ridge, 0, 0, 0, 0, s * 1.05));
    for (const side of [-1, 1]) {
      for (let x = -0.15; x <= 0.15; x += 0.034) {
        const lean = Math.atan2(ridge, half), len = Math.hypot(ridge, half) / (0.2 * s);
        out.push(tr(x + (rng() - 0.5) * 0.015, ridge / 2, side * half / 2, 0, side * Math.PI / 2 + (rng() - 0.5) * 0.12, -lean, s * len * 1.08 * (0.95 + rng() * 0.1)));
      }
    }
    // a back wall of short upright sticks
    for (let z = -0.14; z <= 0.14; z += 0.04) out.push(tr(-0.17, 0.11, z, 0, Math.PI / 2 * 0, Math.PI / 2 - 0.08, s * 0.65));
    return out;
  }),
  'veg-patch': async () => {
    const g = new THREE.Group();
    const bed = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 6, 16).rotateZ(Math.PI / 2), clay(0x6b4f36, { boil: 0, scale: 6 }));
    bed.scale.set(1, 0.18, 1.25); bed.position.y = 0.0; bed.receiveShadow = true; g.add(bed);
    const rows = await arrangeOf('carrot', () => {
      const rng = makeRng(31), out = [];
      for (const z of [-0.08, 0, 0.08]) for (let x = -0.15; x <= 0.151; x += 0.1) out.push(tr(x + (rng() - 0.5) * 0.02, -0.07, z + (rng() - 0.5) * 0.015, (rng() - 0.5) * 0.2, rng() * 6.28, (rng() - 0.5) * 0.2, 0.85 + rng() * 0.3));
      return out;
    });
    g.add(rows);
    return g;
  },
};

// ------------------------------------------------------------------------------------------------ stand-ins
const mat = (c) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.85 });
function mesh(geom, colour, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geom, mat(colour)); o.position.set(x, y, z); return o; }
const sph = (r, ws = 14) => new THREE.SphereGeometry(r, ws, Math.max(8, ws * 0.7));
const cyl = (r0, r1, h, s = 12) => new THREE.CylinderGeometry(r0, r1, h, s);
const lighter = (c, k = 0.25) => '#' + new THREE.Color(c).lerp(new THREE.Color('#fff4e0'), k).getHexString();
const darker = (c, k = 0.3) => '#' + new THREE.Color(c).lerp(new THREE.Color('#2a2018'), k).getHexString();

export function standIn(id, m = { height: 0.2, standIn: { shape: 'box', colour: '#9a8a70' } }) {
  const H = m.height ?? 0.2, s = m.standIn || { shape: 'box', colour: '#9a8a70' }, c = s.colour || '#9a8a70';
  const g = new THREE.Group();
  g.name = 'standin-' + id;
  const add = (o) => (g.add(o), o);
  switch (s.shape) {
    case 'puppet': {
      const long = !!s.long, bodyH = H * 0.42, r = H * (long ? 0.16 : 0.2);
      const body = add(mesh(new THREE.CapsuleGeometry(r, bodyH * 0.6, 6, 12), c, 0, r + bodyH * 0.3 + H * 0.06, 0));
      if (long) { body.rotation.x = Math.PI / 2; body.position.y = H * 0.32; body.scale.set(1, 1.3, 1); }
      if (s.belly) add(mesh(sph(r * 0.75), s.belly, 0, body.position.y - H * 0.02, long ? r * 0.3 : r * 0.45)).scale.set(1, 1.1, 0.6);
      for (const sx of [-1, 1]) add(mesh(cyl(r * 0.32, r * 0.36, H * 0.14, 8), darker(c, 0.1), sx * r * 0.5, H * 0.07, long ? sx * 0 : 0));
      if (long) for (const sx of [-1, 1]) add(mesh(cyl(r * 0.3, r * 0.32, H * 0.14, 8), darker(c, 0.1), sx * r * 0.5, H * 0.07, -r * 1.4));
      const headR = H * (long ? 0.14 : 0.17), hy = long ? H * 0.62 : H * 0.8, hz = long ? r * 1.6 : 0;
      add(mesh(sph(headR), s.head || c, 0, hy, hz));
      add(mesh(sph(headR * 0.45), lighter(s.head || c, 0.35), 0, hy - headR * 0.25, hz + headR * 0.8)).scale.set(1, 0.8, 0.8);
      for (const sx of [-1, 1]) { const e = new THREE.Mesh(sph(headR * 0.13, 8), bead(0x15110e)); e.position.set(sx * headR * 0.38, hy + headR * 0.15, hz + headR * 0.86); add(e); }
      const ear = { round: () => sph(headR * 0.32, 10), pointy: () => new THREE.ConeGeometry(headR * 0.28, headR * 0.55, 8), tall: () => new THREE.CapsuleGeometry(headR * 0.16, headR * 0.9, 4, 8), long: () => new THREE.CapsuleGeometry(headR * 0.15, headR * 1.0, 4, 8), tufts: () => new THREE.ConeGeometry(headR * 0.18, headR * 0.45, 6) }[s.ears];
      if (ear) for (const sx of [-1, 1]) { const e = add(mesh(ear(), darker(s.head || c, 0.1), sx * headR * 0.62, hy + headR * (s.ears === 'tall' || s.ears === 'long' ? 1.05 : 0.8), hz - headR * 0.1)); e.rotation.z = -sx * (s.ears === 'long' ? 0.9 : 0.25); }
      if (s.hair) add(mesh(sph(headR * 1.02), s.hair, 0, hy + headR * 0.25, hz - headR * 0.12)).scale.set(1, 0.7, 1);
      if (s.stripes) for (let i = 0; i < 3; i++) add(mesh(new THREE.TorusGeometry(r * 1.01, r * 0.08, 6, 16), s.stripes, 0, body.position.y - bodyH * 0.25 + i * bodyH * 0.25, 0)).rotation.x = Math.PI / 2;
      if (s.pouch) add(mesh(sph(r * 0.5), lighter(c, 0.2), 0, body.position.y - H * 0.05, r * 0.7)).scale.set(1.1, 0.9, 0.6);
      if (s.round) body.scale.set(1.15, 1, 1.1);
      break;
    }
    case 'blob': add(mesh(sph(H * 0.5, 10), c, 0, H * 0.5, 0)).scale.set(1.2, 0.8, 1.4); break;
    case 'tree': case 'pine': case 'willow': {
      const tr = H * 0.06;
      add(mesh(cyl(tr * 0.8, tr * 1.2, H * 0.7, 9), c, 0, H * 0.35, 0));
      if (s.shape === 'pine') for (let i = 0; i < 4; i++) add(mesh(new THREE.ConeGeometry(H * (0.26 - i * 0.045), H * 0.3, 10), s.leaves, 0, H * (0.48 + i * 0.15), 0));
      else if (s.shape === 'willow') add(mesh(sph(H * 0.32, 12), s.leaves, 0, H * 0.72, 0)).scale.set(1.2, 0.9, 1.2);
      else for (const [x, y, z, r] of [[0, 0.82, 0, 0.27], [-0.17, 0.7, 0.05, 0.2], [0.18, 0.68, -0.05, 0.21], [0.03, 0.62, 0.16, 0.16]]) add(mesh(sph(H * r, 11), s.leaves, H * x, H * y, H * z));
      break;
    }
    case 'tree-house': {
      add(mesh(cyl(H * 0.16, H * 0.22, H * 0.75, 12), c, 0, H * 0.375, 0));
      add(mesh(new THREE.BoxGeometry(H * 0.13, H * 0.2, H * 0.04), s.door || '#8a6040', 0, H * 0.1, H * 0.19));
      if (s.hole) add(mesh(sph(H * 0.05, 8), '#2a2018', 0, H * 0.62, H * 0.15));
      for (const [x, y, z, r] of [[0, 0.88, 0, 0.32], [-0.22, 0.74, 0.04, 0.22], [0.24, 0.72, -0.05, 0.23]]) add(mesh(sph(H * r, 12), s.leaves || '#7d9450', H * x, H * y, H * z));
      break;
    }
    case 'bank-house': {
      add(mesh(sph(H * 0.9, 16), c, 0, 0, 0)).scale.set(1.0, 0.8, 0.55);
      const n = s.doors || 1;
      for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : (i / (n - 1) - 0.5) * H * 1.3; add(mesh(new THREE.CircleGeometry(H * (n === 1 ? 0.18 : 0.08), 16), s.door || '#6a4a30', x, H * (n === 1 ? 0.2 : 0.12), H * 0.47)); }
      break;
    }
    case 'bridge': {
      const span = s.span || 1.4;
      add(mesh(new THREE.BoxGeometry(span, 0.03, 0.5), c, 0, 0.065, 0));
      for (const z of [-0.24, 0.24]) { add(mesh(new THREE.BoxGeometry(span * 0.75, 0.02, 0.02), darker(c, 0.1), 0, 0.2, z)); for (let i = -2; i <= 2; i++) add(mesh(new THREE.BoxGeometry(0.025, 0.14, 0.025), darker(c, 0.1), i * span * 0.18, 0.13, z)); }
      break;
    }
    case 'signpost': add(mesh(new THREE.BoxGeometry(0.025, H, 0.025), c, 0, H / 2, 0)); add(mesh(new THREE.BoxGeometry(0.24, 0.07, 0.02), lighter(c, 0.2), 0, H * 0.83, 0)); break;
    case 'notice': add(mesh(new THREE.BoxGeometry(0.1, 0.08, 0.004), c, 0, 0.05, 0)); break;
    case 'board': add(mesh(new THREE.BoxGeometry(0.02, H * 0.55, 0.02), darker(c), 0, H * 0.275, 0)); add(mesh(new THREE.BoxGeometry(0.22, 0.14, 0.02), lighter(c, 0.15), 0, H * 0.72, 0)); break;
    case 'pole': add(mesh(cyl(0.012, 0.015, H, 8), c, 0, H / 2, 0)); add(mesh(new THREE.BoxGeometry(0.18, 0.09, 0.01), '#efe6cf', 0, H * 0.8, 0.01)); break;
    case 'burrow': add(mesh(sph(0.1, 12), '#a08a60', 0, 0, 0)).scale.set(1.3, 0.45, 1.1); add(mesh(new THREE.CircleGeometry(0.05, 14), '#2a2018', 0, 0.035, 0.07)).rotation.x = -0.6; break;
    case 'door': add(mesh(new THREE.BoxGeometry(0.12, 0.2, 0.03), c, 0, 0.1, 0)); break;
    case 'sticks': case 'stick-house':
      if (s.shape === 'stick-house') add(mesh(new THREE.ConeGeometry(H * 0.8, H, 8, 1, true), c, 0, H / 2, 0));
      for (let i = 0; i < 9; i++) { const st = add(mesh(cyl(0.008, 0.008, 0.25, 5), i % 2 ? c : darker(c, 0.15), (i - 4) * 0.025, 0.01 + (i % 3) * 0.015, (i % 2) * 0.03)); st.rotation.z = Math.PI / 2; st.rotation.y = (i - 4) * 0.3; }
      break;
    case 'patch': add(mesh(new THREE.BoxGeometry(0.4, 0.04, 0.25), c, 0, 0.02, 0)); for (let i = 0; i < 6; i++) add(mesh(sph(0.025, 6), '#6e9a4a', -0.15 + (i % 3) * 0.15, 0.05, -0.06 + Math.floor(i / 3) * 0.12)); break;
    case 'line': for (const x of [-0.35, 0.35]) add(mesh(cyl(0.01, 0.01, H, 6), '#8a6a48', x, H / 2, 0)); add(mesh(cyl(0.003, 0.003, 0.7, 4), c, 0, H * 0.95, 0)).rotation.z = Math.PI / 2; for (let i = 0; i < 3; i++) add(mesh(new THREE.BoxGeometry(0.08, 0.1, 0.005), ['#e8d8c8', '#c8d8e0', '#e0c8c0'][i], -0.2 + i * 0.2, H * 0.83, 0)); break;
    case 'box': add(mesh(new THREE.BoxGeometry(H * 0.9, H, H * 0.6), c, 0, H / 2, 0)); break;
    case 'bench': add(mesh(new THREE.BoxGeometry(0.3, 0.025, 0.1), c, 0, H, 0)); for (const x of [-0.12, 0.12]) add(mesh(new THREE.BoxGeometry(0.025, H, 0.08), darker(c), x, H / 2, 0)); break;
    case 'tub': add(mesh(cyl(0.13, 0.1, H, 14), c, 0, H / 2, 0)); break;
    case 'table': add(mesh(cyl(0.07, 0.07, 0.015, 12), c, 0, H, 0)); add(mesh(cyl(0.012, 0.015, H, 6), darker(c), 0, H / 2, 0)); break;
    case 'arch': add(mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 12, Math.PI), c, 0, 0, 0)); break;
    case 'fence': for (const x of [-0.24, 0, 0.24]) add(mesh(new THREE.BoxGeometry(0.025, H, 0.025), c, x, H / 2, 0)); for (const y of [0.1, 0.2]) add(mesh(new THREE.BoxGeometry(0.5, 0.02, 0.015), c, 0, y, 0)); break;
    case 'gate': for (const x of [-0.12, 0.12]) add(mesh(new THREE.BoxGeometry(0.025, H, 0.025), c, x, H / 2, 0)); for (const y of [0.08, 0.18]) add(mesh(new THREE.BoxGeometry(0.24, 0.02, 0.012), lighter(c, 0.1), 0, y, 0)); break;
    case 'tuft': for (let i = 0; i < 5; i++) { const t = add(mesh(new THREE.ConeGeometry(H * 0.12, H, 5), i % 2 ? c : lighter(c, 0.12), Math.cos(i * 1.3) * H * 0.2, H / 2, Math.sin(i * 1.3) * H * 0.2)); t.rotation.z = Math.cos(i * 2.1) * 0.3; t.rotation.x = Math.sin(i * 2.1) * 0.3; } break;
    case 'bush': for (const [x, y, z, r] of [[0, 0.5, 0, 0.45], [-0.35, 0.35, 0.1, 0.35], [0.35, 0.38, -0.05, 0.37], [0.05, 0.3, 0.3, 0.3]]) add(mesh(sph(H * r, 10), c, H * x, H * y, H * z)); if (id === 'gorse') for (let i = 0; i < 6; i++) add(mesh(sph(H * 0.06, 6), '#e0b840', Math.cos(i) * H * 0.4, H * (0.5 + 0.1 * Math.sin(i * 3)), Math.sin(i) * H * 0.35)); break;
    case 'rock': add(mesh(new THREE.DodecahedronGeometry(H * 0.6, 1), c, 0, H * 0.35, 0)).scale.set(1.3, 0.8, 1); break;
    case 'log': add(mesh(cyl(H * 0.5, H * 0.5, 0.4, 10), c, 0, H * 0.5, 0)).rotation.z = Math.PI / 2; break;
    case 'stump': add(mesh(cyl(H * 0.45, H * 0.55, H, 10), c, 0, H / 2, 0)); add(mesh(cyl(H * 0.42, H * 0.42, 0.005, 10), '#c8a878', 0, H + 0.003, 0)); break;
    case 'toadstool': add(mesh(cyl(H * 0.15, H * 0.18, H * 0.6, 6), '#ece0c8', 0, H * 0.3, 0)); add(mesh(sph(H * 0.4, 10), c, 0, H * 0.65, 0)).scale.set(1, 0.55, 1); break;
    case 'pot': add(mesh(cyl(H * 0.36, H * 0.3, H * 0.8, 14), c, 0, H * 0.4, 0)); add(mesh(new THREE.TorusGeometry(H * 0.3, H * 0.06, 6, 14), lighter(c, 0.1), 0, H * 0.82, 0)).rotation.x = Math.PI / 2; break;
    case 'nut': add(mesh(sph(H * 0.32, 10), c, 0, H * 0.32, 0)).scale.set(1, 1.15, 1); add(mesh(sph(H * 0.2, 8), darker(c, 0.2), 0, H * 0.62, 0)).scale.set(1, 0.5, 1); break;
    case 'thistle': add(mesh(cyl(H * 0.03, H * 0.04, H * 0.6, 5), '#6e8a4a', 0, H * 0.3, 0)); add(mesh(sph(H * 0.2, 8), c, 0, H * 0.75, 0)); break;
    case 'paper': add(mesh(new THREE.BoxGeometry(H * 0.8, H * 0.6, 0.01), c, 0, H * 0.3, 0)).rotation.x = -0.3; break;
    case 'carrot': { const k = add(mesh(new THREE.ConeGeometry(H * 0.15, H * 0.7, 8), c, 0, H * 0.35, 0)); k.rotation.z = Math.PI; k.position.y = H * 0.4; add(mesh(new THREE.ConeGeometry(H * 0.1, H * 0.3, 5), '#6e9a4a', 0, H * 0.85, 0)); break; }
    case 'stick': add(mesh(cyl(H * 0.06, H * 0.07, H * 1.6, 6), c, 0, H * 0.06, 0)).rotation.z = Math.PI / 2; break;
    case 'balloon': add(mesh(sph(H * 0.35, 12), c, 0, H * 0.65, 0)).scale.set(1, 1.15, 1); add(mesh(cyl(0.002, 0.002, H * 0.4, 4), '#efe6cf', 0, H * 0.2, 0)); break;
    default: add(mesh(new THREE.BoxGeometry(H * 0.8, H, H * 0.8), c, 0, H / 2, 0));
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
