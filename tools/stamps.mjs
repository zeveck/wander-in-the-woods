#!/usr/bin/env node
// stamps.mjs: the journal map's stamps, rendered from the game's own stages: each place from the play camera's
// angle, framed on its set piece, trees above 0.6 m and all puppets hidden, a 192 px crop saved as WebP in
// game/assets/img/stamps/ (the map clips each with a soft deckled edge), plus stamps.json listing them.
//   node tools/stamps.mjs --url http://127.0.0.1:8731/ [--only pooh-house,bee-tree]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { launch, openGame } from './browser.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'game/assets/img/stamps');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const url = opt('--url', 'http://127.0.0.1:8731/');
const sharp = createRequire(import.meta.url)('sharp');
const places = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data/places.json'), 'utf8')).places;
const only = opt('--only', null)?.split(',');

const { browser, page } = await launch({ width: 480, height: 480 });
await openGame(page, url);
await page.evaluate(() => window.__game.setFriend('pooh'));
fs.mkdirSync(OUT, { recursive: true });
const done = [];
for (const id of places) {
  if (only && !only.includes(id)) { if (fs.existsSync(path.join(OUT, id + '.webp'))) done.push(id); continue; }
  const png = await page.evaluate(async (id) => {
    const g = window.__game; await g.goTo(id); g.step(0.2);
    const { scene, cam, G, THREE, lens, render } = g.three();
    const root = G.stage.root;
    const hidden = [];
    const hide = (o) => { if (o.visible) { o.visible = false; hidden.push(o); } };
    for (const c of scene.children) if (c.name === 'juice' || c.userData?.puppet) hide(c);
    G.player && hide(G.player.puppet.holder); for (const n of G.npcs) hide(n.puppet.holder); G.roo && hide(G.roo.puppet.holder);
    for (const f of G.finds) hide(f.obj);
    // the set piece: the biggest non-tree piece on the stage
    let best = null, bestV = 0;
    const box = new THREE.Box3(), size = new THREE.Vector3();
    root.traverse((o) => {
      const pc = o.userData?.piece; if (!pc) return;
      box.setFromObject(o); box.getSize(size);
      if (pc.kind === 'tree' || /tree|pine/.test(pc.model || '') && pc.role !== 'bee-tree' && size.y > 0.6) { if (size.y > 0.6) hide(o); return; }
      const inside = Math.abs(pc.at?.[0] ?? 0) < 1.5 && Math.abs(pc.at?.[1] ?? 0) < 1.0;
      const v = size.x * size.y * size.z * (inside ? 1 : 0.1);
      if (v > bestV) { bestV = v; best = o; }
    });
    const c = new THREE.Vector3(0, 0.1, -0.2);
    if (best) { box.setFromObject(best); box.getCenter(c); }
    const r = (28 * Math.PI) / 180;
    cam.stillShot({ target: [c.x, Math.max(0.08, c.y * 0.7), c.z + 0.05], dir: [0, Math.sin(r), Math.cos(r)], width: 1.5, height: 1.5, fov: 30, tallFov: 30 });
    cam.resize(innerWidth, innerHeight);
    G.dirty = true; lens.track?.(null);
    render();
    const url = document.getElementById('c').toDataURL('image/png');
    for (const o of hidden) o.visible = true;
    cam.stillShot(null);
    return url;
  }, id);
  const buf = Buffer.from(png.split(',')[1], 'base64');
  await sharp(buf).resize(192, 192, { fit: 'cover' }).webp({ quality: 78 }).toFile(path.join(OUT, id + '.webp'));
  done.push(id);
  console.log('stamp', id);
}
fs.writeFileSync(path.join(OUT, 'stamps.json'), JSON.stringify(done) + '\n');
await browser.close();
