// ground.js: the shape of a diorama's ground, as numbers (no three.js, so tools can use it): soft value noise,
// the height field (lumpy clay, the far bank behind, mounds at the sides, the soft front lip, channels carved for
// water, a hollow for a pit), signed distance to the water, and the water polygons run on off the stage's edges.
// stage.js draws it; dress.js sits the ground cover on it.

import { inPoly, hash } from './util.js';
import { HW, HD } from './layout.js';

// ------------------------------------------------------------------ noise
function lattice(ix, iz, seed) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise2(x, z, seed = 0) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const a = lattice(ix, iz, seed), b = lattice(ix + 1, iz, seed), c = lattice(ix, iz + 1, seed), d = lattice(ix + 1, iz + 1, seed);
  return (a + (b - a) * sx) * (1 - sz) + (c + (d - c) * sx) * sz;   // 0..1
}
export function fbm(x, z, seed = 0, oct = 3) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise2(x * f, z * f, seed + i * 17); n += a; a *= 0.5; f *= 2.03; }
  return s / n;   // 0..1
}
export const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ polygons
export function distToSegs(x, z, pts, closed = true) {
  let best = Infinity;
  const n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % n];
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}
// Signed distance: negative inside.
export function sdPoly(x, z, poly) { const d = distToSegs(x, z, poly); return inPoly(x, z, poly) ? -d : d; }

// Water runs on past the stage: any corner on an edge of the stage is pushed out beyond it, so a stream along an
// edge, or across the stage, carries on under the far bank and off the front and the sides.
export function runOn(poly, far = 0.95) {
  const e = 0.02;
  return poly.map(([x, z]) => [
    x <= -HW + e ? x - far : x >= HW - e ? x + far : x,
    z <= -HD + e ? z - far : z >= HD - e ? z + far : z,
  ]);
}

// ------------------------------------------------------------------ the field
export const WATER_Y = -0.028;
// The soft rounded lip at the front, down to the table the diorama stands on (water running off the front goes
// down it too, so it stays in its channel instead of floating on in pieces over the lowered ground)
export const lipDrop = (z) => 0.025 * smooth(HD, HD + 0.5, z) + 0.12 * smooth(HD + 0.5, HD + 1.0, z);
export const EXTENT = { x0: -2.75, x1: 2.75, z0: -1.7, z1: 2.05 };

