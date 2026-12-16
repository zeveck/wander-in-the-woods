// sound.js: which sounds go with what happens in play. The music kind and ambience for a screen (and loading what
// that screen needs before it opens), footsteps on twos for each friend (hollow on the bridge, squelchy in the
// bog), the knacks, Pooh's hum, the evening owl. audio.js plays them.

import { audio } from './audio.js';
import { COLS } from './grid.js';

let W = null;
// The friend's stride, in metres between footsteps.
const STEP = { pooh: 0.085, piglet: 0.055, eeyore: 0.1, owl: 0.06, rabbit: 0.15, kanga: 0.2, roo: 0.1, tigger: 0.16, robin: 0.12 };
const STEP_VOL = { pooh: 0.55, piglet: 0.4, eeyore: 0.6, owl: 0.45, rabbit: 0.5, kanga: 0.6, roo: 0.4, tigger: 0.6 };
const HEATH = new Set(['heath']);

export function init(world) {
  W = world;
}

// What a screen sounds like: { music, ambience, level }. On a snowy day (weather.json snow): the snow music on the
// paths and in the woods (home and the evening play as usual), and the ambience through the explicit snow map
// (snow-hush for the summer ones, the stream at half volume, the heath wind as it is; never rain or wind).
export function screenSounds(G, L, loc) {
  const s = summerSounds(G, L, loc);
  const WX = G.stage?.snow ? W.data.weather?.snow : null;
  if (!WX) return s;
  const place = loc.type === 'path' ? W.place[loc.place] : null;
  let music = s.music;
  if (!['enchanted', 'home-evening', 'home'].includes(music)) music = loc.type === 'woods' ? WX.music.woods : WX.music.paths;
  const amb = WX.ambience[s.amb] ?? 'snow-hush';
  return { music, amb, level: WX.ambienceGain?.[amb] ?? 1, snow: true, place: place?.id || null };
}
function summerSounds(G, L, loc) {
  const evening = G.lightName === 'evening', morning = G.lightName === 'morning';
  const mood = W.data.woods.moods[L.mood] || {};
  const place = loc.type === 'path' ? W.place[loc.place] : null;
  const weather = L.weather;
  let music;
  if (place?.id === 'enchanted-place') music = 'enchanted';
  else if (evening) music = 'home-evening';
  else if (weather === 'rain' || (loc.type === 'woods' && mood.misty) || G.mistWalk) music = 'woods-misty';
  else if (loc.type === 'woods') music = 'woods-bright';
  else if (place && place.id === (G.friend && (G.save.friends[G.friend]?.home || W.friends[G.friend].home))) music = 'home';
  else music = morning ? 'paths-morning' : 'paths-afternoon';
  let amb;
  if (weather === 'rain') amb = 'rain';
  else if (weather === 'wind') amb = 'blustery-wind';
  else if (evening) amb = 'evening-crickets';
  else if (place?.id === 'bee-tree') amb = 'bees';
  else if (place?.id === 'gloomy-place') amb = 'boggy-frogs';
  else if ((place?.streamEdges?.length || (L.water || []).length > 1) && !mood.misty) amb = 'stream';
  else if (place && HEATH.has(place.ground)) amb = 'heath-wind';
  else amb = mood.ambience || 'summer-woods';
  if (morning && amb === 'summer-woods') amb = 'birdsong-morning';
  return { music, amb };
}

// Before a screen opens: fetch its music and ambience (briefly: never hold a screen up more than a second for
// sound; anything late fades in when it's ready), then set them going.
export async function screen(G, L, loc) {
  const { music, amb, level } = screenSounds(G, L, loc);
  G.sound = { music, amb, level };
  const wait = audio.need([`music/${music}`, `ambience/${amb}`]);
  await Promise.race([wait, new Promise((r) => setTimeout(r, 1000))]);
  audio.music(music);
  audio.ambience(amb, { level: G.sound.level ?? 1 });
  if (G.lightName === 'evening' && !G.owlHooted) { G.owlHooted = true; setTimeout(() => audio.sfx('owl-hoot-evening', { vol: 0.5 }), 1500); }
}

// What a friend needs first (before their first screen), and the rest to stream behind.
export function friendSounds(id) {
  const f = W.friends[id] || {};
  const pip = (p) => `pips/${{ flute: 'wooden-flute', horn: 'french-horn', whistle: 'toy-whistle' }[p] || p}`;
  const first = [`sfx/footstep-${f.footstep || id}`, 'sfx/find-chime', 'sfx/pop-crumbs', 'sfx/paper-rustle', 'sfx/bag-in',
    pip(f.pip), ...W.data.friends.playable.map((x) => pip(W.friends[x].pip)), pip('recorder'), 'pips/music-box',
    ...{ pooh: ['sfx/knack-think', 'sfx/pooh-hum-1', 'sfx/pooh-hum-2', 'sfx/pooh-hum-3'], piglet: ['sfx/knack-squeeze'], eeyore: ['sfx/thicket-crunch', 'sfx/wade-splosh', 'sfx/squelch'],
      owl: ['sfx/owl-wings', 'sfx/owl-glide', 'sfx/owl-land'], rabbit: ['sfx/dig-scrabble', 'sfx/burrow-dive', 'sfx/burrow-pop'], kanga: ['sfx/roo-hop-out', 'sfx/roo-hop-in', 'sfx/kanga-land', 'sfx/footstep-roo'],
      tigger: ['sfx/tigger-bounce', 'sfx/tigger-hoohoo'] }[id] || [],
    'sfx/footstep-bridge', 'sfx/journal-open', 'sfx/journal-close', 'sfx/home-chime', 'sfx/crossing-glint'];
  return first;
}
export function restSounds() {
  return Object.keys(W.data.audio.files || {}).map((f) => f.replace(/\.mp3$/, '')).filter((f) => f.startsWith('sfx/') || f.startsWith('music/') || f.startsWith('ambience/'));
}

