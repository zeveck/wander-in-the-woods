// schoolbag.js: Christopher Robin's school-bag (Change 1), the rules as pure functions on the save, so the game
// (main.js) and tools/tale-check.mjs's school-bag solver run the same code.
//   save.schoolbag = { found: { id: friend }, given: [ids], full, fullSeen, where: { id: place | 'woods' } }
//   save.friends[f].pocket = [ids]

export const treasures = (W) => W.data.finds.finds.filter((f) => f.kind === 'treasure');

// Can this friend pick it up? Only while nobody has found it (found for one is gone from every Forest).
export const canFind = (save, id) => !save.schoolbag.found[id];

// A friend finds one: into their pocket. Returns { first } (the first of all twelve any friend has found).
export function find(save, friend, id, where = null) {
  const sb = save.schoolbag;
  if (sb.found[id]) return null;
  const first = !Object.keys(sb.found).length;
  sb.found[id] = friend;
  if (where) (sb.where ||= {})[id] = where;
  (save.friends[friend].pocket ||= []).push(id);
  return { first };
}

// Everything in this friend's pocket goes in the bag. Returns { given: [ids], full, moment } where moment is
// true when the full moment should play now (the twelfth just went in, or went in earlier, with him at home).
export function give(save, friend, W, robinHome = true) {
  const sb = save.schoolbag, fr = save.friends[friend];
  const given = [...(fr.pocket || [])];
  fr.pocket = [];
  for (const id of given) if (!sb.given.includes(id)) sb.given.push(id);
  if (sb.given.length >= treasures(W).length) sb.full = true;
  return { given, full: sb.full, moment: sb.full && !sb.fullSeen && robinHome };
}

// The full moment has played (the bag mended, the star given): once per save.
export function sawFull(save) { save.schoolbag.fullSeen = true; }

// Where each of the twelve is now: 'lying' (not found), 'pocket:<friend>', or 'bag'.
export function whereIs(save, id) {
  const sb = save.schoolbag;
  if (sb.given.includes(id)) return 'bag';
  for (const [f, fr] of Object.entries(save.friends || {})) if ((fr.pocket || []).includes(id)) return 'pocket:' + f;
  return sb.found[id] ? 'lost' : 'lying';
}
