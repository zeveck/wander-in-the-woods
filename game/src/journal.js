// journal.js: the friend's journal, a little book on cream paper with six pages (the sixth, Christopher Robin's
// School-bag, shared by every friend in the save): Finds (the friend's twelve as
// clay icons, silhouettes until found, each with its line), Tales (the "In Which" list, ticked, with the where-next
// hint), Places (the map), Curiosities (the twenty woods things) and Friends (who you've met, a line each, their
// sprite). Also the icons for the bag and for a find flying into the journal, and who you've met.

import { isBonus } from './tales.js';
const ICONS = 'assets/img/icons/', FRIEND_IMG = 'assets/img/friends/';
export const iconOf = (model) => (model ? ICONS + model + '.webp' : null);
export const silOf = (model) => (model ? ICONS + model + '-sil.webp' : null);
// curiosities made in code (no model) have their own icon, shot from the game
const CODE_ICON = { butterfly: 'curio-butterfly', woodpecker: 'curio-woodpecker', rainbow: 'curio-rainbow', fireflies: 'curio-fireflies', web: 'curio-web' };
const curioModel = (c) => c.model || CODE_ICON[c.id] || null;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PAGES = ['finds', 'tales', 'places', 'curios', 'friends', 'schoolbag'];

// The icon for a find (a find def, or a woods find { woods: { kind, curiosity } }) or a bag item id.
export function findIcon(W, friend, f) {
  if (f?.def) return iconOf(f.def.model);
  if (f?.woods) {
    if (f.woods.kind === 'own') return iconOf(W.friends[friend].collects?.model);
    const c = W.data.curiosities.curiosities.find((x) => x.id === f.woods.curiosity);
    return c ? iconOf(curioModel(c)) : null;
  }
  return f?.model ? iconOf(f.model) : null;
}
export function itemIcon(W, id) { return iconOf(W.data.tales.items?.[id]?.model); }

// Who you've met: anyone who has stood on a screen with you (kept in the friend's save).
export function noteMet(f, npcs) {
  for (const n of npcs) if (!(f.met ||= []).includes(n.id)) f.met.push(n.id);
}