export function groundField(L) {
  const seed = hash('field:' + L.id) % 100000;
  const waters = (L.water || []).map((w) => ({ poly: runOn(w.poly), hole: w.hole || null, flow: w.flow || [0.04, 0] }));
  const pits = (L.walls || []).filter((w) => w.kind === 'pit' && !w.sandy).map((w) => w.poly);
  // a sandy pit: a sculpted hollow, deepest in the middle, with a soft lumpy rim round it (friends walk down into it)
  const sandPits = (L.walls || []).filter((w) => w.kind === 'pit' && w.sandy).map((w) => ({ poly: w.poly, depth: w.depth ?? 0.08 }));
  function pit(x, z) {
    let y = 0;
    for (const p of sandPits) {
      const d = sdPoly(x, z, p.poly) + (noise2(x * 4, z * 4, seed + 71) - 0.5) * 0.08;
      if (d > 0.22) continue;
      const bowl = -p.depth * smooth(0.04, -0.4, d);
      const rim = 0.028 * Math.exp(-(((d - 0.07) / 0.06) ** 2)) * (0.6 + 0.8 * fbm(x * 9, z * 9, seed + 73));
      y += bowl + rim;
    }
    return y;
  }
  // banks are part of the ground: soft, lumpy mossy mounds rising out of it (never a slab)
  const banks = (L.walls || []).filter((w) => w.kind === 'bank' && !w.invisible).map((w) => {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of w.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return { poly: w.poly, h: w.height, r: Math.min(0.16, Math.min(x1 - x0, z1 - z0) / 2) };
  });
  const view = L.edges?.n?.kind === 'blocked' && L.edges.n.reason === 'edge';   // the top of the Forest: no bank, a view
  // signed distance to the nearest water (with a wobble, so banks are never ruler-straight)
  function sdWater(x, z) {
    let d = Infinity;
    for (const w of waters) {
      let s = sdPoly(x, z, w.poly);
      if (w.hole) s = Math.max(s, -sdPoly(x, z, w.hole));
      d = Math.min(d, s);
    }
    if (d === Infinity) return d;
    // wide water (a lake, the island's stream) ends at a far bank instead of running into the painted sky
    if (wideBack && !view) d = Math.max(d, -(z + HD + 0.32) * 1.2);
    return d + (noise2(x * 3.5, z * 3.5, seed + 5) - 0.5) * 0.09 + (noise2(x * 11, z * 11, seed + 6) - 0.5) * 0.025;
  }
  let wideBack = false;
  { let n = 0; for (let x = -1.5; x <= 1.5; x += 0.1) if (waters.some((w) => sdPoly(x, -HD - 0.1, w.poly) < 0)) n++; wideBack = n > 0.6 * 31; }
  // moss lumps: soft low mounds in the front corners and along the sides of the stage, never on a path, an exit
  // or a stand (friends step up onto them: see walkY)
  const paths = L.paths || [], stops = [...Object.values(L.stands || {}), ...(L.spots || []).map((s) => s.at), ...(L.start ? [L.start] : [])];
  function lump(x, z) {
    if (Math.abs(x) > HW || Math.abs(z) > HD) return 0;
    const front = smooth(0.05, 0.45, z) * 0.85 + smooth(0.75, 1.3, Math.abs(x)) * 0.6;
    if (front < 0.05) return 0;
    const n = fbm(x * 3.1 + 2, z * 3.1, seed + 81);
    let k = smooth(0.47, 0.62, n) * Math.min(1, front);
    if (k < 0.01) return 0;
    for (const p of paths) k *= smooth(0.16, 0.3, distToSegs(x, z, p, false));
    for (const s of stops) k *= smooth(0.12, 0.24, Math.hypot(x - s[0], z - s[1]));
    for (const d of [[0, HD], [0, -HD], [HW, 0], [-HW, 0]]) k *= smooth(0.38, 0.55, Math.hypot(x - d[0], z - d[1]));
    return 0.038 * k * (0.75 + 0.5 * fbm(x * 12, z * 12, seed + 83));
  }
  function h(x, z) {
    const ax = Math.abs(x), inside = ax <= HW && Math.abs(z) <= HD;
    // the stage top: barely lumpy where friends walk
    let y = (fbm(x * 5, z * 5, seed) - 0.5) * 0.008;
    // outside it: lumpier clay, mounds at the sides, the far bank behind, the soft lip in front
    const out = Math.max(0, ax - HW, Math.abs(z) - HD);
    if (out > 0 || !inside) y += (fbm(x * 2.6, z * 2.6, seed + 3) - 0.45) * 0.05 * smooth(0, 0.35, out);
    y += 0.06 * smooth(HW + 0.05, HW + 0.75, ax) * (1 - smooth(0.9, 1.6, z));
    if (view) y -= 0.18 * smooth(-HD - 0.05, -HD - 0.6, z);
    else y += 0.23 * smooth(-HD - 0.04, -HD - 0.36, z) - 0.1 * smooth(-HD - 0.45, -HD - 0.7, z);
    // the soft rounded lip at the front, down to the table the diorama stands on
    y -= lipDrop(z);
    // banks: a rounded mound, its top lumpy
    for (const b of banks) {
      const d = sdPoly(x, z, b.poly);
      if (d < 0.1) { const k = smooth(0.1, -b.r, d); y = Math.max(y, b.h * k * k * (3 - 2 * k) * (0.86 + 0.28 * fbm(x * 7, z * 7, seed + 41))); }
    }
    if (sandPits.length) y += pit(x, z);
    y += lump(x, z);
    // pits: a soft hollow
    for (const p of pits) { const d = sdPoly(x, z, p); if (d < 0.06) y = Math.min(y, -0.05 * smooth(0.06, -0.1, d)); }
    // water: a soft rounded channel with a little raised bank
    if (waters.length) {
      const d = sdWater(x, z);
      if (d < 0.17) {
        // a soft bank sloping down to the water's edge (d = 0), then the bed
        // (down the front lip with the water, so a stream runs off the front of the diorama)
        const bank = smooth(0.16, 0.0, d), bed = smooth(0.0, -0.12, d), lip = lipDrop(z);
        y = y * (1 - bank) + (WATER_Y + 0.006 - lip) * bank * (1 - bed) + (-0.075 - lip) * bed;
      }
    }
    return y;
  }
  // the height a friend stands at, beyond the grid's own (decks): down in a sandy pit, up on a moss lump
  const walkY = (x, z) => (sandPits.length ? pit(x, z) : 0) + lump(x, z);
  return { h, sdWater, waters, seed, view, pit, sandPits, lump, walkY };
}
