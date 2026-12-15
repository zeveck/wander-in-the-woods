#!/usr/bin/env node
// icons.mjs: the journal icons for the curiosities made in code (butterfly, woodpecker, rainbow, fireflies, the
// web with dew), sculpted with the game's own clay material and shot on a transparent canvas from three-quarters.
// Writes <out>/curio-<id>/curio-<id>.png (+ .json) for tools/icons.py, which makes the 128 px WebP and silhouette.
//   python3 <gamegen>/scripts/serve.py 8731 game &   node tools/icons.mjs --url http://127.0.0.1:8731/ --out /tmp/code-icons
//   python3 tools/icons.py /tmp/code-icons
import fs from 'node:fs';
import path from 'node:path';
import { launch } from './browser.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const url = opt('--url', 'http://127.0.0.1:8731/'), out = opt('--out', '/tmp/code-icons');
const { browser, page } = await launch({ width: 400, height: 400 });
await page.goto(url + 'index.html?icons');
await page.waitForFunction(() => window.__game, null, { timeout: 120000 });
const shots = await page.evaluate(async () => {
  const THREE = await import('three');
  const { clay } = await import('./vendor/claygen/kit/clay.js');
  const S = 256;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(S, S); r.setClearColor(0x000000, 0); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const C = (c, o = {}) => clay(c, { boil: 0, ...o });
  const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const make = {
    butterfly() {
      const g = new THREE.Group();
      const wing = (sx, sy, c, x, y, rz) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), C(c)); m.scale.set(sx, sy, 0.08); m.position.set(x, y, 0); m.rotation.z = rz; return m; };
      for (const s of [-1, 1]) {
        g.add(wing(0.42, 0.3, '#e8a83a', s * 0.36, 0.16, s * 0.45));
        g.add(wing(0.28, 0.22, '#d98a2a', s * 0.26, -0.22, -s * 0.5));
        const spot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), C('#4a3020')); spot.position.set(s * 0.5, 0.26, 0.04); g.add(spot);
      }
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.5, 6, 10), C('#3e2e22')); g.add(body);
      for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 5), C('#3e2e22')); a.position.set(s * 0.07, 0.42, 0); a.rotation.z = -s * 0.4; g.add(a); }
      g.rotation.set(-0.5, 0.5, 0.1); return g;
    },
    woodpecker() {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.3, 20), C('#7a5a40', { prints: 0.8 })); g.add(trunk);
      const hole = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10), C('#2e2018')); hole.scale.set(1, 1.15, 0.5); hole.position.set(0, 0.05, 0.42); g.add(hole);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), C('#2a2a2a')); head.position.set(0.05, 0.12, 0.5); g.add(head);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), C('#c8362a')); cap.position.set(0.02, 0.24, 0.5); g.add(cap);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), C('#f0ece0')); cheek.position.set(0.15, 0.08, 0.57); g.add(cheek);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 8), C('#4a4038')); beak.rotation.z = -Math.PI / 2; beak.position.set(0.25, 0.12, 0.55); g.add(beak);
      for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.04), C('#c9a070')); c.position.set(-0.3 + i * 0.13, -0.62 + (i % 2) * 0.03, 0.5 - (i % 3) * 0.06); c.rotation.set(0.3 * i, i, 0.5 * i); g.add(c); }
      g.rotation.set(0.15, -0.35, 0); return g;
    },
    rainbow() {
      const g = new THREE.Group();
      ['#d8574a', '#e8963a', '#ecd05a', '#7fb060', '#5a8fc8'].forEach((c, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.75 - i * 0.1, 0.055, 10, 40, Math.PI), C(c, { prints: 0.4 })); g.add(t); });
      for (const s of [-1, 1]) { const cl = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.13 - i * 0.015, 14, 10), C('#f6f1e4')); b.position.set(i * 0.11 - 0.15, (i % 2) * 0.06, 0.05); cl.add(b); } cl.position.set(s * 0.58, -0.02, 0.1); g.add(cl); }
      g.rotation.set(-0.2, 0.35, 0); g.position.y = -0.25; return g;
    },
    fireflies() {
      const g = new THREE.Group();
      for (const [x, z, h] of [[-0.25, 0, 0.9], [0.05, 0.1, 1.1], [0.3, -0.05, 0.8]]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, h, 6), C('#6f8a4a')); st.position.set(x, -0.6 + h / 2, z); st.rotation.z = x * 0.4; g.add(st); }
      for (const [x, y, s] of [[-0.35, 0.45, 1], [0.1, 0.65, 0.8], [0.4, 0.3, 1.1], [-0.05, 0.15, 0.7], [0.32, 0.72, 0.6]]) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 12, 8), glow('#fff2a0')); b.position.set(x, y, 0.1); g.add(b);
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.15 * s, 14, 10), new THREE.MeshBasicMaterial({ color: '#f6e070', transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false })); h.position.copy(b.position); g.add(h);
      }
      g.rotation.y = 0.3; return g;
    },
    web() {
      const g = new THREE.Group();
      const m = C('#e8e4da', { prints: 0 }), dew = new THREE.MeshPhysicalMaterial({ color: '#dff0f4', roughness: 0.05, transmission: 0.3, clearcoat: 1 });
      const N = 9, R = 0.75;
      const line = (a, b, r = 0.008) => { const d = new THREE.Vector3().subVectors(b, a), l = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 5), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(c); };
      const P = (k, rr) => new THREE.Vector3(Math.cos((k / N) * Math.PI * 2) * rr, Math.sin((k / N) * Math.PI * 2) * rr, 0);
      for (let k = 0; k < N; k++) line(new THREE.Vector3(), P(k, R));
      for (let ring = 1; ring <= 5; ring++) for (let k = 0; k < N; k++) {
        const rr = (ring / 5.4) * R; line(P(k, rr), P(k + 1, rr), 0.006);
        if ((k + ring) % 2 === 0) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), dew); d.position.copy(P(k + 0.5, rr * 0.96)); g.add(d); }
      }
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 8), C('#7a5a40')); tw.rotation.z = 0.25; tw.position.set(-0.85, 0, -0.02); g.add(tw);
      g.rotation.set(-0.15, 0.45, 0); return g;
    },
  };
  const out = {};
  for (const [id, fn] of Object.entries(make)) {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a7a60, 1.6));
    const key = new THREE.DirectionalLight(0xfff0d8, 2.4); key.position.set(1.5, 2.5, 3); scene.add(key);
    const obj = fn(); scene.add(obj);
    const box = new THREE.Box3().setFromObject(obj), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    const d = (Math.max(sz.x, sz.y) * 0.62) / Math.tan((15 * Math.PI) / 180);
    cam.position.set(c.x, c.y + d * 0.12, c.z + d); cam.lookAt(c);
    r.render(scene, cam);
    out[id] = r.domElement.toDataURL('image/png');
  }
  return out;
});
for (const [id, data] of Object.entries(shots)) {
  const dir = path.join(out, 'curio-' + id); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `curio-${id}.png`), Buffer.from(data.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(dir, `curio-${id}.json`), JSON.stringify({ frame: [256, 256] }));
  console.log('icon', id);
}
await browser.close();
