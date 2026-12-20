// stage.js: builds a diorama from a layout (layout.js): the lumpy clay ground (its colour, moss and trodden paths
// in vertex colours) with its far bank, side mounds and soft front lip (ground.js), clay water in carved channels
// with ripple marks that step on twos, banks, the set pieces, the ground cover massed along the edges (dress.js),
// reeds at the water, exit markers, signposts, crossing glints, far trees and the painted backdrop card.
// Nothing here boils.

import * as THREE from 'three';
import { clay } from '../vendor/claygen/kit/clay.js';
import { instance, instanced, modelInfo } from './models.js';
import { signPlane } from './signs.js';
import { DIRS, STAGE_VEC, makeRng, hash, inPoly } from './util.js';
import { HW, HD, exitPoint, resolveModel } from './layout.js';
import { groundField, fbm, noise2, smooth, sdPoly, distToSegs, WATER_Y, EXTENT, lipDrop } from './ground.js';
import { coverPlan, reedPlan, snowCover } from './dress.js';
import { dustMaterial } from './snow.js';

const texLoader = new THREE.TextureLoader();
// (a picture the host refuses once is asked for again: index.html does the same for everything that goes through fetch)
const loadTex = (url, tries = 0) => texLoader.loadAsync(url).catch((e) => { if (tries >= 3) throw e; return new Promise((r) => setTimeout(r, 500 * (tries + 1))).then(() => loadTex(url, tries + 1)); });
const backdropCache = {};
// Loaded before the stage is shown, so a screen never opens on a blank sky.
function backdropTexture(id) {
  if (!backdropCache[id]) {
    backdropCache[id] = loadTex(`assets/img/backdrop-${id}.jpg`).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.MirroredRepeatWrapping;
      // the colour along the card's top edge, for the sky above it (a tale shot looks up past the card)
      try {
        const cv = document.createElement('canvas'); cv.width = 32; cv.height = 4;
        cv.getContext('2d').drawImage(t.image, 0, 0, t.image.width, Math.max(2, t.image.height * 0.02), 0, 0, 32, 4);
        const d = cv.getContext('2d').getImageData(0, 0, 32, 4).data; let r = 0, g = 0, b = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
        const n = d.length / 4; t.userData.top = new THREE.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace);
      } catch { t.userData.top = new THREE.Color(0xcfe0e8); }
      return t;
    }, () => new THREE.Texture());
  }
  return backdropCache[id];
}

// Ripple marks: pale little arcs across the flow on a mid grey, so they lighten the water's own colour.
const RIPPLE_BASE = 0.6;   // the map's linear value where there is no mark
let rippleTex = null;
function rippleTexture() {
  if (rippleTex) return rippleTex;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d');
  g.fillStyle = '#cbcbcb'; g.fillRect(0, 0, S, S);   // sRGB 203 is about linear 0.6
  const rng = makeRng(11);
  g.lineCap = 'round';
  for (let i = 0; i < 60; i++) {
    const x = rng() * S, y = rng() * S, l = 16 + rng() * 34, bow = 4 + rng() * 7;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.2 + rng() * 3; g.globalAlpha = 0.55 + rng() * 0.45;
    for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) {
      g.beginPath(); g.moveTo(x + ox, y + oy - l / 2); g.quadraticCurveTo(x + ox + bow, y + oy, x + ox, y + oy + l / 2); g.stroke();
    }
  }
  rippleTex = new THREE.CanvasTexture(cv);
  rippleTex.wrapS = rippleTex.wrapT = THREE.RepeatWrapping;
  rippleTex.colorSpace = THREE.SRGBColorSpace;
  rippleTex.userData.keep = true;   // shared by every screen's water (each has a clone): never disposed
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
  glintTex.userData.keep = true;   // shared by every glint: never disposed
  return glintTex;
}
export function makeGlint(size = 0.08, color = null) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTexture(), transparent: true, depthWrite: false, opacity: 0.9, ...(color ? { color: new THREE.Color(color) } : {}) }));
  s.scale.setScalar(size);
  s.userData.glint = true;
  return s;
}

function shapeFrom(poly, hole) {
  const sh = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)));
  if (hole) sh.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z))));
  return sh;
}

const C = (c) => new THREE.Color(c);

