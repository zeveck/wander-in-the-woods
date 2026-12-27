// input.js: one action layer fed by keys, touch (tap-to-walk, a floating stick, Do and Knack buttons), mouse and
// gamepad. The game asks: move vector, tap target, do, knack tap / hold, journal, pause, back, mute; and which
// device was used last (prompts follow it). Presses are latched so a press shorter than a frame still counts.

const PAD_PS = /054c|dualsense|dualshock|playstation|wireless controller/i, PAD_XBOX = /045e|xbox|xinput/i, PAD_NIN = /057e|pro controller|joy-con/i;

// The controller in use: the last one with a button down or a stick moved. Some computers list a controller twice,
// the first a copy that never changes.
let padIndex = null;
const lastAxes = {};
export function activePad() {
  let pads = [];
  try { pads = [...(navigator.getGamepads?.() || [])].filter((p) => p?.connected); } catch { /* not allowed here */ }
  // a stick counts when it moves, not where it rests (one can rest off-center)
  const used = pads.find((p) => p.buttons.some((b) => b.pressed)
    || p.axes.some((a, i) => Math.abs(a - (lastAxes[p.index]?.[i] ?? a)) > 0.5));
  for (const p of pads) if (!lastAxes[p.index] || p === used) lastAxes[p.index] = [...p.axes];
  if (used) padIndex = used.index;
  return pads.find((p) => p.index === padIndex) || pads[0] || null;
}

