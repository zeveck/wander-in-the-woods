// grid.js: the walk grid (5 cm cells over the 3.0 x 2.0 m stage) and A* for tap-to-walk.
// Cells: 0 open, 1 blocked, 2+ a crossing (open only to friends who can take it). Pure: no three.js.

import { inPoly, clamp } from './util.js';

export const STAGE_W = 3.0, STAGE_D = 2.0, CELL = 0.05;
export const COLS = Math.round(STAGE_W / CELL), ROWS = Math.round(STAGE_D / CELL);
const CROSSING_CODE = { stream: 2, bank: 3, gap: 4, thicket: 5, flood: 6 };
export const crossingCode = (c) => CROSSING_CODE[c] || 2;

export class Grid {
  constructor() {
    this.cells = new Uint8Array(COLS * ROWS);   // what is there
    this.height = new Float32Array(COLS * ROWS); // obstacle height (for Owl's flying grid)
    this.deck = new Float32Array(COLS * ROWS);   // walking height on a bridge deck
  }
  cx(x) { return clamp(Math.floor((x + STAGE_W / 2) / CELL), 0, COLS - 1); }
  cz(z) { return clamp(Math.floor((z + STAGE_D / 2) / CELL), 0, ROWS - 1); }
  centre(c, r) { return [-STAGE_W / 2 + (c + 0.5) * CELL, -STAGE_D / 2 + (r + 0.5) * CELL]; }
  deckAt(x, z) { return this.deck[this.cz(z) * COLS + this.cx(x)]; }
  forEachIn(x0, z0, x1, z1, fn) {
    for (let r = this.cz(z0); r <= this.cz(z1); r++) for (let c = this.cx(x0); c <= this.cx(x1); c++) fn(c, r, r * COLS + c);
  }
  markPoly(poly, val, h = 1, hole = null) {
    const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
    this.forEachIn(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), (c, r, i) => {
      const [x, z] = this.centre(c, r);
      if (inPoly(x, z, poly) && !(hole && inPoly(x, z, hole))) { this.cells[i] = val; this.height[i] = Math.max(this.height[i], h); }
    });
  }
  markCircle(x, z, rad, val = 1, h = 1) {
    this.forEachIn(x - rad, z - rad, x + rad, z + rad, (c, r, i) => {
      const [px, pz] = this.centre(c, r);
      if ((px - x) ** 2 + (pz - z) ** 2 <= rad * rad) { this.cells[i] = val; this.height[i] = Math.max(this.height[i], h); }
    });
  }
  markRect(x0, z0, x1, z1, val, h = 1) {
    this.forEachIn(x0, z0, x1 - 1e-6, z1 - 1e-6, (c, r, i) => { this.cells[i] = val; this.height[i] = Math.max(this.height[i], h); });
  }
  clearRect(x0, z0, x1, z1, deckH = null) {
    this.forEachIn(x0, z0, x1 - 1e-6, z1 - 1e-6, (c, r, i) => { this.cells[i] = 0; this.height[i] = 0; if (deckH != null) this.deck[i] = deckH(...this.centre(c, r)); });
  }
}

// A per-friend view: blocked where something is, inflated by the friend's radius. canCross(code) says which
// crossing cells this friend may walk through; flying ignores anything 0.15 m or lower (and water).
export function walkMask(grid, { radius = 0.08, canCross = () => false, flying = false } = {}) {
  const raw = new Uint8Array(COLS * ROWS);
  for (let i = 0; i < raw.length; i++) {
    const v = grid.cells[i];
    if (v === 0) continue;
    if (v === 1) raw[i] = flying ? (grid.height[i] > 0.15 ? 1 : 0) : 1;
    else raw[i] = canCross(v) ? 0 : 1;
  }
  // Inflate by radius (minus half a cell, so a 0.6 m exit stays passable for everyone).
  const rc = Math.max(0, Math.ceil((radius - CELL * 0.5) / CELL));
  const out = new Uint8Array(raw);
  if (rc > 0) {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!raw[r * COLS + c]) continue;
      for (let dr = -rc; dr <= rc; dr++) for (let dc = -rc; dc <= rc; dc++) {
        if (dr * dr + dc * dc > rc * rc + 0.5) continue;
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS) out[rr * COLS + cc] = 1;
      }
    }
  }
  return { mask: out, grid, open: (x, z) => !out[grid.cz(z) * COLS + grid.cx(x)] };
}

