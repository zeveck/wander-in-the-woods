// map.js: the journal's Places page, drawn in code from the place data on the journal paper. Each visited place
// is a small stamp (a picture of that place from the game itself, made by tools/stamps.mjs; a drawn blob if a
// stamp is missing), dotted lines for the links between visited places, the stream as a wavy line through the
// places with stream edges, a little flag for "you are here" and a compass. Places not yet visited don't show.

const CX = 112, CY0 = 116, STAMP = 80;
const MOOD_INK = { beech: '#8a9a48', birch: '#a8a860', pine: '#5f7a4a', heath: '#a08a5a', mossy: '#6d8a45', bluebell: '#7a78a8', misty: '#9aa0a0', stream: '#6a9a92' };
const DIR = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// A wavy line from a to b (in map pixels), the stream's way of going.
function wavy([x0, y0], [x1, y1], amp = 5, waves = 2) {
  const n = 16, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l;
  let d = `M${x0.toFixed(1)},${y0.toFixed(1)}`;
  for (let i = 1; i <= n; i++) {
    const t = i / n, w = Math.sin(t * Math.PI * 2 * waves) * amp * Math.sin(t * Math.PI);
    d += ` L${(x0 + dx * t + px * w).toFixed(1)},${(y0 + dy * t + py * w).toFixed(1)}`;
  }
  return d;
}

