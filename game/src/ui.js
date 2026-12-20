// ui.js: the HTML layer: screens and their menus (keys, stick, mouse and touch), the HUD, speech and thought
// bubbles, exit labels, the paper fade, the prompts for the device last used.

import { audio } from './audio.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const el = {
  hud: $('#hud'), touch: $('#touch'), bubble: $('#bubble'), exitLabel: $('#exitLabel'), fade: $('#fade'), fadeName: $('#fade .name'),
  placeName: $('#placeName'), bag: $('#bag'), doBtn: $('#btnDo'), knackBtn: $('#btnKnack'), prompts: $('#prompts'), card: $('#card'),
  stick: { root: $('#stick'), knob: $('#stick .knob') }, loading: $('#loading'), turn: $('#turn'),
};

// ---------------------------------------------------------------- text size
// Settings > Text size. Every size in style.css follows --ts, which the page's class sets. A save with a size this
// doesn't know reads as normal.
export const TEXT_SIZES = { normal: 1, large: 1.2, larger: 1.5 };
let textSize = 'normal';
export const textScale = () => TEXT_SIZES[textSize];
export function setTextSize(size) {
  textSize = size in TEXT_SIZES ? size : 'normal';
  document.body.classList.toggle('big', textSize === 'large');
  document.body.classList.toggle('bigger', textSize === 'larger');
  return textSize;
}
export const nextTextSize = (size) => { const all = Object.keys(TEXT_SIZES); return all[(all.indexOf(size) + 1) % all.length]; };