// A* on the mask (8-connected, no corner cutting), then string-pulled to a few waypoints.
export function findPath(m, from, to) {
  const g = m.grid;
  let sc = g.cx(from[0]), sr = g.cz(from[1]);
  let [tc, tr] = nearestOpen(m, g.cx(to[0]), g.cz(to[1]));
  if (tc < 0) return null;
  const start = sr * COLS + sc, goal = tr * COLS + tc;
  const N = COLS * ROWS, gs = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const heap = [];
  const push = (i, f) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let s = k; if (l < heap.length && heap[l][0] < heap[s][0]) s = l; if (r < heap.length && heap[r][0] < heap[s][0]) s = r; if (s === k) break; [heap[s], heap[k]] = [heap[k], heap[s]]; k = s; } } return top; };
  const h = (i) => { const c = i % COLS, r = (i / COLS) | 0, dx = Math.abs(c - tc), dz = Math.abs(r - tr); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  gs[start] = 0; push(start, h(start));
  let found = false;
  while (heap.length) {
    const [, i] = pop();
    if (closed[i]) continue;
    closed[i] = 1;
    if (i === goal) { found = true; break; }
    const c = i % COLS, r = (i / COLS) | 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const cc = c + dc, rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= COLS || rr >= ROWS) continue;
      const j = rr * COLS + cc;
      if (m.mask[j] && j !== goal) continue;
      if (dr && dc && (m.mask[r * COLS + cc] || m.mask[rr * COLS + c])) continue;
      const ng = gs[i] + (dr && dc ? 1.414 : 1);
      if (ng < gs[j]) { gs[j] = ng; came[j] = i; push(j, ng + h(j)); }
    }
  }
  if (!found) return null;
  const cells = [];
  for (let i = goal; i !== -1; i = came[i]) cells.push(i);
  cells.reverse();
  const pts = cells.map((i) => g.centre(i % COLS, (i / COLS) | 0));
  if (pts.length) pts[pts.length - 1] = (tc === g.cx(to[0]) && tr === g.cz(to[1])) ? [to[0], to[1]] : pts[pts.length - 1];
  return smooth(m, [[from[0], from[1]], ...pts.slice(1)]);
}

function nearestOpen(m, c0, r0) {
  for (let rad = 0; rad < 20; rad++) {
    let best = null, bd = Infinity;
    for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) {
      if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
      const c = c0 + dc, r = r0 + dr;
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS || m.mask[r * COLS + c]) continue;
      const d = dr * dr + dc * dc; if (d < bd) { bd = d; best = [c, r]; }
    }
    if (best) return best;
  }
  return [-1, -1];
}

export function lineOpen(m, a, b) {
  const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (CELL * 0.5));
  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    if (!m.open(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false;
  }
  return true;
}

function smooth(m, pts) {
  if (pts.length <= 2) return pts;
  const out = [pts[0]];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && !lineOpen(m, pts[i], pts[j])) j--;
    out.push(pts[j]); i = j;
  }
  return out;
}

// Which open cells can be reached from a point (flood fill), for the woods' reachability check.
export function reachable(m, from) {
  const g = m.grid, seen = new Uint8Array(COLS * ROWS);
  const [c0, r0] = nearestOpen(m, g.cx(from[0]), g.cz(from[1]));
  if (c0 < 0) return seen;
  const q = [r0 * COLS + c0]; seen[q[0]] = 1;
  while (q.length) {
    const i = q.pop(), c = i % COLS, r = (i / COLS) | 0;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cc = c + dc, rr = r + dr;
      if (cc < 0 || rr < 0 || cc >= COLS || rr >= ROWS) continue;
      const j = rr * COLS + cc;
      if (!seen[j] && !m.mask[j]) { seen[j] = 1; q.push(j); }
    }
  }
  return seen;
}
