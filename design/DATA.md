# A Wander in the Woods: data

Everything the game knows about the Forest is JSON in `game/data/`. The game and the Node tools
(`tools/wander-sim.mjs`, `tools/data-check.mjs`, `tools/models-sync.mjs`) read the same files through the same
pure modules (`world.js`, `layout.js`, `woods.js`, `wander.js`, `grid.js`, `camera-math.js`).

Conventions everywhere:

- **Stage coordinates** are metres on the 3.0 x 2.0 m stage: `x` from -1.5 (West) to +1.5 (East), `z` from -1.0
  (North, the back) to +1.0 (South, the front). `[x, z]` pairs throughout. Heights are `y` up.
- **Map grid** (`grid` on a place) is `[x, y]` with `y` growing North; it is only for adjacency and the paper map.
- **Directions** are `n`, `e`, `s`, `w`. Exits are the 0.6 m gaps in the middle of each edge.
- Ids are kebab-case. Text a player reads is in the data, in Milne's voice.

Run `node tools/data-check.mjs` after any change; it checks everything below that can be checked.

---

## places.json

`{ "places": [id, ...] }` – the 28 path screens, in map order. Each has its own file.

## places/&lt;id&gt;.json – one path screen

| field | what it is |
|---|---|
| `id` | the place id (same as the file name) |
| `name` | the name shown (place name, exit labels, signposts, journal) |
| `longName` | optional fuller name (journal, map) |
| `grid` | `[x, y]` on the map, y North; linked places must be neighbours |
| `homeOf` | friends who live here (`[]` if nobody) |
| `homeEdge` | the edge a friend wanders home by: the third South step out of the woods arrives through it. Must be a woods edge in every variant (or `null` with `confinesHome`) |
| `mood` | a woods mood (see woods.json): the backdrop, far trees and woods next door |
| `backdrop` | the painted backdrop card: `assets/img/backdrop-<backdrop>.jpg` (beech, birch, pine, heath, mossy, bluebell, misty, stream, forest-top, stream-valley). Default: `forest-top` for heath places, `stream-valley` for stream places, else the mood |
| `ground` | `moss`, `sand`, `needles`, `heath` or `bog` (colours in woods.json `grounds`) |
| `streamEdges` | edges the stream runs along (for the sound and the dressing) |
| `edges` | only edges that are not links and not woods: `{ dir: { kind: "blocked", reason, dress? } }`. `reason` is one of woods.json `blockedReasons` (stream, water, bank, rocks, bramble, fence, bigtree, edge, thicket, gap, flood). `dress: false` keeps the edge bare (the place draws its own) |
| `start` | where a friend stands when they start here (their front door, mostly) |
| `stands` | named spots `{ name: [x, z] }`: `door`, tale spots (`upstream-rail`, `stick-pile`, `partner` ...). NPCs and tale triggers use them |
| `burrow` | Rabbit's dig-out point, if any |
| `water` | `[{ poly: [[x,z]...], hole?, flow: [dx,dz], crossing? }]`: water you cannot walk in; `crossing` makes it crossable by friends who can take that crossing (e.g. `stream` for Eeyore) |
| `walls` | `[{ kind, height, poly }]`: banks, rocks, logs (drawn), pits; `invisible: true` blocks without drawing |
| `decks` | bridges: `{ from: [x,z], to: [x,z], height, rails }`; walkers rise onto the deck (an arch up to `height`); rails block the long sides |
| `pieces` | set pieces: `{ model, at, rot (deg), scale, sign?, role?, tilt?, collider?: false }`. `sign` is text painted on the model's `signFace`. `role` names a piece so variants can remove it |
| `spots` | knack spots: `{ id, knack, at, height?, find }` – the find that waits there for that knack |
| `variants` | named states, e.g. `flooded`, `blustery`, `fallen`, `wolery`, `pole`: `{ edges, add (pieces), remove (roles), walls, water, weather, homeOf, homeEdge, confinesHome }`. A variant edge override keeps the link's `to` |
| `arrival` | `{ default: '' }` – reserved for arrival lines |

## links.json