// ------------------------------------------------------------------ the ground
function groundMesh(L, field, wd, mood, snow = null) {
  const W = EXTENT.x1 - EXTENT.x0, D = EXTENT.z1 - EXTENT.z0, sx = 110, sz = 76;
  const geom = new THREE.PlaneGeometry(W, D, sx, sz).rotateX(-Math.PI / 2).translate((EXTENT.x0 + EXTENT.x1) / 2, 0, (EXTENT.z0 + EXTENT.z1) / 2);
  const pos = geom.attributes.position, col = new Float32Array(pos.count * 3);
  const seed = field.seed;
  const base = C(L.ground), mossDeep = C('#869248'), mossFresh = C('#b0b268'), earth = C(mood.groundEdge || '#7a6a48').lerp(base, 0.35);
  const path = C(wd.pathColour || '#c9a878'), pathDark = path.clone().multiplyScalar(0.86), mud = C('#8a7450'), bed = C('#4e5a45'), pit = C('#5a4630');
  // trodden paths run on out past their exits
  const paths = (L.paths || []).map((p) => {
    const [a, b] = p, dx = a[0] - b[0], dz = a[1] - b[1], l = Math.hypot(dx, dz) || 1;
    return [[a[0] + (dx / l) * 1.4, a[1] + (dz / l) * 1.4], ...p];
  });
  const pits = (L.walls || []).filter((w) => w.kind === 'pit' && !w.sandy);
  const sandPale = C('#e8d4a4'), sandDeep = C('#c9a46e');
  // snow (weather.json snow.ground): soft off-white, warmer on the lip, thinner and greyer on the trodden paths,
  // patchy under the trees, bare at the water's edge
  const sg = snow?.ground, snowC = sg && C(sg.snow), snowLip = sg && C(sg.lip), snowTrod = sg && C(sg.trodden), sc = new THREE.Color();
  const slush = sg?.slush ? C(sg.slush) : null, snowHollow = sg?.hollow ? C(sg.hollow) : null;
  const trees = sg ? (L.pieces || []).filter((p) => p.kind === 'tree' || p.kind === 'house').map((p) => [p.at[0], p.at[1], p.kind === 'house' ? 0.45 : 0.32]) : [];
  const c = new THREE.Color(), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = field.h(x, z);
    pos.setY(i, y);
    const ex = Math.max(0, Math.abs(x) - HW), ez = Math.max(0, Math.abs(z) - HD), out = Math.hypot(ex, ez);
    const edge = Math.max(smooth(0.55, 0.05, Math.min(HW - Math.abs(x), HD - Math.abs(z))), out > 0 ? 1 : 0);
    c.copy(base);
    // colour drifts in the clay: lighter and darker, warmer and greener
    const n1 = fbm(x * 2.2, z * 2.2, seed + 7), n2 = noise2(x * 11, z * 11, seed + 9);
    c.offsetHSL((n1 - 0.5) * 0.05, (n1 - 0.5) * 0.12, (n1 - 0.5) * 0.14 + (n2 - 0.5) * 0.04);
    // bare earth here and there
    const e1 = fbm(x * 1.7 + 9, z * 1.7, seed + 13);
    c.lerp(earth, smooth(0.62, 0.76, e1) * 0.32 * (1 - edge * 0.6));
    // moss patches, thicker at the edges and corners
    const m1 = fbm(x * 1.9, z * 1.9, seed + 11), m2 = fbm(x * 3.4, z * 3.4, seed + 21);
    c.lerp(mossDeep, smooth(0.48 - edge * 0.12, 0.6 - edge * 0.1, m1) * (0.55 + edge * 0.35));
    c.lerp(mossFresh, smooth(0.55, 0.66, m2) * 0.6);
    // the trodden paths: soft edges, a darker trodden rim, a speckle of grit
    let pd = Infinity; for (const p of paths) pd = Math.min(pd, distToSegs(x, z, p, false));
    if (pd < 0.24) {
      const wob = (noise2(x * 7, z * 7, seed + 3) - 0.5) * 0.05;
      const t = 1 - smooth(0.09, 0.18, pd + wob);
      tmp.copy(path).offsetHSL(0, 0, (n2 - 0.5) * 0.08);
      c.lerp(pathDark, smooth(0.19, 0.16, pd + wob) * (1 - t) * 0.2);
      c.lerp(tmp, t * 0.9);
    }
    // water: muddy banks, a dark bed
    if (field.waters.length) {
      const d = field.sdWater(x, z);
      if (d < 0.17) { c.lerp(mud, smooth(0.17, 0.03, d) * 0.7); c.lerp(bed, smooth(0.02, -0.1, d) * 0.85); }
    }
    for (const w of pits) { const d = sdPoly(x, z, w.poly); if (d < 0.05) c.lerp(pit, smooth(0.05, -0.08, d) * 0.85); }
    // a sandy pit: pale dry sand on the rim, warmer damp sand down in the hollow, scuffed
    if (field.sandPits.length) {
      const py = field.pit(x, z);
      if (py > 0.004) c.lerp(sandPale, smooth(0.004, 0.02, py) * 0.6);
      if (py < -0.004) { tmp.copy(sandDeep).offsetHSL(0, 0, (n2 - 0.5) * 0.06); c.lerp(tmp, smooth(-0.004, -0.05, py) * 0.85); }
    }
    // moss lumps: deep moss, fresher on their tops
    const lu = field.lump(x, z);
    if (lu > 0.002) { c.lerp(mossDeep, smooth(0.002, 0.014, lu) * 0.75); c.lerp(mossFresh, smooth(0.016, 0.034, lu) * 0.5); }
    // a bank on the stage is mossy all over
    if (y > 0.02 && Math.abs(x) < HW && Math.abs(z) < HD) { c.lerp(mossDeep, smooth(0.02, 0.08, y) * 0.55); c.lerp(mossFresh, smooth(0.06, 0.16, y) * 0.35 * smooth(0.45, 0.6, m2)); }
    // the far bank a little darker; hollows darker, mounds lighter
    if (z < -HD) c.multiplyScalar(1 - 0.12 * smooth(-HD, -HD - 0.35, z));
    c.multiplyScalar(Math.max(0.78, Math.min(1.12, 1 + y * 1.6)));
    // the front: mossier, as it rolls softly down out of the frame
    if (z > HD) c.lerp(mossDeep, smooth(HD, HD + 0.5, z) * 0.3);
    if (sg) {
      let cover = sg.open ?? 1;
      for (const [tx, tz, r] of trees) { const d = Math.hypot(x - tx, (z - tz) * 1.3); if (d < r) cover = Math.min(cover, sg.under + (1 - sg.under) * smooth(r * 0.45, r, d)); }
      const n3 = fbm(x * 5.5 + 3, z * 5.5, seed + 77);
      cover *= 0.9 + 0.2 * n3;
      sc.copy(snowC).lerp(snowLip, smooth(HD - 0.1, HD + 0.4, z) * 0.7).offsetHSL(0, 0, (n1 - 0.5) * 0.05 + (n2 - 0.5) * 0.02);
      // the trodden paths: a warm grey-brown slush, the path showing through a thin snow (so the way reads)
      let tp = 0;
      if (pd < 0.2) {
        tp = 1 - smooth(0.08, 0.18, pd + (noise2(x * 9, z * 9, seed + 5) - 0.5) * 0.05);
        sc.lerp(snowTrod, tp * 0.75);
        if (slush) c.lerp(slush, tp * 0.6);
        cover = cover * (1 - tp) + Math.min(cover, sg.path) * tp;
      }
      // pits keep their darker hollow: less snow down in them, and that in shadow
      if (snowHollow) {
        let hol = 0;
        for (const w of pits) hol = Math.max(hol, smooth(0.05, -0.08, sdPoly(x, z, w.poly)));
        if (field.sandPits.length) hol = Math.max(hol, smooth(-0.004, -0.05, field.pit(x, z)) * 0.85);
        if (hol > 0) { sc.lerp(snowHollow, hol * 0.9); cover *= 1 - hol * (1 - (sg.hollowCover ?? 0.45)); }
      }
      if (field.waters.length) { const d = field.sdWater(x, z); cover *= smooth(0.0, 0.1, d) * (1 - sg.water) + sg.water * smooth(-0.02, 0.02, d); }
      c.lerp(sc, Math.min(1, Math.max(0, cover)));
    }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geom.computeVertexNormals();
  // soft thumbed lumps in the shading (the walking surface itself stays nearly flat)
  const nr = geom.attributes.normal;
  for (let i = 0; i < nr.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), e = 0.02;
    const gx = fbm((x + e) * 4.2, z * 4.2, seed + 51) - fbm((x - e) * 4.2, z * 4.2, seed + 51);
    const gz = fbm(x * 4.2, (z + e) * 4.2, seed + 51) - fbm(x * 4.2, (z - e) * 4.2, seed + 51);
    const k = 1.6;
    const nx = nr.getX(i) - gx * k, ny = nr.getY(i), nz = nr.getZ(i) - gz * k, l = Math.hypot(nx, ny, nz);
    nr.setXYZ(i, nx / l, ny / l, nz / l);
  }
  // clay() takes its sheen from the base colour, which here is white (the colour is in the vertices): give the
  // sheen the ground's own colour instead, or it washes every dark patch out
  const gm = clay(0xffffff, { boil: 0, vertexColors: true, scale: 6, prints: 0.45, tint: 0.7 });
  gm.sheen = 0.25; gm.sheenColor.copy(base).multiplyScalar(0.55);
  const mesh = new THREE.Mesh(geom, gm);
  mesh.receiveShadow = true;
  mesh.name = 'ground';
  return mesh;
}

