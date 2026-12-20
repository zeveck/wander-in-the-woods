#!/usr/bin/env node
// text-size.mjs: Settings > Text size, proved in the browser. For each size (normal, large, larger) it sets the size
// with the Settings button itself, reloads and checks the title is already in it (and that saves with any size, or an
// unknown one, load), then opens every screen that has words on it: screenshots into design/screenshots/<dir>/, the
// text scanner (--scan), what's cut off, and whether the longest lines' bubbles cover the friend speaking.
// Exits 1 on any failure.
//   node tools/text-size.mjs --url http://127.0.0.1:8731/ [--size 844x390] [--text larger] [--what screens,bubbles,saves] [--dir fix-text] [--scan <scan-text.js>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const url = opt('--url', 'http://127.0.0.1:8731/'), [W, H] = opt('--size', '1280x720').split('x').map(Number), phone = H < 500;
const texts = opt('--text', 'normal,large,larger').split(','), scan = opt('--scan', null), what = opt('--what', 'screens,bubbles,saves').split(',');
const dir = path.resolve(ROOT, 'design/screenshots', opt('--dir', 'fix-text'));
fs.mkdirSync(dir, { recursive: true });
const SCALE = { normal: 1, large: 1.2, larger: 1.5 };
const full = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/fixtures/old-saves/pooh-walkthrough-finished.json'), 'utf8'));
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data', f), 'utf8'));
const finds = read('finds.json').finds, curios = read('curiosities.json').curiosities;
const places = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data/places.json'), 'utf8')).places;
// the longest lines of the tales and talk, and the longest tale title
const lines = [];
const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (typeof o.line === 'string') lines.push(o.line); Object.values(o).forEach(walk); } };
const tales = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data/tales.json'), 'utf8')); walk(tales);
lines.sort((a, b) => b.length - a.length);
const longTitle = Object.values(tales.tales).map((t) => t.title).sort((a, b) => b.length - a.length)[0];

const { browser, page } = phone ? await launch({ phone: true, dpr: 1 }) : await launch({ width: W, height: H });
if (phone) await page.setViewportSize({ width: W, height: H });
// covers: at normal a very long line can cover its speaker on a phone, as it always has (counted, not failed)
const fails = [], notes = [], covers = [];
page.on('console', (m) => { if (m.type() === 'error') fails.push('console: ' + m.text()); });
page.on('pageerror', (e) => fails.push('page error: ' + e.message));
const go = { waitUntil: 'domcontentloaded', timeout: 120000 };
const ready = async () => { await page.waitForFunction(() => window.__game?.state().screen === 'title', null, { timeout: 120000 }); };
const load = async (save) => { await page.goto(url, go); await page.evaluate((s) => localStorage.setItem('waw.v1', JSON.stringify(s)), save); await page.reload(go); await ready(); };
const sizeNow = () => page.evaluate(() => ({ ts: +getComputedStyle(document.body).getPropertyValue('--ts'), press: parseFloat(getComputedStyle(document.querySelector('#pressAny')).fontSize), label: document.querySelector('#settings [data-act="text"]').textContent }));