// ---------------------------------------------------------------- screens and menus
const stack = [];
let focusIdx = 0, shownAt = 0, onAct = null;
export function onAction(fn) { onAct = fn; }
export const topScreen = () => stack[stack.length - 1] || null;
export function openScreen(id) {
  for (const s of $$('[data-screen]')) s.hidden = true;
  if (topScreen() !== id) stack.push(id);
  const s = $('#' + id); s.hidden = false;
  focusIdx = 0; shownAt = performance.now(); vmemo = null;
  focus(0);
  toTop(s);
  menuOpen();
}
// a screen opens at its top, whatever button has the focus (How to Play's only one is at its end)
function toTop(s) { for (const e of s.querySelectorAll(SCROLLS)) e.scrollTop = 0; }
// bubbles and hints stay behind the menus
function menuOpen() { document.body.classList.toggle('menu-open', stack.length > 0); }
export function closeScreen(id) {
  const i = stack.lastIndexOf(id); if (i >= 0) stack.splice(i, 1);
  $('#' + id).hidden = true;
  const t = topScreen();
  if (t) { $('#' + t).hidden = false; focusIdx = 0; focus(0); toTop($('#' + t)); }
  menuOpen();
}
export function refocus() { focusIdx = 0; if (topScreen()) focus(0); }
export function closeAll() { while (stack.length) $('#' + stack.pop()).hidden = true; menuOpen(); }
function buttons() { const t = topScreen(); return t ? $$('#' + t + ' .menu button').filter((b) => !b.hidden && b.offsetParent !== null) : []; }
function focus(i) {
  const bs = buttons(); if (!bs.length) return;
  focusIdx = (i + bs.length) % bs.length;
  bs.forEach((b, k) => b.classList.toggle('focus', k === focusIdx));
  keepFocusInView();
  bs[focusIdx].dispatchEvent(new CustomEvent('menufocus', { bubbles: true }));
}
export function menuInput(input) {
  const t = topScreen(); if (!t) return false;
  const bs = buttons();
  const before = focusIdx;
  const adj = bs[focusIdx]?.dataset.adjust != null;
  if (input.take('up')) vert(bs, -1);
  if (input.take('down')) vert(bs, 1);
  if (input.take('left')) { if (adj) { onAct?.(t, bs[focusIdx].dataset.act + ':-', bs[focusIdx]); audio.sfx('ui-move', { vol: 0.5 }); } else { vmemo = null; focus(focusIdx - 1); } }
  if (input.take('right')) { if (adj) { onAct?.(t, bs[focusIdx].dataset.act + ':+', bs[focusIdx]); audio.sfx('ui-move', { vol: 0.5 }); } else { vmemo = null; focus(focusIdx + 1); } }
  if (focusIdx !== before) audio.sfx('ui-move', { vol: 0.45 });
  // a page that scrolls (the journal's): Page Up and Down, Home and End, and the right stick
  // (menuInput runs once per fixed 1/60 s update)
  const sc = scroller(t), dt = 1 / 60;
  if (input.take('pgup') && sc) sc.scrollTo({ top: Math.max(0, sc.scrollTop - sc.clientHeight * 0.85), behavior: 'smooth' });
  if (input.take('pgdn') && sc) sc.scrollTo({ top: Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + sc.clientHeight * 0.85), behavior: 'smooth' });
  if (input.take('home') && sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
  if (input.take('end') && sc) sc.scrollTo({ top: sc.scrollHeight, behavior: 'smooth' });
  if (input.scroll && sc) sc.scrollTop += input.scroll * 900 * dt;
  if (input.take('confirm') && performance.now() - shownAt > 150) { const b = bs[focusIdx]; if (b) activate(b); }
  input.take('do');
  if (input.take('back')) { audio.sfx('ui-back', { vol: 0.6 }); onAct?.(t, 'back'); }
  return true;
}
let vmemo = null;
// the top screen's page that scrolls, if it has more on it than fits: the journal's page, a paper sheet, the strip
// of friends
const SCROLLS = '.body, .sheet, .strip';
function scroller(t) {
  return $$('#' + t + ' :is(' + SCROLLS + ')').find((b) => b.scrollHeight > b.clientHeight + 2 && getComputedStyle(b).overflowY === 'auto') || null;
}
// the button with the focus, scrolled into sight on a screen too long to show it all (with room for its outline)
export function keepFocusInView() {
  const sc = topScreen() && scroller(topScreen()), b = sc && buttons()[focusIdx];
  if (!b || !sc.contains(b)) return;
  const r = b.getBoundingClientRect(), v = sc.getBoundingClientRect(), M = 8;
  if (r.top < v.top + M) sc.scrollTop -= v.top + M - r.top;
  else if (r.bottom > v.bottom - M) sc.scrollTop += r.bottom - v.bottom + M;
}
// Up or down: to the button above or below. With none that way, a page that scrolls scrolls (and stays put at its
// end); otherwise round to the other end. Going back the way you came returns to the button you came from (from
// Start up to the friend you'd chosen, not the nearest one).
function vert(bs, d) {
  const sc = scroller(topScreen());
  let n = nearestIdx(bs, d);
  if (n < 0 && sc) {
    const room = d > 0 ? sc.scrollHeight - sc.clientHeight - sc.scrollTop : sc.scrollTop;
    if (room > 1) sc.scrollTo({ top: sc.scrollTop + d * Math.min(room, Math.max(80, sc.clientHeight * 0.4)), behavior: 'smooth' });
    return;
  }
  if (n >= 0) {
    if (vmemo && vmemo.to === focusIdx && vmemo.d === -d && bs[vmemo.from]) n = vmemo.from;
    else { const ch = bs.find((b) => b.classList.contains('chosen') && b.parentElement === bs[n].parentElement); if (ch && bs[n].parentElement !== bs[focusIdx]?.parentElement) n = bs.indexOf(ch); }
  } else n = wrapIdx(bs, d);
  vmemo = { from: focusIdx, to: (n + bs.length) % bs.length, d };
  focus(n);
}
function nearestIdx(bs, d) {
  // the nearest button above or below (a grid of buttons, like Settings, goes by its columns)
  const cur = bs[focusIdx]; if (!cur) return 0;
  const r0 = cur.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
  let best = -1, bestScore = Infinity;
  bs.forEach((b, i) => {
    if (i === focusIdx) return;
    const r = b.getBoundingClientRect(), dy = (r.top + r.height / 2 - cy) * d, dx = Math.abs(r.left + r.width / 2 - cx);
    if (dy < 6) return;
    const score = dy * 2 + dx;
    if (score < bestScore) { bestScore = score; best = i; }
  });
  return best;
}
function wrapIdx(bs, d) {
  // past the last row: round again, by rows of buttons when a screen has them
  const cur = bs[focusIdx]; if (!cur) return 0;
  const groups = [...new Set(bs.map((b) => b.parentElement))];
  const gi = groups.indexOf(cur.parentElement);
  if (groups.length > 1) { const g = groups[(gi + d + groups.length) % groups.length]; return bs.indexOf(bs.find((b) => b.parentElement === g)); }
  return focusIdx + d;
}
function activate(b) { if (performance.now() - shownAt < 250) return; audio.sfx(b.dataset.act === 'back' || b.dataset.act === 'close' ? 'ui-back' : 'ui-select', { vol: 0.6 }); onAct?.(topScreen(), b.dataset.act, b); }
document.addEventListener('click', (e) => {
  const b = e.target.closest('.menu button'); if (!b) return;
  const bs = buttons(); const i = bs.indexOf(b); if (i >= 0) { focusIdx = i; focus(i); }
  activate(b);
});
export function setFocus(i) { focus(i); }
export const focusedButton = () => buttons()[focusIdx];

