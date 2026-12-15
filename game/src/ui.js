// ui.js: the HTML layer: screens and their menus (keys, stick, mouse and touch), the HUD, speech and thought
// bubbles, exit labels, the paper fade, the prompts for the device last used.

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const el = {
  hud: $('#hud'), touch: $('#touch'), bubble: $('#bubble'), exitLabel: $('#exitLabel'), fade: $('#fade'), fadeName: $('#fade .name'),
  placeName: $('#placeName'), bag: $('#bag'), doBtn: $('#btnDo'), knackBtn: $('#btnKnack'), prompts: $('#prompts'), card: $('#card'),
  stick: { root: $('#stick'), knob: $('#stick .knob') }, loading: $('#loading'), turn: $('#turn'), streakDots: $$('#streakDots circle'),
};

// ---------------------------------------------------------------- screens and menus
const stack = [];
let focusIdx = 0, shownAt = 0, onAct = null;
export function onAction(fn) { onAct = fn; }
export const topScreen = () => stack[stack.length - 1] || null;
export function openScreen(id) {
  for (const s of $$('[data-screen]')) s.hidden = true;
  if (topScreen() !== id) stack.push(id);
  const s = $('#' + id); s.hidden = false;
  focusIdx = 0; shownAt = performance.now();
  focus(0);
}
export function closeScreen(id) {
  const i = stack.lastIndexOf(id); if (i >= 0) stack.splice(i, 1);
  $('#' + id).hidden = true;
  const t = topScreen();
  if (t) { $('#' + t).hidden = false; focusIdx = 0; focus(0); }
}
export function closeAll() { while (stack.length) $('#' + stack.pop()).hidden = true; }
function buttons() { const t = topScreen(); return t ? $$('#' + t + ' .menu button').filter((b) => !b.hidden && b.offsetParent !== null) : []; }
function focus(i) {
  const bs = buttons(); if (!bs.length) return;
  focusIdx = (i + bs.length) % bs.length;
  bs.forEach((b, k) => b.classList.toggle('focus', k === focusIdx));
  bs[focusIdx].dispatchEvent(new CustomEvent('menufocus', { bubbles: true }));
}
export function menuInput(input) {
  const t = topScreen(); if (!t) return false;
  const bs = buttons();
  if (input.take('up')) focus(prevIdx(bs, -1));
  if (input.take('down')) focus(prevIdx(bs, 1));
  if (input.take('left')) focus(focusIdx - 1);
  if (input.take('right')) focus(focusIdx + 1);
  if (input.take('confirm') && performance.now() - shownAt > 150) { const b = bs[focusIdx]; if (b) activate(b); }
  input.take('do');
  if (input.take('back')) onAct?.(t, 'back');
  return true;
}
function prevIdx(bs, d) {
  // up and down move between rows when a screen has rows of buttons
  const cur = bs[focusIdx]; if (!cur) return 0;
  const groups = [...new Set(bs.map((b) => b.parentElement))];
  const gi = groups.indexOf(cur.parentElement);
  if (groups.length > 1) { const g = groups[(gi + d + groups.length) % groups.length]; return bs.indexOf(bs.find((b) => b.parentElement === g)); }
  return focusIdx + d;
}
function activate(b) { if (performance.now() - shownAt < 250) return; onAct?.(topScreen(), b.dataset.act, b); }
document.addEventListener('click', (e) => {
  const b = e.target.closest('.menu button'); if (!b) return;
  const bs = buttons(); const i = bs.indexOf(b); if (i >= 0) { focusIdx = i; focus(i); }
  activate(b);
});
export function setFocus(i) { focus(i); }
export const focusedButton = () => buttons()[focusIdx];

// ---------------------------------------------------------------- bubbles
// show({ who, text, more, thought, at: () => [sx, sy] | null })
let bub = null;
export function showBubble(b) {
  bub = b;
  el.bubble.hidden = false;
  el.bubble.classList.toggle('thought', !!b.thought);
  el.bubble.querySelector('.who').textContent = b.who || '';
  el.bubble.querySelector('.who').hidden = !b.who;
  el.bubble.querySelector('.text').textContent = b.text;
  el.bubble.querySelector('.more').classList.toggle('none', !b.more);
  placeBubble();
}
export function hideBubble() { bub = null; el.bubble.hidden = true; }
export const bubbleOpen = () => !!bub;
export function placeBubble() {
  if (!bub) return;
  const p = bub.at?.();
  const r = el.bubble.getBoundingClientRect();
  let x = p ? p[0] : innerWidth / 2, y = p ? p[1] - 8 : innerHeight * 0.3;
  const top = innerHeight < 500 ? 8 : 70;
  // no room above the speaker (a short phone screen): beside them instead, without the tail
  const side = !!p && y - r.height < top;
  el.bubble.classList.toggle('side', side);
  if (side) {
    const right = p[0] + 40 + r.width < innerWidth - 8;
    x = right ? p[0] + 40 + r.width / 2 : p[0] - 40 - r.width / 2;
    y = Math.max(r.height + top, p[1] + r.height / 2 + 20);
  }
  x = Math.max(r.width / 2 + 8, Math.min(innerWidth - r.width / 2 - 8, x));
  y = Math.max(r.height + top, Math.min(innerHeight - 10, y));
  el.bubble.style.left = x + 'px'; el.bubble.style.top = y + 'px';
}