`[{ from: [place, dir], to: [place, dir], kind: "path" | "crossing", crossing? }]` – 33 links. Each is both ways (the
reverse is implied). `crossing` is `stream`, `bank`, `gap`, `thicket` or `flood`; who can take it is in friends.json
`crosses`. Every place edge is a link, a `blocked` edge in the place file, or (by default) **woods**.

## friends.json

- `playable`: the seven friends in the choosing order.
- `friends.<id>` (also `roo`):

| field | what it is |
|---|---|
| `name`, `fullName` | `fullName` for Kanga is "Kanga and Roo" |
| `home` | home place id |
| `model` | model id in models.json |
| `height`, `radius` | metres; `radius` inflates the walk grid |
| `speed` | walking speed m/s. The clip plays at `speed / gaitSpeed` (models.json), never above `maxClipRate` (1.6) |
| `gait` | the everyday clip if not `walk` (Piglet: `run`) |
| `scamper` | Piglet's speed near creatures |
| `flySpeed`, `flyHeight`, `crossesFlying` | Owl: flying speed and height; his crossings only while flying |
| `crosses` | crossing kinds this friend can take |
| `knack` | `{ id, label, labelOff?, labelIn? }`; ids `think`, `squeeze`, `plod`, `fly`, `dig`, `roo`, `bounce` (Roo: `roo-in`) |
| `collects` | `{ name, one, model }` – what their journal collects (12 of) |
| `colour`, `pip`, `footstep` | choosing-card colour, sound names |
| `homeThought` | the thought on arriving home by the third South |
| `firstMorning` | the two thought lines of the first morning |
| `burrows`, `meets`, `stripes` | flavour flags |
| `hide` | model nodes hidden by default (Rabbit `paper`, `pencil` except while `list`) |
| `hasRoo`, `rooNode` | Kanga carries Roo; the pouch node hidden when Roo is out |
| `subOf`, `gapAloneToPathOnly` | Roo is part of Kanga; alone he only goes through a gap crossing to a path screen and back |

- `npcs.robin`: Christopher Robin (`name, model, height, radius, colour, pip, home, stand`).
- `maxClipRate`: 1.6. `airborneLift`: `{ clips: [fall, float, jump], y: 0.015 }` lifts soles in those clips.

## woods.json – the wandering and the woods screens

| field | what it is |
|---|---|
| `pOut` | chance a woods exit (not South, not back) comes out on a path screen, by woods screens walked this outing: `[0.20, 0.40, 0.60, 0.75, 0.90]` (last repeats). `pOutDesign` is the design's first draft; `tuning` says why it changed |
| `southStreakFactor` | `pOut` multiplier while on a South streak |
| `streakForHome` | 3: the third South in a row from the woods comes out at home |
| `weights` | where a path exit arrives: `forward` 3, `forwardExactN` 4, `sideways` 2, `backwards` 1, `departure` 0.6 (multiplier), `forwardAngle` 45°, `sidewaysAngle` 135° |
| `chances` | per new woods screen: `blockedEdge`, `knackSpot`, `find` (then `findOwn` own vs curiosity), `friendMet`, `wonder` |
| `blockedReasons`, `streamBlockedReasons` | what a blocked woods edge may be |
| `caps` | trees ≤ 8 in ≤ 3 kinds, undergrowth ≤ 24 in ≤ 3 kinds, ground cover 150–200 in ≤ 3 kinds |
| `spotKinds` | `{ kind: { friends, knacks } }` – woods knack spots (bank, gap, brook, thicket, burrow, smackerel) |
| `wonders` | rare sights (robin, toadstool-ring, butterflies, rainbow, fireflies, woozle, heffalump) |
| `moods.<id>` | beech, birch, pine, heath, mossy, bluebell, misty, stream: `backdrop`, `name`, `ground`, `groundEdge`, `trees`, `undergrowth`, `groundCover`, `ambience`, `music`, `sky`, `names` (woods screen names), `misty?`, `stream?` |
| `grounds`, `pathColour` | ground colours |

