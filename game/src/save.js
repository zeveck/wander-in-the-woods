// save.js: localStorage "waw.v1", versioned, written on every change. Per friend: finds, tales and their step,
// flags, place variants, home, places visited, curiosities, Poohsticks, where they stopped; plus settings.

const KEY = 'waw.v1', VERSION = 1;

export function freshFriend() {
  return { started: false, finds: [], woodsFinds: 0, tales: {}, current: null, flags: {}, variants: {}, home: null, visited: [], curiosities: [], poohsticks: { played: 0, won: 0 }, stopped: null, bag: [], day: 1 };
}
export function freshSave() {
  return { v: VERSION, last: null, settings: { music: 0.8, sounds: 0.9, mute: false, vibration: true, textSize: 'normal', reduceMotion: false }, friends: {} };
}

function migrate(s) {
  if (!s || typeof s !== 'object') return freshSave();
  if (s.v !== VERSION) return { ...freshSave(), ...s, v: VERSION };
  return s;
}

export function loadSave() {
  try { return migrate(JSON.parse(localStorage.getItem(KEY))); } catch { return freshSave(); }
}
export function writeSave(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: play on */ }
}
export function clearSave() { try { localStorage.removeItem(KEY); } catch { /* */ } }
export function friendSave(s, id) { return (s.friends[id] ||= freshFriend()); }