// ---------------------------------------------------------------- bubbles
// show({ who, text, more, thought, at: () => [sx, sy] | null })
let bub = null, held = 0;
// In a bigger text size a bubble has a few widths to choose from, whichever keeps off the friends (at normal, one, as
// wide as its words need). They are measured on a hidden copy when the bubble opens.
let shapes = [], gauge = null;
function measure({ who, text, thought }) {
  if (!gauge) { gauge = el.bubble.cloneNode(true); gauge.id = ''; gauge.hidden = false; gauge.style.cssText = 'visibility:hidden;left:0;top:0;pointer-events:none'; gauge.setAttribute('aria-hidden', 'true'); gauge.querySelector('.more').classList.remove('none'); el.bubble.after(gauge); }
  gauge.hidden = false;
  gauge.classList.toggle('thought', !!thought);
  gauge.querySelector('.who').textContent = who || ''; gauge.querySelector('.who').hidden = !who;
  gauge.querySelector('.text').textContent = text;
  const wide = Math.min(380, innerWidth * 0.44);
  const out = [wide * textScale(), wide, wide * 0.78, wide * 0.62].map((max) => { gauge.style.maxWidth = max + 'px'; return { max, w: gauge.offsetWidth, h: gauge.offsetHeight }; });
  gauge.hidden = true;
  return out;
}
const bubbleRoom = () => ({ top: hudTop(), bottom: innerHeight - (el.touch.hidden ? 44 * textScale() : 104) });
// A long line that wouldn't leave room for the friend saying it (bigger text on a phone) is said in parts, each a
// press of Next, broken at the end of a sentence where there is one, else after a comma or between words.
export function inParts({ who = '', text, thought = false }) {
  if (textScale() === 1) return [text];
  const room = bubbleRoom(), most = (room.bottom - room.top) * 0.75;
  const fits = (t) => measure({ who, text: t, thought })[1].h <= most;
  const out = [];
  let rest = text;
  while (!fits(rest)) {
    const words = rest.split(' ');
    let n = 1; while (n < words.length && fits(words.slice(0, n + 1).join(' '))) n++;
    const end = (re) => { for (let k = n; k > n * 0.4; k--) if (re.test(words[k - 1])) return k; return 0; };
    const k = end(/[.!?]["')]*$/) || end(/[,;:]["')]*$/) || n;
    if (k >= words.length) break;
    out.push(words.slice(0, k).join(' ')); rest = words.slice(k).join(' ');
  }
  return [...out, rest];
}
export function showBubble(b) {
  bub = b; held = 0;
  shapes = textScale() > 1 ? measure(b) : [];
  el.bubble.classList.remove('held');
  el.bubble.hidden = false;
  el.bubble.classList.toggle('thought', !!b.thought);
  el.bubble.querySelector('.who').textContent = b.who || '';
  el.bubble.querySelector('.who').hidden = !b.who;
  el.bubble.querySelector('.text').textContent = b.text;
  el.bubble.querySelector('.more').classList.toggle('none', !b.more);
  placeBubble();
}
// A closed bubble stays on screen, frozen and not clickable, for up to 3 frames (tickBubble, each fixed step): the
// next line, if there is one, replaces it at once, so the bubble never blinks off between two lines.
export function hideBubble(now = false) {
  bub = null;
  if (now || el.bubble.hidden) { held = 0; el.bubble.hidden = true; el.bubble.classList.remove('held'); return; }
  held = 3; el.bubble.classList.add('held');
}
export function tickBubble() { if (held > 0 && --held === 0) { el.bubble.hidden = true; el.bubble.classList.remove('held'); } }
export const bubbleOpen = () => !!bub;
export const bubbleShown = () => !el.bubble.hidden;
// Where the bubble goes: above the speaker's head if it can, else beside them, never over the speaker, the other
// friends or the thing being talked about (bub.avoid() gives their screen boxes). Its tail points at the speaker.
const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
export function placeBubble() {
  if (!bub) return;
  const p = bub.at?.();
  const { top, bottom } = bubbleRoom(), left = 8, right = innerWidth - 8;
  const avoid = (bub.avoid?.() || []).filter(Boolean);
  // the nearest other friend's middle, across the screen
  let near = null, nd = Infinity;
  if (p) for (const a of avoid) if (a.friend) { const cx = (a.x0 + a.x1) / 2, d = Math.hypot(cx - p[0], (a.y0 + a.y1) / 2 - p[1]); if (d < nd) { nd = d; near = cx; } }
  const me = avoid.find((a) => a.self);
  const candsFor = (w, h) => {
    const cands = p
      ? [[p[0] - w / 2, p[1] - 14 - h, 'up', 0], [p[0] - w + 34, p[1] - 14 - h, 'up', 8], [p[0] - 34, p[1] - 14 - h, 'up', 8],
        [p[0] + 30, p[1] - h * 0.35, 'side', 30], [p[0] - 30 - w, p[1] - h * 0.35, 'side', 30],
        [p[0] - w / 2, p[1] - 70 - h, 'up', 40], [p[0] + 30, p[1] + 10, 'side', 60], [p[0] - 30 - w, p[1] + 10, 'side', 60]]
      : [[innerWidth / 2 - w / 2, innerHeight * 0.28 - h, 'up', 0]];
    // under the speaker's feet too (a friend near the top of the screen, with no room above and friends beside)
    if (p && me) cands.push([p[0] - w / 2, me.y1 + 8, 'side', 50], [p[0] - w + 34, me.y1 + 8, 'side', 58], [p[0] - 34, me.y1 + 8, 'side', 58]);
    // bigger text: beside them at any height, too, and under their feet just left of the round buttons
    if (p && me && shapes.length && !el.touch.hidden) cands.push([Math.min(p[0] - 34, innerWidth - 212 - w), me.y1 + 8, 'side', 60]);
    if (p && shapes.length) for (let y = top; y <= bottom; y += 20) for (const x of [p[0] + 30, p[0] - 30 - w]) cands.push([x, y, 'side', 45 + Math.abs(y + h / 2 - p[1]) * 0.15]);
    return cands;
  };
  // (bigger text: down to the screen's foot, where the round buttons aren't)
  const floor = (x, w) => (shapes.length && !el.touch.hidden && x + w < innerWidth - 210 ? innerHeight - 10 : bottom);
  let best = null;
  const maxNow = parseFloat(el.bubble.style.maxWidth) || 0;
  for (const { max, w, h } of shapes.length ? shapes : [{ max: 0, w: el.bubble.offsetWidth, h: el.bubble.offsetHeight }]) for (const [x0, y0, kind, pref] of candsFor(w, h)) {
    const x = Math.max(left, Math.min(right - w, x0)), y = Math.max(top, Math.min(floor(x, w) - h, y0));
    const box = { x0: x, y0: y, x1: x + w, y1: y + h };
    let cost = pref + Math.hypot(x - x0, y - y0) * 0.6;
    // (bigger text: the friend speaking counts for more than the others, and a width is kept unless the other is clearly
    // better, so it doesn't flicker between them;
    if (shapes.length && max !== maxNow) cost += 60;
    // a house or a bank beside them, big as it is on the screen, counts for little then)
    const wt = (a) => (!shapes.length ? a.weight ?? 1 : a.self ? 60 : a.weight === 1 ? 0.2 : a.weight ?? 1);
    for (const a of avoid) cost += overlap(box, a) * wt(a) * 0.05;
    // beside the speaker: the side away from the nearest other friend
    if (p && near && kind === 'side' && Math.sign(x + w / 2 - p[0]) === Math.sign(near - p[0])) cost += 80;
    // a tail must reach down to the head: an "up" bubble pushed below the head is no good
    if (p && kind === 'up' && y + h > p[1] - 4) cost += 400;
    if (!best || cost < best.cost) best = { x, y, w, kind, max, cost };
  }
  const w = best.w;
  el.bubble.style.maxWidth = best.max ? best.max + 'px' : '';
  el.bubble.classList.toggle('side', best.kind !== 'up' || !p);
  if (p) el.bubble.style.setProperty('--tx', Math.max(18, Math.min(w - 18, p[0] - best.x)) + 'px');
  el.bubble.style.left = best.x + 'px'; el.bubble.style.top = best.y + 'px';
}

// The exit label sits beside its paper arrow (ax, ay), on whichever side keeps it off the friends (avoid: screen
// boxes) and clear of the HUD along the top.
export function showExitLabel(text, ax, ay, avoid = []) {
  if (!text) { el.exitLabel.hidden = true; return; }
  el.exitLabel.hidden = false;
  if (el.exitLabel.textContent !== text) el.exitLabel.textContent = text;
  const w = el.exitLabel.offsetWidth, h = el.exitLabel.offsetHeight;
  const top = hudTop(), bottom = innerHeight - (el.touch.hidden ? 8 : 100);
  const cands = [[ax + 16, ay - h / 2, 0], [ax - 16 - w, ay - h / 2, 0], [ax - w / 2, ay - 18 - h, 6], [ax - w / 2, ay + 12, 10], [ax + 16, ay - h - 30, 20], [ax - 16 - w, ay - h - 30, 20]];
  let best = null;
  for (const [x0, y0, pref] of cands) {
    const x = Math.max(6, Math.min(innerWidth - w - 6, x0)), y = Math.max(top, Math.min(bottom - h, y0));
    const box = { x0: x, y0: y, x1: x + w, y1: y + h };
    let cost = pref + Math.hypot(x - x0, y - y0) * 0.5;
    for (const a of avoid) cost += overlap(box, a) * 0.2;
    if (!best || cost < best.cost) best = { x, y, cost };
  }
  el.exitLabel.style.left = best.x + 'px'; el.exitLabel.style.top = best.y + 'px';
}
// Nothing that floats over the play (bubbles, labels) goes above this: the HUD buttons along the top.
export function hudTop() {
  let b = 0;
  for (const e of [$('#btnPause'), $('#hudRight'), el.bag]) { if (!e || el.hud.hidden) continue; const r = e.getBoundingClientRect(); if (r.height) b = Math.max(b, r.bottom); }
  return Math.max(innerHeight < 500 ? 58 : 64, b + 6);
}
export const placeNameUp = () => !el.placeName.classList.contains('faded') && !!el.placeName.textContent;

let placeTimer = 0;
export function showPlaceName(name) {
  el.placeName.textContent = name; el.placeName.classList.remove('faded');
  clearTimeout(placeTimer); placeTimer = setTimeout(() => el.placeName.classList.add('faded'), 3000);
}
el.placeName.addEventListener('pointerdown', () => showPlaceName(el.placeName.textContent));

// The bag: each thing carried as its little clay icon (its name on hover and for screen readers).
export function setBag(items) {
  const key = items.map((it) => it.id).join('|'); if (el.bag.dataset.key === key) return;
  el.bag.dataset.key = key;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  el.bag.innerHTML = items.map((it) => `<div class="item" title="${esc(it.name)}" aria-label="${esc(it.name)}">${it.icon ? `<img src="${it.icon}" alt="">` : `<span>${esc(it.name.split(' ')[0])}</span>`}${it.count ? `<b class="count">${it.count}</b>` : ''}</div>`).join('');
}

// ---------------------------------------------------------------- prompts
const PS = {
  cross: '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="#2e2a26"/><path d="M8.5 8.5 L19.5 19.5 M19.5 8.5 L8.5 19.5" stroke="#9fc3e8" stroke-width="2.6" stroke-linecap="round"/></svg>',
  square: '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="#2e2a26"/><rect x="8.5" y="8.5" width="11" height="11" fill="none" stroke="#e8a6c8" stroke-width="2.4"/></svg>',
  triangle: '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="#2e2a26"/><path d="M14 7.5 L20.5 19 L7.5 19 Z" fill="none" stroke="#8fd0b8" stroke-width="2.4" stroke-linejoin="round"/></svg>',
};
const keyCap = (t) => `<span class="key">${t}</span>`;
// "Hold Space to skip" (a staged moment): the Do button as the device in hand shows it
export function skipText(device, padKind) {
  const cap = device === 'touch' ? 'Do' : device === 'gamepad' ? (padKind === 'ps' ? PS.cross : keyCap(padKind === 'nintendo' ? 'B' : 'A')) : 'Space';
  return `Hold ${cap} to skip`;
}
// In a bigger text size a round button's words are as big as fit inside it, and never smaller than at normal.
function fitLabel(btn) {
  const l = btn.querySelector('.lbl'), ts = textScale();
  l.style.fontSize = '';
  for (let k = ts; k > 1 && Math.hypot(l.offsetWidth, l.offsetHeight) > btn.clientWidth; k -= 0.05) l.style.fontSize = Math.max(1, k) / ts + 'em';
}
export function setPrompts(device, padKind, doLabel, knackLabel) {
  const key = [device, padKind, doLabel, knackLabel, textSize].join('|');
  if (el.prompts.dataset.key === key) return;
  el.prompts.dataset.key = key;
  const touch = device === 'touch';
  el.touch.hidden = !touch; el.prompts.hidden = touch;
  if (touch) {
    el.doBtn.querySelector('.lbl').textContent = doLabel || 'Do';
    el.doBtn.classList.toggle('idle', !doLabel);
    el.knackBtn.querySelector('.lbl').textContent = knackLabel || 'Knack';
    fitLabel(el.doBtn); fitLabel(el.knackBtn);
    return;
  }
  const glyph = (what) => device === 'gamepad'
    ? (padKind === 'ps' ? PS[{ do: 'cross', knack: 'square', journal: 'triangle' }[what]] : keyCap({ do: padKind === 'nintendo' ? 'B' : 'A', knack: padKind === 'nintendo' ? 'Y' : 'X', journal: padKind === 'nintendo' ? 'X' : 'Y' }[what]))
    : keyCap({ do: 'Space', knack: 'Q', journal: 'J' }[what]);
  el.prompts.innerHTML = (doLabel ? `<span class="p">${glyph('do')}${doLabel}</span>` : '') + `<span class="p">${glyph('knack')}${knackLabel}</span>`;
}

// The first time the where-next thought comes by itself: a small held-button icon, so you know you can ask.
export function showHoldHint(device, padKind) {
  let h = document.getElementById('holdHint');
  if (!h) { h = document.createElement('div'); h.id = 'holdHint'; document.getElementById('hud').appendChild(h); }
  const cap = device === 'touch' ? keyCap('Knack') : device === 'gamepad'
    ? (padKind === 'ps' ? PS.square : keyCap(padKind === 'nintendo' ? 'Y' : 'X'))
    : keyCap('Q');
  h.innerHTML = `<span class="hold-ring">${cap}</span> Hold to wonder where next`;
  h.classList.remove('gone'); h.hidden = false;
  clearTimeout(h._t); h._t = setTimeout(() => { h.classList.add('gone'); setTimeout(() => { h.hidden = true; }, 900); }, 7000);
}

export function fadeTo(opacity, name = null) {
  el.fade.style.opacity = opacity;
  if (name != null) el.fadeName.textContent = name;
}
// a tale's card ("In Which ...") is stamped with a tick
export function showCard(title, sub = '') { el.card.hidden = false; el.card.classList.toggle('done', /^In Which/.test(title)); el.card.classList.remove('stamp'); void el.card.offsetWidth; el.card.classList.add('stamp'); el.card.querySelector('.title').textContent = title; el.card.querySelector('.sub').textContent = sub; }
export function hideCard() { el.card.hidden = true; }
export { $, $$ };