export function makeJournal({ W, G, fs, tales, mapSVG, stamps, UI }) {
  const FR = W.friends;
  const j = document.getElementById('journal');
  let page = 'finds';
  const card = (img, sil, found, title, line, extra = '') =>
    `<li class="${found ? 'found' : 'missing'}">${img ? `<img src="${found ? img : sil}" alt="">` : '<span class="noimg"></span>'}${found || extra ? `<div>${found ? `<b>${esc(title)}</b>` : ''}${found && line ? `<small>${esc(line)}</small>` : ''}${extra}</div>` : ''}</li>`;

  function finds(f, fr) {
    const mine = W.data.finds.finds.filter((x) => x.friend === G.friend);
    const own = mine.filter((x) => x.kind === 'own').slice(0, 12), rel = mine.filter((x) => x.kind === 'relation');
    const items = own.map((x) => {
      const got = f.finds.includes(x.id);
      return card(iconOf(x.model), silOf(x.model), got, x.name, x.text ? `"${x.text}"` : x.verdict || x.line);
    });
    while (items.length < 12) items.push(card(null, null, false, '', ''));
    const n = own.filter((x) => f.finds.includes(x.id)).length;
    const more = f.woodsFinds ? `, and ${f.woodsFinds} more found wandering` : '';
    const relHtml = rel.length ? `<h3 class="fell">Friends-and-Relations</h3><p class="count">${rel.filter((x) => f.finds.includes(x.id)).length} of ${rel.length} met.</p><ul class="cards">${rel.map((x) => card(iconOf(x.model), silOf(x.model), f.finds.includes(x.id), x.name, x.line)).join('')}</ul>` : '';
    return `<p class="count">${n} of 12 ${esc(fr.collects.name)}${more}.</p><ul class="cards">${items.join('')}</ul>${relHtml}`;
  }
  function talesPage(f) {
    // the friend's order as tales.js resolves it (3S in place of 3, or after it as a snowy extra in an old save)
    const list = tales.order().filter((id) => W.data.tales.tales[id]).map((id) => {
      const s = f.tales[id], t = W.data.tales.tales[id];
      const extra = isBonus(W.data.tales, f, id) ? ' <small class="extra">a snowy day, extra</small>' : '';
      return `<li class="${s?.state === 'done' ? 'found' : s ? 'open' : 'missing'}">${s ? esc(t.title) : '...'}${extra}</li>`;
    }).join('');
    return `<p class="hint">${esc(tales.whereNext(G.loc))}</p><ul class="tales">${list}</ul><p class="lost">If you're ever lost, go South three times, thinking of home.</p>`;
  }
  function places(f) {
    const here = G.loc?.type === 'path' ? G.loc.place : G.visit?.woods?.[G.loc?.id]?.departure || null;
    const st = Object.fromEntries((stamps() || []).map((id) => [id, `assets/img/stamps/${id}.webp`]));
    return `<div class="mapbox">${mapSVG(W, { visited: f.visited, here, inWoods: G.loc?.type === 'woods', stamps: st, ts: UI.textScale() })}</div>`;
  }
  function curios(f) {
    const all = W.data.curiosities.curiosities;
    const n = all.filter((c) => f.curiosities.includes(c.id)).length;
    return `<p class="count">${n} of ${all.length} curiosities seen.</p><ul class="cards">${all.map((c) => card(iconOf(curioModel(c)), silOf(curioModel(c)), f.curiosities.includes(c.id), c.name, c.line)).join('')}</ul>`;
  }
  // Christopher Robin's School-bag (Change 1): the twelve shared things, the same page in every friend's journal
  function schoolbagPage() {
    const sb = G.save.schoolbag || { found: {}, given: [] }, TR = W.data.finds.finds.filter((x) => x.kind === 'treasure');
    const name = (id) => FR[id]?.name || W.npcs[id]?.name || id;
    const pocketOf = (id) => Object.entries(G.save.friends || {}).find(([, fr]) => (fr.pocket || []).includes(id))?.[0];
    const items = TR.map((x) => {
      const by = sb.found[x.id], inBag = sb.given.includes(x.id), pk = pocketOf(x.id);
      const where = sb.where?.[x.id] === 'woods' ? 'in the woods' : sb.where?.[x.id] ? 'at ' + (W.place[sb.where[x.id]]?.name || '') : '';
      const status = inBag ? `In the bag. Found by ${name(by)}${where ? ' ' + where : ''}.` : pk ? `In ${name(pk)}'s pocket.` : '';
      return card(iconOf(x.model), silOf(x.model), !!by, x.name, status);
    });
    const nIn = sb.given.length, nPk = Object.keys(sb.found).filter((id) => !sb.given.includes(id)).length;
    const leftPath = TR.filter((x) => !x.woods && !sb.found[x.id]).length, leftWoods = TR.filter((x) => x.woods && !sb.found[x.id]).length;
    const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const hint = sb.full ? '' : leftPath + leftWoods === 0 ? 'All found. Now to put them in.'
      : `${leftPath ? `${NUM[leftPath]} more on the paths, I think` : 'None left on the paths, I think'}${leftWoods ? `, and ${leftPath ? 'some' : 'the rest'} in the woods` : ''}.`;
    const star = sb.full && sb.fullSeen ? `<div class="star"><img src="${ICONS}gold-star-256.webp" alt=""><span>A gold star, for everybody.</span></div>` : '';
    return `<div class="sbhead"><img src="${ICONS}school-bag-256.webp" alt=""><div><h3 class="fell">Christopher Robin's School-bag</h3><p class="count">${nIn} of 12 in the bag${nPk ? ` (${nPk} in pockets)` : ''}.</p>${hint ? `<p class="hint">${esc(hint)}</p>` : ''}</div>${star}</div><ul class="cards">${items.join('')}</ul>`;
  }
  function friendsPage(f) {
    const lines = W.data.talk.journalFriends || {};
    const ids = [...W.data.friends.playable, 'roo', 'robin'].filter((id) => id !== G.friend && !(G.friend === 'kanga' && id === 'roo'));
    const met = new Set(f.met || []);
    const items = ids.map((id) => {
      const name = FR[id]?.name || W.npcs[id]?.name || id, seen = met.has(id);
      const star = id === 'robin' && G.save.schoolbag?.fullSeen ? `<img class="minstar" src="${ICONS}gold-star.webp" alt="A gold star">` : '';
      return `<li class="${seen ? 'found' : 'missing'}"><img src="${FRIEND_IMG + id}.webp" alt="" class="${seen ? '' : 'sil'}"><div>${seen ? `<b>${esc(name)}${star}</b><small>${esc(lines[id] || '')}</small>` : `<b class="unmet">Not met yet</b>`}</div></li>`;
    }).join('');
    return `<p class="count">${ids.filter((id) => met.has(id)).length} of ${ids.length} friends met.</p><ul class="cards friends">${items}</ul>`;
  }

  function show(p = page) {
    page = PAGES.includes(p) ? p : 'finds';
    const f = fs(), fr = FR[G.friend];
    j.querySelector('h2').textContent = `${fr.fullName || fr.name}'s Journal`;
    const body = j.querySelector('.body');
    body.className = 'body page-' + page;
    body.innerHTML = page === 'finds' ? finds(f, fr) : page === 'tales' ? talesPage(f) : page === 'places' ? places(f) : page === 'curios' ? curios(f) : page === 'schoolbag' ? schoolbagPage() : friendsPage(f);
    body.scrollTop = 0;
    if (page === 'places') fitMap(body);
    for (const b of j.querySelectorAll('.tabs button')) b.classList.toggle('on', b.dataset.act === 'page:' + page);
  }
  // The map fits its page, unless that would make it too small to read (a phone on its side, with much of the
  // Forest visited): then it keeps a readable size, as wide as fits, and the page scrolls up and down.
  const MIN_MAP = 0.6;
  function fitMap(body) {
    const svg = body.querySelector('svg'), box = body.querySelector('.mapbox'); if (!svg || !box) return;
    const [, , vw, vh] = svg.getAttribute('viewBox').split(' ').map(Number);
    const W = body.clientWidth, H = body.clientHeight;
    const k = Math.min(W / vw, H / vh), ts = UI.textScale(), min = MIN_MAP * ts;
    body.classList.toggle('tall', k < min);
    box.style.height = k < min ? Math.round(vh * Math.min(W / vw, min)) + 'px' : '';
    // the names at least 13 px on the screen (more in a bigger text size), whatever the map's scale
    const ks = k < min ? Math.min(W / vw, min) : k;
    // (in a bigger size, no wider than the places stand apart: 21 of the map's own pixels)
    const fs = Math.max(14 * ts, (13.5 * ts) / Math.max(0.1, ks));
    svg.style.setProperty('--mapfs', (ts > 1 ? Math.min(21, fs) : fs).toFixed(1) + 'px');
  }
  function open() { UI.openScreen('journal'); show(page); const tabs = [...j.querySelectorAll('.menu button')]; UI.setFocus(Math.max(0, tabs.findIndex((b) => b.dataset.act === 'page:' + page))); }
  return { open, show, page: () => page };
}
