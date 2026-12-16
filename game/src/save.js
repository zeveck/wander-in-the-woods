// save.js: localStorage "waw.v1", versioned, written on every change. Per friend: finds, tales and their step,
// flags, place variants, home, places visited, curiosities, Poohsticks, where they stopped, the weather in their
// Forest, the school-bag things in their pocket; plus settings, and the school-bag every friend shares.

const KEY = 'waw.v1', VERSION = 1;

export function freshFriend() {
  return { started: false, finds: [], woodsFinds: 0, tales: {}, current: null, flags: {}, variants: {}, home: null, visited: [], curiosities: [], poohsticks: { played: 0, won: 0 }, stopped: null, bag: [], day: 1, pocket: [], weather: null, snowDays: null };
}
// Christopher Robin's school-bag, shared by every friend in the save: found { treasure: friend }, given [ids].
export const freshSchoolbag = () => ({ found: {}, given: [], full: false, fullSeen: false });
export function freshSave() {
  return { v: VERSION, last: null, settings: { music: 0.8, sounds: 0.9, mute: false, vibration: true, textSize: 'normal', reduceMotion: false }, friends: {}, schoolbag: freshSchoolbag() };
}
// Fields a save from before they existed lacks: filled in, never renamed or removed (the version stays 1).
export function fillSave(s) {
  if (!s.settings) s.settings = freshSave().settings;
  s.friends ||= {};
  const sb = (s.schoolbag ||= freshSchoolbag());
  sb.found ||= {}; sb.given ||= []; sb.full = !!sb.full; sb.fullSeen = !!sb.fullSeen;
  for (const f of Object.values(s.friends)) {
    if (!f || typeof f !== 'object') continue;
    f.pocket ||= [];
    if (f.weather === undefined) f.weather = null;
    if (f.snowDays === undefined) f.snowDays = null;
    f.day ||= 1; f.bag ||= []; f.finds ||= []; f.tales ||= {}; f.flags ||= {}; f.variants ||= {}; f.visited ||= []; f.curiosities ||= [];
  }
  return s;
}

function migrate(s) {
  if (!s || typeof s !== 'object') return freshSave();
  if (s.v !== VERSION) return { ...freshSave(), ...s, v: VERSION };
  return s;
}

export function loadSave() {
  try { return fillSave(migrate(JSON.parse(localStorage.getItem(KEY)))); } catch { return freshSave(); }
}
export function writeSave(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: play on */ }
}
export function clearSave() { try { localStorage.removeItem(KEY); } catch { /* */ } }
export function friendSave(s, id) { return (s.friends[id] ||= freshFriend()); }
export const schoolbagOf = (s) => (s.schoolbag ||= freshSchoolbag());