// Called on each stop-motion frame in play: footsteps (on twos, by distance walked), Pooh's hum.
export function tick(G, w, frame) {
  const id = G.ctrl === 'roo' ? 'roo' : G.friend;
  const st = (G.stepSound ||= { last: [...w.pos], acc: 0, walking: 0, hum: 0 });
  const d = Math.hypot(w.pos[0] - st.last[0], w.pos[1] - st.last[1]);
  st.last = [...w.pos];
  if (w.flying || w.anim || d > 0.3) { st.acc = 0; return; }
  st.acc += d;
  if (d > 0.002) st.walking += 1 / 12; else st.walking = Math.max(0, st.walking - 0.5);
  const stride = STEP[id] || 0.1;
  if (st.acc >= stride) {
    st.acc %= stride;
    const onDeck = (G.layout?.grid?.deckAt?.(w.pos[0], w.pos[1]) || 0) > 0.01;
    const bog = G.loc?.type === 'path' && G.loc.place === 'gloomy-place' && Math.random() < 0.3;
    const name = onDeck ? 'footstep-bridge' : bog ? 'squelch' : `footstep-${W.friends[id]?.footstep || id}`;
    audio.sfx(name, { vol: (STEP_VOL[id] || 0.5) * (bog ? 0.5 : 1), vary: 0.08, minGap: 0.05 });
    // in snow, a soft crunch under the friend's own step (one of three, pitched per friend)
    const WX = G.stage?.snow ? W.data.weather?.snow : null;
    // by the icy rim of the water, now and then a little tink
    const gr = G.layout?.grid;
    if (WX && gr && Math.random() < 0.3 && frame - (st.tink || -99) > 36 && [[0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]].some(([dx, dz]) => [2, 6].includes(gr.cells[gr.cz(w.pos[1] + dz) * COLS + gr.cx(w.pos[0] + dx)]))) { st.tink = frame; audio.sfx('ice-tink', { vol: 0.45, vary: 0.2 }); }
    if (WX && !onDeck) { const F = WX.footsteps; audio.sfx(F.crunch[Math.floor(Math.random() * F.crunch.length)], { vol: (STEP_VOL[id] || 0.5) * Math.pow(10, (F.db ?? -10) / 20) * 2, rate: F.rate?.[id] ?? 1, vary: 0.1, minGap: 0.05 }); }
  }
  // snow sliding off a branch now and then, somewhere about (a one-shot, not in the ambience loop)
  const WXf = G.stage?.snow ? W.data.weather?.snow?.flump : null;
  if (WXf) {
    st.flump ??= frame + 12 * (WXf.every[0] + Math.random() * (WXf.every[1] - WXf.every[0]));
    if (frame >= st.flump) { st.flump = frame + 12 * (WXf.every[0] + Math.random() * (WXf.every[1] - WXf.every[0])); audio.sfx('snow-flump', { vol: WXf.gain ?? 0.5, vary: 0.15 }); G.onFlump?.(); }
  }
  // Pooh hums when he's walked a while
  if (id === 'pooh' && st.walking > 7 && frame - st.hum > 12 * 25) {
    st.hum = frame; st.walking = 0;
    // (on a snowy day, his walking hum is the Snowy Hum)
    audio.sfx(`${G.stage?.snow ? 'snowy-hum' : 'pooh-hum'}-${1 + Math.floor(Math.random() * 3)}`, { vol: 0.6 });
    G.onHum?.();
  }
}

// A knack's sound. info: { flying (before the press), spot, crossing }
export function knack(k, info = {}) {
  const at = info.crossing ? (info.layout?.edges?.[info.crossing]?.crossing) : null;
  switch (k) {
    case 'think': audio.sfx('knack-think'); break;
    case 'squeeze': audio.sfx('knack-squeeze'); break;
    case 'plod': audio.sfx(at === 'stream' || info.spot?.kind === 'brook' ? 'wade-splosh' : at === 'thicket' || info.spot?.kind === 'thicket' ? 'thicket-crunch' : 'squelch', { vol: 0.8 }); break;
    case 'fly': audio.sfx(info.flying ? 'owl-land' : 'owl-wings'); if (!info.flying) setTimeout(() => audio.sfx('owl-glide', { vol: 0.5 }), 700); break;
    case 'dig': audio.sfx(info.spot?.kind === 'burrow' ? 'burrow-dive' : 'dig-scrabble'); break;
    case 'roo': audio.sfx('roo-hop-out'); break;
    case 'roo-in': audio.sfx('roo-hop-in'); break;
    case 'bounce': audio.sfx('tigger-bounce'); if (Math.random() < 0.3) setTimeout(() => audio.sfx('tigger-hoohoo', { vol: 0.6 }), 350); break;
    default: break;
  }
}
