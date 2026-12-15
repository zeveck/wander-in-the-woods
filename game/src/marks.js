// marks.js: the tale's stands on the screen. A soft glint over each stand where a Do works now (a tale step, or a
// thing a step needs), and taps on a stand or its object (the bath, the cupboard, the pile of sticks) that walk you
// there and do it.

import * as THREE from 'three';
import { makeGlint } from './stage.js';

const box = new THREE.Box3(), v = new THREE.Vector3();

export function makeMarks(scene) {
  const glints = [];
  let spots = [];
  // spots: tales.doSpots(place, as) for this screen (or []); frame: the stop-motion frame (glints pulse on twos)
  function update(list, frame, ground = () => 0) {
    spots = list || [];
    const shown = spots.filter((s) => s.kind === 'step' || s.kind === 'source');
    while (glints.length < shown.length) { const g = makeGlint(0.075); g.material = g.material.clone(); scene.add(g); glints.push(g); }
    glints.forEach((g, i) => {
      const s = shown[i];
      g.visible = !!s;
      if (!s) return;
      g.position.set(s.at[0], ground(s.at[0], s.at[1]) + 0.14, s.at[1]);
      // a softer, slower pulse than a find's, offset so two never pulse together
      const ph = ((frame + i * 9) % 48) / 48;
      g.material.opacity = ph < 0.3 ? 0.75 * Math.sin((ph / 0.3) * Math.PI) : 0;
      g.scale.setScalar(0.05 + 0.04 * Math.sin(Math.min(1, ph / 0.3) * Math.PI));
    });
  }
  function hide() { for (const g of glints) g.visible = false; spots = []; }
  // A tap at screen (x, y): the stand it is on, or the stand whose object it is on. toScreen([x, y, z]) -> [sx, sy];
  // pieces: the stage's set pieces.
  function tapped(x, y, toScreen, pieces) {
    let best = null;
    for (const s of spots) {
      const a = toScreen([s.at[0], 0.06, s.at[1]]), d = Math.hypot(a[0] - x, a[1] - y);
      if (d < 46 && (!best || d < best.d)) best = { s, d };
    }
    if (best) return best.s;
    // on the object at the stand: any set piece within 0.4 m of it whose outline on the screen holds the tap
    for (const o of pieces || []) {
      const pc = o.userData.piece; if (!pc || pc.dressing || pc.kind === 'tree') continue;
      const s = spots.filter((q) => Math.hypot(q.at[0] - pc.at[0], q.at[1] - pc.at[1]) < 0.4).sort((p, q) => Math.hypot(p.at[0] - pc.at[0], p.at[1] - pc.at[1]) - Math.hypot(q.at[0] - pc.at[0], q.at[1] - pc.at[1]))[0];
      if (!s) continue;
      box.setFromObject(o);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? Math.min(box.max.y, 0.6) : box.min.y, i & 4 ? box.max.z : box.min.z);
        const p = toScreen([v.x, v.y, v.z]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      }
      if (x >= x0 && x <= x1 && y >= y0 && y <= y1 && (x1 - x0) < innerWidth * 0.4) return s;
    }
    return null;
  }
  return { update, hide, tapped, spots: () => spots };
}