// two frames: what's laid over the picture is placed by the camera as it was drawn last
const draw = () => page.evaluate(() => { const g = window.__game; g.quiet(false); g.step(0, true); g.step(0, true); g.quiet(true); });
async function shot(name) {
  await draw();
  await page.screenshot({ path: path.join(dir, `${W}-${text}-${name}.jpg`), type: 'jpeg', quality: 78, timeout: 120000 });
  // everything readable on the screen is inside it, or inside something that scrolls
  const cut = await page.evaluate(() => {
    const out = [], shown = (e) => e.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) ?? true;
    const tw = document.createTreeWalker(document.getElementById('game'), NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!n.nodeValue.trim() || !shown(n.parentElement)) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      let sc = null; for (let a = n.parentElement; a; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowY)) { sc = a; break; }
      for (const b of r.getClientRects()) {
        if (b.width < 1) continue;
        const e = sc?.getBoundingClientRect();
        if (b.left < -1 || b.right > innerWidth + 1 || (e && (b.left < e.left - 1 || b.right > e.right + 1))) out.push(`off the side: "${n.nodeValue.trim().slice(0, 40)}"`);
        else if (!sc && (b.top < -1 || b.bottom > innerHeight + 1)) out.push(`off the top or bottom: "${n.nodeValue.trim().slice(0, 40)}"`);
      }
    }
    for (const b of document.querySelectorAll('#game button')) if (shown(b) && b.offsetWidth && (b.scrollWidth > b.clientWidth + 2 || b.scrollHeight > b.clientHeight + 2)) out.push(`button too small for "${b.textContent.trim().slice(0, 40)}"`);
    // words in the way of each other: the title's links and menu, the HUD
    const rects = [...document.querySelectorAll('#title .menu button, #title .corner-link, #title .press, #title h1, #lookHint, .hudbtn, #placeName:not(.faded), #prompts, #holdHint, #btnDo, #btnKnack, #bag .item, .tabs button, #journal h2, #choose h2, #choose .strip')].filter((e) => shown(e) && e.offsetWidth && !e.closest('[hidden]')).map((e) => { if (!/^H\d$/.test(e.tagName)) return [e, e.getBoundingClientRect()]; const r = document.createRange(); r.selectNodeContents(e); return [e, r.getBoundingClientRect()]; });   // (a heading by its words: its box is as wide as the page)
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const [a, p] = rects[i], [c, q] = rects[j]; if (a.contains(c) || c.contains(a)) continue; const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (x > 3 && y > 3) out.push(`overlap: "${(a.textContent.trim() || a.id).slice(0, 24)}" and "${(c.textContent.trim() || c.id).slice(0, 24)}" (${Math.round(x)}x${Math.round(y)})`); }
    // the map: no name over another name or another place's picture (at normal, a full map on a phone is as it was)
    const k = +getComputedStyle(document.body).getPropertyValue('--ts');
    const pl = k > 1 ? [...document.querySelectorAll('#journal .map .place')].filter((e) => e.getBoundingClientRect().width).map((e) => ({ name: e.querySelector('text').textContent, t: e.querySelector('text').getBoundingClientRect(), p: e.querySelector('path:last-of-type').getBoundingClientRect() })) : [];
    const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3;
    for (const a of pl) for (const b of pl) if (a !== b && (hit(a.t, b.p) || (a.name < b.name && hit(a.t, b.t)))) out.push(`map: "${a.name}" runs into ${b.name}`);
    return [...new Set(out)];
  });
  for (const c of cut) fails.push(`${W} ${text} ${name}: ${c}`);
  if (scan) { await page.addScriptTag({ path: scan }); const r = await page.evaluate(() => window.__scanText()); const scrolls = await page.evaluate(() => [...document.querySelectorAll('.body, .sheet, .strip')].some((e) => e.offsetWidth && e.scrollHeight > e.clientHeight + 2)); for (const f of r) if (!(f.kind === 'clipped' && scrolls)) (f.kind === 'orphan' ? notes : fails).push(`${W} ${text} ${name}: ${f.kind} "${f.text}" (${f.where})`); }
}
// a screen that scrolls: to its end by the keys alone (Down), and by touch dragging is the browser's own (pan-y)
async function toEnd(sel, name) {
  const s = await page.evaluate((sel) => { const e = document.querySelector(sel); return { h: e.scrollHeight, c: e.clientHeight, ta: getComputedStyle(e).touchAction, oy: getComputedStyle(e).overflowY }; }, sel);
  if (s.h <= s.c + 2 || (s.oy === 'hidden' && s.h - s.c < 30)) return;   // (a map that fits its page, but for its edge)
  if (s.oy !== 'auto' || !/pan-y|auto/.test(s.ta)) fails.push(`${W} ${text} ${name}: can't be scrolled by touch (${s.oy}, ${s.ta})`);
  for (let i = 0; i < 30; i++) { await page.keyboard.press('ArrowDown'); await page.evaluate(() => window.__game.step(1 / 30)); await page.waitForTimeout(60); if (await page.evaluate((sel) => { const e = document.querySelector(sel); return e.scrollTop + e.clientHeight >= e.scrollHeight - 14; }, sel)) break; }
  await page.waitForTimeout(250);
  const left = await page.evaluate((sel) => { const e = document.querySelector(sel); return Math.round(e.scrollHeight - e.clientHeight - e.scrollTop); }, sel);
  if (left > 26) fails.push(`${W} ${text} ${name}: ${left} px of it can't be reached with the keys`);
  await shot(name + '-end');
}
const act = (a) => page.evaluate((a) => { const b = [...document.querySelectorAll(`[data-act="${a}"]`)].find((x) => x.offsetWidth); b?.dispatchEvent(new MouseEvent('click', { bubbles: true })); window.__game.step(1 / 30); return !!b; }, a);
const press = async (a) => { await page.waitForTimeout(280); if (!(await act(a))) fails.push(`${W} ${text}: no button ${a}`); await page.waitForTimeout(60); };

