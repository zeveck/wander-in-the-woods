// occlude.js: anything taller that comes between the camera and the player's friend (a set piece, a tree, a
// house) fades to 30% while it does, and back when it doesn't ("Screens and the stage"). Other friends never fade;
// the player's own friend fades, as one figure, when they hide the face of a friend a moment is about.
// A faded thing gets its own see-through copies of its materials (the clay shader kept), swapped back once it is
// solid again, so the set stays opaque (and cheap) the rest of the time. What you can't walk through must never fade
// out of sight: a low fence or log (LOW) only hides legs, so it barely fades.

import * as THREE from 'three';

const FADED = 0.3, LOW = 0.65, RATE = 1 / 0.25;   // fade in a quarter of a second
const ray = new THREE.Raycaster(), box = new THREE.Box3(), v = new THREE.Vector3(), to = new THREE.Vector3();

// The depth-only twin's material: the clay material itself with colour off, so the clay shader moves its
// vertices exactly as it moves the faded copy's (lumps, boil). A plain depth material sat a hair off the clay
// surface, and the faded copy lost the depth test in patches: a friend drew as a scatter of shards.
function depthMaterial(m) {
  const d = m.clone();
  d.onBeforeCompile = m.onBeforeCompile;
  d.customProgramCacheKey = m.customProgramCacheKey;
  d.userData = m.userData;
  d.colorWrite = false; d.depthWrite = true; d.transparent = true; d.opacity = 1;
  return d;
}
function fadeMaterial(m) {
  const f = m.clone();
  // clone() doesn't carry the clay shader hooks: keep them, so it still looks like clay
  f.onBeforeCompile = m.onBeforeCompile;
  f.customProgramCacheKey = m.customProgramCacheKey;
  f.userData = m.userData;
  f.transparent = true; f.depthWrite = false; f.opacity = 1;
  return f;
}

