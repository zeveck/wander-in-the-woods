#!/usr/bin/env node
// models-sync.mjs: brings game/data/models.json up to date with the GLBs in game/assets/models/ and the
// sculptors' notes in .gamegen/models-meta/*.json. A model whose GLB is present becomes "ready" (the game loads
// it instead of its stand-in); its height, triangles, primitives, collider, sign face, node positions and clips
// come from the notes (or, without notes, from the GLB itself). New GLBs get a new entry.
//   node tools/models-sync.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME = path.join(ROOT, 'game'), MODELS = path.join(GAME, 'assets/models'), META = path.join(ROOT, '.gamegen/models-meta');
const file = path.join(GAME, 'data/models.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const M = data.models;

const SHOWN_AS_MADE = (id) => /^cr-/.test(id) || id === 'gold-star' || id === 'snow-clump';
const meta = {};
if (fs.existsSync(META)) for (const f of fs.readdirSync(META).filter((f) => f.endsWith('.json'))) {
  try { const j = JSON.parse(fs.readFileSync(path.join(META, f), 'utf8')); for (const m of Array.isArray(j) ? j : j.models || []) if (m.id) meta[m.id] = m; }
  catch (e) { console.error(`skip ${f}: ${e.message}`); }
}

// Triangles and primitives straight from a GLB's JSON chunk.
function glbStats(p) {
  const buf = fs.readFileSync(p);
  const len = buf.readUInt32LE(12), json = JSON.parse(buf.subarray(20, 20 + len).toString('utf8'));
  let tris = 0, prims = 0;
  for (const mesh of json.meshes || []) for (const pr of mesh.primitives) {
    prims++;
    const acc = json.accessors[pr.indices ?? pr.attributes.POSITION];
    tris += Math.floor(acc.count / 3);
  }
  const clips = (json.animations || []).map((a) => a.name);
  const durations = {};
  for (const a of json.animations || []) durations[a.name] = Math.max(...a.samplers.map((s) => json.accessors[s.input].max?.[0] ?? 0));
  return { tris, prims, clips, durations, bytes: buf.length };
}

const glbs = fs.existsSync(MODELS) ? fs.readdirSync(MODELS).filter((f) => f.endsWith('.glb')) : [];
let ready = 0, added = 0;
for (const g of glbs) {
  const id = g.replace(/\.glb$/, '');
  const st = glbStats(path.join(MODELS, g)), mt = meta[id] || {};
  let m = M[id];
  if (!m) { m = M[id] = { file: g, kind: mt.kind || 'set', height: mt.height ?? 0.2, standIn: { shape: 'box', colour: '#9a8a70' } }; added++; }
  m.file = g; m.status = 'ready'; ready++;
  m.triangles = mt.triangles ?? st.tris; m.primitives = mt.primitives ?? st.prims; m.bytes = st.bytes;
  if (mt.height) m.height = mt.height;
  // (a box in the notes with no sizes leaves the collider here as it is: data-check fails a collider without a size)
  if (mt.collider === null) m.collider = null;
  else if (mt.collider?.type === 'box') { if (mt.collider.boxes) m.collider = { type: 'box', boxes: mt.collider.boxes }; }
  else if (mt.collider) m.collider = { type: 'circle', r: mt.collider.r };
  if (mt.signFace) m.signFace = { at: mt.signFace.center, size: mt.signFace.size, facing: mt.signFace.normal };
  if (mt.nodePositions) m.nodes = mt.nodePositions;
  if (mt.castShadow != null) m.castsShadow = mt.castShadow;
  if (mt.still != null) m.still = mt.still;
  m.clips = st.clips;
  const gait = {}; for (const [k, v] of Object.entries(mt)) if (v && typeof v === 'object' && v.naturalSpeed) gait[k] = v.naturalSpeed;
  for (const [k, stride] of Object.entries(mt.strides || {})) if (!gait[k] && st.durations[k]) gait[k] = +(stride / st.durations[k]).toFixed(3);
  if (Object.keys(gait).length) m.gaitSpeed = gait;
  if (mt.lift) m.lift = mt.lift;
  if (st.clips.length) m.still = false;
  // Finds are shown about 0.15 m across their longest side (the design's "Seeing small things"): a flat or long
  // find (a stick, a feather, a button) is sized by its length, never by its thin height.
  const longest = mt.size ? Math.max(mt.size.width, mt.size.height, mt.size.depth) : m.height;
  // (the twelve school-bag treasures, the gold star and the snow clump are sculpted at the size they're shown)
  if (m.kind === 'find' && longest < 0.15 && !SHOWN_AS_MADE(id)) m.show = +(0.15 / longest).toFixed(3); else delete m.show;
  if (mt.notes) m.notes = mt.notes;
}
for (const [id, m] of Object.entries(M)) if (m.status === 'ready' && !glbs.includes(m.file)) { m.status = 'standin'; console.log(`missing again: ${id}`); }
const missing = Object.entries(M).filter(([, m]) => m.status !== 'ready').map(([id]) => id);
if (!process.argv.includes('--dry')) fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n');
console.log(`${ready} ready (${added} new), ${missing.length} still stand-ins: ${missing.join(', ')}`);
