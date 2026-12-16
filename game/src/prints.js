// prints.js: footprints in the snow (Change 1). Every walker leaves a print per stride, in its own shape: Pooh's
// round paws, Piglet's tiny trotters, Eeyore's hooves, Owl's three-toed feet, Rabbit's long hind feet, Kanga's long
// feet, Roo's tiny ones, Tigger's paws, Christopher Robin's wellingtons and the Heffalump's big round ones.
// Prints are data, kept per screen for the visit (G.visit.prints[screenId], so they outlive the stage cache), and
// drawn as one InstancedMesh (a 10-shape atlas drawn in code; opaque, alpha-tested, polygon offset; never blended).
// A new print within about 2 cm of an older one of the same shape refreshes it rather than adding one, so walking a
// ring again deepens the track instead of using up the cap (260 a screen). The oldest ordinary prints go first;
// prints made in a tale step or staged ("kept") are never dropped.

import * as THREE from 'three';

export const SHAPES = ['pooh', 'piglet', 'eeyore', 'owl', 'rabbit', 'kanga', 'roo', 'tigger', 'robin', 'heffalump'];
// per walker: shape, size (m, along the foot), stride (m between prints), side gap, and hoppers leave pairs
const K = 1.6;   // (all the feet, a little larger than life, so they read at the game's distance)
const FEET = {
  pooh: { size: 0.034 * K, stride: 0.075, gap: 0.022 },
  piglet: { size: 0.02 * K, stride: 0.05, gap: 0.014 },
  eeyore: { size: 0.03 * K, stride: 0.09, gap: 0.03 },
  owl: { size: 0.03 * K, stride: 0.06, gap: 0.02 },
  rabbit: { size: 0.05 * K, stride: 0.12, gap: 0.022, pair: true },
  kanga: { size: 0.06 * K, stride: 0.17, gap: 0.03, pair: true },
  roo: { size: 0.024 * K, stride: 0.07, gap: 0.012, pair: true },
  tigger: { size: 0.034 * K, stride: 0.15, gap: 0.024, pair: true },
  robin: { size: 0.06 * K, stride: 0.13, gap: 0.04 },
  heffalump: { size: 0.085 * K, stride: 0.17, gap: 0.07 },
  woozle: { shape: 'pooh', size: 0.03 * K, stride: 0.07, gap: 0.02 },
};
export const feetOf = (id) => FEET[id] || FEET.pooh;