export function showExitLabel(text, sx, sy) {
  if (!text) { el.exitLabel.hidden = true; return; }
  el.exitLabel.hidden = false;
  if (el.exitLabel.textContent !== text) el.exitLabel.textContent = text;
  const r = el.exitLabel.getBoundingClientRect();
  el.exitLabel.style.left = Math.max(r.width / 2 + 6, Math.min(innerWidth - r.width / 2 - 6, sx)) + 'px';
  el.exitLabel.style.top = Math.max(r.height + 70, Math.min(innerHeight - 8, sy - 10)) + 'px';
}

let placeTimer = 0;
export function showPlaceName(name) {
  el.placeName.textContent = name; el.placeName.classList.remove('faded');
  clearTimeout(placeTimer); placeTimer = setTimeout(() => el.placeName.classList.add('faded'), 3000);
}
el.placeName.addEventListener('pointerdown', () => showPlaceName(el.placeName.textContent));

export function setStreak(n) { el.streakDots.forEach((d, i) => d.classList.toggle('on', i < n)); }
export function setBag(items) {
  const key = items.join('|'); if (el.bag.dataset.key === key) return;
  el.bag.dataset.key = key;
  el.bag.innerHTML = items.map((it) => `<div class="item">${it.replace(/-/g, ' ')}</div>`).join('');
}

// ---------------------------------------------------------------- prompts
const PS = {
  cross: '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="#2e2a26"/><path d="M8.5 8.5 L19.5 19.5 M19.5 8.5 L8.5 19.5" stroke="#9fc3e8" stroke-width="2.6" stroke-linecap="round"/></svg>',
  square: '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="#2e2a26"/><rect x="8.5" y="8.5" width="11" height="11" fill="none" stroke="#e8a6c8" stroke-width="2.4"/></svg>',
  triangle: '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="13" fill="#2e2a26"/><path d="M14 7.5 L20.5 19 L7.5 19 Z" fill="none" stroke="#8fd0b8" stroke-width="2.4" stroke-linejoin="round"/></svg>',
};
const keyCap = (t) => `<span class="key">${t}</span>`;
export function setPrompts(device, padKind, doLabel, knackLabel) {
  const key = [device, padKind, doLabel, knackLabel].join('|');
  if (el.prompts.dataset.key === key) return;
  el.prompts.dataset.key = key;
  const touch = device === 'touch';
  el.touch.hidden = !touch; el.prompts.hidden = touch;
  if (touch) {
    el.doBtn.querySelector('.lbl').textContent = doLabel || 'Do';
    el.doBtn.classList.toggle('idle', !doLabel);
    el.knackBtn.querySelector('.lbl').textContent = knackLabel || 'Knack';
    return;
  }
  const glyph = (what) => device === 'gamepad'
    ? (padKind === 'ps' ? PS[{ do: 'cross', knack: 'square', journal: 'triangle' }[what]] : keyCap({ do: padKind === 'nintendo' ? 'B' : 'A', knack: padKind === 'nintendo' ? 'Y' : 'X', journal: padKind === 'nintendo' ? 'X' : 'Y' }[what]))
    : keyCap({ do: 'Space', knack: 'Q', journal: 'J' }[what]);
  el.prompts.innerHTML = (doLabel ? `<span class="p">${glyph('do')}${doLabel}</span>` : '') + `<span class="p">${glyph('knack')}${knackLabel}</span>`;
}

export function fadeTo(opacity, name = null) {
  el.fade.style.opacity = opacity;
  if (name != null) el.fadeName.textContent = name;
}
export function showCard(title, sub = '') { el.card.hidden = false; el.card.querySelector('.title').textContent = title; el.card.querySelector('.sub').textContent = sub; }
export function hideCard() { el.card.hidden = true; }
export { $, $$ };
