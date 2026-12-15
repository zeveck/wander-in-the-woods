// util.js: small shared helpers (no three.js, so node tools can use them too).

export const DIRS = ['n', 'e', 's', 'w'];
export const OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
// Grid vectors: x east, y north (the journal map's grid).
export const GRID_VEC = { n: [0, 1], s: [0, -1], e: [1, 0], w: [-1, 0] };
// Stage vectors: x east, z south (three.js world on the diorama).
export const STAGE_VEC = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
export const DIR_NAME = { n: 'North', s: 'South', e: 'East', w: 'West' };

// A 53-bit string hash (cyrb53).
export function hash(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

// A seeded random stream (mulberry32). rng() in [0, 1); rng.state can be saved and restored.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const rng = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.int = (n) => Math.floor(rng() * n);
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
  rng.range = (lo, hi) => lo + rng() * (hi - lo);
  rng.chance = (p) => rng() < p;
  rng.weighted = (items, weightOf) => {
    const ws = items.map(weightOf), tot = ws.reduce((s, x) => s + x, 0);
    let r = rng() * tot;
    for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r < 0) return items[i]; }
    return items[items.length - 1];
  };
  return rng;
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;

// Point in polygon ([[x, z], ...]).
export function inPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

// Text with {you} and friends filled in.
export function fill(text, vars) {
  return String(text ?? '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
}
