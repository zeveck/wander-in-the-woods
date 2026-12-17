// title-orbit.js: look around the title diorama. Drag to turn it, the wheel or a pinch to come closer or stand back,
// the right stick on a controller. Rotate and zoom only, no pan: the feel of claygen's scene pages (OrbitControls with
// rotateSpeed, zoomSpeed 0.6, damping 0.08), as yaw, pitch and zoom on top of the framed title shot, so the
// camera eases back to that shot when the title is left or the window changes size. Limits keep every view on the
// small stage: never its edge, its underside, past the backdrop card or a card edge-on.
// (Turning at half the scene pages' rotateSpeed: their orbit has twice this range, and at 0.6 a short drag
// ran from one limit to the other.)
const ROTATE = 0.3, ZOOM = 0.6, DAMP = 0.08;
// Limits, from the framed shot (yaw and pitch in radians, zoom as a share of its distance). Coming closer
// allows a little more turn (the stage's sides leave the picture sooner) and less looking down (close up and
// high, the picture is all ground and the friends' heads leave the top). Checked with the background turned
// magenta at 16:9 and 844x390, desktop and phone stages: no view inside these sees past the set (the title's
// backdrop card is widened and given a skirt for it: main.js buildTitle), up to ±0.55 of yaw.
export const LIMITS = { yaw: [-0.45, 0.45], yawClose: [-0.6, 0.6], pitch: [-0.1, 0.28], pitchClose: 0.12, zoom: [0.6, 1.15] };

export function makeTitleOrbit({ el, orbit, reduce, active, onChange, hint }) {
  const LIM = LIMITS;
  const pending = { yaw: 0, pitch: 0 };
  const ptrs = new Map();
  let pinch = 0, relaxing = false, lastMove = -1e9, used = false;
  const seen = () => { try { return localStorage.getItem('waw.lookHint') === '1'; } catch { return false; } };
  if (hint && seen()) hint.classList.add('gone');
  const now = () => performance.now();
  const close = () => Math.max(0, Math.min(1, (1 - orbit.zoom) / (1 - LIM.zoom[0])));
  const clamp = () => {
    const c = close(), [z0, z1] = LIM.zoom;
    const y0 = LIM.yaw[0] + (LIM.yawClose[0] - LIM.yaw[0]) * c, y1 = LIM.yaw[1] + (LIM.yawClose[1] - LIM.yaw[1]) * c;
    const p0 = LIM.pitch[0], p1 = LIM.pitch[1] + (LIM.pitchClose - LIM.pitch[1]) * c;
    if (orbit.yaw < y0 || orbit.yaw > y1) { orbit.yaw = Math.max(y0, Math.min(y1, orbit.yaw)); pending.yaw = 0; }
    if (orbit.pitch < p0 || orbit.pitch > p1) { orbit.pitch = Math.max(p0, Math.min(p1, orbit.pitch)); pending.pitch = 0; }
    orbit.zoom = Math.max(z0, Math.min(z1, orbit.zoom));
  };
  const first = () => {
    relaxing = false; lastMove = now();
    if (used) return;
    used = true;
    hint?.classList.add('gone');
    try { localStorage.setItem('waw.lookHint', '1'); } catch {}
  };
  const zoomBy = (k) => { first(); orbit.zoom *= k; clamp(); onChange(); };

  el.addEventListener('pointerdown', (e) => {
    if (!active() || e.target.closest('button, a, input, select') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    el.setPointerCapture?.(e.pointerId);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  el.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (!active()) return;
    if (ptrs.size === 1) {
      if (!dx && !dy) return;
      first();
      const h = el.clientHeight || innerHeight;
      pending.yaw -= (2 * Math.PI * dx / h) * ROTATE;
      pending.pitch += (2 * Math.PI * dy / h) * ROTATE;
    } else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch > 0 && d > 0) zoomBy(pinch / d);
      pinch = d;
    }
  });
  const up = (e) => { if (!ptrs.delete(e.pointerId)) return; pinch = 0; lastMove = now(); };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('lostpointercapture', up);
  el.addEventListener('wheel', (e) => {
    if (!active()) return;
    e.preventDefault();
    const s = Math.pow(0.95, ZOOM * Math.abs(e.deltaY * (e.deltaMode === 1 ? 33 : 1)) * 0.01);
    zoomBy(e.deltaY > 0 ? 1 / s : s);
  }, { passive: false });
  el.addEventListener('contextmenu', (e) => { if (active()) e.preventDefault(); });

  const atRest = () => !orbit.yaw && !orbit.pitch && orbit.zoom === 1;
  function reset() { pending.yaw = pending.pitch = 0; ptrs.clear(); pinch = 0; relaxing = false; if (!atRest()) { orbit.yaw = orbit.pitch = 0; orbit.zoom = 1; onChange(); } }
  return {
    reset,
    // back to the framed shot (the window changed size)
    relax() { pending.yaw = pending.pitch = 0; relaxing = true; },
    // once per fixed update. look: the right stick [x, y]
    update(dt, look = [0, 0]) {
      const on = active();
      if (hint) hint.hidden = !on;
      if (!on || relaxing) {
        pending.yaw = pending.pitch = 0;
        // (and on to the framed shot even if the title is back before it's there)
        if (!on) { ptrs.clear(); pinch = 0; relaxing = true; }
        if (atRest()) { relaxing = false; return; }
        if (reduce()) { orbit.yaw = orbit.pitch = 0; orbit.zoom = 1; }
        else {
          const k = Math.exp(-dt / 0.16);
          orbit.yaw *= k; orbit.pitch *= k; orbit.zoom = 1 + (orbit.zoom - 1) * k;
          if (Math.abs(orbit.yaw) + Math.abs(orbit.pitch) + Math.abs(orbit.zoom - 1) < 2e-4) { orbit.yaw = orbit.pitch = 0; orbit.zoom = 1; }
        }
        lastMove = now(); onChange(); return;
      }
      let moved = false;
      if (look[0] || look[1]) { first(); orbit.yaw += look[0] * 1.4 * dt; orbit.pitch += look[1] * 1.0 * dt; moved = true; }
      if (pending.yaw || pending.pitch) {
        // damping as OrbitControls: a share of what's left each frame; none with Reduce motion
        const f = reduce() ? 1 : DAMP;
        orbit.yaw += pending.yaw * f; orbit.pitch += pending.pitch * f;
        pending.yaw *= 1 - f; pending.pitch *= 1 - f;
        if (Math.abs(pending.yaw) + Math.abs(pending.pitch) < 1e-5) pending.yaw = pending.pitch = 0;
        moved = true;
      }
      if (moved) { clamp(); lastMove = now(); onChange(); }
    },
    // moving, or just stopped: drawn at a lower pixel ratio
    busy: () => ptrs.size > 0 || now() - lastMove < 300,
    // for checks: jump to a view (clamped to the limits; free: not, to look past them)
    set(v, free = false) { Object.assign(orbit, v); pending.yaw = pending.pitch = 0; if (!free) clamp(); lastMove = now(); onChange(); },
    state: () => ({ ...orbit, pending: { ...pending }, pointers: ptrs.size, limits: LIM }),
  };
}