// The atlas: ten cells in a row, each a dent (a darker blue-grey with a pale rim) in the walker's shape.
const atlases = {};   // by colours (the snow's, and the summer earth's for a tale's prints)
function drawAtlas(colour = '#a9b2bf', rim = '#eef0f2') {
  const C = 64, cv = document.createElement('canvas'); cv.width = C * SHAPES.length; cv.height = C;
  const g = cv.getContext('2d');
  const blob = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); };
  SHAPES.forEach((s, i) => {
    const ox = i * C + C / 2, oy = C / 2;
    // the foot points up the cell (+v); drawn twice: the pale rim a little larger, then the dent
    for (const [col, k] of [[rim, 1.18], [colour, 1]]) {
      g.fillStyle = col;
      const B = (x, y, rx, ry, r) => blob(ox + x * k, oy - y * k, rx * k, ry * k, r);
      if (s === 'pooh' || s === 'tigger') { B(0, -6, 11, 10); for (const a of [-0.9, -0.3, 0.3, 0.9]) B(Math.sin(a) * 15, 8 + Math.cos(a) * 8, 4.5, 5); }
      else if (s === 'piglet' || s === 'eeyore') { B(-5, 0, 5, 14, 0.12); B(5, 0, 5, 14, -0.12); if (s === 'eeyore') B(0, -4, 11, 12); }
      else if (s === 'owl') { for (const a of [-0.5, 0, 0.5]) { g.save(); g.translate(ox, oy + 6); g.rotate(a); g.fillRect(-2.5 * k, -24 * k, 5 * k, 24 * k); g.restore(); } B(0, -8, 4, 4); }
      else if (s === 'rabbit' || s === 'kanga' || s === 'roo') { B(0, 0, 8, 24); for (const a of [-0.4, 0, 0.4]) B(Math.sin(a) * 9, 20, 3, 4); }
      else if (s === 'robin') { g.beginPath(); g.ellipse(ox, oy - 12 * k, 9 * k, 10 * k, 0, 0, Math.PI * 2); g.ellipse(ox, oy + 10 * k, 10 * k, 13 * k, 0, 0, Math.PI * 2); g.fill(); g.fillRect(ox - 7 * k, oy - 12 * k, 14 * k, 22 * k); }
      else if (s === 'heffalump') { B(0, 0, 24, 22); for (const a of [-0.7, 0, 0.7]) B(Math.sin(a) * 20, 14 + Math.cos(a) * 6, 4, 3.5); }
    }
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2;
  return t;
}

const plane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

// One screen's prints mesh. opts: { cap, merge, colour, rim, ground(x, z) }
export function makePrints(list, opts = {}) {
  const atlas = (atlases[opts.colour + opts.rim] ||= drawAtlas(opts.colour, opts.rim));
  const cap = opts.cap ?? 260;
  const geo = plane.clone();
  const shape = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
  geo.setAttribute('aShape', shape);
  const m = new THREE.MeshStandardMaterial({ map: atlas, alphaTest: 0.5, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aShape;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = vec2((uv.x + aShape) / ${SHAPES.length}.0, uv.y);`);
  };
  m.customProgramCacheKey = () => 'snowprints';
  const im = new THREE.InstancedMesh(geo, m, cap);
  im.name = 'prints'; im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; im.count = 0;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const write = (i, p) => {
    Q.setFromAxisAngle(UP, p.rot);
    const sz = p.size;
    S.set(sz * 0.8, 1, sz);
    P.set(p.x, (opts.ground ? opts.ground(p.x, p.z) : 0) + 0.002, p.z);
    im.setMatrixAt(i, M4.compose(P, Q, S));
    shape.array[i] = SHAPES.indexOf(p.shape);
  };
  const out = {
    mesh: im, list,
    rebuild() {
      const n = Math.min(cap, list.length);
      for (let i = 0; i < n; i++) write(i, list[i]);
      im.count = n; im.instanceMatrix.needsUpdate = true; shape.needsUpdate = true;
    },
    // a print: { x, z, rot, shape, size, kept }. A re-tread within merge of one of the same shape refreshes it.
    add(p) {
      const mg = opts.merge ?? 0.02;
      for (let i = list.length - 1; i >= Math.max(0, list.length - 400); i--) {
        const q = list[i];
        if (q.shape === p.shape && Math.abs(q.x - p.x) < mg && Math.abs(q.z - p.z) < mg) { q.t = p.t; q.kept ||= p.kept; return false; }
      }
      if (list.length >= cap) {
        const old = list.findIndex((q) => !q.kept);
        if (old < 0) return false;
        list.splice(old, 1);
        list.push(p); out.rebuild(); return true;
      }
      list.push(p); write(list.length - 1, p);
      im.count = list.length; im.instanceMatrix.needsUpdate = true; shape.needsUpdate = true;
      return true;
    },
    clear() { list.length = 0; im.count = 0; },
    dispose() { geo.dispose(); m.dispose(); im.dispose(); },
  };
  out.rebuild();
  return out;
}

// Tracks walkers' strides and drops their prints. who: { key, id (walker id), x, z, rot, grounded, kept }
export function makeTracker(add) {
  const st = new Map();
  return {
    reset() { st.clear(); },
    step(w, scale = 1) {
      const f = feetOf(w.id);
      let s = st.get(w.key);
      if (!s || Math.hypot(w.x - s.x, w.z - s.z) > 0.6) { st.set(w.key, { x: w.x, z: w.z, d: 0, side: 1 }); return; }
      const dd = Math.hypot(w.x - s.x, w.z - s.z);
      s.x = w.x; s.z = w.z;
      if (!w.grounded) { s.d = 0; return; }
      s.d += dd;
      if (s.d < f.stride / Math.max(0.5, scale)) return;
      s.d = 0;
      const r = w.rot, cx = Math.cos(r), sx = Math.sin(r);
      const shape = f.shape || (SHAPES.includes(w.id) ? w.id : 'pooh');
      const put = (side) => add({ x: w.x + cx * side * f.gap * 0.5, z: w.z - sx * side * f.gap * 0.5, rot: r, shape, size: f.size, kept: !!w.kept, t: w.t || 0 });
      if (f.pair) { put(1); put(-1); } else { put(s.side); s.side = -s.side; }
    },
  };
}