// world: W; visited: place ids; ts: the text size (1, or more: the rows stand further apart, for the names); here: place id or null (in the woods: the departure place, shown with a "?")
export function mapSVG(W, { visited, here = null, inWoods = false, stamps = {}, ts = 1 }) {
  const CY = ts > 1 ? 160 : CY0, FOOT = ts > 1 ? 50 : 0, PAD = ts > 1 ? 62 : 80;
  const ids = W.data.places.places;
  const seen = new Set(visited);
  const P = Object.fromEntries(ids.map((id) => [id, W.place[id]]));
  const xs = ids.map((id) => P[id].grid[0]), ys = ids.map((id) => P[id].grid[1]);
  const gx0 = Math.min(...xs), gx1 = Math.max(...xs), gy0 = Math.min(...ys), gy1 = Math.max(...ys);
  const Wd = (gx1 - gx0) * CX + PAD * 2, Ht = (gy1 - gy0) * CY + PAD * 2 + FOOT;
  const at = (id) => [PAD + (P[id].grid[0] - gx0) * CX, PAD + (gy1 - P[id].grid[1]) * CY];
  // frame the places seen so far (and a little round them), so an early map isn't all empty paper
  const pts = [...seen].filter((id) => P[id]).map(at);
  let vx0 = 0, vy0 = 0, vx1 = Wd, vy1 = Ht;
  if (pts.length) {
    vx0 = Math.max(0, Math.min(...pts.map((p) => p[0])) - CX * 0.9); vx1 = Math.min(Wd, Math.max(...pts.map((p) => p[0])) + CX * 0.9);
    vy0 = Math.max(0, Math.min(...pts.map((p) => p[1])) - CY * 0.58); vy1 = Math.min(Ht, Math.max(...pts.map((p) => p[1])) + CY * 0.95);
    const minW = CX * 3.2, minH = CY * 2.6;
    if (vx1 - vx0 < minW) { const c = (vx0 + vx1) / 2; vx0 = c - minW / 2; vx1 = c + minW / 2; }
    if (vy1 - vy0 < minH) { const c = (vy0 + vy1) / 2; vy0 = c - minH / 2; vy1 = c + minH / 2; }
  }
  let out = `<svg class="map" viewBox="${vx0.toFixed(0)} ${vy0.toFixed(0)} ${(vx1 - vx0).toFixed(0)} ${(vy1 - vy0).toFixed(0)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of the places you have been">`;
  out += `<defs><filter id="rough"><feTurbulence baseFrequency="0.04" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>`
    + `<clipPath id="deckle"><path d="${deckle(STAMP / 2)}"/></clipPath></defs>`;
  // the stream, through visited stream places (and a little way past)
  let stream = '';
  for (const id of ids) {
    if (!seen.has(id) || !P[id].streamEdges) continue;
    const c = at(id);
    for (const e of P[id].streamEdges) { const v = DIR[e]; stream += `<path d="${wavy(c, [c[0] + v[0] * CX / 2, c[1] + v[1] * CY / 2], 3, 1)}"/>`; }
  }
  out += `<g class="stream" fill="none" stroke="#7fa7b0" stroke-width="7" stroke-linecap="round" opacity="0.75">${stream}</g>`;
  // links between visited places; a short stub toward places not yet seen
  let links = '';
  for (const l of W.data.links.links) {
    const [a, ea] = l.from, [b] = l.to;
    if (!seen.has(a) && !seen.has(b)) continue;
    const pa = at(a), pb = at(b);
    if (seen.has(a) && seen.has(b)) links += `<line x1="${pa[0]}" y1="${pa[1]}" x2="${pb[0]}" y2="${pb[1]}"/>`;
    else {
      const [s, t] = seen.has(a) ? [pa, pb] : [pb, pa];
      links += `<line class="stub" x1="${s[0]}" y1="${s[1]}" x2="${s[0] + (t[0] - s[0]) * 0.42}" y2="${s[1] + (t[1] - s[1]) * 0.42}"/>`;
    }
    void ea;
  }
  out += `<g class="links" stroke="#8a6f4e" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round">${links}</g>`;
  // the stamps
  for (const id of ids) {
    if (!seen.has(id)) continue;
    const [x, y] = at(id), p = P[id];
    out += `<g class="place" transform="translate(${x},${y})">`;
    if (stamps[id]) out += `<image href="${stamps[id]}" x="${-STAMP / 2}" y="${-STAMP / 2}" width="${STAMP}" height="${STAMP}" clip-path="url(#deckle)"/>`;
    else out += `<path d="${deckle(STAMP / 2 - 6)}" fill="${MOOD_INK[p.mood] || '#8a9a48'}" opacity="0.55"/>`;
    out += `<path d="${deckle(STAMP / 2)}" fill="none" stroke="#8a6f4e" stroke-width="1.4" opacity="0.6"/>`;
    // its name as the place's own title says it, on two lines when long
    const ln = ts > 1 ? shortLines(p.name, 12) : twoLines(p.name);
    out += `<text y="${STAMP / 2 + 4}" text-anchor="middle" dominant-baseline="hanging">${ln.map((t, i) => `<tspan x="0" dy="${i ? '1.05em' : 0}">${esc(t)}</tspan>`).join('')}</text></g>`;
  }
  // you are here
  if (here && seen.has(here)) {
    const [x, y] = at(here);
    out += `<g class="here" transform="translate(${x + STAMP / 2 - 8},${y - STAMP / 2 - 4})"><line x1="0" y1="0" x2="0" y2="26" stroke="#5a3e26" stroke-width="2.4" stroke-linecap="round"/>`
      + `<path d="M1 1 L19 6 L1 12 Z" fill="#c2452e" stroke="#7a2a1a" stroke-width="1"/>${inWoods ? '<text x="24" y="12" class="q">?</text>' : ''}</g>`;
  }
  // compass rose, bottom right (south is home-ish)
  out += `<g class="rose" transform="translate(${vx1 - 30},${vy1 - 36})"><circle r="20" fill="none" stroke="#8a6f4e" stroke-width="1.2"/><path d="M0 -18 L5 0 L0 18 L-5 0 Z" fill="#c9b48e" stroke="#6e5a40"/><text y="-23" text-anchor="middle">N</text><text y="33" text-anchor="middle">S</text></g>`;
  out += '</svg>';
  return out;
}

// a deckled (wobbly-edged) round stamp outline
function deckle(r) {
  let d = '';
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * Math.PI * 2, rr = r * (1 + 0.035 * Math.sin(i * 7.3) + 0.025 * Math.sin(i * 3.1 + 1));
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }
  return d + 'Z';
}
// A long name split in two at the space (or hyphen) nearest its middle; a short one as it is.
function twoLines(n) {
  if (n.length <= 14) return [n];
  let best = -1;
  for (let i = 1; i < n.length - 1; i++) if (n[i] === ' ' || n[i - 1] === '-') if (best < 0 || Math.abs(i - n.length / 2) < Math.abs(best - n.length / 2)) best = i;
  return best < 0 ? [n] : [n.slice(0, best).trim(), n.slice(best).trim()];
}
// In a bigger text size, a name in lines of at most `max` letters where its words allow (broken at spaces, and after hyphens).
function shortLines(n, max) {
  const out = [];
  for (const w of n.split(/(?<=-)|\s+/)) {
    const last = out[out.length - 1], both = last == null ? w : last + (last.endsWith('-') ? '' : ' ') + w;
    if (last != null && both.length <= max) out[out.length - 1] = both; else out.push(w);
  }
  return out;
}