export function makeOccluder() {
  const state = new Map();   // object -> { a (opacity now), meshes: [{ mesh, orig, fade }] }

  function setOpacity(obj, s, a) {
    s.a = a;
    if (!s.meshes && obj.userData.fadeMeshes) s.meshes = obj.userData.fadeMeshes;
    if (!s.meshes) {
      s.meshes = obj.userData.fadeMeshes = [];
      obj.traverse((o) => {
        if (!o.isMesh || o.isSprite || o.userData.glint) return;
        const orig = o.material, mats = Array.isArray(orig) ? orig : [orig];
        if (mats.some((m) => m.transparent)) return;   // signs, glass: leave them be
        // a depth-only twin drawn first, so only the nearest surface of a faded thing shows (a crown of many
        // blobs fades as one, not as layers of thirty per cent)
        let twin = null;
        // (a puppet's skinned mesh gets a skinned twin on the same skeleton, so a faded friend is one see-through
        // figure, never a scatter of overlapping shards)
        const dm = Array.isArray(orig) ? mats.map(depthMaterial) : depthMaterial(orig);
        if (o.isSkinnedMesh) { twin = new THREE.SkinnedMesh(o.geometry, dm); twin.bind(o.skeleton, o.bindMatrix); twin.bindMode = o.bindMode; }
        else twin = new THREE.Mesh(o.geometry, dm);
        twin.renderOrder = 3; twin.visible = false; twin.userData.shared = true; twin.raycast = () => {}; twin.frustumCulled = false; o.add(twin);
        s.meshes.push({ mesh: o, orig, twin, fade: Array.isArray(orig) ? mats.map(fadeMaterial) : fadeMaterial(orig) });
      });
    }
    for (const r of s.meshes) {
      if (r.twin) r.twin.visible = a < 0.999;
      if (a >= 0.999) { r.mesh.material = r.orig; r.mesh.renderOrder = r.order ?? r.mesh.renderOrder; continue; }
      r.order ??= r.mesh.renderOrder; r.mesh.renderOrder = 4;
      r.mesh.material = r.fade;
      for (const m of Array.isArray(r.fade) ? r.fade : [r.fade]) m.opacity = a;
    }
  }

  // camera: the play camera. who: { pos:[x,z], y, h, holder } the player's friend. pieces: the stage's set pieces.
  // npcs: [{ pos, height, puppet }]. dt: seconds since the last call.
  // staged: a staged moment is on (its own shot): then only a tree's crown may fade; a bridge, a house or any other
  // set piece stays solid, so the moment reads (Eeyore drifting out from under the bridge, not lying on a ghost of it)
  // cast: the other puppets a moment is about ({ pos, y, h }: a staged moment's actors, and a friend who is speaking):
  // a tree's crown in front of one of their heads fades too (the Heffalump behind the pine at the Six Pine Trees,
  // Christopher Robin on his branch); only trees, never a puppet or another piece.
  function update(camera, who, pieces, npcs, dt, staged = false, cast = []) {
    const want = new Map();
    if (cast.length) {
      const eye = camera.getWorldPosition(new THREE.Vector3());
      for (const c of cast) {
        const pts = [0.55, 0.8, 0.95].map((k) => new THREE.Vector3(c.pos[0], c.y + c.h * k, c.pos[1]));
        for (const o of pieces || []) {
          const pc = o.userData.piece;
          if (!o.visible || !pc || pc.dressing || pc.kind !== 'tree' || want.has(o) || pc.at[1] < c.pos[1] - 0.25) continue;
          box.setFromObject(o, false);
          if (box.max.y < c.y + c.h * 0.5) continue;
          for (const p of pts) {
            to.copy(p).sub(eye); const len = to.length(); to.divideScalar(len);
            ray.set(eye, to); ray.far = len - 0.04;
            if (!ray.ray.intersectsBox(box)) continue;
            if (ray.intersectObject(o, true).some((h) => h.object.isMesh && !h.object.isSprite && h.distance < len - 0.04)) { want.set(o, FADED); break; }
          }
        }
      }
    }
    if (who) {
      const eye = camera.getWorldPosition(new THREE.Vector3());
      // aloft (floating, perched, flying): whatever he holds above him (a balloon) must be seen too, and a crown
      // behind him can still hide that
      const aloft = who.y > 0.15;
      const pts = (aloft ? [0.2, 0.55, 0.9, 1.5, 1.9] : [0.2, 0.55, 0.9]).map((k) => new THREE.Vector3(who.pos[0], who.y + who.h * k, who.pos[1]));
      const blocks = (obj, precise) => {
        box.setFromObject(obj, false);
        if (box.max.y < who.y + who.h * 0.35) return false;          // low things never hide anyone
        for (const p of pts) {
          to.copy(p).sub(eye); const len = to.length(); to.divideScalar(len);
          ray.set(eye, to); ray.far = len - 0.04;
          if (!ray.ray.intersectsBox(box)) continue;
          if (!precise) { if (ray.ray.intersectBox(box, v) && v.distanceTo(eye) < len - 0.06) return true; continue; }
          if (ray.intersectObject(obj, true).some((h) => h.object.isMesh && !h.object.isSprite && h.distance < len - 0.04)) return true;
        }
        return false;
      };
      for (const o of pieces || []) {
        const pc = o.userData.piece;
        if (!o.visible || !pc || pc.dressing) continue;
        // only what stands nearer the camera than the friend (south of them) can come between
        // up in a tree (perched in its branches): the tree he's in fades, so he and what he holds show. A tree he
        // floats in front of (Pooh at the bee tree's hole) stays solid: it's behind him, and hides nothing. So does a
        // house in a bank (box walls): he's beside it, never in it.
        if (aloft && (pc.kind === 'tree' || pc.kind === 'house') && !pc.collider?.boxes && pc.at[1] >= who.pos[1] - 0.25 && Math.hypot(pc.at[0] - who.pos[0], pc.at[1] - who.pos[1]) < 0.6) { want.set(o, 0.15); continue; }
        if (pc.at[1] < who.pos[1] - 0.25) continue;
        if (staged && pc.kind !== 'tree') continue;
        if (blocks(o, true)) want.set(o, pc.collider?.boxes && pc.height <= 0.26 ? LOW : FADED);
      }
      // (no other friend is ever faded, anywhere: in a staged moment, waiting for a tale's step or met by chance,
      // they are what you came to see; a see-through Heffalump at Piglet's door is a ghost)
    }
    // The one puppet that may fade is the player's friend, as a whole figure (the skinned depth twin): when they
    // stand between the camera and the head of a friend the moment is about (a staged actor, or the one speaking)
    if (who?.holder?.parent && cast.length) {
      const eye = camera.getWorldPosition(new THREE.Vector3()), o = who.holder;
      box.setFromObject(o, false);
      for (const c of cast) {
        if (who.pos[1] < c.pos[1] + 0.05) continue;   // only from in front (nearer the camera)
        let hit = false;
        for (const k of [0.75, 0.92]) {
          const p = new THREE.Vector3(c.pos[0], c.y + c.h * k, c.pos[1]);
          to.copy(p).sub(eye); const len = to.length(); to.divideScalar(len);
          ray.set(eye, to); ray.far = len - 0.04;
          if (!ray.ray.intersectsBox(box)) continue;
          if (ray.intersectObject(o, true).some((h) => h.object.isMesh && !h.object.isSprite && h.object.visible && h.distance < len - 0.04)) { hit = true; break; }
        }
        if (hit) { want.set(o, 0.45); break; }
      }
    }
    // ease every faded thing toward what it should be now; anything gone from the screen is put back at once
    for (const o of want.keys()) if (!state.has(o)) state.set(o, { a: 1 });
    for (const [o, s] of state) {
      const target = want.get(o) ?? 1;
      const gone = !o.parent || (!(pieces || []).includes(o) && o !== who?.holder);
      const a = gone ? 1 : target < s.a ? Math.max(target, s.a - RATE * dt) : Math.min(target, s.a + RATE * dt);
      if (a !== s.a || gone) setOpacity(o, s, a);
      if (a >= 0.999) state.delete(o);
    }
  }
  function reset() { for (const [o, s] of state) setOpacity(o, s, 1); state.clear(); }
  return { update, reset, faded: () => [...state.entries()].map(([o, s]) => ({ name: o.name || o.userData.model, a: +s.a.toFixed(2) })) };
}