// ------------------------------------------------------------------ water
const chaikin = (p) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; });
const cx = (p) => p.reduce((t, q) => t + q[0], 0) / p.length, cz = (p) => p.reduce((t, q) => t + q[1], 0) / p.length;

function waterMesh(w, field, skip = () => false, ice = null) {
  const poly = w.poly;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  // a coarser grid for a big flood, so it costs no more than a stream
  const step = (x1 - x0) * (z1 - z0) > 3 ? 0.06 : 0.04;
  x0 = Math.max(EXTENT.x0, x0 - 0.14); x1 = Math.min(EXTENT.x1, x1 + 0.14); z0 = Math.max(EXTENT.z0, z0 - 0.14); z1 = Math.min(EXTENT.z1, z1 + 0.14);
  const nx = Math.max(2, Math.ceil((x1 - x0) / step)), nz = Math.max(2, Math.ceil((z1 - z0) / step));
  const sd = (x, z) => { let s = sdPoly(x, z, poly); if (w.hole) s = Math.max(s, -sdPoly(x, z, w.hole)); return s; };
  const [fx, fz] = w.flow; const fl = Math.hypot(fx, fz) || 1, ux = fx / fl, uz = fz / fl;
  const deep = C('#3d7075'), shallow = C('#6b9a92'), foam = C('#a9c5b5'), iceC = ice ? C(ice.colour) : null;
  const P = [], N = [], U = [], Cc = [], idx = [];
  const vid = new Map();
  const vert = (i, j) => {
    const k = i * 10000 + j; if (vid.has(k)) return vid.get(k);
    const x = x0 + (i / nx) * (x1 - x0), z = z0 + (j / nz) * (z1 - z0);
    const s = Math.min(sd(x, z), field.sdWater(x, z));
    const y = WATER_Y + (fbm(x * 6, z * 6, field.seed + 31) - 0.5) * 0.004 - lipDrop(z);
    P.push(x, y, z); N.push(0, 1, 0);
    U.push((x * ux + z * uz) / 0.5, (-x * uz + z * ux) / 0.5);
    const c = shallow.clone().lerp(deep, smooth(-0.02, -0.22, s)).lerp(foam, smooth(-0.03, 0.03, s) * 0.5);
    // an icy rim inside the edge, with a few cracks (darker lines in the ice)
    if (ice) { const crack = Math.abs(noise2(x * 18, z * 18, field.seed + 91) - 0.5) < 0.03 ? 0.82 : 1; c.lerp(iceC, smooth(-(ice.width + 0.03), -ice.width * 0.4, s)).multiplyScalar(s > -ice.width - 0.03 ? crack : 1); }
    Cc.push(c.r / RIPPLE_BASE, c.g / RIPPLE_BASE, c.b / RIPPLE_BASE);
    vid.set(k, P.length / 3 - 1); return P.length / 3 - 1;
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cx = x0 + ((i + 0.5) / nx) * (x1 - x0), cz = z0 + ((j + 0.5) / nz) * (z1 - z0);
    if (sd(cx, cz) > 0.12 || skip(cx, cz)) continue;
    const a = vert(i, j), b = vert(i + 1, j), c = vert(i + 1, j + 1), d = vert(i, j + 1);
    idx.push(a, d, b, b, d, c);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3));
  geom.setIndex(idx);
  geom.computeVertexNormals();
  // a slightly lumpy surface that catches the light
  const nr = geom.attributes.normal, ps = geom.attributes.position;
  for (let i = 0; i < nr.count; i++) {
    const x = ps.getX(i), z = ps.getZ(i);
    const a = (noise2(x * 7, z * 7, field.seed + 61) - 0.5) * 0.3, b = (noise2(x * 7 + 3, z * 7, field.seed + 67) - 0.5) * 0.3;
    const l = Math.hypot(a, 1, b); nr.setXYZ(i, a / l, 1 / l, b / l);
  }
  const tex = rippleTexture().clone(); tex.needsUpdate = true;
  const m = clay(0xffffff, { boil: 0, shine: 0.6, prints: 0.05, scale: 6, vertexColors: true, tint: 0.4 });
  m.sheen = 0.3; m.sheenColor.copy(shallow).multiplyScalar(0.8);
  m.map = tex; m.needsUpdate = true;
  // a wide lake takes no shadows: the shadow map is too coarse over that much flat water and it streaks
  const mesh = new THREE.Mesh(geom, m); mesh.receiveShadow = (x1 - x0) * (z1 - z0) < 3; mesh.name = 'water';
  return { mesh, tex, speed: Math.min(0.12, fl) * (ice ? ice.ripple ?? 0.5 : 1) };
}

