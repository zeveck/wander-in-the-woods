// signs.js: words on models. claygen GLBs have no UVs, so lettering is a CanvasTexture on a plane laid 2 mm proud
// of the model's sign face (Patrick Hand, ink #3A2E25), with a still clay material.

import * as THREE from 'three';
import { clay } from '../vendor/claygen/kit/clay.js';

const INK = '#3A2E25';

export function textTexture(text, { w = 512, h = 160, bg = null, font = 'Patrick Hand', ink = INK } = {}) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  const lines = String(text).split('\n');
  let size = h / lines.length / 1.15;
  g.font = `${size}px "${font}"`;
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  if (widest > w * 0.92) size *= (w * 0.92) / widest;
  g.font = `${size}px "${font}"`;
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.1));
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// A lettered plane for a model's sign face: face = { at: [x, y, z], size: [w, h], facing: [x, y, z] } in the
// model's own (unscaled) units. `bg` paints the face (stand-ins and notices); otherwise transparent ink only.
export function signPlane(text, face, { bg = null } = {}) {
  const [fw, fh] = face.size;
  const px = 512, ph = Math.max(64, Math.round((px * fh) / fw));
  const tex = textTexture(text, { w: px, h: ph, bg });
  const m = clay(0xffffff, { boil: 0, prints: 0.1 });
  m.map = tex; m.transparent = !bg; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
  m.needsUpdate = true;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), m);
  const n = new THREE.Vector3(...(face.facing || [0, 0, 1])).normalize();
  plane.position.set(...face.at).addScaledVector(n, 0.002);
  plane.lookAt(plane.position.clone().add(n));
  plane.castShadow = false; plane.receiveShadow = true;
  plane.name = 'sign';
  return plane;
}
