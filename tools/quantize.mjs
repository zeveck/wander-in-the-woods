#!/usr/bin/env node
// quantize.mjs: quantizes every GLB in game/assets/models (positions 14 bits, normals 8 bits, through
// gltf-transform, KHR_mesh_quantization, which three's GLTFLoader reads), keeping the originals in
// .gamegen/models-orig/ so it can be run again from them; a model is only replaced when it gets smaller.
//   node tools/quantize.mjs [--only pooh,bee-tree] [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'game/assets/models'), ORIG = path.join(ROOT, '.gamegen/models-orig');
const BIN = path.join(ROOT, 'tools/node_modules/.bin/gltf-transform');
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
fs.mkdirSync(ORIG, { recursive: true });
let before = 0, after = 0;
for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith('.glb')).sort()) {
  if (only && !only.includes(f.replace(/\.glb$/, ''))) continue;
  const src = path.join(ORIG, f), dst = path.join(DIR, f);
  if (!fs.existsSync(src)) fs.copyFileSync(dst, src);
  const tmp = path.join(ORIG, f + '.tmp.glb');
  execFileSync(BIN, ['quantize', src, tmp, '--quantize-position', '14', '--quantize-normal', '8'], { stdio: 'pipe' });
  const a = fs.statSync(src).size, b = fs.statSync(tmp).size;
  before += a; after += Math.min(a, b);
  if (!args.includes('--dry') && b < a) fs.copyFileSync(tmp, dst);
  fs.unlinkSync(tmp);
  console.log(`${f.padEnd(28)} ${(a / 1024).toFixed(0).padStart(6)} KB -> ${(Math.min(a, b) / 1024).toFixed(0).padStart(6)} KB`);
}
console.log(`total ${(before / 1048576).toFixed(2)} MB -> ${(after / 1048576).toFixed(2)} MB`);