The rules (`wander.js`): a visit has a seed; a woods screen, once made, stays the same for the visit. Leaving a woods
screen by the way you came goes back. South from a path screen's woods edge, or from the woods, adds to the South
streak; the third in a row arrives through your home's `homeEdge`. Otherwise each woods exit comes out on a path
screen with chance `pOut[n]`, choosing a place by the arrival weights (widening if nothing fits).

## tales.json

- `orders.<friend>`: the tale ids in the order that friend meets them. `conflictOrder`: who wins a shared tale.
- `tales.<id>`:

| field | what it is |
|---|---|
| `title`, `for` (`"all"` or friend ids), `place` | |
| `leadIn.<friend>` / `leadIn.default` | `{ by, line }`: who comes to your door on a morning, and what they say; `{you}` is filled in |
| `offer` | the thought when you arrive before the lead-in: a string, or `{ default, <friend>: line or null }` like `leadIn`; a default that names the friend playing is skipped (it would be about themself); it comes after the place's arrival thought |
| `partner` | `{ rule: "leadInGiver", fallback: [...], alone }`: who plays it with you |
| `cast` | `{ role: { at: place, stand } }`: where the tale puts people (role `partner` means the partner) |
| `steps` | `[{ id, trigger, say?, actions?, next? }]`. `trigger`: `{ type: "enter", place }` or `{ type: "do", place, spot (a stand), carry? }`. `say`: `[{ who ("@partner", "@you" or an id), line }]`. `actions`: `{ give }`, `{ take }`, `{ stage }` (a staged moment, by name), `{ count: "poohsticks.played" }`, `{ countIfWon }`, `{ done: true }` |
| `variants.<friend>.replace.<stepId>` | a friend's own version of a step (Eeyore floats down the stream himself) |
| `stub` | lead-in only, not playable yet (tales 10 and 16) |
| `insteadOf`, `bonus` (Change 1) | 3S stands in for 3 in the order; in a save where 3 is started it stays, and 3S follows it as a bonus once 3 is done (`resolvedOrder()` in tales.js, used by every reader) |
| `needsDone` (Change 1) | tale ids that must be done before this one opens or is offered |
| `weather` (Change 1) | `{ kind: "snow", cards: { <friend>: [beats] } }`: a weather tale; opening it turns the snow on (`until: "tale"`), and done it lasts to the next morning; never two at once |
| `snowUntil`, `nextOnMorning` (17) | the snow stays on until that tale is done; the next tale waits for a fresh morning |
| `ifStarted` (17) | `{ <tale>: { place, snowUntil, replace } }`: the older version when that tale is already under way |
| step `trigger.type: "talks"` + `trails` | talk to `n` of `npcs`; `trails` draws each one's footprints from where you are |
| step `follow` / `within` / `stand` | a friend follows you while the step is open, only on that place, and stands there |
| `variants.<friend>.steps` | a friend's own list of steps (Piglet's 3S) |

Also (Change 1): `toys[]` gain `npc` (a friend's snowy moment, once a day, while they're there) and
`when.weather`/`when.notDone`; `props[]` gain `when.weather` and `when.schoolbagFull`; stages gain the ops `prints`
(`ring` or `line`), `puff`, `music`, `hidePiece` and `treasureRow`, `emit` (an event for the game), and the stage
field `dur`.

## weather.json (Change 1)