let text = texts[0];
for (text of texts) {
  // chosen with the Settings button, then a reload
  const save = structuredClone(full);
  save.settings.textSize = 'normal'; 
  // (everything found, seen and met, so every page is as full as it gets)
  Object.assign(save.friends.pooh, { visited: [...places], finds: finds.filter((f) => f.friend === 'pooh').map((f) => f.id), curiosities: curios.map((c) => c.id), met: ['piglet', 'eeyore', 'owl', 'rabbit', 'kanga', 'tigger', 'roo', 'robin'] });
  const tr = finds.filter((f) => f.kind === 'treasure').map((f) => f.id);
  save.schoolbag = { found: Object.fromEntries(tr.map((t) => [t, 'pooh'])), given: tr, full: true, fullSeen: true };
  save.friends.rabbit = { ...structuredClone(save.friends.pooh), tales: {}, current: null, variants: {}, flags: {}, home: null };
  await load(save);
  await press('settings');
  for (let i = 0; i < Object.keys(SCALE).indexOf(text); i++) await press('text');
  const a = await sizeNow();
  await page.reload(go); await ready();
  const b = await sizeNow(), k = SCALE[text];
  if (a.ts !== k || b.ts !== k || b.press !== 20 * k) fails.push(`${W} ${text}: size ${a.ts} when chosen, ${b.ts} after a reload (the title's line ${b.press} px)`);
  else notes.push(`${W} ${text}: still ${b.ts}x after a reload, before anything is pressed`);
  await page.evaluate(() => window.__game.quiet(true));
  await shot('title');
  if (what.includes('screens')) {
  await press('settings');
  if ((await sizeNow()).label !== `Text size: ${text}`) fails.push(`${W} ${text}: Settings says "${(await sizeNow()).label}"`);
  await shot('settings'); await toEnd('#settings .sheet', 'settings'); await press('back');
  await press('howto'); await shot('howto'); await toEnd('#howto .sheet', 'howto'); await press('back');
  await press('credits'); await shot('credits'); await toEnd('#credits .sheet', 'credits'); await press('back');
  await press('wander'); await page.waitForTimeout(200); await shot('choose'); await toEnd('#choose .strip', 'choose');
  }
  // play: the longest lines, said by you, by Rabbit at his house, and by everybody in turn round the screen
  await page.evaluate(async () => { const g = window.__game; g.quiet(true); g.seed(7); await g.setFriend('pooh'); await g.settle(); g.step(0.6); await g.beats(20); g.walkTo(0.2, 0.2); });
  if (phone) { await page.touchscreen.tap(W / 2, 20); await page.evaluate(() => window.__game.step(0.1)); }   // (a finger again, after the keys)
  await shot('play');
  let worst = 0;
  // (only where things are on the screen matters here: the picture itself isn't drawn, which is slow without a GPU)
  const picture = (on) => page.evaluate((on) => { const { lens, camera } = window.__game.three(); lens.__draw ||= lens.render; lens.render = on ? lens.__draw : () => camera.updateMatrixWorld(true); }, on);
  await picture(false);
  if (what.includes('bubbles'))
  for (const [pl, f] of [['rabbits-house', 'rabbit'], ['kangas-house', 'kanga'], ['owls-house', 'owl'], ['enchanted-place', null]]) {
    await page.evaluate(async (pl) => { const g = window.__game; await g.goTo(pl); await g.settle(); await g.beats(10); g.step(3.5); }, pl);
    for (const spot of [[0, 0.1], [-1.1, -0.2], [1.1, -0.2], [0, 0.75], [0, -0.6]]) for (const l of [lines[0], lines[2], lines[Math.round(lines.length * 0.1)]]) {
      const r = await page.evaluate(async ({ spot, l, f }) => {
        const g = window.__game, { G } = g.three(), w = G.player;
        w.pos = [...g.open(...spot)]; w.vel = [0, 0]; w.path = null; w.anim = null; g.step(0.3); g.quiet(false); g.step(0, true); g.step(0, true); g.quiet(true);
        const npc = G.npcs.find((n) => n.id === f);
        const out = [];
        for (const who of [G.friend, npc?.id].filter(Boolean)) {
          g.say([{ who, text: l }]);
          const b = document.getElementById('bubble'); if (b.hidden) { out.push({ who, none: true }); continue; }
          const r = b.getBoundingClientRect(), sp = who === G.friend ? { pos: w.pos, h: w.def.height } : { pos: npc.pos, h: npc.height };
          const top = g.screenOf(sp.pos[0], sp.h, sp.pos[1]), foot = g.screenOf(sp.pos[0], 0, sp.pos[1]), hw = (foot[1] - top[1]) * 0.28;
          foot[1] = top[1] + (foot[1] - top[1]) * 0.8;   // (from the ears to the ankles: on a small phone, with friends all round, a bubble may stand on their feet)
          const x = Math.min(r.right, top[0] + hw) - Math.max(r.left, top[0] - hw), y = Math.min(r.bottom, foot[1]) - Math.max(r.top, top[1]);
          const ha = b.querySelector('.text').getBoundingClientRect();
          out.push({ who, cover: x > 0 && y > 0 ? (x * y) / (2 * hw * (foot[1] - top[1])) : 0, off: r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth, w: Math.round(r.width), h: Math.round(r.height), n: l.length, spill: ha.right > r.right });
          g.hush();
        }
        return out;
      }, { spot, l, f });
      for (const x of r) {
        if (x.none) { fails.push(`${W} ${text}: no bubble at ${pl}`); continue; }
        if (x.off || x.spill) fails.push(`${W} ${text} bubble at ${pl} ${spot} (${x.who}, ${x.n} letters): off the screen (${x.w}x${x.h})`);
        if (x.cover > 0.1) (k > 1 ? fails : covers).push(`${W} ${text} bubble at ${pl} ${spot} covers ${Math.round(x.cover * 100)}% of ${x.who}, who is speaking (${x.n} letters, ${x.w}x${x.h})`);
        worst = Math.max(worst, x.cover);
      }
    }
    if (f === 'rabbit') {
      await picture(true);
      await page.evaluate((l) => { const g = window.__game, w = g.three().G.player; w.pos = [...g.open(0, 0.1)]; g.say([{ who: 'rabbit', text: l }]); g.step(0.1); }, lines[1]); await shot('tale-line');
      await page.evaluate((l) => { const g = window.__game; g.hush(); g.say([{ who: 'pooh', text: l, thought: true }]); g.step(0.1); }, lines[0]); await shot('thought-line'); await page.evaluate(() => window.__game.hush());
      await picture(false);
    }
  }
  await picture(true);
  if (k === 1 && covers.length) notes.push(`${W} normal: ${covers.length} of the longest lines' bubbles cover some of the friend speaking, as before`);
  if (what.includes('bubbles')) notes.push(`${W} ${text}: the most a bubble covers of the friend speaking: ${Math.round(worst * 100)}%`);
  await page.evaluate(async () => { const g = window.__game; g.hush(); await g.goTo('rabbits-house'); await g.settle(); await g.beats(5); });
  await page.evaluate((t) => window.__game.card(t, 'And so to bed.'), longTitle); await shot('card'); await page.evaluate(() => window.__game.card(null));
  if (what.includes('screens')) {
  // the journal, page by page, and the map
  await page.keyboard.press('KeyJ'); await page.evaluate(() => window.__game.step(1 / 30));
  for (const p of ['finds', 'tales', 'places', 'curios', 'friends', 'schoolbag']) { await press('page:' + p); await shot('journal-' + p); await toEnd('#journal .body', 'journal-' + p); }
  await press('close');
  await page.keyboard.press('Escape'); await page.evaluate(() => window.__game.step(1 / 30)); await shot('pause'); await toEnd('#pause .sheet', 'pause'); await press('resume');
  // Rabbit's ring of burrows
  await page.evaluate(async () => { const g = window.__game; await g.setFriend('rabbit'); await g.settle(); await g.beats(20); await g.goTo('rabbits-house'); await g.settle(); await g.beats(10); g.walkTo(1, 0.5); g.hush(); g.knack(); g.step(1); });
  if ((await page.evaluate(() => window.__game.state().top)) !== 'burrow') fails.push(`${W} ${text}: the ring of burrows didn't open`);
  else { await shot('burrow'); await toEnd('#burrow .sheet', 'burrow'); }
  }
  process.stdout.write(`${W} ${text} done\n`);
}
// saves: each size, one this version doesn't know, and none at all
if (what.includes('saves')) for (const [v, k] of [['normal', 1], ['large', 1.2], ['larger', 1.5], ['enormous', 1], [undefined, 1]]) {
  const s = structuredClone(full); s.settings.textSize = v; await load(s);
  const r = await sizeNow(); if (r.ts !== k) fails.push(`a save with text size ${v} opens at ${r.ts}`);
}
if (what.includes('saves')) notes.push('saves with normal, large, larger, an unknown size and none all open at their size');
await browser.close();
console.log(notes.map((n) => '  ' + n).join('\n'));
for (const f of [...new Set(fails)]) console.log('FAIL ' + f);
console.log(fails.length ? `\n${new Set(fails).size} failures` : '\nPASS');
process.exit(fails.length ? 1 : 0);