export function makeInput({ canvas, doBtn, knackBtn, stickEl, onTap, isMenu }) {
  const keys = new Set();
  const latch = { do: false, knackTap: false, knackHold: false, journal: false, map: false, pause: false, back: false, mute: false, up: false, down: false, left: false, right: false, confirm: false, pgup: false, pgdn: false, home: false, end: false, any: false };
  const st = { device: !/Windows NT/.test(navigator.userAgent) && matchMedia('(pointer: coarse)').matches ? 'touch' : 'keyboard', padId: null, padKind: null, move: [0, 0], stick: null, knackDown: null, knackHoldFired: false, padPrev: [], padSeen: false, menuRepeat: { dir: null, next: 0 } };
  const set = (k) => { latch[k] = true; latch.any = true; };
  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  };
  const DO_KEYS = ['Space', 'Enter', 'KeyE'], KNACK_KEYS = ['KeyQ', 'KeyK', 'KeyX'];
  const now = () => performance.now();

  const reportOpen = () => !!window.gameReport?.isOpen?.();
  addEventListener('keydown', (e) => {
    if (reportOpen()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (window.otherDevices?.isOpen?.()) return;
    st.device = 'keyboard';
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code); latch.any = true;
    if (KEYMAP[e.code]) set(KEYMAP[e.code]);
    // a page that scrolls (the journal): Page Up and Down, Home and End
    const PG = { PageUp: 'pgup', PageDown: 'pgdn', Home: 'home', End: 'end' }[e.code];
    if (PG) { e.preventDefault(); set(PG); }
    if (DO_KEYS.includes(e.code)) { set('do'); set('confirm'); }
    if (KNACK_KEYS.includes(e.code)) knackPress();
    if (e.code === 'KeyJ' || e.code === 'Tab') set('journal');
    if (e.code === 'Escape' || e.code === 'KeyP') { set('pause'); set('back'); }
    if (e.code === 'KeyM') set('mute');
    if (e.code === 'KeyN') set('map');
  });
  addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (KNACK_KEYS.includes(e.code)) knackRelease();
  });
  addEventListener('blur', () => keys.clear());

  addEventListener('pointerdown', (e) => { if (reportOpen()) return; st.device = e.pointerType === 'touch' ? 'touch' : e.pointerType === 'pen' ? 'touch' : 'mouse'; }, true);
  function knackPress() { st.knackDown = now(); st.knackT = 0; st.knackHoldFired = false; }
  function knackRelease() {
    if (st.knackDown == null) return;
    if (!st.knackHoldFired && st.knackT < 0.5) set('knackTap');
    st.knackDown = null;
  }

  // ---- touch and mouse on the canvas: taps walk; a drag in the left half is a floating stick
  const pointers = new Map();
  canvas.addEventListener('pointerdown', (e) => {
    if (reportOpen()) return;
    st.device = e.pointerType === 'touch' ? 'touch' : 'mouse';
    latch.any = true;
    pointers.set(e.pointerId, { x0: e.clientX, y0: e.clientY, t0: now(), x: e.clientX, y: e.clientY, stick: false });
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId); if (!p) return;
    p.x = e.clientX; p.y = e.clientY;
    const moved = Math.hypot(p.x - p.x0, p.y - p.y0);
    if (e.pointerType === 'touch' && !p.stick && moved >= 12 && p.x0 < innerWidth / 2) { p.stick = true; st.stick = p; showStick(p); }
    if (p.stick) {
      const dx = p.x - p.x0, dy = p.y - p.y0, r = 60, l = Math.hypot(dx, dy);
      const k = Math.min(1, l / r) / (l || 1);
      st.move = [dx * k, -dy * k];
      if (stickEl) stickEl.knob.style.transform = `translate(${dx * Math.min(1, r / (l || 1))}px, ${dy * Math.min(1, r / (l || 1))}px)`;
    }
  });
  const up = (e) => {
    const p = pointers.get(e.pointerId); if (!p) return;
    pointers.delete(e.pointerId);
    if (p.stick) { st.stick = null; st.move = [0, 0]; hideStick(); return; }
    if (now() - p.t0 < 250 && Math.hypot(p.x - p.x0, p.y - p.y0) < 12) onTap?.(p.x, p.y);
    else if (e.pointerType === 'mouse') onTap?.(p.x, p.y);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', (e) => { const p = pointers.get(e.pointerId); pointers.delete(e.pointerId); if (p?.stick) { st.stick = null; st.move = [0, 0]; hideStick(); } });
  function showStick(p) { if (!stickEl) return; stickEl.root.style.display = 'block'; stickEl.root.style.left = p.x0 + 'px'; stickEl.root.style.top = p.y0 + 'px'; }
  function hideStick() { if (!stickEl) return; stickEl.root.style.display = 'none'; stickEl.knob.style.transform = ''; }

  // ---- touch buttons (never walk; a held Knack is the where-next thought)
  const btn = (el, down, upFn) => {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); st.device = e.pointerType === 'touch' ? 'touch' : 'mouse'; el.classList.add('down'); down(); });
    const u = (e) => { e.preventDefault(); el.classList.remove('down'); upFn?.(); };
    el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u); el.addEventListener('pointerleave', (e) => { if (el.classList.contains('down')) u(e); });
    el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  };
  btn(doBtn, () => set('do'));
  btn(knackBtn, knackPress, knackRelease);

  // ---- gamepad
  addEventListener('gamepadconnected', () => { st.padSeen = true; });
  addEventListener('gamepaddisconnected', () => { st.padGone = true; st.padId = null; });
  let createDown = false;   // Create went down, and hasn't opened the report
  function pollPad() {
    const pad = activePad();
    if (!pad) return null;
    const b = pad.buttons.map((x) => x.pressed);
    const prev = st.padPrev;
    const first = !st.padId;
    st.padId = pad.id;
    st.padKind = PAD_XBOX.test(pad.id) ? 'xbox' : PAD_PS.test(pad.id) ? 'ps' : PAD_NIN.test(pad.id) ? 'nintendo' : 'xbox';
    const pressed = (i) => b[i] && !prev[i];
    st.padStandard = pad.mapping === 'standard';
    if (first) { st.padPrev = b; return pad; }   // the waking press presses nothing
    // while the bug report is open, only the right face button does anything: it closes the form
    if (reportOpen()) { if (b[1] && !prev[1]) window.gameReport.close?.(); createDown = false; st.padPrev = b; return null; }
    if (b.some((x, i) => x && !prev[i])) { st.device = 'gamepad'; latch.any = true; }
    if (pressed(0)) { set('do'); set('confirm'); }
    if (pressed(2)) knackPress();
    if (!b[2] && prev[2]) knackRelease();
    if (pressed(3)) set('journal');
    // Create opens the map as it's let go: held for a second, it opens "Report a bug" instead (vendor/report.js)
    if (pressed(8)) createDown = true;
    else if (createDown && !b[8]) { createDown = false; set('map'); }
    if (pressed(9)) set('pause');
    if (pressed(1)) set('back');
    if (pressed(12)) set('up'); if (pressed(13)) set('down'); if (pressed(14)) set('left'); if (pressed(15)) set('right');
    st.padPrev = b;
    return pad;
  }

  return {
    state: st,
    // Called once per update: polls the pad, works out the move vector and the knack hold.
    poll(dt) {
      const pad = pollPad();
      this.scroll = 0; this.look = [0, 0];
      let mx = 0, my = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) mx -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) mx += 1;
      if (keys.has('ArrowUp') || keys.has('KeyW')) my += 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) my -= 1;
      if (pad) {
        let ax = pad.axes[0] || 0, ay = -(pad.axes[1] || 0);
        if (Math.hypot(ax, ay) < 0.25) { ax = 0; ay = 0; } else st.device = 'gamepad';
        const b = pad.buttons;
        if (b[12]?.pressed) ay = 1; if (b[13]?.pressed) ay = -1; if (b[14]?.pressed) ax = -1; if (b[15]?.pressed) ax = 1;
        mx += ax; my += ay;
        // the right stick scrolls a page that scrolls (the journal)
        const sy = pad.axes[3] || 0;
        this.scroll = Math.abs(sy) > 0.25 ? sy : 0;
        if (this.scroll) st.device = 'gamepad';
        // and looks around the title diorama (y: up looks up)
        const lx = pad.axes[2] || 0;
        this.look = [Math.abs(lx) > 0.25 ? lx : 0, this.scroll];
        if (this.look[0]) st.device = 'gamepad';
        // menus by stick: repeat after 350 ms, then every 120 ms
        const dir = Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5 ? (Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'right' : 'left') : ay > 0 ? 'up' : 'down') : null;
        const r = st.menuRepeat, t = now();
        if (dir && dir !== r.dir) { r.dir = dir; r.next = t + 350; set(dir); }
        else if (dir && t >= r.next) { r.next = t + 120; set(dir); }
        else if (!dir) r.dir = null;
      }
      if (st.stick) [mx, my] = st.move;
      const l = Math.hypot(mx, my);
      this.move = l > 1 ? [mx / l, my / l] : [mx, my];
      // held time by the clock, so a slow frame rate doesn't stretch the hold
      if (st.knackDown != null) st.knackT = Math.max(st.knackT + dt, (now() - st.knackDown) / 1000);
      if (st.knackDown != null && !st.knackHoldFired && st.knackT >= 1.0) { st.knackHoldFired = true; set('knackHold'); }
    },
    move: [0, 0],
    scroll: 0,
    look: [0, 0],
    take(k) { const v = latch[k]; latch[k] = false; return v; },
    peek(k) { return latch[k]; },
    clear() { for (const k in latch) latch[k] = false; },
    // let go of everything (the bug report opening, the window losing focus)
    releaseAll() { keys.clear(); for (const k in latch) latch[k] = false; st.knackDown = null; st.stick = null; st.move = [0, 0]; this.move = [0, 0]; pointers.clear(); hideStick(); },
    padGone() { const g = st.padGone; st.padGone = false; return g; },
    knackHeld: () => st.knackDown != null,
    device: () => st.device,
    // simulated presses for the debug hook
    press(k) { if (k === 'knack') set('knackTap'); else set(k); },
  };
}