`snow`: the snowy day. `cards` (morning, again, still, melt), `rhythm` (`every` 5 mornings, `skipWhile` tales),
`light` per time of day (key, fill, rim, exposure), `sky`, `arrow` (exit arrows' red-ochre), `dust` (the shader
dusting: model `kinds`, `far`, `threshold`, colour, edge), `ground` (snow, lip, trodden colours; how much shows
under trees, on paths, by water), `attach` (the snow clump: model and which friend's node), `backdrops` (summer card
to winter card), `swap` (model to its snowy one), `tint`, `cover` (ground cover dropped, thinned, drifts added),
`flakes` (count desktop/phone/reduced motion), `prints` (cap 260 a screen, merge distance, colours), `breath`, `ice`,
`wonders.off` and `life.off` (summer wonders and life left out), `music` (paths, woods, fire), `ambience` (summer
loop to snowy loop; every summer one is listed) and `ambienceGain`, `flump` (one-shots every 18 to 40 s),
`footsteps` (the crunch: files, dB, rate per walker), `npcs` (each friend's snowy stand, clip, shown parts).
## talk.json

- `lines`: `[{ speaker (id or "*"), you?, when?: { time: morning|day|evening }, line }]`. The most particular match
  wins (speaker, then `you`); matching lines take turns.
- `thoughts`: fixed thoughts (`evening`, `lostHint`, `nothingOpen`, `restForWeather`, `rooNoMama`, `rooHopIn`,
  `rooWait`, `cantCross`; Change 1: `weatherWaits`, `restTonight`, `treasureFirst`, `treasureAway`, `schoolbagNext`,
  `schoolbagWoods`, `tooThin`).
- Change 1: `when` gains `weather` ("snow" or "none"), `again` (a rhythm snow, not a tale's) and `schoolbag`
  (none, found, some, full); `arrivalsSnow.<place>` (the first time there in snow); `heffalump` (his woods lines,
  in turn).

## finds.json

`finds`: the hand-placed finds: `{ id, friend, kind (own|curiosity), model, place, at, height?, spot, needs, name,
line, label?, text?, verdict?, variant? }`. `needs` is the knack that reaches it (`think` reveals it, `fly` must be
flying, `roo` must be Roo, `squeeze`/`plod`/`dig`/`bounce` fetch it from the spot). Milestone 1 has the seven
first-morning finds.

Change 1: Christopher Robin's twelve things are finds with `friend: "all"`, `kind: "treasure"`, a found `line` (a
thought) and his `given` line; nine have a `place` and `at` (reachable on foot by all seven and Roo in every
variant: data-check), three have `woods: true` and turn up through `woodsTreasure()` in woods.js (top, handkerchief,
copy-book, in that order, on a woods screen's find roll once N >= 2, chance 0.5). They never count towards a
friend's own finds.

## curiosities.json

`curiosities`: the 20 things anyone can come across in the woods: `{ id, name, model, line }`.

## camera.json

- `play`: `fov` 30, `pitch` 28° (allowed `pitchRange`), `target` the look-at, `width` 3.4 m filled across, `height`
  1.5 m kept in view on tall screens, `follow` ±0.10 m, `followTime` 0.4 s.
- `tale`: the lower, closer tale shot. `title`: the title diorama shot.
- `lens`: `blur` (desktop), `blurPhone`, `blurStill` (menus), `band` (in-focus depth), `vignette`, `grain` 0.015.
- `check`: the screen sizes and limits data-check holds every exit marker to (±0.88 of the screen).
- `stage`: stage size, cell, exit width, how near an exit its label shows.

## models.json

`models.<id>`: `{ file, kind (puppet|creature|house|set|tree|far-tree|ground-cover|undergrowth|find), height,
status (ready|standin), triangles, primitives, bytes, still, castsShadow?, castsShadowPhone, standIn { shape, colour,
... }, collider { type: circle, r } | { type: box, boxes: [{ x, z, w, d }] } | null, signFace { at, size, facing }, clips, gaitSpeed { clip: m/s }, nodes,
show (finds drawn at least 0.15 m), notes }`. `tools/models-sync.mjs` fills the GLB facts from
`.gamegen/models-meta/*.json` and the files; a model that is missing or fails to load is drawn as its `standIn`.

## The save (localStorage `waw.v1`)

`{ v, last (friend), settings { music, sounds, mute, vibration, textSize (normal, large, larger), reduceMotion }, friends.<id> { started, day, finds [ids],
woodsFinds, curiosities [ids], tales { id: { state open|done, step, by } }, current, flags, variants { place:
variant }, home, visited [places], stopped { place }, bag [items], poohsticks { played, won } } }`. Written on every
change.

Change 1 (the version stays 1; `loadSave()` fills what's missing, for every friend): top level `schoolbag { found
{ id: friend }, given [ids], full, fullSeen, where { id: place or "woods" } }`; per friend `pocket [ids]`, `weather
{ kind, until (tale|morning), tale, day } | null`, `snowDays { from, morning, melt, last, toys } | null`,
`arrivedSnow [places]` and `restDay`. Footprints are not saved (they live in the visit).