// ------------------------------------------------------------------ build
// Build the stage for a layout. opts: { world, known(placeId), phone, coverBudget, snow (weather.json snow, on a
// snowy day), schoolbagFull }
export async function buildStage(L, opts) {
  const W = opts.world, wd = W.data.woods, models = W.data.models.models;
  const mood = wd.moods[L.mood] || wd.moods.beech;
  const root = new THREE.Group(); root.name = 'stage:' + L.id;
  const out = { root, layout: L, markers: {}, glints: {}, water: [], pieces: [], signposts: [], spots: {} };
  const field = groundField(L);
  out.field = field;
  // friends walk down into a sandy pit's hollow and up onto moss lumps
  if (L.grid && !L.grid.walkWrapped) { const deck = L.grid.deckAt.bind(L.grid); L.grid.deckAt = (x, z) => { const d = deck(x, z); return d > 0.001 ? d : d + field.walkY(x, z); }; L.grid.walkWrapped = true; }
  const snow = opts.snow || null;
  out.snow = !!snow;
  root.add(groundMesh(L, field, wd, mood, snow));

  // overlapping waters (a stream round an island) sit a hair apart so they never flicker through each other
  field.waters.forEach((w, i) => { const wm = waterMesh(w, field, (x, z) => field.waters.slice(0, i).some((o) => sdPoly(x, z, o.poly) < 0.1), snow && L.snow?.ice !== false ? snow.ice : null); wm.mesh.position.y += i * 0.0015; root.add(wm.mesh); out.water.push(wm); });
  // visible walls: banks as raised clay
  for (const w of L.walls) {
    if (w.invisible || ['band', 'water', 'crossing', 'spinney', 'pit', 'bank'].includes(w.kind)) continue;   // banks are in the ground
    // a mossy rounded bank (corners cut twice, a deep soft bevel), never a box
    const colour = { bank: '#a6a65e', rock: '#9a9890', log: '#7a5a40' }[w.kind] || '#9a8a6a';
    const soft = chaikin(chaikin(w.poly.map(([x, z]) => [x, z]))).map(([x, z]) => [x * 0.94 + cx(w.poly) * 0.06, z * 0.94 + cz(w.poly) * 0.06]);
    const geom = new THREE.ExtrudeGeometry(shapeFrom(soft), { depth: Math.max(0.03, w.height - 0.05), bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 6 }).rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geom, dustMaterial(clay(colour, { boil: 0, scale: 6 })));
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }
  // set pieces and dressing
  // (a place's own snow block can keep a plain model, dusted, where a sculpted snowy one costs too many draw calls)
  const swap = (m) => (snow?.swap?.[m] && models[snow.swap[m]] && !(L.snow?.plain || []).includes(m) ? snow.swap[m] : m);
  const dropped = new Set(snow?.cover?.drop || []);
  const jobs = L.pieces.filter((pc) => !dropped.has(pc.model)).map(async (pc) => {
    const o = await instance(swap(pc.model), { scale: pc.scale });
    // the school-bag's mended corner shows once it's full
    if (pc.model === 'school-bag') { const mend = o.getObjectByName('mend'); if (mend) mend.visible = !!opts.schoolbagFull; }
    o.position.set(pc.at[0], pc.y ?? Math.max(0, field.h(pc.at[0], pc.at[1])) * (Math.abs(pc.at[0]) > HW || Math.abs(pc.at[1]) > HD ? 1 : 0), pc.at[1]);
    o.rotation.y = (pc.rot * Math.PI) / 180;
    if (pc.tilt) o.rotation.z = (pc.tilt * Math.PI) / 180;
    const info = modelInfo(pc.model) || {};
    if (pc.sign && info.signFace) o.add(signPlane(pc.sign, info.signFace, { bg: o.userData.standIn || pc.model === 'notice' ? '#ece2c8' : null }));
    // shadows only from the bigger things on and near the stage (each caster is another draw call per primitive)
    const near = Math.abs(pc.at[0]) < HW + 0.45 && pc.at[1] > -HD - 0.35;
    const casts = near && (info.kind === 'puppet' || info.kind === 'house' || info.kind === 'tree' || (info.kind === 'set' && (info.height ?? 0) * (pc.scale ?? 1) > 0.25));
    o.traverse((m) => { if (m.isMesh && m.name !== 'sign') m.castShadow = casts; });
    o.userData.piece = pc;
    out.pieces.push(o);
    root.add(o);
    // fitted parts: a model put at one of this piece's nodes (Owl's door at the foot of his chestnut), turned with it
    for (const f of pc.fit || []) {
      o.updateMatrixWorld(true);
      const node = o.getObjectByName(f.node); if (!node) continue;
      const p = node.getWorldPosition(new THREE.Vector3());
      const d = await instance(f.model, { scale: f.scale ?? 1 });
      d.position.copy(p); d.quaternion.copy(o.quaternion);
      d.traverse((m) => { if (m.isMesh) m.castShadow = casts; });
      d.userData.piece = { ...pc, model: f.model, at: [p.x, p.z], fit: null, role: f.role || null, fitted: true };
      out.pieces.push(d); root.add(d);
      out.extraTris = (out.extraTris || 0) + (models[f.model]?.triangles || 0);
    }
  });
  // ground cover massed at the edges and corners, on the lip and at the sides; reeds at the water
  // the ground cover gets what the screen's triangle budget leaves after the pieces and four puppets
  const pieceTris = L.pieces.filter((pc) => !dropped.has(pc.model)).reduce((t, p) => t + (models[swap(p.model)]?.triangles || 2000), 0);
  // opts.scatter (0..1): less ground cover when the game has stepped down for a slow device
  const scatter = opts.scatter ?? 1;
  const coverBudget = (opts.coverBudget ?? Math.max(45000, Math.min(opts.phone ? 70000 : 80000, 300000 - 4 * 28000 - 32000 - pieceTris))) * scatter;
  out.pieceTris = pieceTris;
  let cover = coverPlan(L, mood, models, field, { budget: coverBudget, max: Math.round((L.kind === 'woods' ? 200 : 190) * scatter), kinds: L.coverKinds || null });
  if (snow) cover = snowCover(cover, L, models, field, snow.cover);
  out.cover = cover;
  const reeds = reedPlan(L, models, field, { max: Math.round(22 * scatter) });
  out.reedTris = reeds.reduce((t, c) => t + (models[c.model]?.triangles || 0), 0);
  const byKind = {};
  for (const c of [...cover.list, ...reeds]) (byKind[c.model] ||= []).push({ ...c, y: field.h(c.at[0], c.at[1]) - 0.004 });
  for (const [k, list] of Object.entries(byKind)) jobs.push(instanced(k, list).then((g) => { g.name = 'cover:' + k; root.add(g); }));
  // signposts, for path edges (shown once the place is known)
  for (const s of L.signs) {
    jobs.push(instance(swap('signpost')).then((o) => {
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
    // (on snow, strong red-ochre paper: the cream arrow is about 1:1 against snow)
    const arrow = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.004, bevelEnabled: false }), clay(snow ? snow.arrow : 0xf1e6cc, { boil: 0, prints: 0.2 }));
    arrow.rotation.x = -Math.PI / 2 + 0.55;
    const [vx, vz] = STAGE_VEC[d];
    const holder = new THREE.Group(); holder.add(arrow); holder.position.y = 0.075;
    holder.rotation.y = Math.atan2(-vz, vx);
    g.add(holder);
    out.markers[d] = g; root.add(g);
    const e = L.edges[d];
    if (e.kind === 'crossing') { const gl = makeGlint(0.09); gl.position.set(L.markers[d][0] + vx * 0.06, 0.12, L.markers[d][1] + vz * 0.06); gl.visible = false; out.glints[d] = gl; root.add(gl); }
  }
  // far trees along the top of the far bank, a few trees at the sides beyond the stage
  const rng = makeRng(hash('far:' + L.id));
  if (!field.view) {
    const kinds = { pine: 'far-pine', heath: 'far-pine', birch: 'far-birch', stream: 'far-birch', misty: 'far-birch' }[L.mood] || 'far-beech';
    const fars = [];
    for (let x = -2.4; x <= 2.4; x += opts.phone ? rng.range(0.26, 0.4) : rng.range(0.2, 0.32)) {
      const z = -HD - 0.4 - rng.range(0, 0.16);
      if (field.sdWater(x, z) < 0.12) continue;
      fars.push({ at: [x, z], y: field.h(x, z) - 0.02, rot: rng.int(360), scale: rng.range(0.55, 0.8) });
    }
    const farKind = rng.chance(0.25) ? 'far-beech' : kinds;
    out.extraTris = (out.extraTris || 0) + fars.length * (models[farKind]?.triangles || 0);
    jobs.push(instanced(farKind, fars).then((g) => { g.name = 'far-trees'; root.add(g); }));
  }
  const flank = [];
  const treeKind = resolveModel((mood.trees || ['beech-tree'])[0], [hash(L.id) % 7, 0]);
  if (!field.view) for (const side of [-1, 1]) {
    // (a phone's wider frame shows only the back corners out there: the trees in front are left out)
    for (let z = -1.25; z <= (opts.phone ? -0.6 : 0.2); z += rng.range(0.5, 0.75)) {
      const x = side * rng.range(1.95, 2.35);
      if (field.sdWater(x, z) < 0.2) continue;
      flank.push({ at: [x, z], y: field.h(x, z) - 0.01, rot: rng.int(360), scale: rng.range(0.85, 1.1) });
    }
  }
  out.extraTris = (out.extraTris || 0) + flank.length * (models[treeKind]?.triangles || 0) + L.signs.length * (models[swap('signpost')]?.triangles || 0);
  if (flank.length) jobs.push(instanced(treeKind, flank).then((g) => { g.name = 'flank-trees'; root.add(g); }));
  const bd0 = (W.place[L.id]?.backdrop) || mood.backdrop || L.mood;
  const bd = (snow && snow.backdrops?.[bd0]) || bd0;
  const tex = (await backdropTexture(bd)).clone();
  const cardH = 1.5, cardW = 7.4;
  const card = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false }));
  tex.repeat.set(cardW / (cardH * 2.667), 1); tex.needsUpdate = true;
  card.position.set(0, (field.view ? -0.45 : -0.2) + cardH / 2, -2.3);
  root.add(card);
  out.card = card;
  // the sky goes on above the card in its top colour, so a tale shot looking up never sees past it
  const top = ((await backdropTexture(bd)).userData.top || new THREE.Color(0xcfe0e8)).clone();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(cardW, 2.4), new THREE.MeshBasicMaterial({ color: top.clone(), toneMapped: false, fog: false }));
  sky.position.set(0, card.position.y + cardH / 2 + 1.2 - 0.01, -2.31);
  root.add(sky);
  out.sky = sky;
  await Promise.all(jobs);
  // (a winter card a little warmer than the rest is cooled to sit with them: weather.json snow.backdropTint)
  const base = new THREE.Color(snow?.backdropTint?.[bd] || '#ffffff');
  card.material.color.copy(base);
  out.setTint = (c) => { card.material.color.set(c).multiply(base); sky.material.color.copy(top).multiply(new THREE.Color(c)); };
  // Water ripples move on twos (called on each new stop-motion frame), along the flow.
  out.tick = () => { for (const w of out.water) w.tex.offset.x -= (w.speed / 12) / 0.5; };
  return out;
}
