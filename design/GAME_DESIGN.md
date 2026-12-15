# A Wander in the Woods

*Choose a friend, step out of your front door, and see what the Forest has to show you.*

## Pitch

You choose one of the friends from Milne's two Pooh books and wander the Forest as them, one little clay diorama at a time: Pooh's house, Piglet's beech tree, Owl's Chestnuts, Eeyore's Gloomy Place, Poohsticks Bridge, the Six Pine Trees and the Enchanted Place at the top of the Forest. Between the paths lie the woods, made fresh each visit, where you can get gloriously lost and always find your way home: three steps South and you're back at your own front door. Each friend moves in their own way, loves finding their own things, and takes part in the books' small adventures (Poohsticks, a Heffalump Trap, Woozle tracks, Eeyore's tail, a house for Eeyore, the flood, Tigger and Roo up a tree), each from their own side, and has a tale or two of their own. Nobody is hurt and nothing is failed: there is only finding.

## Settings

- Platform: both (desktop with keyboard, mouse or controller; phones and tablets with touch, landscape)
- Target: web (plain HTML and JavaScript ES modules, three.js r186 from claygen's kit, no build step)
- Stop-motion: yes. 3D: yes. Every model is a claygen clay model; the world is built in code from them plus clay shapes.
- Scope: **large**. Seven friends, 28 path places "and so on", the book adventures plus each friend's own tales, a generated forest, per-friend collections and a journal: a few hours, played in many short sittings.
- Kinds: adventure (exploration, with gentle puzzles)
- Budget: $50 for generated art and audio (up to $5 of it for mock pictures on the shared design page)
- Tools available: claygen (every model, icons via `claygen sprites`, free), imagegen2 (concept pictures), nanogen (painted backdrops, journal paper), audiogen (ElevenLabs Creator: music, ambience, effects), playwright-cli, ffmpeg, Pillow
- Gamepad: yes. Feedback: on ("Report a bug"; shortcut Ctrl+Shift+F).
- Credit: Rich Conlan
- Decisions made on the player's behalf:
  - **Name:** *A Wander in the Woods* (the person chose it). Inside the game the Wood is "the Hundred Acre Wood" and the whole place "the Forest", as in the books. The credits say "after *Winnie-the-Pooh* (1926) and *The House at Pooh Corner* (1928) by A. A. Milne, with drawings by E. H. Shepard". No film studio is mentioned anywhere, in the game or its files.
  - **The cast is the clay cast from *An Expotition to the North Pole*** (the person's earlier game), re-checked in 3D from every side, re-dressed where it strays from Shepard (Christopher Robin, the Heffalump, the Woozle, Tigger: see the asset list) and given the new clips this game needs.
  - **Kanga and Roo are one choice:** you play Kanga with Roo in her pouch; Roo hops out to explore small places, and can go through a hedge gap on his own (see "Roo on his own").
  - **Tigger lives at Kanga's house**, as in *The House at Pooh Corner*, so his home is theirs.
  - **Each friend has their own Forest.** Every friend has their own save: their finds, their tales and the state of the Forest as it is in their story (where Eeyore's house stands, whether Owl lives at the Wolery). A tale is played once by each friend it's for, from their own side.
  - **No spoken voices.** Speech bubbles, each speaker with a soft instrument "pip" of their own.
  - **A day goes by.** A visit starts in the morning and turns gently to evening as you wander; going to bed at home brings the next morning. Nothing is ever missed by it. Two tales begin with the weather on a morning (rain, a Blusterous wind).
  - **Quotations:** a few short lines from the books (public domain in the US); most lines are new, in Milne's voice.
  - **"And so on"** places added from the books: Christopher Robin's house, the bee tree, the sandy pit, Pooh Corner and its little pine wood, the gorse-bush, the North Pole by the stream, Big Stones and Rocks, Rabbit's Friends-and-Relations, Galleons Lap (the Enchanted Place), the Wolery. **New places in their spirit:** the Tall Pine, the Little Island, the Thistle Field, the Bramble Hollow.
  - **Lettering:** IM Fell English for place names and tale titles; Patrick Hand for speech, signs and UI (it was the person's choice in their earlier Pooh game). Both OFL and bundled.

## The player's fantasy

Being one of the friends on a long, lovely, aimless day: pottering out of your own front door, calling on friends, poking about in the bracken, getting a little bit lost and finding your way home, with the funny small adventures of the books happening to *you*.

## Core loop

- **10 seconds:** walk through a little clay diorama, find something (a honey pot behind a stump, a robin, a notice on a tree), talk to a friend, use your knack (Owl lifts off, Tigger bounces up a bank, Roo hops out).
- **A few minutes:** pick an exit, follow a path to a place you know or step off into the woods. In the woods each screen is new and lovely, and about one in four has a knack spot made for you; sooner or later the path finds you again, or three South steps take you home. A tale moves on a step.
- **A sitting (10 to 30 minutes):** finish a tale or two, fill a row of your journal, maybe go home to bed.
- **Long term:** seven friends, each with their own twelve finds, eleven to thirteen tales and their own way through the Forest; the Enchanted Place waits at the top of the Forest for each friend who has done all their tales.
- **The one thing it lives or dies by:** walking around the dioramas has to feel lovely, and wandering has to feel like an adventure, not a maze. A screen is always worth looking at, you always know where your next tale is, and you're never lost for long.

## The first morning

Each friend's first visit opens the same way, so the first minute has a hook:

1. The friend steps out of their front door; a two-line thought ("It was a fine morning, and Pooh thought he would see what was about. There was a smell of honey somewhere.").
2. A find is in sight on the home screen that needs the knack, and the Knack button pulses once: Pooh **Thinks** and a honey pot shows in a hollow stump; Piglet **Squeezes** under a low root for a haycorn; Eeyore **Plods** through a gorse clump to a thistle; Owl **Flies** up to a letter on a branch; Rabbit **Digs** under a little bank to a carrot; Roo **hops out** to fetch a feather from under Kanga's bench; Tigger **Bounces** up the bank for a beech nut. The find flies into the journal icon.
3. The first tale's lead-in is waiting: a friend at the door or a notice on it, naming the place (Pooh: Piglet at the door, "Poohsticks, Pooh? At the bridge. It's South, and then South, and then East."). The exit markers show the way.

## The world

### Screens and the stage

- Every screen is a **diorama stage 3.0 m wide (x, east) by 2.0 m deep (z, south)**, with the friends at their real toy heights (Pooh 0.35 m). North is always up the screen (away from the camera), south towards it, east right, west left.
- Its four edges are **exits**. Each edge holds one of:
  - **path**: an explicit link to another path screen (a trodden path and, once that place is known, a small wooden signpost with its name);
  - **woods**: no link, so it leads into the generated woods (a gap between trees, no path);
  - **blocked**, with its reason drawn along the edge: `stream` (too wide here), `bank` (too steep), `bigtree` (a great trunk and roots), `fence` (a fence, no gap), `water` (deep), `rocks` (high grey rocks), `bramble` (a wall of brambles and tall thistles), `edge` (the end of the Forest, a view). Nobody passes.
  - **crossing**: blocked for most, open to some friends by their knack: `stream` (Owl, Eeyore), `bank` (Tigger, Kanga, Owl), `gap` (Piglet, Rabbit; Roo on his own only where it leads to a path screen), `thicket` (Eeyore, Owl: gorse and thistles), `flood` (Owl only; tale 7's floodwater). A crossing leads to a path screen.
- An exit sits at the middle of its edge, 0.6 m wide; the rest of the edge is dressed with trees, bushes, banks or water. **Exit markers:** every open exit (path, woods, or a crossing this friend can take) has a small wordless paper arrow on a peg just inside it, pointing out. When the friend is within 0.5 m of an open exit, a cream-paper label (HTML, Patrick Hand, at least 11 CSS px cap height at 844×390) shows where it goes: the place name once known, otherwise "Into the woods" or "Somewhere new". The camera frames the whole stage, so all four exits are always on screen (checked: "Camera and the look").
- A crossing glints softly; when a friend who can cross is near it, the prompt shows ("Fly over").
- **Walking surfaces:** each screen has one walk grid (5 cm cells, 60 × 40) built from the place data (water, bank and wall polygons; the bridge deck as a ramped height strip along its span, its rails as walls; an island's outline) and the models' colliders from models.json, inflated by the friend's radius. It drives tap-to-walk (A* on the grid, smoothed), the woods scatter check (reseed if any exit, find, spot or NPC stand is unreachable from every entrance), data-check, and Owl's landing (the nearest walkable cell below him; flying, he uses a looser grid blocked only by things over 0.15 m). **Knack spots are short staged moves** that start and end on the ground (Tigger bounces up the bank, grabs the find, lands back; Eeyore wades to the stone island and back), never a second walkable level.
- **South-edge dressing stays low** (≤ 0.15 m: heather, stones, low ferns) so the friend and the south exit are never hidden. Anything taller that comes between the camera and the friend fades to 30% while it does.

### The path screens (the first set: 28)

Grid positions are (x east, y north), used for the journal map and for choosing where the woods lead out. Each place's file says its light, ground, set pieces, finds, friends, exits, stream edges (for the map), knack spots and variants.

| # | Id | Place | Grid | Home of | What's there |
|---|---|---|---|---|---|
| 1 | enchanted-place | Galleons Lap, the Enchanted Place at the top of the Forest | (3,7) | | A ring of trees, heather, a view over the whole Forest. North edge: `edge`. The finale. |
| 2 | six-pines | The Six Pine Trees | (3,6) | | Six tall pines in a ring, sandy ground. |
| 3 | heffalump-trap | The Heffalump Trap | (2,6) | | A Very Deep Pit near the pines, covered with sticks. West edge: crossing `bank` to Big Stones and Rocks. |
| 4 | big-stones | Big Stones and Rocks | (1,6) | | High grey rocks and heather; only Tigger, Kanga and Owl get up here. Other edges `rocks`. |
| 5 | tall-pine | The Tall Pine *(new)* | (4,6) | | A very tall pine with low branches: Tigger and Roo's tree. |
| 6 | north-pole | The North Pole | (5,6) | | The stream bank where the Expotition found the North Pole: the pole and its sign (after tale 12). East: `stream`. |
| 7 | owls-house | The Chestnuts (Owl's house) | (0,5) | Owl | Owl's house in a chestnut tree, the owl-door (door, knocker, bell-pull), notices. The bell-pull is Eeyore's tail until tale 4 (4E) is done in this Forest, then a plain rope. Home edge: north. |
| 8 | hundred-acre-wood | The Hundred Acre Wood | (1,5) | (Owl, after tale 14) | Tall beeches and dappled light; Owl's notices on the trunks; an empty beech that becomes the Wolery. Home edge (as the Wolery): south. |
| 9 | bee-tree | The Bee Tree | (2,5) | | A great oak with a full leafy crown and a dark hole high in its trunk (about 0.8 m), bees circling it; a gorse-bush at its foot. |
| 10 | christopher-robins | Christopher Robin's house | (3,5) | | A green door in a tree, a little garden with a fence and gate, a notice "GON OUT / BACKSON / BISY / BACKSON". |
| 11 | rabbits-house | Rabbit's house | (4,5) | Rabbit | A round hole in a sandy bank, a vegetable patch, a burrow. Home edge: north. |
| 12 | stream-head | Up the stream | (5,5) | | The stream begins to get wide; stepping stones (for show). East: `stream`. |
| 13 | spinney | The Larch Spinney | (0,4) | | A small round spinney of larches with a path all round it and four little larch stumps on the ring: Woozle tracks. South: crossing `gap` to the Bramble Hollow. |
| 14 | piglets-house | Piglet's house | (1,4) | Piglet | A beech tree with a little door and the board TRESPASSERS W; a little table by the door; a low root arch. Home edge: north. |
| 15 | pooh-house | Pooh's house | (2,4) | Pooh | A tree with a door, MR SANDERS over it, a small brass bell and a knocker, honey pots by the step, the larder. Home edge: east. |
| 16 | sandy-pit | The Sandy Pit | (3,4) | | A sandy pit among birches, where Roo plays; a burrow (Rabbit's tunnels). |
| 17 | kangas-house | Kanga's house | (4,4) | Kanga and Roo, Tigger | A snug house in a sandy bank, a washing line, a cupboard by the door, a bench, a tin bath, Roo's box. Home edge: north. |
| 18 | stream-bend | The Stream Bend | (5,4) | | A deep pool in the stream. East: crossing `stream` to the Little Island. |
| 19 | the-island | The Little Island *(new)* | (6,4) | | A tiny island in the stream with a willow; only Owl and Eeyore get here. Other edges `water`. |
| 20 | bramble-hollow | The Bramble Hollow *(new)* | (0,3) | | A hidden dell under brambles; only Piglet, Roo and Rabbit fit in. A burrow. Other edges `bramble`. |
| 21 | floody-place | The Floody Place | (1,3) | | Low ground where the water stands after rain; reeds, a flat stone (the launch spot in tale 7). |
| 22 | pooh-corner | Pooh Corner | (2,3) | | A sheltered corner of the Forest by the little pine wood; the build spot for Eeyore's house. |
| 23 | gorse-bush | The Gorse-Bush | (3,3) | | A big golden gorse-bush on open heath. South edge: woods. |
| 24 | relations | Rabbit's Friends-and-Relations | (4,3) | | A bank full of small burrows and doorways. A burrow. |
| 25 | pine-wood | The Little Pine Wood | (2,2) | | Pines on a slope, and (at first) a heap of sticks: Eeyore's house. |
| 26 | poohsticks-bridge | Poohsticks Bridge | (3,2) | | A wooden bridge over the stream, which flows from north to south under it. East and west are the bridge's two ends; north and south: `water`. |
| 27 | gloomy-place | Eeyore's Gloomy Place | (4,2) | Eeyore | Rather Boggy and Sad: rushes, thistles, a puddle. East: crossing `thicket` to the Thistle Field. Home edge: south. |
| 28 | thistle-field | The Thistle Field *(new)* | (5,2) | | Thistles as far as the eye can see; only Eeyore and Owl get through. Other edges `bramble`. |

**Explicit links** (each one both ways; edges not listed are woods unless the place says `blocked`):

enchanted-place S–N six-pines · six-pines W–E heffalump-trap · six-pines E–W tall-pine · six-pines S–N christopher-robins · tall-pine E–W north-pole · north-pole S–N stream-head · stream-head S–N stream-bend · stream-head W–E rabbits-house · heffalump-trap W–E big-stones (crossing `bank`) · heffalump-trap S–N bee-tree · bee-tree S–N pooh-house · bee-tree W–E hundred-acre-wood · bee-tree E–W christopher-robins · hundred-acre-wood W–E owls-house · owls-house S–N spinney · spinney E–W piglets-house · spinney S–N bramble-hollow (crossing `gap`) · piglets-house E–W pooh-house · piglets-house S–N floody-place · pooh-house S–N pooh-corner · christopher-robins E–W rabbits-house · christopher-robins S–N sandy-pit · sandy-pit E–W kangas-house · kangas-house E–W stream-bend · kangas-house S–N relations · stream-bend E–W the-island (crossing `stream`) · floody-place E–W pooh-corner · pooh-corner S–N pine-wood · pooh-corner E–W gorse-bush · pine-wood E–W poohsticks-bridge · poohsticks-bridge E–W gloomy-place · relations S–N gloomy-place · gloomy-place E–W thistle-field (crossing `thicket`).

That is 33 links. Most places have at least one woods edge, so the woods are always one step away. Each home place names its **home edge** (in the table): a `woods` edge in every variant its friend can be away from home in, where going home arrives. **Crossing-only places** (big-stones, the-island, bramble-hollow, thistle-field) have every other edge blocked, so the woods never lead into them.

**Place variants** (a place's data can hold variants; the save records which is current per friend; exits, finds and spots are checked in the current variant):

| Place | Variant | When |
|---|---|---|
| piglets-house | `flooded`: the beech on a little island, all four edges `flood` | tale 7, until the rescue |
| pooh-house, spinney, floody-place | `flooded`: their edge towards Piglet's becomes `flood`; rain and puddles | tale 7, until the rescue |
| owls-house | `blustery` (wind, leaves), then `fallen` (the chestnut lies on its side, a big log to walk round; finds stay) | tale 14 |
| hundred-acre-wood | `wolery`: the empty beech has the owl-door and a board THE WOLERY | after tale 14 (Owl's home moves here in that Forest) |
| pine-wood / pooh-corner | `no-house` / `eeyore-house` | after tale 6 |
| north-pole | `pole` (the pole and its sign stand) | after tale 12 |

**Rabbit's burrows:** rabbits-house, sandy-pit, relations and bramble-hollow each have a burrow hole. Rabbit (only) can dive into one and choose which burrow to come out of (a little ring of the places he knows). Burrows are not exits: they don't count as path steps and reset the South streak.

### Roo on his own

- At a `gap` crossing that leads to a path screen (in the first set, only spinney → bramble-hollow), Kanga's Knack lets Roo hop out; walking Roo through the gap takes **Roo alone** to the far screen. Kanga waits at the gap on her side ("Don't be long, dear").
- On the far screen you play Roo. His only open exit is the gap he came through; the other edges show no marker, and walking at one, Roo stops: "Not without Mama." Walking back through the gap, or pressing Knack (Roo bounces back to her), rejoins Kanga and Roo hops in.
- Roo never takes a gap that leads into the woods, and never goes into the woods alone. On any other screen, Roo out works as before: leaving by any edge as Roo, he hops back in first ("In you get, dear").
- Saving while Roo is away resumes on Kanga's screen with Roo in the pouch.
- **Parking Roo (tale steps):** a tale step can park Roo (tales 8, 12, 16): his hop-out is staged, he becomes a tale NPC at that spot, control stays on Kanga, and the pouch shows empty (or Piglet's ears, in tale 16). Knack then only peeks in the pouch. The step that ends it brings him back in. Saving while he's parked resumes at that step with Roo parked.

### The woods (generated)

- **Taking a woods edge** from a path screen puts you on a woods screen. You've "left the paths" at that path screen (the **departure**), and the count **N** of woods screens crossed starts at 1. Each woods screen remembers its departure and its N; entering one sets yours to its.
- **Each woods screen** is built from a seed (the visit's seed, the departure, and the chain of exits taken), from one of eight **woods moods**: beech glade, birch and bracken, pine needles, heather and open sky, mossy stones and ferns, bluebell dell, misty hollow, stream-side alders. Each mood has its own ground colour, light, two or three tree kinds, undergrowth, an ambience and a pool of names ("A Bracken-y Sort of Place", "Somewhere Among the Beeches", "Where the Mist Was"). Props are placed by a blue-noise scatter that keeps a clear walking area and the four exits open, within the caps in the tech plan.
- **Blocked woods edges:** about one woods screen in four has one edge blocked (a `bigtree`, a `bank`, or a `stream` in stream-side moods), never the edge you came in by, and never the south edge (South must always work).
- **Knack spots:** about one woods screen in four has a spot made for the playing friend's knack, with a find (their own thing, or a Curiosity): a low bank with something on top (Tigger, Kanga, Owl), a hedge gap with something behind (Piglet, Roo, Rabbit), a shallow brook with a stone island (Eeyore wades, Owl flies), a gorse thicket with something in the middle (Eeyore, Owl), a burrow (Rabbit: it pops out at any burrow he knows, which counts as coming back to the paths), and, for Pooh only, a **smackerel spot**: a hollow log or stump that shows its honey pot only after he Thinks ("There's a smell of honey somewhere about"). Spots are within the screen, never an exit.
- **Small things to find:** each woods screen has a 40% chance of one find (as well as any knack spot's): 55% of those are the friend's own thing, 45% a **Woods Curiosity**. About one woods screen in eight has a **friend met by chance** (only a friend the placement rule leaves at home), with a wandering line. About one in twelve has a **little wonder** (a robin who follows you to the edge of the screen, a ring of toadstools, butterflies, a rainbow after rain, fireflies in the evening, the Woozle glimpsed between the trees, the gentle Heffalump far off).
- **Same visit, same woods:** every woods screen made in a visit is kept (by its seed and exit links) until the game is closed or the friend changes. Walking back the way you came always returns to the screen you came from; an exit once resolved always goes to the same place (except the third step of a South streak, which goes home). A new visit grows new woods.

### Getting lost and found (the rules)

**The South streak** counts South steps in a row of these kinds: any exit taken from a woods screen (resolved or not, the way back included), and a path screen's `woods` edge taken South. Any other step (another direction, a path link, a crossing, a burrow, a staged move) sets it to 0. A small paper compass in the HUD shows the streak as dots on its S.

When you take an exit from a woods screen (or a woods edge from a path screen):

1. **Going home.** If it's the third step of the South streak, it leads **home**, whatever the exit would otherwise do: to your friend's current home screen, arriving by its **home edge** (Pooh east, Piglet north, Eeyore south, Owl north at the Chestnuts and south at the Wolery, Rabbit north, Kanga, Roo and Tigger north). Walking back out through it is a fresh step into the woods from home. A soft chime, a golden glint, and a thought: "Pooh thought of his honey pots, and his feet took him home." (Each friend has their own: Piglet of his haycorns, Eeyore "of nothing in particular, and there it was", and so on.) Home always wins. The streak and N reset; the exit keeps its old result for any later step that isn't a third South.
2. **Already resolved:** it goes where it went before (so the way back is always the way back).
3. **Back on the paths** (an unresolved exit from a woods screen): with chance **p(N)**: N = 1: 0.30, 2: 0.45, 3: 0.60, 4: 0.75, 5 or more: 0.90. On a **South** exit while the streak is 1 or 2, use **p(N) × 0.4**, so going South three times nearly always shows its moment. If it fires, you come out on a **path screen within N link-steps of the departure** (shortest path along the links this friend can use, in each place's current variant), and:
   - you arrive on the side opposite the exit you took, which must be a **`woods` edge** of that place in its current variant (never a path link, a crossing or a blocked side). Walking back through that edge returns to the woods screen you came from;
   - **weights:** let **d** be the net direction of your woods steps since the departure (the sum of the steps; if that's zero, the last exit). For each candidate, compare its grid offset from the departure with d: **forward** (within 45°): 3, or **4 if it's exactly N steps away**; **sideways**: 2; **backwards**: 1; **the departure itself**: 1. Pick by weight from the visit's random stream;
   - if no candidate fits (rare), widen to N + 1, then N + 2, ... until one does.
   A walking-out moment: the path appears under your feet and the place name shows ("Oh! The Six Pine Trees.").
4. **Otherwise** it leads to a new woods screen, and N goes up by one.

**Tuning targets** for `tools/wander-sim.mjs` (10,000 random wanders per friend and per flood state, exits chosen at random among the open ones):

| Measure | Target |
|---|---|
| Mean woods screens before you're out (paths or home) | 2.2 to 2.8 |
| 95th percentile | ≤ 5 |
| Path arrivals at the departure itself | ≤ 15% |
| "Go South three times" from a woods screen (streak 0) that end at home | ≥ 60% (the rest found the paths first) |
| The same, starting with a path screen's south woods edge | ≥ 80% |
| Third South step of a streak goes home | 100%, including the scripted walk path → N → N → S → S → S |
| Every arrival within N steps (or the logged widening), through a `woods` edge of the current variant | 100% |

The journal's first page (Pooh's thought) tells new players: "If you're ever lost, go South three times, thinking of home."

### Day and weather

- **Light per place** (claygen presets): `morning` for the first 8 screens of a visit, then the `studio` preset (midday) to 20, `golden` to 32, then evening (`golden` dimmed and warm, with fireflies and the first star). At evening a thought suggests going home. Evening never forces anything.
- **Bed:** at home, Do at your door: "Have a rest" (after the first 8 screens, or from the first screen whenever a weather tale is next) or "Go to bed" (evening) ends the day with a little card ("And so to bed.", a soft sleepy sound) and the next morning begins at home.
- **Mornings bring lead-ins and weather.** Rain comes only for tale 7, a Blusterous wind only for tale 14, each on a morning at home (below). Whenever one of them is next, the where-next thought and the journal say so: "Perhaps I'll go home and have a rest, and see what the morning brings." Misty woods moods are always misty; the Floody Place always has puddles.

## The friends

Every friend walks with the stick (or keys, or a tap), does things with **Do** (✕ / Space or E: talk, pick up, use, read), and has a **Knack** (□ / Q, K or X). The Knack acts on a **short press** (released within 0.5 s). **Holding Knack 1 s** instead shows the friend's **"where next" thought** (below). The knack always does something visible, anywhere (no dead button), and does its special job at crossings and spots. Every knack tap also makes the friend glance at the nearest unfound find on the screen (a head turn); Rabbit's also twitches towards the nearest Relation.

| Friend | Home | Speed (m/s) | How they move | Knack (anywhere / at a special place) | Crosses | Collects (12 placed) |
|---|---|---|---|---|---|---|
| **Pooh** | Pooh's house | 0.45 | A steady trundle; hums little hums when he walks a while (a hum bubble, "Tiddely pom"). | **Think:** he sits and taps his head; a thought points to the nearest thing still to find on this screen, and shows any smackerel spot (three of his twelve honey pots are hidden until thought of). At the bee tree with the balloon: **float** up to the bees. | – (the everybear: he goes where the paths go) | Honey pots |
| **Piglet** | Piglet's house | 0.45 (his `run` scamper is his everyday gait; 0.48 when a creature is near) | Small and quick, a nervous little scamper. | **Squeeze:** he crouches small and darts forward; at a `gap` or a low root he squeezes through. | gap | Haycorns |
| **Eeyore** | the Gloomy Place | 0.42 | A slow, unbothered plod; his tail swishes. | **Plod on regardless:** he lowers his head and pushes on; at a `stream` he wades across ("Wet. Thought so."), at a `thicket` he pushes through, nibbling. | stream, thicket | Thistles |
| **Owl** | The Chestnuts (the Wolery after tale 14) | 0.24 waddling, 0.85 flying (he flies to go far) | Waddles on the ground; flies. | **Fly:** press to lift off and fly at 0.18 m (flap, glide), over low things (≤ 0.15 m), so he stays in the frame; press again to land. Flying off through a `stream`, `bank`, `thicket` or `flood` edge crosses it. | stream, bank, thicket, flood | Letters (notices and notes) |
| **Rabbit** | Rabbit's house | 0.75 | Fast, busy hops. | **Dig:** a quick busy dash; at a burrow he dives in (and chooses where to pop out); at a `gap` he digs under. | gap, burrows | Carrots; and he meets his **Relations** (8) |
| **Kanga and Roo** | Kanga's house | 0.65 (Roo 0.55) | Kanga bounds in big soft hops; Roo is tiny and bouncy. | **Roo, hop out / hop in:** Roo hops out and you play Roo; press again (or walk Roo back to Kanga) to hop back in. Kanga herself bounds up a `bank`. Roo can go through a `gap` alone (see "Roo on his own"). | bank (Kanga), gap (Roo, to path screens) | **Roo's Interesting Things** |
| **Tigger** | Kanga's house | 0.60 | Bouncing everywhere. | **Bounce:** a big bounce (0.22 m up, kept inside the frame); bounce at a `bank` to go up it; at the Tall Pine he bounces up the tree (tale 8). | bank | **Things to Try** |

**"Where next" thought** (hold Knack 1 s, or the hint on the journal's Tales page): names the next step of your **current tale**, its place, and the first step of the way from here ("Eeyore's Gloomy Place. That's East from the bridge, I think."). If the step is waiting, it says what for ("Christopher Robin is at the Tall Pine just now."). In the woods it adds "...and if I'm lost, South three times." With no tale open: the next lead-in's place, or, if that's a weather tale, "Perhaps I'll go home and have a rest..."; with nothing left, the nearest place not yet visited. **It comes by itself** after about 40 s on one screen, or 6 screens, without tale progress (never over a bubble or a staged moment); the first time, a small held-button icon shows with it.

**Speech-bubble pips** (10, tuned to one key, below): Pooh a soft bassoon, Piglet a tiny piccolo, Eeyore a low tuba, Owl a wooden flute with a little trill, Rabbit a quick clarinet, Kanga a warm French horn, Roo a toy whistle, Tigger a springy xylophone, Christopher Robin a recorder, and one tiny shared pip (a music-box tink) for the Relations and other small creatures.

**Movement feel:** acceleration 0.15 s to full speed, gentle turn (the puppet faces where it walks, turning on stop-motion frames). Walk clips step by distance (one cycle per stride) so feet don't slide; on twos. **Each gait's playback rate is speed ÷ the clip's natural speed (in models.json, measured on the GLB), never above 1.6×** (faster reads as a shuffle at 12 fps); a friend whose walk is too slow for a pleasant pace uses a quicker gait (Piglet's scamper) as the everyday one. Speeds above were set from the measured natural speeds (Pooh walk 0.30, Piglet run 0.30, Eeyore walk 0.29, Owl walk 0.15 m/s); Rabbit walk (busy hop) 0.55, Kanga walk (bound) 0.52, Roo walk 0.38, Tigger walk 0.39 m/s (his run, 1.62, is only for a burst of bounding), so Rabbit 0.75, Kanga 0.65 and Roo 0.55 stay, and Tigger is 0.60. Colliders: a circle per friend (Piglet 0.06 m, Roo 0.05, Pooh 0.10, Owl 0.09, Rabbit 0.09, Tigger 0.10, Kanga 0.12, Eeyore 0.14), a circle or capsule per prop (from models.json); walls of water and banks are polygons in the place data. Friends slide along obstacles (never stuck on a corner). Creatures and other friends are soft: they nudge, never block an exit.

### What each friend collects (12 placed finds each, plus extras in the woods)

Each placed find has an id, a place (and variant), a spot and a short line in the friend's voice; the journal shows it as a clay icon on its page, a silhouette until found.

- **Pooh: honey pots** (some marked HUNNY; one "a Useful Pot to Keep Things In", one "Small. Hardly any left."; one at the top of the bee tree, by balloon; three hidden until Thought of).
- **Piglet: haycorns** (by beech trees; two in the Bramble Hollow).
- **Eeyore: thistles** (three in the Thistle Field, one on the Little Island).
- **Owl: letters**: notices and notes, read aloud by Owl with commentary. From the books: "PLES RING IF AN RNSER IS REQIRD", "PLEZ CNOKE IF AN RNSR IS NOT REQID", "GON OUT BACKSON BISY BACKSON", "TRESPASSERS W", "HIPY PAPY BTHUTHDTH THUTHDA BTHUTHDY". New ones in that spirit: "NO HEFFALUMPS PLESE", "THIS WAY TO THE NORTH POLE (I THINK)", "RABBIT'S. KEEP OFF THE CARROTS", "LOST: ONE BALLOON, BLUE", "SMALL IS FOUND (NOT YET)", "BEWARE OF THE WOOZLE (IF ANY)", "OWL. PLES NOCK LOUDLY".
- **Rabbit: carrots** (12: his own patch, the relations' bank, two lost by "someone") and **his Relations** (8, met, not taken): Small (a very small beetle), Henry Rush (a beetle), Early and Late (two mice), Old Prickle (a hedgehog), Mrs. Mole-in-Law, Cousin Vole, and Small's Aunt (a beetle with a hat of a leaf). Rabbit says hello; they answer with something very small (the tiny pip).
- **Kanga and Roo: Roo's Interesting Things** (feather, fir cone, smooth stone, acorn cup, snail shell (empty), blue egg-shell (empty), button, a very good stick, a jay's feather, a bit of sheep's wool, a conker, a shiny beetle wing). Roo finds some; Kanga reaches others.
- **Tigger: Things to Try**: he tastes them where they are: honey (Pooh's), haycorns (Piglet's), thistles (Eeyore's), carrots (Rabbit's), condensed milk (Kanga's cupboard), beech nuts, blackberries ("far too pippy"), clover, acorns, watercress (by the stream), sandwiches (Christopher Robin's), and **Extract of Malt** (Roo's medicine, at Kanga's): "So that's what Tiggers like!" Each is a find, with Tigger's verdict in the journal.
- **Woods extras:** the friend's own things found in the woods are counted on their page as "and 7 more found wandering".
- **Woods Curiosities** (one shared list of 20): a robin, a snail, a ring of toadstools, a fallen nest (empty), bluebells, foxgloves, a butterfly, a woodpecker's tapping, a dragonfly, a toad, a feather, a fir cone, a squirrel's dray, fern fronds, a rainbow, fireflies, a spider's web with dew, a hazel catkin, a mossy stone like a sleeping bear, the Woozle (glimpsed). Each friend's journal keeps the ones they've seen.

**Seeing small things** (the camera shows Pooh about 82 px tall at 844×390 and 64 px at 667×375):

- Finds and items are shown at **at least 0.15 m** (about 35 px at 844×390, 27 px at 667×375; Exp finds are 0.115 m and are placed at 1.3×). Relations and curiosities are at least 0.08 m: beetles 0.08, mice and vole 0.10, hedgehog and mole 0.12, the robin 0.09; bees 0.05 (decoration, never something to find).
- Every unfound find, curiosity and Relation has a **soft slow glint** (a small paper-star sparkle that blooms every 3 s, stepped on twos; never a boil). Within reach (0.35 m) it bobs gently and the Do button says what it will do.
- The lens keeps the ground around the friend in focus (band 0.35); phones use blur 0.8.

## The tales

Each tale is a little script in `data/tales.json`: steps with a trigger (enter a place, talk to someone, Do at a spot, use a knack at a spot, carry an item, a number of screens since a step, a morning), actions (speech, a friend walks somewhere and plays a clip, give or take an item, set a flag, change a place's variant, a staged moment), a `cast` (the NPCs the step needs, and where), and a variant per friend. Places in steps can be references (`@home:owl`), so a tale follows a friend who has moved.

**Items** are carried in a small **bag** (clay icons at the top of the screen). Items for a tale can't be dropped or lost; they leave the bag only at the place they're for. Every item a tale needs is endless at its source (the stick heap, the stick pile), so a tale can always be finished. Finds go to the journal and never leave it. **Home sources:** every friend's home has an endless source of their own giftable thing, offered (Do) whenever a step needs bait or a present: Pooh's larder (a honey pot), Piglet's haycorn jar, Eeyore's thistle patch, Owl's notepaper (a letter), Rabbit's patch (a carrot), Roo's box (an Interesting Thing), and for Tigger a jar of Something Tiggers Might Like from Kanga's cupboard. A step that needs one, reached empty-handed, says so and names home ("Something of my own, from home."). Nothing in any tale can be undone, missed or broken; tales can be done in any order, interrupted, saved and continued.

### Opening tales, and always knowing where to go

- A tale is **closed**, **open** or **done**. Each friend has a **tale order** (below). The next closed tale in it gets its **lead-in** on each morning at home (a friend at your door, or a notice on it in Owl's spelling) and whenever a tale is done (its last speaker says it: "Speaking of which, it's Eeyore's birthday, and he's at his Gloomy Place, being gloomy."). **Every lead-in names the place.**
- **Arriving only offers.** Reaching a tale's place (or meeting its friend) before its lead-in offers the tale with a line ("Eeyore looks gloomier than usual. Perhaps later."); it opens only if you talk or Do there. The weather tales (7 and 14) open only on a morning at home, and the finale (13) only by its lead-in.
- **Your current tale** is the open tale you most recently were led into, opened, moved on, or talked or Did at its place; with none, the first open tale in your tale order. The where-next thought and the journal hint follow it, so walking past another tale's place never takes your hint away, and any tale you take up becomes current and gets its cast.
- **Every step's last line names the next step's place** (as lead-ins do); data-check fails a step that doesn't.
- **Waiting steps say so aloud** in the friend's voice, and the where-next thought repeats it: "Now we go away for a bit, quietly, and come back. (Four places.)"; "More tracks! Two Woozles now. Once more round."; "Not before you've tried three other things, dear."
- **Galleons Lap before the finale:** no one is there; your friend says "It feels like a place for later, when all the Things are done," and the where-next thought counts the tales still to do.

### Where the friends are (NPC placement)

- Each NPC stands where the **open tale steps whose `cast` needs them** put them; otherwise they're at home doing their home thing. A friend who gave a lead-in is **reserved** for that tale (at its place) until it starts.
- A step that needs an NPC **fetches** them: they are at the step's place when you get there ("Christopher Robin went the quick way"). Talking to Christopher Robin at his house for a tale sends him ahead to the tale's place; he's there when you arrive.
- **Conflicts only:** when two open steps (or a reservation) need the same NPC, the current tale's step wins; any other tie goes by this fixed order: **7, 14, 8, 12, 16, 15, 2, 6, 4/4E, 5, 11, 9, 10, 3, 1, 13**. The step that loses waits and says so ("Roo is up the Tall Pine with Tigger just now"). The current tale always has its whole cast, so it can always go on.
- **Poohsticks partner:** while tale 1 is open, the friend who brought its lead-in, else the first free friend in [Piglet, Pooh, Rabbit, Roo (with Kanga), Tigger, Eeyore, Christopher Robin] (not you), stands at the bridge. If none is free, you race two sticks of your own ("Left one. No, right one.").
- Lead-in visitors stand at your door only for the morning moment, then go ahead to the tale's place.

### The tales

| # | Tale | Who | How it goes (for most friends; variants after) | Lasting change |
|---|---|---|---|---|
| 1 | **In Which We Play Poohsticks** | all | Lead-in names the bridge. Do at the stick pile (Roo chooses a fir cone); your stick has a little tuft of your colour, the partner's theirs. Drop it from the upstream (north) rail beside the partner, cross to the downstream rail, watch whose comes out first ("Yours!"). Win or lose, a cheer. Second game: Eeyore comes floating under the bridge, backwards, and Tigger arrives ("I didn't bounce. I coughed."). Done after the second game; games and wins are kept. As Eeyore: the second game is your float (gently spinning, out on the other side). | none |
| 2 | **In Which a Heffalump Is Nearly Caught** | all but Owl | Lead-in names the trap. Piglet (or Pooh, if you're Piglet) explains the Cunning Trap. Put one of your own things in as bait (from your home source: lent, not lost). "Now we go away for a bit, quietly." After **4 other screens**, come back: a real Heffalump sits at the bottom eating the bait, says "Oh!", climbs out on the sticks and ambles off; after this it's sometimes glimpsed in the woods. As Piglet: you come back early and see a Herrible Hoffalump (Pooh with a honey jar on his head); you run to Christopher Robin; he laughs, and the real Heffalump peeks in from the trees, seen only by you. | none |
| 3 | **In Which We Track the Woozles** | all | Lead-in names the spinney. The ring path runs at least 0.35 m inside every edge, with short spurs out to the exits. Passing the four larch stumps in order (either direction) is one lap; laps are counted by stumps passed, so leaving and coming back keeps your progress, and it's said aloud ("Two stumps to go"). After each lap there are more tracks (yours). After the third, Christopher Robin calls down from a low branch (0.4 m; the tale shot): "Silly old Bear, what *were* you doing?" (per friend), and you see the tracks were yours. Leaving, a real Woozle peeks round a larch and scurries off. | none |
| 4 | **In Which Eeyore Loses a Tail and Finds One** | all but Eeyore | Lead-in names the Gloomy Place. Eeyore has no tail. "Somebody must have taken it." Go to Owl's home: the bell-pull by his door looks familiar (Do). (Eeyore stays tailless, and the bell-pull stays his tail, until this is done.) Owl found it over a bush. Take it (bag) to Eeyore; Christopher Robin meets you there and nails it on; Eeyore frisks about. As Owl: you realise your own bell-pull is the tail and take it down. | Eeyore's tail is back |
| 4E | **In Which Eeyore Looks for His Own Tail** | Eeyore | (Eeyore has been tailless from the start, without noticing.) One morning you notice: no tail. Each friend's home says they haven't seen it (the where-next thought lists who's left); Owl's bell-pull is it ("I thought it looked familiar"). Christopher Robin meets you at Owl's and nails it on. | as 4 |
| 5 | **In Which Eeyore Has a Birthday** | all | Lead-in (a friend comes by): it's Eeyore's birthday, at the Gloomy Place, and nobody knows. Bring a present: Pooh takes a pot of honey from his larder and eats it on the way (after 3 screens: "a Useful Pot"); Piglet carries a red balloon from home, which goes POP when he trips at the Floody Place or after 3 screens; everyone else brings one of their own things from their home source (Tigger: the jar of Something Tiggers Might Like). Eeyore puts the burst balloon in and out of the Useful Pot, very happy. As Owl: you write HIPY PAPY... on the pot first (Do at Pooh's). As Eeyore: friends come to you; you put the balloon in the pot and take it out (Do), as long as you like. | none |
| 6 | **In Which a House Is Built for Eeyore** | all | Lead-in names Pooh Corner. Pooh and Piglet are thinking (or, as them, you are): Eeyore has no house. In the Little Pine Wood is a heap of sticks. Carry six (Do, six times) to the build spot at Pooh Corner (Do): a house of sticks. Eeyore and Christopher Robin arrive, puzzled: his house has gone from the pine wood... and here it is, better than ever: "the wind must have blown it." As Eeyore: your house has gone; you tell Christopher Robin and find it at Pooh Corner. | Eeyore's house stands at Pooh Corner |
| 7 | **In Which Piglet Is Entirely Surrounded by Water** | all | Below. | flood, then rainbow |
| 8 | **In Which Tigger and Roo Are Up a Tree** | all | Lead-in names the Tall Pine. Tigger and Roo are up in the pine's low branches (about 0.8 m; the tale shot) and Tigger can't get down. Fetch Christopher Robin (talk at his house); he meets you there with his tunic; you and he hold it out; Roo jumps first ("I'm jumping!"), then Tigger, and everyone falls down in a heap, happily. As Tigger: you bounce up the tree with Roo (Knack at the trunk), find going down harder, and call (Do); the friends come. As Kanga and Roo: Tigger is up alone; Roo goes up to keep him company (Knack: a staged hop-out, Roo parked up the tree); you stay Kanga and hold the tunic with Christopher Robin; Roo jumps back to you. | none |
| 9 | **In Which Pooh Goes After Honey with a Balloon** | Pooh | Ask Christopher Robin for a balloon (blue, "so they'll think I'm the sky"). He meets you at the bee tree. Knack to float up to the hole high in the trunk (about 0.8 m; the tale shot); sing "I am a little black rain-cloud"; the bees suspect something (angry buzz). Christopher Robin lets the air out; you drift down into the gorse-bush ("Oh, help!") and find a honey pot at its foot. After this, Pooh's Knack at the bee tree floats him up again. | balloon kept |
| 10 | **In Which Tigger Finds Out What Tiggers Like** | Tigger | Visit friends and taste: honey, haycorns, thistles, carrots, condensed milk... "Tiggers don't like..." (each a Thing to Try). At Kanga's, Roo's spoon of Extract of Malt: "So *that's* what Tiggers like!" Kanga offers it after three other tastes, and says so before. | none |
| 11 | **In Which Rabbit Has a Busy Day, and Small Is Lost** | all | As Rabbit: the notice "SMALL IS LOST" goes up; organise a Search by telling at least three friends wherever they are (the where-next thought names the nearest); then talk to Pooh: Small is on his back. Everyone else: Rabbit asks for help; Small is in the Bramble Hollow (Piglet, Roo on his own) or on a log in the Larch Spinney (the rest). | none |
| 12 | **In Which We Find the North Pole** | all | Lead-in names the North Pole. Roo is splashing in the stream ("Look at me swimming!"). Pick up the long pole on the bank and hold it out across the water (Do at the bank): Roo climbs out along it. Christopher Robin (there already) plants the pole with its sign: NORTH POLE DISCOVERED BY POOH. POOH FOUND IT. As Kanga and Roo: Roo hops out at the bank and falls in (staged; Roo parked in the stream); Kanga holds out the pole, and Roo hops back in. | the pole stands |
| 13 | **In Which We Come to an Enchanted Place** | all, when every other tale of theirs is done | Lead-in: "Christopher Robin's going up to Galleons Lap. He said to come." The friend sits with Christopher Robin and Pooh (or with Christopher Robin, as Pooh) at the top of the Forest, and the Forest shows below: a slow pan across the journal's map of the places you've visited (their stamps). The books' last words, shortened: "...in that enchanted place on the top of the Forest, a little boy and his Bear will always be playing." Then "The End (but the Forest is still there)". When all seven have reached it, the next visit shows everyone there together. | none |
| 14 | **In Which Piglet Does a Very Grand Thing, and Eeyore Finds the Wolery** | Piglet, Owl | Below. | Owl lives at the Wolery |
| 15 | **In Which Tigger Is Unbounced** | Rabbit, Tigger | Below. | none |
| 16 | **In Which Kanga and Baby Roo Come to the Forest, and Piglet Has a Bath** | Kanga and Roo, Piglet | Below. | none |

**Tale 7, the flood.**

- **Trigger:** on a morning at home when tale 7 is next in the friend's order (never while away). The morning card: "It rained, and it rained, and it rained." Rain falls everywhere; the `flooded` variants go in.
- **Most friends:** at the Floody Place a bottle bobs at the edge (Do: take it): "HELP! PIGLIT (ME)", and on the back "IT'S ME PIGLIT, HELP HELP". Take it to Christopher Robin; he opens his umbrella and meets you at the Floody Place. Do at the flat stone (the launch spot, its north edge): **one staged moment** (skippable): you and he sail on the upturned umbrella to Piglet's, Piglet climbs in, and you sail back. The rain stops, the variants go back, a rainbow stands over the Forest.
- **As Pooh:** the bottle is on your step. Do at the honey jar by the water: a staged moment, the Floating Bear, that ends at Christopher Robin's. Then as above.
- **As Owl:** fly over a `flood` edge to Piglet's (from Pooh's house, the spinney or the Floody Place), and talk: "I shall fetch Christopher Robin." Then as above, without the bottle.
- **As Piglet:** you wake at home with the water rising; all four edges are `flood`, so you stay. Do at the table: write the message. Do at the water's edge: throw the bottle. Do at your door: "Sit and wait" (said aloud), and Pooh and Christopher Robin come on the umbrella (staged). The flood ends.

**Tale 14, the Blusterous day.** Trigger: a morning at home when it's next (wind, leaves; `owls-house` goes `blustery`).

- **As Piglet:** Pooh is at your door: "A Blusterous day. Let's call on Owl." At Owl's (Pooh and Owl there), a staged moment: a card inside ("Owl was telling them about his Uncle Robert, when..."), a CRASH, and the chestnut lies on its side (`fallen`), the door now on top (about 0.5 m; the tale shot). You're by the letter-box: **Squeeze** (Knack) to get out, the Very Grand Thing. Go for Christopher Robin (talk at his house); he meets you at Owl's with a rope, and Pooh and Owl climb out. Eeyore comes by: "I've found a house for Owl. Nobody asked." He waits at the Hundred Acre Wood; go there; the empty beech becomes the Wolery (staged), and Owl moves in.
- **As Owl:** Pooh and Piglet call on you; the same crash. You can't fly out ("the letter-box is a very small door for an Owl"); Piglet squeezes out and goes for help. "We wait. Piglet has gone for help." (Do: wait, a staged time skip.) Christopher Robin and his rope; you're out. Eeyore says he has found you a house: at the Hundred Acre Wood, the Wolery. Owl's home moves there in this Forest.

**Tale 15, unbouncing Tigger.** Uses the woods rules unchanged; on this walk a mist overlay (soft layered cards and fog, stepped on twos) lies over whatever woods screens you cross, and the woods-misty music plays; the screens themselves stay as they are. **Followers:** a friend following you (Tigger here) goes where you go; crossings and burrows the follower can't take are closed while they follow ("Tiggers don't fit in burrows.").

- **As Rabbit:** a notice on your door: "PLAN. TIGER TOO BOUNSY. TAKE HIM FOR AN EXPLORE. LOSE HIM. (RABBIT)". Fetch Tigger from Kanga's (talk: he follows you). Step into the woods with him: on the first woods screen, mist rolls in and Tigger bounces off ahead ("Tiggers like mist!"). You are lost. Tigger finds you on the third woods screen of the walk, or, if the woods bring you out sooner (the paths or home), he's bouncing there waiting: "Hallo, Rabbit! Were you lost?" Done; Rabbit is a humbler Rabbit, for a while.
- **As Tigger:** Rabbit calls at Kanga's: "An Explore!" He follows you into the woods and slips away in the mist on the first screen. He's on the third woods screen of the walk (or wherever you come out first), looking small. Talk: done.

**Tale 16, Kanga and Roo come to the Forest.**

- **As Kanga and Roo** (their first tale): Rabbit at your door: "Welcome to the Forest, now that you've settled in! Do come to the Sandy Pit." There, Rabbit points: "Look over there!" (Do: look). When you look back, the pouch is a different weight; Roo is off with Rabbit learning to jump (parked at the Sandy Pit). Knack (instead of Roo out): Kanga peeks in the pouch at a pair of pink ears: "Not quite Roo. I shan't say." Bound home; Do at the bath: a bath for "Roo" ("I'm not Roo! I'm Piglet!" "Yes, dear."); Do at the cupboard: a spoonful of medicine. Christopher Robin comes by: "Hallo, Piglet!" Piglet runs home, and Roo hops home with Rabbit: "Rabbit taught me to jump!"
- **As Piglet:** Rabbit at your door with A Plan: the Sandy Pit. When Kanga looks away, Do at Kanga: jump into the pouch (a staged bouncy ride to Kanga's). The bath and the medicine (staged); Christopher Robin: "Hallo, Piglet!"; you run all the way home.

**Tale order per friend** (lead-ins come in this order):

| Friend | Order | Tales |
|---|---|---|
| Pooh | 1, 9, 4, 2, 3, 5, 6, 7, 8, 11, 12, 13 | 12 |
| Piglet | 1, 2, 16, 4, 3, 5, 14, 6, 7, 8, 11, 12, 13 | 13 |
| Eeyore | 1, 4E, 2, 3, 5, 6, 7, 8, 11, 12, 13 | 11 |
| Owl | 1, 4, 3, 14, 5, 6, 7, 8, 11, 12, 13 | 11 |
| Rabbit | 1, 11, 2, 4, 3, 15, 5, 6, 7, 8, 12, 13 | 12 |
| Kanga and Roo | 16, 1, 2, 4, 3, 5, 6, 7, 8, 11, 12, 13 | 12 |
| Tigger | 10, 1, 2, 4, 3, 15, 5, 6, 7, 8, 11, 12, 13 | 13 |

17 tales in all (1 to 16, plus 4E), 84 tale plays. Tale 2 is not Owl's (a flying Owl and a pit make a thin variant). Eeyore's own tales are 4E and his side of 6; his finding of the Wolery is in tale 14 (as an NPC).

**Breakable-puzzle check** (adventure guide): no tale item can be used elsewhere, used up for good, dropped or sold; no door locks; nobody leaves for good. Lasting changes are story ones only (above). Every trigger is at a place the friend can reach in the variant current at that step (during the flood, Piglet's house is reached only by the umbrella moment or Owl's flight, and that is the step that's next). Weather tales can only stall until the next morning, and "Have a rest" at home always brings one. Every bait and present comes from an endless home source, so no friend (Tigger included) is ever without one. A parked Roo always comes back with the step that parks him. The `tools/tale-check.mjs` solver models flags, bag items, place variants, NPC positions (by the placement rule), screen counters (as "walk N screens", always possible) and mornings (always reachable by going home). It checks every tale for every friend alone, every pair open at once, and all of a friend's tales open at once, and that each can always be finished.

### Clips for each tale beat

Clips marked *Exp* exist; *port* means taken from the Exp `-hold` or `-scene` model's source into the main model (same parts), so each friend is one GLB; *new* is made in this game. "Hold out" is the last frame of `give`, held.

| Beat | Who | Clip |
|---|---|---|
| Walk, run, find (cheer), bump (flinch) | all | walk, run, cheer, flinch (*Exp*); **new** walk for Rabbit (busy hop), Kanga (the big soft bound) and Roo |
| Talk | 9 speakers | talk (**new**, 4 frames: a nod and a hand) |
| Pick up, give, hold out (tunic, pole, present, bait) | all, Christopher Robin | lift, give (*port* from `-hold`) |
| Sit (Pooh's step, waiting, the finale, the gathering) | all, Christopher Robin | sit (**new**; Heffalump *Exp*) |
| Knacks | Pooh think (**new**: sit and tap head); Piglet squeeze (**new**); Eeyore plod/wade (walk with the head part lowered in code; a one-frame **plod** pose, **new**, for his knack icon); Owl flap, glide (*Exp*); Rabbit dig (**new**), dive (*Exp*; emerging is dive played backwards); Roo hop-out, hop-in (*Exp*); Tigger bounce (*Exp*) | |
| Home idles | Pooh sit; Piglet sweep (**new**, with his broom); Eeyore idle by the puddle; Owl read (*port*); Rabbit counts carrots (list, *port*); Kanga hangs washing (tidy, *port*); Tigger bounce; Christopher Robin sit | |
| 1 Poohsticks | drop = give; Eeyore's float = idle, turned in code; Tigger's arrival = bounce | |
| 2 Heffalump | bait = give; Heffalump sit, oh (*Exp*), climb-out (**new**); Pooh with the jar = walk, jar on HeadTop; Piglet run | |
| 3 Woozles | Christopher Robin wave (*Exp*) on a branch; Woozle sniff, walk (*Exp*) | |
| 4, 4E tail | Eeyore sigh (**new**); his tail part hidden, then shown; Christopher Robin hammer (**new**) | |
| 5 birthday | Pooh eat (*port*); Piglet fall (*Exp*); the pot in and out = lift, give | |
| 6 house | carry = lift; build = give | |
| 7 flood | Piglet write (**new**), throw = give, wait = sit; Christopher Robin open (*Exp*, the umbrella); Pooh float (*Exp*) | |
| 8 tree | Tigger and Roo cling (**new** each); jump, fall (*Exp*) | |
| 9 balloon | Pooh float (*Exp*), talk (the song), fall | |
| 10 tasting | Tigger taste (**new**: a munch, then a face); Kanga's malt spoon | |
| 11 Small | Small walk (**new** creature); on Pooh's back, attached | |
| 12 North Pole | Roo swim (**new**), climbs out along the pole = cling moved in code; Christopher Robin hammer | |
| 13 finale | sit (all) | |
| 14 Blusterous day | Piglet squeeze; Owl flinch; Eeyore talk; climbing out = jump | |
| 15 mist | Tigger bounce; Rabbit flinch, cheer | |
| 16 bath | Piglet jump (into the pouch), flinch (in the bath); Kanga tidy (the bath) | |

Kanga with Roo out is the same Kanga model with its Roo parts hidden (the Exp `kanga-alone` model, which has only `wait` and `idle`, isn't used). Exp walks were made for a side view: every walk and run is re-checked from three-quarters above.

**New clips: 45** (talk 9, sit 9, think, squeeze, sweep, write, sigh, plod, dig, three walks, swim, cling 2, taste, hammer, climb-out, peck, and 10 for the small creatures), **plus about 20 ported** from Exp `-hold` and `-scene` files.

## Friends meeting and talking

- Each NPC friend stands where the placement rule puts them, doing their idle thing: Pooh sits on his step, Piglet sweeps, Eeyore looks at his reflection, Owl reads, Rabbit counts carrots, Kanga hangs washing while Roo bounces, Tigger bounces, Christopher Robin sits on his step.
- **Talk** (Do near them) gives a line chosen from `data/talk.json` by: who's speaking, who you are, the tale state, the time of day and what you've just found; with a fallback chain, so there's always something. Each pair of friends has at least 3 everyday lines, plus tale lines. Written in Milne's voice: Capital Letters for Important Things, Owl's long words, Eeyore's gloomy politeness, Rabbit's busyness, Tigger's "Tiggers don't...", Kanga's motherly calm.
- **Meetings in the woods** (one woods screen in eight): a friend is there doing something (Pooh looking for a Woozle, Piglet picking violets for Eeyore, Rabbit Organizing), with a line for the meeting.
- **Arrival lines:** the first time you reach a place, your friend says a little line about it ("The Six Pine Trees. I've always thought there were six of them.").

## Controls

Landscape on phones (in portrait a "Turn me sideways" card shows over the paused game).

| Action | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Walk | WASD or arrows | **Tap the ground** to walk there; or drag anywhere in the left half for a floating stick (ring 120 px, knob 50 px) | Left stick or d-pad |
| Do (talk, pick up, use, read, next line) | Space, E or Enter | **Tap** a friend, find or spot to walk over and do it; or the big round **Do** button, bottom right (96 px), which shows what it will do | ✕ (bottom) |
| Knack (short press) | Q, K or X | **Knack** button above-left of Do (76 px), with the friend's knack icon | □ (left) |
| Where next (hold Knack 1 s) | hold Q, K or X | hold Knack | hold □ |
| Journal | J or Tab | Journal icon, top right (56 px) | △ (top) |
| Pause / back | Esc or P | Pause icon, top left (56 px) | Options (pause), ○ (back in menus, close journal and bubbles) |
| Skip a staged moment | hold Space 1 s | hold Do 1 s | hold ✕ 1 s |
| Report a bug | Ctrl+Shift+F | (Pause menu) | (Pause menu) |

- No Shift binding (five Shift presses open Windows' Sticky Keys); Tab's default is prevented.
- A tap is a touch shorter than 250 ms that moves less than 12 px; anything else is a drag. Taps on HUD buttons never walk.
- Mouse: click the ground to walk there; click a friend or find to walk over and do it.
- Menus: arrows/stick/d-pad move focus (repeat 350 ms then 120 ms), Enter/✕ chooses, Esc/○ goes back. Every screen works by mouse, touch, keys and controller.
- Prompts show the device last used (keys, PlayStation shapes drawn in code, Xbox letters).
- Touch buttons sit in the bottom corners over the stage's front margin, semi-opaque.

## Camera and the look

- **Camera** (`data/camera.json`, placed with the kit's `frame()`; the numbers below are three.js projections). **Play shot:** vertical fov 30°, looking down **28°** (tunable 26 to 30°) at a point **on the ground at (0, 0, +0.25)**, at the distance that makes **3.4 m** (the 3.0 m stage plus 0.2 m each side) fill the width at that depth (`width: 3.4`, `height: 1.5`, a floor that only matters on very wide screens). It follows the friend only ±0.10 m in x and z (critically damped, 0.4 s). At 28°, centred:

  | Screen | Distance | South exit (screen y) | North edge | Side exits, nearest end (|x|) | Pooh's height |
  |---|---|---|---|---|---|
  | 844×390 | 2.93 m | −0.58 | +0.54 | 0.85 | 21% (82 px) |
  | 1280×720, 667×375 (16:9) | 3.57 m | −0.45 | +0.47 | 0.85 | 17% (122 px, 64 px) |
  | 1024×768 (4:3) | 4.76 m | −0.32 | +0.37 | 0.84 | 13% (100 px) |

  With the follow and anywhere from 26° to 30°, every exit marker stays within ±0.88 of the screen at all four sizes. The far bank's top sits at about +0.7 to +0.9. (Framing exactly 3.0 m puts the near ends of the east and west exits off the screen's sides; hence 3.4.)
- **Tale shot:** for staged moments and while Pooh floats, the look-at rises to (the moment's x, 0.45, 0) and the camera looks down 22° at the same width fit, easing in over 0.6 s: the frame then shows up to about 1.15 m on 844×390 (1.3 m at 16:9). Perches and climbs are capped at about 0.8 m (the Tall Pine's low branches, the bee tree's hole, Christopher Robin's branch in the spinney at 0.4 m, the fallen chestnut's door at 0.5 m). The play-test screenshots each such moment.
- **Heights in the play shot:** the top of the frame is about 0.54 m up at the back of the stage (z −0.6) on 844×390 and 0.70 m at 16:9; at the middle (z 0) it is 0.69 m and 0.85 m. So doors, boards and anything that must read sit in the lower 0.5 m; houses and trees stand in the back half and their crowns and roofs run off the top like a canopy; tree leaf clumps start low (about 0.35 of the tree's height, about 0.42 m, settled on the camera page) so leaves, not bare trunks, fill the top. Tall NPCs (Christopher Robin 0.62 m, the Heffalump 0.75 m) stand in the front half. **data-check projects with camera.json** at 844×390, 667×375, 1280×720 and 1024×768: every exit marker inside ±0.92, and every NPC stand spot (with that NPC's height), find and sign face inside the frame.
- **A miniature set:** each diorama is a tabletop of clay ground with rounded sculpted edges at the sides, behind it a **raised far bank** (a clay bank 0.25 m high, 0.3 m beyond the north edge, with a row of instanced low-detail far trees), and behind that a **painted card** of sky and far trees per mood. The sky card and far bank fill about the top quarter of the screen; backdrops are painted only after the camera test, with the camera's view as the guide (the far tree line in the band the camera sees). claySet lights per light preset; one shadow-casting key light.
- **The lens:** tilt-shift `blur` 1.2 in play on desktop, 0.8 on phones (focus on the friend, band 0.35), vignette 0.25, grain 0.015. Title and tale moments use blur 1.6.
- **Stop-motion time:** one StopClock at 12 fps; puppets' poses and boil step on twos; movement, camera and input are smooth. Set pieces don't boil (`applyClay(root, { still: true, boil: 0 })`); light changes are slow and gentle (at most every other frame, about ±10%); grain 0.015 (the person's preferences).
- **Water** is clay-coloured with ripple and foam marks that scroll on twos (12 fps) in the flow direction from the place data; Poohsticks drift at 0.08 m/s. The set itself stays boil-free.
- **Clay colours:** five or six main families, soft and warm: honey-gold (Pooh, honey), pale piglet-pink, Eeyore grey, Owl and Rabbit browns, moss and beech greens, sand. Shepard's Forest is green and airy: soft sage and moss, not saturated.
- **Signs and lettering on models:** claygen GLBs have no texture coordinates (POSITION, NORMAL, COLOR_0 only), so every sign, board, notice, pot label and the pole's sign is sculpted blank. models.json records each model's **sign face** (centre, size, facing); the game draws the words on a CanvasTexture plane laid on it (Patrick Hand, ink #3A2E25, Owl's spelling as written), with a clay material (`clay(0xffffff, { boil: 0 })` with its map set), laid 2 mm proud of the face with `polygonOffset`; pot labels go on an open cylinder segment with its own UVs. data-check fits every text in its face. At about 250 px a metre on a phone, lettering on models is decoration: anything that must be read shows as HTML (the exit labels, a notice read aloud in its bubble, Owl's letters in the journal).

## Screens

- **Title:** a live clay diorama at Pooh's front door with the cast standing about; the title *A Wander in the Woods* in IM Fell English; "Press any key" / "Press any button"; buttons: **Wander**, How to Play, Settings, Credits.
- **Choose a friend:** the seven stand in a row in a clearing; move along them (the chosen one steps forward and waves, with their pip); under each, their home, their knack and their journal ("5 of 12 honey pots · 3 tales"). Choose to start at home in the morning, or "Carry on from the Sandy Pit".
- **Play:** the diorama; the place name in hand lettering top centre (fades after 3 s; tap it to see it again); the bag top left beside Pause; Journal and the little compass top right; Do and Knack on touch.
- **Speech bubbles:** a paper bubble over the speaker's head, name in small caps, the line, a ▸ for more. Do moves on; walking away closes it. Thought bubbles (where next, Pooh's Think) are cloud-shaped.
- **Journal** (a little book on cream paper, turning pages): **Finds** (the friend's 12, silhouettes until found, and the woods extras), **Tales** (the "In Which" list, ticked, with the where-next hint in the friend's voice), **Places** (the map, below), **Curiosities** (the 20 woods things), **Friends** (all seven: their progress). Opening it pauses play.
- **The map** is drawn in code at runtime from the place data, on the journal paper: each visited place as a small stamp (that place rendered from the game's own stage by `tools/stamps.mjs`: from the play camera's angle, framed on its set piece, trees above 0.6 m and all puppets hidden, a 192 px crop with a soft deckled mask), dotted lines for the links, the stream as a wavy line through the places whose data has stream edges, a little flag for "you are here". Unvisited places don't show.
- **Tale done:** a short card in the journal's style ("In Which a Heffalump Is Nearly Caught", with a stamped tick), a little fanfare, two seconds, then back to play.
- **Pause:** Resume, Journal, How to Play, Settings, Report a bug, Choose a different friend, Back to the title.
- **Settings:** Music volume, Sounds volume, Mute all, Vibration (controller), Text size (normal / large), Reduce motion (no camera follow, no screen-change dip, still glints), Install as an app (when the browser offers it), Report a bug, Erase all progress (asks twice).
- **How to Play:** one storybook page per device (keys, touch, controller), and four lines: walk about, look for things, hold your knack if you're not sure where to go, and if you're lost, go South three times.
- **Credits:** Made by Rich Conlan (idea), after *Winnie-the-Pooh* (1926) and *The House at Pooh Corner* (1928) by A. A. Milne, with drawings by E. H. Shepard; "Made with gamegen and claygen, whose clay look began with claymation by Narinthon Yangngam" (each linked); music and sound made with ElevenLabs; fonts IM Fell English and Patrick Hand (OFL).
- **Evening and bed:** "And so to bed" card, then morning.
- **Turn me sideways** (phones in portrait): Pooh's sprite, tipped on his side, on cream.

## Win, lose and progress

- **No losing.** No health, no timer, no failing. A bump into bees makes the friend flinch ("Oh, bother!"). You can always walk on.
- **"Winning":** each friend's tales and finds; the Enchanted Place finale when a friend's tales are done; the whole cast at Galleons Lap when all seven have reached it.
- **Saved** (localStorage, key `waw.v1`, written on every find, tale step, screen change and setting): per friend: finds, tales and their step, flags, place variants, home (Owl's can move), places visited, curiosities, Poohsticks played and won, where they stopped; plus settings. NPC positions aren't saved (the placement rule gives them). Woods screens aren't saved: a friend who stopped in the woods continues at the departure path screen; Roo away resumes in the pouch.

## Juice

- **Must:** a soft "pop" puff of clay crumbs and a chime on every find, the find flying into the journal icon; glints on unfound things; the friend's pip on every bubble; a footstep sound per friend on twos; place names that write themselves in; the screen change: a fade through cream paper with the next place's name, 0.5 s, with a paper rustle; dust puffs on Tigger's bounces and Kanga's landings; Owl's flap with a feather or two; the tale-done stamp and fanfare; the friend's happy hop (cheer) on finding; the South-home chime and glint.
- **Should:** leaves drifting, bees circling with a hum, butterflies, birds flitting from branches as you pass, ripples on water, rain in the flood, fireflies at evening, Pooh humming as he walks, the camera dip on arriving; controller rumble (small) on Tigger's bounce and Kanga's landing.
- **Nice:** a footprint trail that fades (always on in the spinney), a robin that follows you.

## Art direction

- **Style in one line:** a miniature claymation-style set of the Forest from Milne's books: soft matte plasticine with thumb marks, warm light, tilt-shift lens; Shepard's characters, sculpted.
- **Style anchor:** Pooh, from An Expotition to the North Pole (concept picture and model). Every new concept picture uses Pooh's picture as `--image`, so the cast and the places match.
- **Made once:** each object family has one base model (table below); every other use is that model recoloured, rescaled, rotated, lettered or arranged in code, never a second sculpt.
- **Models:** claygen for every character, creature, prop, tree and house (concept picture first for each new one). Clay shapes in code for the ground, water, banks, paths and the trap's pit (`clay(..., { boil: 0 })`).
- **Painted backdrops** (nanogen, `pro`, 21:9 at 2K, cropped to the band the camera sees; the design page's mock pictures in `design/mockups/` passed as references): eight mood cards of sky and far trees, a ninth of the whole Forest from the top (heath, pines, the stream winding away) for Galleons Lap and the heath places, and optionally a tenth stream valley for the bridge and stream places; soft gouache-like colours matching the clay, tinted by time of day in code; painted after the camera test.
- **2D art:** journal paper (nanogen), map stamps (`tools/stamps.mjs`, from the game), icons (`claygen sprites`, below), the title lettering in the font, app icons (a Pooh sprite on cream), social card and GitHub preview (screenshots of the title).

## Audio direction

Soft, small, acoustic: woodwinds, a little string band, glockenspiel, harp, a hint of an old upright piano. Nothing big or dark.

- **Music by kind.** Each screen has a music kind; the track keeps playing (and keeps its position) while the kind stays the same, and crossfades (1.5 s) only when it changes. Music ducks (−8 dB) under the tale-done fanfare and staged moments. Pieces are 90 to 120 s, made with `--length-ms 90000` to `120000`, `--force-instrumental`, and crossfaded at the loop point if the seam shows. audiogen works from a prompt only, so it can't rearrange a tune: "sibling" pieces below are made separately with the same key, tempo and instrument family written into the prompt. Music prompts describe only the music (never the books, the friends or any studio).

| Kind | When | Piece |
|---|---|---|
| title | title, choose a friend | a lilting waltz for woodwind and harp |
| paths-morning | path screens, morning | an easy walking tune, flute |
| paths-afternoon | path screens, midday to evening | a sibling of paths-morning, clarinet lead |
| woods-bright | woods, every mood but misty hollow | pizzicato and glockenspiel |
| woods-misty | misty hollow, tale 15's walk, the flood's rain | soft harp and low flute |
| home | your own home screen, by day | cosy and slow |
| home-evening | any screen at evening | a sibling of home, music box |
| enchanted | Galleons Lap, tale 13 | tender, piano and strings |
| poohsticks | while sticks float | a short jaunty jig |
| finale | the all-seven gathering, the end card | the title waltz itself, then a short ending sting |
| fanfare | tale done | 2 to 3 s sting |

- **Ambience** (a second layer, per mood or place, crossfading 0.8 s on every screen change): birdsong (morning), summer woods (day), stream, rain, bees (the bee tree), evening crickets, wind on the heath, mist hush, Blusterous wind (tale 14), boggy frogs (the Gloomy Place).
- **One key:** every pip and the find chime are tuned to C major pentatonic. `tools/tune.py` measures each sound's pitch and writes a playback rate into `data/audio.json`; the find chime is one bell played at a different pentatonic step per friend.
- **Effects** (one per action): footsteps ×9 (padded bear, piglet patter, hooves, owl waddle, rabbit thump, kanga's soft bound, roo tiny hop, tigger boing, Christopher Robin's sandals) and hollow wooden footsteps on the bridge; knacks: Pooh's think (soft woodblock taps), Piglet's squeeze (a squeaky rustle), Eeyore's push through a thicket (crunch) and wade (splosh), Owl's wings, glide and landing, Rabbit's dig (scrabble), burrow dive and pop, Roo hop-out and hop-in, Tigger's big bounce, Kanga's landing; finds: chime, clay-crumb pop, item into the bag; journal open, close, page turn; tale stamp; UI move, select, back; screen-change paper rustle; crossing glint (when you can cross); South-home chime; bubble pips ×10; Pooh's hum (three little bassoon hums); door knock; bell-pull ring (Owl's); Pooh's small brass bell; splash; plop (Poohsticks); stick pick-up and drop; balloon pop and balloon deflating; honey glug; bees' buzz and angry bees; Heffalump "Oh!" (a soft tuba note) and climbing out (scrabble and sticks); Woozle scurry; Tigger's "hoo-hoo" (a bouncy whistle); Tigger tasting (a munch, then "pthoo"); umbrella open; bottle clink and throw; pencil writing; hammer taps; wind gust and tree crash (tale 14); rope creak; bath splash; cupboard creak; broom sweep; Eeyore's sigh; squelch (boggy ground); a heap of friends falling (soft bumps); woodpecker tapping; robin chirp; a bird's wing flutter; "And so to bed" (a soft sleepy chime); rainbow shimmer; evening owl hoot. About 75 effects.

## Asset list

Heights in meters, as placed in the game. "Exp" means from An Expotition to the North Pole (the sibling project `expotition/.gamegen/clay/*.model.js`), re-made from its source; only non-snowy Exp models are used.

**Triangle targets** (claygen `--detail`; record each model's triangles and GLB primitives in models.json; data-check fails a model over its kind's target):

| Kind | Target | Detail | Note |
|---|---|---|---|
| Ground cover (fern, grass tuft, bluebells, heather, bracken frond) | ≤ 600 | about 0.15 to 0.2 | Thick fronds. Massed along the edges, out of the walking area (150 to 200 instances a screen); never casts shadows. Moss patches are painted into the ground slab's vertex colours instead. |
| Undergrowth and set dressing (gorse, bramble, rushes, big stones, log, stump, foxglove, toadstool, moss-stone, daisies) | ≤ 1,500 | about 0.25 | |
| Finds, items, small creatures, curiosities | ≤ 3,000 | about 0.3 to 0.4 | Exp finds are 10k to 29k at detail 1 (honey-pot 25.9k, letter 29.1k, balloon 10.2k). Thin parts must be 4 cells across at the detail used: make leaves, wings and paper thicker, and check the preview at that detail. |
| Trees | ≤ 4,000 | about 0.4 | |
| Far-bank trees | ≤ 800 | about 0.15 | |
| Houses, the bridge, banks | ≤ 12,000 | about 0.5 | |
| Puppets | as they are (20k to 30k) | 1 | |

### Characters (claygen puppets)

| ID | What | From | Change | Height | Clips (Exp + new) | Priority |
|---|---|---|---|---|---|---|
| pooh | Pooh | Exp | port lift, give, eat | 0.35 | idle, walk, run, jump, fall, flinch, cheer, float; **talk, sit, think** | must |
| piglet | Piglet | Exp | port lift, give | 0.22 | idle, walk, run, jump, fall, flinch, cheer; **talk, sit, squeeze, sweep, write** | must |
| eeyore | Eeyore (tail is its own part, hidden until tale 4 / 4E is done) | Exp | port lift, give | 0.38 | idle, walk, run, jump, fall, flinch, cheer; **talk, sit, sigh, plod** | must |
| owl | Owl | Exp | port lift, give, read | 0.30 | idle, walk, jump, fall, flinch, cheer, flap, glide; **talk, sit** | must |
| rabbit | Rabbit | Exp | port lift, give, list | 0.37 | idle, run, jump, fall, flinch, cheer, dive; **walk (busy hop), talk, sit, dig** | must |
| kanga | Kanga with Roo (Roo parts hidden when Roo is out) | Exp | port lift, give, tidy | 0.41 | idle, run, jump, fall, flinch, cheer; **walk, talk, sit** | must |
| roo | Roo | Exp | | 0.16 | idle, run, jump, fall, flinch, cheer, hop-out, hop-in; **walk, talk, sit, swim, cling** | must |
| tigger | Tigger | Exp | re-check against Shepard: lankier and longer, muted ochre with darker brown stripes (not ginger); port lift, give | 0.38 | idle, walk, run, jump, fall, flinch, cheer, bounce; **talk, sit, cling, taste** | must |
| robin | Christopher Robin | Exp | **re-dress for summer** (new concept picture first): loose smock, shorts, bare legs, sandals; no muffler, no wellingtons; port give | 0.62 | idle, walk, open, cheer, wave; **talk, sit, hammer** | must |
| heffalump | Heffalump, our own | Exp | recolour soft grey-blue, round clay ears instead of leaf ears, no leafy tuft | 0.75 | walk, sleep, oh, sit; **climb-out** | must |
| woozle | Woozle, our own | Exp | recolour brown-grey and sandy (was mauve-grey) | 0.22 | walk, sniff, oh | must |

### Small creatures (claygen, ≤ 3,000 triangles)

| ID | What | Height | Clips | Priority |
|---|---|---|---|---|
| bee | a simple bee (remade small from Exp, no face) | 0.05 | fly | must |
| redbreast | robin (bird), Exp remade lighter | 0.09 | hop (Exp), **peck** | must |
| beetle | Small, Henry Rush, Small's Aunt (recoloured; the Aunt wears the leaf-hat part) | 0.08 | **walk, wave** | must |
| mouse | Early, Late, Cousin Vole (recoloured, the vole rounder-eared) | 0.10 | **idle, walk** | should |
| hedgehog | Old Prickle | 0.12 | **idle, walk** | should |
| mole | Mrs. Mole-in-Law (spectacles) | 0.12 | **idle** | should |
| snail | snail (its shell is the `snail-shell` find) | 0.08 | **slide** | nice |
| toad | toad | 0.08 | **hop** | nice |
| dragonfly | dragonfly (thick clay wings) | 0.08 | **hover** | nice |

### Base models per object family (made once)

| Base model | Used as |
|---|---|
| eeyore-tail (the shape of the Eeyore puppet's tail part, same colours, with a nail head) | Owl's bell-pull, the carried tail item, the bag icon; the puppet's own tail part matches it |
| honey-pot (Exp, plain, with a sign face) | finds (HUNNY lettered on the face), the Useful Pot, HIPY PAPY, the jar on Pooh's head, the Floating Bear (at 2×), Pooh's larder |
| balloon (Exp) | blue (Pooh), red (Piglet) by recolouring in code |
| balloon-burst (new, a small rag of rubber) | the burst balloon |
| stick (new) | the Poohsticks pile, your stick (with a coloured tuft in code), Roo's very good stick, the trap covering, Eeyore's stick heap and house (arranged in code, instanced) |
| fir-cone, feather (new) | Roo's things, curiosities, Roo's Poohstick; the feather recoloured for the jay's feather and Owl's flap feathers |
| stone (Exp) | pebble (find), stepping stones, the launch stone, scatter |
| beech-tree (new) | Piglet's house (with his door and TRESPASSERS W face), the Wolery (at 1.1× with the owl-door and a THE WOLERY face), woods beeches |
| owl-door (new: door, knocker, bell-pull hook) | Owl's door on the chestnut and on the Wolery beech; the bell-pull on its hook is eeyore-tail, then a plain rope |
| oak (new: full crown, a dark hole high in the trunk) | the bee tree, Christopher Robin's house (with his green door), woods oaks |
| chestnut (new) | Owl's house (with the owl-door); `fallen` is the same model on its side |
| signpost (Exp, remade lighter) | every path-edge signpost (names on its sign face) |
| notice (new: a paper on a pin, sign face) | every notice and Owl's letters on trunks and doors |
| notice-board (new, sign face) | GON OUT BACKSON, Rabbit's notices |
| pole (Exp, remade without the snowbank, sign face) | the long pole on the bank and the planted North Pole |
| burrow (Exp, remade lighter at 0.15 m) | all four burrows, the woods burrow spots |
| thistle (Exp) | Eeyore's finds, Tigger's taste; thistle-patch (Exp) for the clumps |

### Places and set pieces (claygen, ≤ 15,000; no clips)

| ID | What | Height | Priority |
|---|---|---|---|
| pooh-house | Pooh's tree with a door, MR SANDERS face, a small brass bell, knocker, larder | 1.2 | must |
| piglet-house | the beech-tree base with a small door and TRESPASSERS W face | 1.2 | must |
| owl-house | the chestnut base with the owl-door | 1.2 | must |
| rabbit-house | sandy bank with a round front door and a mat | 0.6 | must |
| relations-bank | a long bank full of little doorways and burrows | 0.4 | must |
| kanga-house | snug house in a bank, round door | 0.8 | must |
| washing-line, kanga-cupboard, kanga-bench, bath, roo-box | Kanga's line with washing; her cupboard (condensed milk, malt, the jar of Something Tiggers Might Like); the bench by her door (the first morning); a tin bath; Roo's box | 0.1 to 0.4 | must |
| robin-house | Christopher Robin's green door in the oak | 1.2 | must |
| bee-tree | the oak: a full leafy crown, a dark hole high in the trunk (about 0.8 m), no hanging nest (bees circle it in code) | 1.3 | must |
| bridge | Poohsticks Bridge, wooden, with rails | 0.35 (span 1.4) | must |
| fence, gate | Christopher Robin's garden; also blocked `fence` edges in the woods | 0.25 | must |
| piglet-table, root-arch | Piglet's little table (and a pencil, in code); the low root arch he squeezes under | 0.1 | must |

### Trees and undergrowth (claygen)

| ID | What | Height | Priority |
|---|---|---|---|
| oak, beech (one model each, varied by scale and rotation in code), pine (two variants), larch, birch, chestnut | trees, with low branches and leaf clumps from about 0.42 m (0.35 of the height; checked on the camera page) so the crown fills the top of the frame; every concept prompt says "crown visible in the play camera"; one beech is checked on the camera page before the rest are sculpted | 1.0 to 1.3 | must |
| willow, alder | trees | 0.9 to 1.1 | should |
| far-pine, far-beech, far-birch | far-bank trees (≤ 800) | 0.8 | must |
| fern, grass-tuft, bluebells, heather, bracken-frond | ground cover (≤ 600) | 0.05 to 0.2 | must |
| gorse, bramble, rushes, big-stone (rocks), log (Exp), stump (Exp) | undergrowth and set dressing (≤ 1,500) | 0.1 to 0.5 | must |
| foxglove, toadstool, moss-stone (and its sleeping-bear variant), daisies | flowers and stones (≤ 1,500) | 0.05 to 0.2 | should |

### Finds and items (claygen, ≤ 3,000)

| ID | What | Priority |
|---|---|---|
| honey-pot, haycorn, thistle, letter, carrot, malt-jar, sandwich (all Exp, remade lighter) | finds and items | must |
| stick, fir-cone, feather, acorn-cup, conker, snail-shell, egg-shell, button, wool, beetle-wing | Roo's Interesting Things (pebble = stone; jay's feather = feather) | must (first five), should (rest) |
| bottle, umbrella (open; upturned is the same rotated), tunic (a soft cloth held out), eeyore-tail, notice, hammer, rope, broom, book (Owl's), balloon-burst, leaf-hat, malt-spoon, tigger-jar (Something Tiggers Might Like) | tale items and props | must |
| beech-nuts, blackberries, clover, acorns, watercress, condensed-milk tin | Tigger's Things to Try | should |
| fallen-nest, squirrel-dray, hazel-catkin | curiosities that are models | should |

### Done in code (no model)

Ground (moss patches in its vertex colours), paths, banks, water and its ripple marks, the trap's pit, rain, mist (soft layered cards and fog, stepped on twos), bees circling the bee tree, the rainbow, fireflies, butterflies (two tiny wing shapes), the spider's web with dew, the woodpecker's hole and falling chips, glints, dust puffs, clay crumbs, footprints, the pencil and nail, the exit-marker paper arrows, the tufts on Poohsticks, sign lettering (CanvasTexture), the map, the compass, the HUD buttons, the tale-done stamp and tick, all bubbles and menus.

### 2D, icons and UI

| ID | What | Tool | Size | Priority |
|---|---|---|---|---|
| concepts | a claymation concept picture for every new or re-dressed model (about 60), Pooh's as the style anchor | imagegen2 | 1024 | must |
| backdrop-* | 8 mood cards and the top-of-the-Forest card (a stream-valley card: should), tinted by time in code; painted after the camera test, mock pictures as references | nanogen `pro`, 21:9 2K, cropped | about 2048×768 after the crop | must |
| journal-paper | cream paper with deckled edges (also the map's paper) | nanogen | 1600×1000 | must |
| icons | finds, curiosities, Relations, bag items: `claygen sprites <name> --angle three-quarter --size 128 --no-shadow` (transparent); silhouettes made from the alpha with Pillow; code-made curiosities (rainbow, fireflies, butterfly, web, woodpecker) shot from the game on a transparent canvas by `tools/icons.mjs` | claygen, tools | 128 px | must |
| knack icons | 8 (Think, Squeeze, Plod, Fly, Dig, Roo out, Roo in, Bounce): `claygen sprites <friend> --clips <knack clip> --angle three-quarter --size 384 --no-shadow` (sprites has no crop), one key frame cropped to head and shoulders with Pillow from the JSON's feet anchor and height in pixels, scaled to 128; each checked at 76 px | claygen sprites + Pillow | 128 px | must |
| map stamps | each of the 28 places (and its variants) from the play camera's angle, framed on the set piece, trees above 0.6 m and puppets hidden, soft deckled mask | tools/stamps.mjs | 192 px | must |
| app icons, favicon | a Pooh sprite on cream (maskable margin) | claygen sprites + Pillow | 512, 192, 180, 32 | must |
| social card, GitHub preview | the title diorama | screenshots | 1200×630, 1280×640 | must |

### Audio (audiogen)

| ID | What | Priority |
|---|---|---|
| music | 10 pieces for the 11 kinds (the finale is the title waltz plus a sting; about 16 minutes) | must (title, paths ×2, woods ×2, home, enchanted, fanfare), should (rest) |
| ambience | 10 loops, 20 to 30 s each | must |
| pips | 10 | must |
| sfx | about 75 effects above | must |

Audio is re-encoded with ffmpeg: music at 48 kbps mono, ambience at 64 kbps, effects at 64 to 96 kbps.

## Tech plan

- **Files:** `game/index.html`, `game/src/` (main.js, stage.js (builds a place from data), woods.js (generator), wander.js (lost-and-found rules), friends.js (movement, knacks, Roo on his own), npc.js (the placement rule), tales.js (the script runner, lead-ins, where next), talk.js, journal.js, map.js, ui.js (HTML menus and bubbles), input.js (keys, touch with tap-to-walk, mouse, gamepad), audio.js (music kinds, ambience, pitch rates), save.js, camera.js, signs.js (CanvasTexture lettering), models.js (loading, cloning, applyClay), debug.js), `game/data/` (places/*.json, places.json index, links.json, woods.json, friends.json, finds.json, tales.json, talk.json, curiosities.json, camera.json, audio.json, models.json (each model's file, kind, height, triangles, GLB primitives, collider, sign face, still or puppet, casts shadow on phones)), `game/assets/models/*.glb`, `game/assets/audio/`, `game/assets/img/`, `game/vendor/claygen/` (kit + three r186), `game/vendor/gh-feedback.js`, `report.js`, `game/fonts/`, `sw.js`, `manifest.webmanifest`, `game/spike/` (the camera test page), `tools/` (wander-sim.mjs, tale-check.mjs, data-check.mjs, budget.mjs, bench.html, stamps.mjs, icons.mjs, quantize.mjs, tune.py, solve/replay scripts; a `tools/package.json` holding `@gltf-transform/cli` as a dev dependency, installed once, so tools run offline; the game itself has no build step).
- **Data first:** places, links, variants, finds, tales, talk and woods are JSON. Adding a place is a new `places/<id>.json` and its links; no code change. `data-check.mjs` checks: every link both ways; every find, spot and tale step reachable by each friend it's for, with that friend's crossings (and the Roo rule) in the variant current at that step, flagging any crossing a friend can't take; crossing-only places have every other edge blocked; stream edges agree with their neighbours (for the map); sign texts fit their faces; models are within their triangle targets; every step's last line names the next step's place; every home edge is a `woods` edge; the camera projections ("Camera and the look"); every screen's summed budget (below). A playwright check measures the exit labels' and bubbles' cap height in the real font (≥ 11 CSS px at 844×390).
- **Building a place:** ground (a clay slab with soft rounded edges, a few height bumps and moss patches in its vertex colours), water and banks as clay shapes, the walk grid, the place's set pieces, edge dressing from its exits (woods edges thinner trees, path edges a trodden path and signpost, blocked edges their reason, crossings their barrier with a glint, the south edge low), exit markers, the far bank and card, scatter from its mood. The last 4 built places are cached.
- **Models:** each GLB loaded once; clones share geometry (`SkeletonUtils.clone` for puppets; plain clones for set pieces, sharing materials). Set pieces `applyClay(root, { still: true, boil: 0 })`, puppets `applyClay(root)`, one `unit` for the world. Ground cover, undergrowth, woods trees and far trees are InstancedMeshes with the clay material: one InstancedMesh per GLB primitive, so a kind with two primitives costs two draw calls; every instance shares the same finger marks, so instances are rotated and scaled at random. Loading: the cast and the home place's pieces first (behind the title), the rest in the background.
- **Budgets, per screen:** main pass **≤ 300,000 triangles**, shadow pass **≤ 110,000 on phones and ≤ 160,000 on desktop**, **≤ 250 draw calls** across both passes. Before a place is built (data-check, for every place and variant) and in the woods generator (for every screen it makes), the screen's cost is summed from models.json: triangles and primitives × instances × (1 + casts shadow); a woods screen over budget drops ground cover first, then undergrowth. Woods caps: ≤ 8 trees in ≤ 3 kinds, ≤ 24 undergrowth instances in ≤ 3 kinds, 150 to 200 ground-cover instances in ≤ 3 kinds. A puppet is about 19 primitives, so the cast on screen is most of the draw calls. **Shadow casters are capped on every device:** puppets, houses, the bridge, and the nearest 6 trees on phones (12 on desktop); ground cover, undergrowth and far trees never cast.
- **Measuring:** `budget()` sets `renderer.info.autoReset = false`, calls `renderer.info.reset()` once at the start of the frame, forces `shadowMap.needsUpdate = true` on that frame, and reads `renderer.info.render` after the lens's composer has drawn (by default three resets it on every `render()` call, so with the composer's passes it would show only the last fullscreen pass).
- **Download goal: under 30 MB in all**, checked per class by `budget.mjs`: models ≤ 12 MB, audio ≤ 11 MB, images ≤ 4 MB, code, data and fonts ≤ 3 MB. claygen GLBs are 24 to 28 bytes a triangle (POSITION, NORMAL, COLOR_0 as floats); `tools/quantize.mjs` runs `gltf-transform quantize --quantize-position 14 --quantize-normal 8` on each (KHR_mesh_quantization, read natively by three's GLTFLoader), measured at 0.59× on the spike's Pooh and stump (about 15 bytes a triangle), and each quantized model is checked on the camera page. Expected: models about 10 MB, audio about 9 MB (music 48 kbps mono, ambience loops 20 to 30 s), images about 3 MB. If a class is over, puppets are re-made at `--detail 0.8` first, then music trimmed to 90 s.
- **Rendering:** WebGLRenderer `antialias: false`, pixel ratio ≤ 1.5, the claygen lens, one shadow-casting light (2048 desktop, 1024 phone), `shadowMap.autoUpdate = false`, with an update on each stop-motion frame and on any frame a puppet moved (so shadows never lag a walking friend). On phones: `prints: 0`. **Step down when slow:** pixel ratio 1 if frames run over 25 ms; then blur 0 and half the scatter if still over 33 ms.
- **Loop:** fixed-step update with the StopClock at 12 fps ticked in `update()`; render every frame in play; still screens draw only when something changes.
- **Input:** one action layer (move vector, walk-to target, do, knack tap, knack hold, journal, pause, back) fed by keys, touch, mouse and gamepad; prompts follow the last device.
- **Audio:** Web Audio, unlocked on the first input; music by kind (above); ambience per mood; playback rates from audio.json; mute and volumes saved.
- **Saving:** localStorage `waw.v1` (versioned, with migration), saved on every change.
- **Install/offline:** manifest, service worker caching everything (models included) with a version stamp; the Install button in Settings.
- **Report a bug:** gh-feedback with `report.js`, in Pause and Settings.
- **Debug hook** `window.__game`: `state()` (screen, place or woods id, variant, friend, Roo away, position, N, departure, South streak, bag, tale states and steps, input device), `step(seconds, draw)`, `resume()`, `quiet(on)`, `goTo(placeId, edge?)`, `setFriend(id)`, `seed(n)`, `exit(dir)`, `talk()`, `do()`, `knack(hold)`, `give(item)`, `flags()`, `npcs()` (where each NPC is and why), `openTale(id, step?)`, `morning()`, `budget()` (renderer.info for this screen, measured as above, beside the models.json sum), `clearSave()`, and a frame log in update.
- **Phones:** checked in the play-test at 844×390 and 667×375 with touch.

## Cut list (in order)

1. Woods creatures beyond the robin (snail, toad, dragonfly), drawn in code as tiny clay shapes instead.
2. Tigger's Things to Try beyond eight (the rest become lines without props).
3. The second side of the new tales (Tigger's side of 15, Piglet's side of 16).
4. Evening (keep morning to golden); "Have a rest" still brings mornings.
5. Tale 11 (Small), keeping Small as a Relation.
6. Willow and alder (reuse beech and birch).
7. The all-seven gathering at Galleons Lap (keep each friend's finale).

Cutting a tale also takes it out of every tale order and the conflict order, and tale-check runs again.

Never cut: the seven friends, the 28 places, the woods and the lost-and-found rules, tales 1 to 8, 12 and 13, each friend's first own tale (9, 10, 14, 15, 16, 4E), lead-ins and where next, the journal, saving, any control scheme.

## Effort and cost estimate

- **Effort:** 28 hand-made places (with 9 variants) and a woods generator with 8 moods and knack spots; 7 playable friends (8 with Roo) and 4 more puppets (Christopher Robin re-dressed, Heffalump and Woozle recoloured, Tigger re-checked), with **45 new clips and about 20 ported**; about **82 new or re-made clay models** (11 puppets re-baked, 9 small creatures, about 19 houses and set pieces, about 27 trees, ground cover and undergrowth, about 32 finds, items and curiosities); 17 tales with per-friend variants (84 plays); about 450 lines of talk; the journal and its map. Biggest and riskiest: **frame rate** of whole clay dioramas on phones; **the sculpting time** for about 82 models at low detail; **the tale scripting** across the variants and the placement rule; and **the writing**, which must sound like Milne.
- **Cost:** concept pictures about 60 × $0.05 to $0.08 ≈ $4.50; backdrops (9 or 10) and paper (nanogen) ≈ $0.80; design-page mock pictures ≈ $3 (of the $5 allowed, $0.24 spent); music about 16 minutes ≈ $5; about 95 effects, ambience loops and pips at $0.12 ≈ $11.50, with retries ≈ $14; icons, stamps and social images free. **About $28 to $31 of the $50**, leaving room for retries. Models are free (claygen).

## Definition of done

- [ ] Starts with no errors at desktop (1440×900, 1280×720) and phone (844×390, 667×375) sizes.
- [ ] The first morning, for every friend: the greeting, a knack find on the home screen, and the first lead-in naming its place.
- [ ] Every friend can be chosen, walks, uses their knack (tap) and where-next (hold), and crosses exactly the crossings they should; Roo goes through the spinney's gap alone and back, and never into the woods.
- [ ] Every one of the 28 places (in every variant) is reachable by every friend it's for, and every link goes both ways; `data-check.mjs` passes.
- [ ] The woods follow the rules: `wander-sim.mjs` meets every target in its table, and a woods screen comes back the same in a visit.
- [ ] Every tale can be finished by every friend it's for, from New Game, out of order and interrupted, alone, in pairs and all open; `tale-check.mjs` passes; each tale and each own-side variant is played through in the browser, and every waiting step says what it waits for.
- [ ] Every find can be reached and picked up by its friend; a full journal for at least two friends in one run each.
- [ ] The game can always go on, even when played wrong (no soft-locks; never stuck in a corner, a crossing, the flood or Roo's far side).
- [ ] Every control works on every targeted platform: keys, touch (tap-to-walk and the stick), mouse, a PS5 controller and an Xbox one.
- [ ] Every screen looks finished at every targeted size, from the first load; all four exits and their markers are on screen everywhere (the camera.json projections pass at 844×390, 667×375, 1280×720 and 1024×768); finds and Relations are visible at phone size; every tale-shot moment is screenshotted with its subject in frame.
- [ ] Performance gates: (a) `tools/budget.mjs` reads `renderer.info` on all 28 places in every variant and 50 seeded woods screens (evening and rain included): every one within the per-screen budget (main pass ≤ 300,000 triangles, shadow pass ≤ 110,000 on phones, ≤ 250 draw calls) and matching its models.json sum; (b) at 844×390, pixel ratio 1, prints 0, in the play-test's software browser, every place's frame time is within 1.5× of `tools/bench.html` (three cast models in a plain room, about 80,000 triangles) measured in the same run; (c) a `?fps` overlay, and a line in the report asking the person to try it on their phone.
- [ ] Every model is within its triangle target and quantized; the whole game downloads in under 30 MB, each class within its limit.
- [ ] Music plays by kind without restarting between screens of the same kind; ambience per mood; every action has its sound; pips and chimes are in one key; mute works.
- [ ] Progress is saved and restored, per friend.
- [ ] Installs as an app and works offline.
- [ ] No film studio is named anywhere in the game, its pages or its files.
