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
  - **A day goes by.** A visit starts in the morning and turns gently to evening as you wander; going to bed at home brings the next morning. Nothing is ever missed by it. Four tales begin with the weather on a morning (rain, a Blusterous wind, and snow for two of them), and after a friend's snowy tale, snow comes back every fifth morning (Change 1).
  - **Quotations:** a few short lines from the books (public domain in the US); most lines are new, in Milne's voice.
  - **"And so on"** places added from the books: Christopher Robin's house, the bee tree, the sandy pit, Pooh Corner and its little pine wood, the gorse-bush, the North Pole by the stream, Big Stones and Rocks, Rabbit's Friends-and-Relations, Galleons Lap (the Enchanted Place), the Wolery. **New places in their spirit:** the Tall Pine, the Little Island, the Thistle Field, the Bramble Hollow.
  - **Lettering:** IM Fell English for place names and tale titles; Patrick Hand for speech, signs and UI (it was the person's choice in their earlier Pooh game). Both OFL and bundled.

## The player's fantasy

Being one of the friends on a long, lovely, aimless day: pottering out of your own front door, calling on friends, poking about in the bracken, getting a little bit lost and finding your way home, with the funny small adventures of the books happening to *you*.

## Core loop

- **10 seconds:** walk through a little clay diorama, find something (a honey pot behind a stump, a robin, a notice on a tree), talk to a friend, use your knack (Owl lifts off, Tigger bounces up a bank, Roo hops out).
- **A few minutes:** pick an exit, follow a path to a place you know or step off into the woods. In the woods each screen is new and lovely, and about one in four has a knack spot made for you; sooner or later the path finds you again, or three South steps take you home. A tale moves on a step.
- **A sitting (10 to 30 minutes):** finish a tale or two, fill a row of your journal, maybe go home to bed.
- **Long term:** seven friends, each with their own twelve finds, twelve to fourteen tales and their own way through the Forest, and Christopher Robin's school-bag of twelve small things, which they fill together; the Enchanted Place waits at the top of the Forest for each friend who has done all their tales.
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
- **Walking surfaces:** each screen has one walk grid (5 cm cells, 60 × 40) built from the place data (water, bank and wall polygons; the bridge deck as a ramped height strip along its span, its rails as walls; an island's outline) and the models' colliders from models.json (circles, or boxes turned with the piece: houses, banks, furniture and fences are solid from every side, on foot and for Owl in the air), inflated by the friend's radius. It drives tap-to-walk (A* on the grid, smoothed), the woods scatter check (reseed if any exit, find, spot or NPC stand is unreachable from every entrance), data-check, and Owl's landing (the nearest walkable cell below him; flying, he uses a looser grid blocked only by things over 0.15 m). **Knack spots are short staged moves** that start and end on the ground (Tigger bounces up the bank, grabs the find, lands back; Eeyore wades to the stone island and back), never a second walkable level.
- **South-edge dressing stays low** (≤ 0.15 m: heather, stones, low ferns) so the friend and the south exit are never hidden. Anything taller that comes between the camera and the friend fades to 30% while it does. Other friends never fade (a see-through Heffalump at Piglet's door is a ghost); the one puppet that may fade is your own friend, as a whole figure, when they stand in front of the face of a friend the moment is about.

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

**The South streak** counts South steps in a row of these kinds: any exit taken from a woods screen (resolved or not, the way back included), and a path screen's `woods` edge taken South. Any other step (another direction, a path link, a crossing, a burrow, a staged move) sets it to 0. The streak isn't shown in the HUD (How to Play gives it as a tip: "If you're lost, go South three times.").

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
- **Bed:** at home, Do at your door: "Have a rest" (after the first 8 screens, or from the first screen whenever a weather tale is next) or "Go to bed" (evening) ends the day with a little card ("And so to bed.", a soft sleepy sound) over tonight's screen, and once it is done the next morning begins at home (its light and weather only then: a snowy morning is never seen under the bedtime card).
- **Mornings bring lead-ins and weather.** Rain comes only for tale 7, a Blusterous wind only for tale 14, snow for tale 3S (Pooh, Piglet) or 17 (the others) and then every fifth morning, each on a morning at home (below; snow is described in Change 1). Whenever one of them is next, the where-next thought and the journal say so: "Perhaps I'll go home and have a rest, and see what the morning brings." Misty woods moods are always misty; the Floody Place always has puddles.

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
- **Christopher Robin's school-bag (the eighth collection, shared; Change 1):** twelve small things of his (a pencil marked HB, an india-rubber, a ruler, blue chalk, a marble, a tin whistle, a sixpence, a ball of string, a little boat; and in the woods a spinning-top, a knotted handkerchief, a copy-book) that any friend can find and put in his school-bag at his gate. They are kept on a journal page shared by every friend in the save. They don't count towards a friend's own twelve.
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

- A tale is **closed**, **open** or **done**. Each friend has a **tale order** (below). The next closed tale in it gets its **lead-in** on each morning at home (a friend at your door, or a notice on it in Owl's spelling) and whenever a tale is done (its last speaker says it: "Speaking of which, it's Eeyore's birthday, and he's at his Gloomy Place, being gloomy."). The last speaker says it only if the line suits them (never a line about themselves, nor another friend's first-person line: a lead-in's `afterBy` names who may say it); else the friend it was written for says it, if they're here; else it waits for the morning, when they come to your door with it. A lead-in that is a thought stays a thought, and one marked `morning` (18's, Piglet waking up thinking of the Heffalump) only ever comes on a morning at home. **Every lead-in names the place.** A step whose place is where you're standing when it opens (an `enter` there, with no screens to walk first) begins at once.
- **Arriving only offers.** Reaching a tale's place (or meeting its friend) before its lead-in offers the tale with a line ("Eeyore looks gloomier than usual. Perhaps later."); it opens only if you talk or Do there. The weather tales (7, 14, 3S and 17) open only on a morning at home, and the finale (13) only by its lead-in.
- **Your current tale** is the open tale you most recently were led into, opened, moved on, or talked or Did at its place; with none, the first open tale in your tale order. The where-next thought and the journal hint follow it, so walking past another tale's place never takes your hint away, and any tale you take up becomes current and gets its cast.
- **Every step's last line names the next step's place** (as lead-ins do); data-check fails a step that doesn't.
- **Waiting steps say so aloud** in the friend's voice, and the where-next thought repeats it: "Now we go away for a bit, quietly, and come back. (Four places.)"; "More tracks! Two Woozles now. Once more round."; "Not before you've tried three other things, dear."
- **Galleons Lap before the finale:** no one is there; your friend says "It feels like a place for later, when all the Things are done," and the where-next thought counts the tales still to do.

### Where the friends are (NPC placement)

- Each NPC stands where the **open tale steps whose `cast` needs them** put them; otherwise they're at home doing their home thing. A friend who gave a lead-in is **reserved** for that tale (at its place) until it starts.
- A step that needs an NPC **fetches** them: they are at the step's place when you get there ("Christopher Robin went the quick way"). Talking to Christopher Robin at his house for a tale sends him ahead to the tale's place; he's there when you arrive.
- **Conflicts only:** when two open steps (or a reservation) need the same NPC, the current tale's step wins; any other tie goes by this fixed order: **7, 14, 3S, 17, 8, 12, 16, 15, 2, 18, 6, 4/4E, 5, 11, 9, 10, 3, 1, 13**. The step that loses waits and says so ("Roo is up the Tall Pine with Tigger just now"). The current tale always has its whole cast, so it can always go on.
- **Poohsticks partner:** while tale 1 is open, the friend who brought its lead-in, else the first free friend in [Piglet, Pooh, Rabbit, Roo (with Kanga), Tigger, Eeyore, Christopher Robin] (not you), stands at the bridge. If none is free, you race two sticks of your own ("Left one. No, right one.").
- Lead-in visitors stand at your door only for the morning moment, then go ahead to the tale's place.

### The tales

| # | Tale | Who | How it goes (for most friends; variants after) | Lasting change |
|---|---|---|---|---|
| 1 | **In Which We Play Poohsticks** | all | Lead-in names the bridge. Do at the stick pile (Roo chooses a fir cone); your stick has a little tuft of your colour, the partner's theirs. Drop it from the upstream (north) rail beside the partner, cross to the downstream rail, watch whose comes out first ("Yours!"). Win or lose, a cheer. Second game: Eeyore comes floating under the bridge, backwards, and Tigger arrives ("I didn't bounce. I coughed."). Done after the second game; games and wins are kept. As Eeyore: the second game is your float (gently spinning, out on the other side). | none |
| 2 | **In Which a Heffalump Is Nearly Caught** | all but Owl | Lead-in names the trap. Piglet (or Pooh, if you're Piglet) explains the Cunning Trap. Put one of your own things in as bait (from your home source: lent, not lost). "Now we go away for a bit, quietly." After **4 other screens**, come back: a real Heffalump sits at the bottom eating the bait, says "Oh!", climbs out on the sticks and ambles off; after this it's sometimes glimpsed in the woods. As Piglet: you come back early and see a Herrible Hoffalump (Pooh with a honey jar on his head); you run to Christopher Robin; he laughs, and the real Heffalump peeks in from the trees, seen only by you. | none |
| 3 | **In Which We Track the Woozles** | all (Pooh and Piglet's orders list 3S in its place; 3 is kept for them only in a save that already has it) | Lead-in names the spinney. The ring path runs at least 0.35 m inside every edge, with short spurs out to the exits. Passing the four larch stumps in order (either direction) is one lap; laps are counted by stumps passed, so leaving and coming back keeps your progress, and it's said aloud ("Two stumps to go"). After each lap there are more tracks (yours). After the third, Christopher Robin calls down from a low branch (0.4 m; the tale shot): "Silly old Bear, what *were* you doing?" (per friend), and you see the tracks were yours. Leaving, a real Woozle peeks round a larch and scurries off. | none |
| 4 | **In Which Eeyore Loses a Tail and Finds One** | all but Eeyore | Lead-in names the Gloomy Place. Eeyore has no tail. "Somebody must have taken it." Go to Owl's home: the bell-pull by his door looks familiar (Do). (Eeyore stays tailless, and the bell-pull stays his tail, until this is done.) Owl found it over a bush. Take it (bag) to Eeyore; Christopher Robin meets you there and nails it on; Eeyore frisks about. As Owl: you realise your own bell-pull is the tail and take it down. | Eeyore's tail is back |
| 4E | **In Which Eeyore Looks for His Own Tail** | Eeyore | (Eeyore has been tailless from the start, without noticing.) One morning you notice: no tail. Each friend's home says they haven't seen it (the where-next thought lists who's left); Owl's bell-pull is it ("I thought it looked familiar"). Christopher Robin meets you at Owl's and nails it on. | as 4 |
| 5 | **In Which Eeyore Has a Birthday** | all | Lead-in (a friend comes by): it's Eeyore's birthday, at the Gloomy Place, and nobody knows. Bring a present: Pooh takes a pot of honey from his larder and eats it on the way (after 3 screens: "a Useful Pot"); Piglet carries a red balloon from home, which goes POP when he trips at the Floody Place or after 3 screens; everyone else brings one of their own things from their home source (Tigger: the jar of Something Tiggers Might Like). Eeyore puts the burst balloon in and out of the Useful Pot, very happy. As Owl: you write HIPY PAPY... on the pot first (Do at Pooh's). As Eeyore: friends come to you; you put the balloon in the pot and take it out (Do), as long as you like. | none |
| 6 | **In Which a House Is Built for Eeyore** | all | Lead-in names Pooh Corner. Pooh and Piglet are thinking (or, as them, you are): Eeyore has no house. In the Little Pine Wood is a heap of sticks. Carry six (Do, six times) to the build spot at Pooh Corner (Do): a house of sticks. Eeyore and Christopher Robin arrive, puzzled: his house has gone from the pine wood... and here it is, better than ever: "the wind must have blown it." As Eeyore: your house has gone; you tell Christopher Robin and find it at Pooh Corner. For the five whose tale 17 comes just before it, it happens in the snow, and it needs 17 done (Change 1). | Eeyore's house stands at Pooh Corner |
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
| 3S | **In Which Pooh and Piglet Go Hunting and Nearly Catch a Woozle** | Pooh, Piglet | The snowy day (Change 1): tale 3 re-staged in the snow, with real footprints round the spinney; takes the place of 3 in their orders (`insteadOf`); in a save that already has tale 3 done, it comes as a bonus snowy tale. | none |
| 17 | **In Which It Snows, Tiddely Pom** | Eeyore, Owl, Rabbit, Kanga and Roo, Tigger | The snowy day (Change 1), directly before tale 6, as in Milne's own snowy chapter: a snowy thing at home, Pooh's Snowy Hum sung to Eeyore at the Gloomy Place in the snow, three friends found warm by following their footprints, Christopher Robin's fire, and Pooh's plan to build Eeyore a house. The snow lasts through tale 6. | none |
| 18 | **In Which Piglet Meets a Heffalump, Who Has Heard of Piglets** | Piglet | (Change 1) After tale 2: big footprints to the Six Pine Trees, a frightened Heffalump behind a pine, Piglet squeezes small, haycorn tea at his house. | the Heffalump says hallo in Piglet's woods |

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
| Pooh | 1, 9, 4, 2, 3S, 5, 6, 7, 8, 11, 12, 13 | 12 |
| Piglet | 1, 2, 16, 4, 18, 3S, 5, 14, 6, 7, 8, 11, 12, 13 | 14 |
| Eeyore | 1, 4E, 2, 3, 5, 17, 6, 7, 8, 11, 12, 13 | 12 |
| Owl | 1, 4, 3, 14, 5, 17, 6, 7, 8, 11, 12, 13 | 12 |
| Rabbit | 1, 11, 2, 4, 3, 15, 5, 17, 6, 7, 8, 12, 13 | 13 |
| Kanga and Roo | 16, 1, 2, 4, 3, 5, 17, 6, 7, 8, 11, 12, 13 | 13 |
| Tigger | 10, 1, 2, 4, 3, 15, 5, 17, 6, 7, 8, 11, 12, 13 | 14 |

20 tales in all (1 to 18, plus 4E and 3S), 90 tale plays (Change 1 added 3S, 17 and 18; before it, 17 tales and 84 plays). Tale 2 is not Owl's (a flying Owl and a pit make a thin variant). No tale opens before the tales it needs (`needsDone`: 18 needs 2, 6 needs 17 where 17 is in the order, the bonus 3S needs 3), and no weather tale opens while another is open or its snow is still lying (Change 1). Eeyore's own tales are 4E and his side of 6; his finding of the Wolery is in tale 14 (as an NPC).

**Breakable-puzzle check** (adventure guide): no tale item can be used elsewhere, used up for good, dropped or sold; no door locks; nobody leaves for good. Lasting changes are story ones only (above). Every trigger is at a place the friend can reach in the variant current at that step (during the flood, Piglet's house is reached only by the umbrella moment or Owl's flight, and that is the step that's next). Weather tales can only stall until the next morning, and "Have a rest" at home always brings one. Every bait and present comes from an endless home source, so no friend (Tigger included) is ever without one. A parked Roo always comes back with the step that parks him. The `tools/tale-check.mjs` solver models flags, bag items, place variants, NPC positions (by the placement rule), screen counters (as "walk N screens", always possible) and mornings (always reachable by going home). It checks every tale for every friend alone, every pair open at once, and all of a friend's tales open at once, and that each can always be finished. Change 1's tales, the snow and the school-bag have their own check, in that section.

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
| 3S snowy Woozles | Piglet sweep (snow); Pooh walk round; Christopher Robin wave on the branch (muffler shown) | |
| 17 snowy day | Owl read (the notice), Rabbit dig, Roo jump into the drift, Tigger bounce and flinch (the clump), Eeyore idle and shake (flinch, re-timed), Pooh talk (the Hum) | |
| 18 Heffalump | Heffalump **tremble, talk, sit, eat, idle** (new but sit); Piglet squeeze (held), talk, give | |

Kanga with Roo out is the same Kanga model with its Roo parts hidden (the Exp `kanga-alone` model, which has only `wait` and `idle`, isn't used). Exp walks were made for a side view: every walk and run is re-checked from three-quarters above.

**New clips: 45** (talk 9, sit 9, think, squeeze, sweep, write, sigh, plod, dig, three walks, swim, cling 2, taste, hammer, climb-out, peck, and 10 for the small creatures), **plus about 20 ported** from Exp `-hold` and `-scene` files. Change 1 adds 4 for the Heffalump (idle, tremble, talk, eat).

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
- **Play:** the diorama; the place name in hand lettering top centre (fades after 3 s; tap it to see it again); the bag top left beside Pause; Map (a folded paper map that opens the journal's map; N on the keyboard, View on a controller), Sound and Journal top right; Do and Knack on touch.
- **Speech bubbles:** a paper bubble over the speaker's head, name in small caps, the line, a ▸ for more. Do moves on; walking away closes it. Thought bubbles (where next, Pooh's Think) are cloud-shaped.
- **Journal** (a little book on cream paper, turning pages): **Finds** (the friend's 12, silhouettes until found, and the woods extras), **Tales** (the "In Which" list, ticked, with the where-next hint in the friend's voice), **Places** (the map, below), **Curiosities** (the 20 woods things), **Friends** (all seven: their progress), and **Christopher Robin's School-bag** (Change 1: the twelve shared treasures, who found each and whether it's in the bag, and the gold star when it's full; the same page for every friend). Opening it pauses play.
- **The map** is drawn in code at runtime from the place data, on the journal paper: each visited place as a small stamp (that place rendered from the game's own stage by `tools/stamps.mjs`: from the play camera's angle, framed on its set piece, trees above 0.6 m and all puppets hidden, a 192 px crop with a soft deckled mask), dotted lines for the links, the stream as a wavy line through the places whose data has stream edges, a little flag for "you are here". Unvisited places don't show.
- **Tale done:** a short card in the journal's style ("In Which a Heffalump Is Nearly Caught", with a stamped tick), a little fanfare, two seconds, then back to play.
- **Pause:** Resume, Journal, How to Play, Settings, Report a bug, Choose a different friend, Back to the title.
- **Settings:** Music volume, Sounds volume, Mute all, Vibration (controller), Text size (normal / large / larger: 1, 1.2 and 1.5 times, for all the words but the title's own lettering and the signs in the Forest, which are part of the picture; in the saved size from the title on. A screen that no longer fits scrolls, by touch, keys and controller, and on a phone a long line in a bigger size is said in parts, so its bubble keeps off the friend saying it), Reduce motion (no camera follow, no screen-change dip, still glints), Install as an app (when the browser offers it), Report a bug, Erase all progress (asks twice).
- **How to Play:** one storybook page per device (keys, touch, controller), and four lines: walk about, look for things, hold your knack if you're not sure where to go, and if you're lost, go South three times.
- **Credits:** Made by Rich Conlan (idea), after *Winnie-the-Pooh* (1926) and *The House at Pooh Corner* (1928) by A. A. Milne, with drawings by E. H. Shepard; "Made with gamegen and claygen, whose clay look began with claymation by Narinthon Yangngam" (each linked); music and sound made with ElevenLabs; fonts IM Fell English and Patrick Hand (OFL).
- **Evening and bed:** "And so to bed" card, then morning.
- **Turn me sideways** (phones in portrait): Pooh's sprite, tipped on his side, on cream.

## Win, lose and progress

- **No losing.** No health, no timer, no failing. A bump into bees makes the friend flinch ("Oh, bother!"). You can always walk on.
- **"Winning":** each friend's tales and finds; the Enchanted Place finale when a friend's tales are done; the whole cast at Galleons Lap when all seven have reached it.
- **Saved** (localStorage, key `waw.v1`, written on every find, tale step, screen change and setting): per friend: finds, tales and their step, flags, place variants, home (Owl's can move), places visited, curiosities, Poohsticks played and won, where they stopped; plus settings, and (Change 1) the shared school-bag, and per friend their pocket, weather and last snowy day. NPC positions aren't saved (the placement rule gives them). Woods screens aren't saved: a friend who stopped in the woods continues at the departure path screen; Roo away resumes in the pouch.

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
| snow | (Change 1) path and woods screens on a snowy day | celesta and music box with a soft clarinet, a sibling of paths-morning |

- **Ambience** (a second layer, per mood or place, crossfading 0.8 s on every screen change): birdsong (morning), summer woods (day), stream, rain, bees (the bee tree), evening crickets, wind on the heath, mist hush, Blusterous wind (tale 14), boggy frogs (the Gloomy Place); and (Change 1) snow-hush on snowy days.
- **One key:** every pip and the find chime are tuned to C major pentatonic. `tools/tune.py` measures each sound's pitch and writes a playback rate into `data/audio.json`; the find chime is one bell played at a different pentatonic step per friend.
- **Effects** (one per action): footsteps ×9 (padded bear, piglet patter, hooves, owl waddle, rabbit thump, kanga's soft bound, roo tiny hop, tigger boing, Christopher Robin's sandals) and hollow wooden footsteps on the bridge; knacks: Pooh's think (soft woodblock taps), Piglet's squeeze (a squeaky rustle), Eeyore's push through a thicket (crunch) and wade (splosh), Owl's wings, glide and landing, Rabbit's dig (scrabble), burrow dive and pop, Roo hop-out and hop-in, Tigger's big bounce, Kanga's landing; finds: chime, clay-crumb pop, item into the bag; journal open, close, page turn; tale stamp; UI move, select, back; screen-change paper rustle; crossing glint (when you can cross); South-home chime; bubble pips ×10; Pooh's hum (three little bassoon hums); door knock; bell-pull ring (Owl's); Pooh's small brass bell; splash; plop (Poohsticks); stick pick-up and drop; balloon pop and balloon deflating; honey glug; bees' buzz and angry bees; Heffalump "Oh!" (a soft tuba note) and climbing out (scrabble and sticks); Woozle scurry; Tigger's "hoo-hoo" (a bouncy whistle); Tigger tasting (a munch, then "pthoo"); umbrella open; bottle clink and throw; pencil writing; hammer taps; wind gust and tree crash (tale 14); rope creak; bath splash; cupboard creak; broom sweep; Eeyore's sigh; squelch (boggy ground); a heap of friends falling (soft bumps); woodpecker tapping; robin chirp; a bird's wing flutter; "And so to bed" (a soft sleepy chime); rainbow shimmer; evening owl hoot. About 75 effects. Change 1 adds 18 (snow crunches, the clump, the snow sweep, Eeyore's shake, Roo's drift, ice, the satchel, the treasures, string, the gold star, the Heffalump's tremble and step, a haycorn crunch, three snowy hums).

## Asset list

Heights in meters, as placed in the game. "Exp" means from An Expotition to the North Pole (the sibling project `expotition/.gamegen/clay/*.model.js`), re-made from its source; only non-snowy Exp models are used, except Change 1's snow pieces (drift, snow-clump, and the `snowcap.js` helper). **Change 1's models** (the school-bag, twelve treasures, gold star, snow pieces, three puppet re-bakes) are listed in "Change 1 › Art".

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
| piglet | Piglet | Exp | port lift, give; Change 1: a hidden knitted `scarf` part, shown on snowy days | 0.22 | idle, walk, run, jump, fall, flinch, cheer; **talk, sit, squeeze, sweep, write** | must |
| eeyore | Eeyore (tail is its own part, hidden until tale 4 / 4E is done) | Exp | port lift, give | 0.38 | idle, walk, run, jump, fall, flinch, cheer; **talk, sit, sigh, plod** | must |
| owl | Owl | Exp | port lift, give, read | 0.30 | idle, walk, jump, fall, flinch, cheer, flap, glide; **talk, sit** | must |
| rabbit | Rabbit | Exp | port lift, give, list | 0.37 | idle, run, jump, fall, flinch, cheer, dive; **walk (busy hop), talk, sit, dig** | must |
| kanga | Kanga with Roo (Roo parts hidden when Roo is out) | Exp | port lift, give, tidy | 0.41 | idle, run, jump, fall, flinch, cheer; **walk, talk, sit** | must |
| roo | Roo | Exp | | 0.16 | idle, run, jump, fall, flinch, cheer, hop-out, hop-in; **walk, talk, sit, swim, cling** | must |
| tigger | Tigger | Exp | re-check against Shepard: lankier and longer, muted ochre with darker brown stripes (not ginger); port lift, give | 0.38 | idle, walk, run, jump, fall, flinch, cheer, bounce; **talk, sit, cling, taste** | must |
| robin | Christopher Robin | Exp | **re-dress for summer** (new concept picture first): loose smock, shorts, bare legs, sandals; no muffler, no wellingtons; port give. Change 1: the Exp muffler and wellingtons come back as hidden parts, shown on snowy days | 0.62 | idle, walk, open, cheer, wave; **talk, sit, hammer** | must |
| heffalump | Heffalump, our own | Exp | recolour soft grey-blue, round clay ears instead of leaf ears, no leafy tuft | 0.75 | walk, sleep, oh, sit; **climb-out**; Change 1: **idle, tremble, talk, eat** | must |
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
| backdrop-winter-* | (Change 1) winter-woods, winter-pine, winter-top, winter-stream (must), winter-birch, winter-heath (should): edits of the existing cards under snow | nanogen `pro` edit | as above | must / should |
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

Never cut: the seven friends, the 28 places, the woods and the lost-and-found rules, tales 1 to 8, 12 and 13, each friend's first own tale (9, 10, 14, 15, 16, 4E), lead-ins and where next, the journal, saving, any control scheme. Change 1 has its own cut list and never-cut list (in its section).

## Effort and cost estimate

- **Effort:** 28 hand-made places (with 9 variants) and a woods generator with 8 moods and knack spots; 7 playable friends (8 with Roo) and 4 more puppets (Christopher Robin re-dressed, Heffalump and Woozle recoloured, Tigger re-checked), with **45 new clips and about 20 ported**; about **82 new or re-made clay models** (11 puppets re-baked, 9 small creatures, about 19 houses and set pieces, about 27 trees, ground cover and undergrowth, about 32 finds, items and curiosities); 17 tales with per-friend variants (84 plays); about 450 lines of talk; the journal and its map. Biggest and riskiest: **frame rate** of whole clay dioramas on phones; **the sculpting time** for about 82 models at low detail; **the tale scripting** across the variants and the placement rule; and **the writing**, which must sound like Milne.
- **Cost:** concept pictures about 60 × $0.05 to $0.08 ≈ $4.50; backdrops (9 or 10) and paper (nanogen) ≈ $0.80; design-page mock pictures ≈ $3 (of the $5 allowed, $0.24 spent); music about 16 minutes ≈ $5; about 95 effects, ambience loops and pips at $0.12 ≈ $11.50, with retries ≈ $14; icons, stamps and social images free. **About $28 to $31 of the $50**, leaving room for retries. Models are free (claygen). (Spent: $21.58.)
- **Change 1** (its own $20 budget): about 22 models (free), 4 concept pictures, 6 winter backdrop edits, 3 pieces of music, 1 ambience loop and 19 effects: **about $8.60 (up to $11) of the $20**. The biggest code is the Forest-wide snow look. Details are in "Change 1 › Effort".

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
- [ ] (Change 1) The snowy day comes for every friend by their order (for the five, directly before tale 6, with the snow lasting through it; for an old Pooh or Piglet save with tale 3 done, as a bonus) and then every fifth morning; no two weathers are ever on at once, and a reload never changes the weather; every place and woods screen looks finished in snow at every size, with exits, labels, glints and treasures readable; every snowy screen is within budget; tales 3S, 17 and 18 play through for every friend they're for, and tale-check passes; all twelve treasures can be found by any friend, given across friends, and the full moment and stars show in every journal; old saves from before the change load and carry on; every friend's tale replays and the whole Pooh run pass.

## Change 1: a winter day, the school-bag and the Heffalump's tale

The request (2026-12-15): "Add the three proposals." That means: **(1)** a snowy winter day in the Forest, with Pooh and Piglet tracking footprints round the spinney in the snow; **(2)** Christopher Robin's school-bag of small treasures, an eighth collection that all the friends add to; **(3)** the Heffalump's own side of the story, as a tale for Piglet. Everything else stays as it is. The change budget is $20. Nobody is hurt and nothing can be failed, as before.

### What the player sees and does

- **A snowy morning.** On a morning at home, when the snowy tale is next, the morning card says "It snowed in the night, and in the morning it went on snowing, softly, all over the Forest." The whole Forest is snowy that day: every path screen and every woods screen, the title excepted. Snow lies on the ground, on top of every tree crown, house, fence and stump, and on the far bank. Snow falls slowly. Every friend leaves footprints, and so do the friends you meet. The stream has an icy rim and the puddles are frozen. Little puffs of breath come from everyone, and the light is cool and white. The friends are each doing a small snowy thing at home (below). No exit, crossing or rule changes: the snow is how the Forest looks, not a new map.
- **Pooh and Piglet track the footprints round the spinney.** For them, the snowy day is Milne's own chapter, **tale 3S, "In Which Pooh and Piglet Go Hunting and Nearly Catch a Woozle"**, and it takes the place of tale 3 in their tale orders. The snow in the Larch Spinney is fresh and untrodden when you get there, so the only tracks round it are the ones you make: you come back to the first stump and there they are. Each lap adds more, and on the last you can see whose they are before Christopher Robin tells you. A Pooh or Piglet who has already done tale 3 (an old save) gets 3S as a **bonus snowy tale** on a later morning, so nobody misses the snowy Woozle hunt.
- **Everyone else gets a snowy day of their own, tale 17, "In Which It Snows, Tiddely Pom"** (Eeyore, Owl, Rabbit, Kanga and Roo, Tigger). It comes directly before tale 6, the house for Eeyore, as in Milne, where that is the snowy chapter. You do a small snowy thing at home, hear Pooh sing his Snowy Hum to Eeyore at the Gloomy Place, where Eeyore is standing in the snow, follow three friends' footprints to see that they are warm, and end up at Christopher Robin's fire, where Pooh decides to build Eeyore a house. The snow lasts through the nights until tale 6 is done, so the house is built in the snow.
- **Snow comes back now and then.** Once a friend's snowy tale is done (3S, 17, or, in an old Pooh or Piglet save, tale 3), every fifth morning in that friend's Forest is a snowy one ("It had snowed again in the night."). This doesn't happen while a weather tale is open or next, or while tale 12 (Roo swimming) or 13 (the finale) is open or next. There is no tale on these days, only the snow, the friends' snowy moments and their snowy talk. The snow melts overnight ("In the night the snow went away, the way it does.").
- **Christopher Robin's school-bag.** It hangs on his garden gate. It has a hole in it, and twelve small things of his have fallen out all over the Forest: nine on the paths and three that turn up in the woods. Any friend can find them. A found thing goes in that friend's pocket (one icon in the bag at the top of the screen, with a number) and is put in the school-bag with Do at his gate. A sixth journal page, **"Christopher Robin's School-bag"**, is shared by every friend in the save. It shows each thing, who found it and where, and whether it's in the bag yet. When the twelfth goes in, Christopher Robin tips the bag out on the grass, counts everything, mends the hole with the ball of string (one of the twelve), and gives a gold star "for everybody".
- **Piglet meets the Heffalump.** **Tale 18, "In Which Piglet Meets a Heffalump, Who Has Heard of Piglets"** opens only once tale 2 is done. Piglet follows very big footprints to the Six Pine Trees. There a Heffalump is hiding behind a pine much thinner than it is, and trembling, because it has heard that Piglets are Fierce. Piglet squeezes himself small (his knack) so as to look less fierce, and they find they were frightened of each other. The Heffalump comes the quiet way to Piglet's house for a haycorn. After that, in Piglet's Forest, the Heffalump in the woods sits and says hallo.

### 1. The winter day

**The snow is a Forest-wide weather, not a place variant.** Rain and the Blusterous wind live in place variants (`flooded`, `blustery`), because they change exits and set pieces in a few places. Snow changes only the look, everywhere, so it is a separate state per friend's Forest (`fs().weather = { kind: 'snow', until: 'tale' | 'morning', tale, day }`: `tale` is the tale whose end lets it melt, `day` the `fs().day` it was set or last kept on). Every place and every woods screen read it as they are built. Exits, crossings, colliders, the walk grid, stands, spots and finds are the same with or without snow. So wander-sim and tale-check need no new map states, and the stage cache key gains the weather (`p:<id>:<variant>:snow`, `w:<id>:snow`). The debug hook's `weather(kind)` clears the stage cache, as a real morning does.

**What snow does to a screen** (all code, from a new `data/weather.json`, except the backdrops and the few swapped models):

| Layer | Snowy | How |
|---|---|---|
| Ground | Soft off-white clay, never pure white (albedo about #dcdcd4, a little warmer at the lip, tuned against the snowy target picture so it doesn't clip to flat white under the key light), thinner and greyer on trodden paths, patchy under the trees, bare at the water's edge | `stage.js` ground vertex colours lerp to snow by a snow-cover field (open 1.0, under a tree 0.6, path 0.35); the clay's own prints and lumps stay |
| Snow on top of things | A white layer on every upward surface of the set: tree crowns, house roofs, fences, the bridge rails, stumps, logs, stones, the far bank and far trees | An **allow-list**: only models whose models.json kind is `tree`, `set` or `undergrowth`, plus the far trees, are dusted; never puppets, finds, treasures, the ground, water, exit arrows or pegs. Those materials get a snow variant of the clay shader: one shared `uSnow` uniform (0 or 1, set once per screen, since loadModel's templates share materials), its own program key (`'clay2s'` beside the kit's `'clay2'`/`'clay2v'`, kit/clay.js line 128, so snowy and green programs never share a cache entry), chained after the kit's own `onBeforeCompile`. It mixes to snow colour where the world normal's y is above about 0.55 (world normal from `modelMatrix` times `instanceMatrix` on instanced dressing), with a lumpy edge from the kit's own clay noise, computed in the vertex stage, and lightens the shading a little there. Spiked on the camera page first |
| Swapped models | stump, log and signpost get **sculpted snowcaps** (should); drifts replace the flowers in the edge dressing | `weather.json` `swap` and `cover` maps; `dress.js` takes the weather |
| Ground cover | No bluebells, foxgloves or daisies; ferns and bracken thinned; grass tufts and heather stay (snow on their tops); 6 to 10 **drifts** along the edges | `dress.js` plan with the weather (and `budget.mjs` sums the same plan) |
| Falling snow | Slow flakes drifting down and a little sideways, stepped on twos; 160 on desktop, 90 on phones, 40 with Reduce motion | `juice.js`, one InstancedMesh, like the rain |
| Footprints | Every walker leaves prints, one per stride, from the clip's stride: Pooh's round paws, Piglet's tiny trotters, Eeyore's hooves, Owl's three-toed feet (only when he walks), Rabbit's long hind feet, Kanga's long feet, Roo's tiny ones, Tigger's paws, Christopher Robin's wellingtons, the Heffalump's big round ones | New `prints.js`: soft dents (a darker blue-grey with a pale rim), opaque with alpha-test and polygon offset (not blended), on one InstancedMesh with a 10-shape atlas drawn in code. Prints are **data**, kept per screen for the visit (`G.visit.prints[screenId]`), and the mesh is rebuilt from them on entering, so they outlive the 5-stage cache. A new print within about 2 cm of an older print of the same shape **refreshes** it rather than adding one, so walking the same ring again deepens the track instead of using up the cap. Up to 260 a screen; the oldest ordinary prints fade first, and prints made in a tale step or staged are never faded. 3S's spinney is cleared when its first step opens (fresh snow) |
| Friends' trails | A friend who has gone somewhere for a tale leaves a line of prints from their door to the exit that's the first step of their way; in tale 17's `warm` step, each friend's own prints lead from their door to where they are | `prints.js` from the placement rule (must, for tale 17) |
| Water | An icy rim (a pale blue-white clay band 5 cm wide inside each water edge, with a few cracks); ripples at half speed; the Floody Place's puddles frozen flat | `stage.js` water. The stream is still not crossable ("Too thin to walk on," says Eeyore at a `stream` edge, wading anyway) |
| Exit arrows | Strong coloured paper, a warm red-ochre (the cream clay arrow is about 1:1 against snow), not dusted, with their outline kept | `stage.js` arrow material by weather; the contrast pass measures arrow against sampled ground at all four sizes, ≥ 3:1 |
| Breath | A small white puff from each puppet's mouth every 2.5 to 3.5 s, three soft balls that grow and fade on twos | `juice.js`, one InstancedMesh; off with Reduce motion |
| Light | A cool, soft winter day, but with a warm key: morning `#f4f2ec`, midday `#f6f2ea` (never pure white), golden a pale apricot, evening an early blue dusk (#b8c0cc) with no fireflies. The coolness is in the fill and rim, and exposure drops to about 0.9 (from 1.08), so near-white snow keeps its shading | a `winter` light set in `weather.json` (key, fill, rim, exposure per time of day) beside the existing `LIGHT` table in main.js |
| Backdrop | Winter cards (below): the same far woods and sky, under snow, with a pale sky | `weather.json` maps each backdrop id to its winter card |
| Wonders and life | No butterflies, fireflies, rainbow, dragonflies, or bees round the bee tree; birds only as the robin. Instead a robin on a snowy branch, snow falling off a branch (a soft flump), and the Woozle's or Heffalump's tracks crossing the screen | woods.js wonders and juice.js life filtered by `weather.json` `wonders` (data-check asserts none of the summer ones is left on) |
| Sound | Snowy music and ambience; footsteps a soft crunch layered under each friend's own step at about -10 dB (one of three crunches, pitched per friend) | `sound.js` by weather, from an explicit `weather.json` `ambience` map: `snow-hush` replaces `bees`, `boggy-frogs`, `evening-crickets`, `birdsong-morning` and `summer-woods`; `stream` plays at half volume; `heath-wind` stays; rain and blustery-wind never play in snow. Music: `snow` on the paths, `snow-woods` in the woods; home and home-evening play as usual on snowy days, and `fireside` plays for tale 17's fire card |

**Who wears what in the snow:** Christopher Robin wears his muffler and wellingtons. Piglet wears a little knitted scarf. Both are hidden parts of their own puppets, shown on snowy days (friends.json `hide` and a `snowShow` list), so each stays one GLB. The shown and hidden parts are applied whenever a puppet is made **and** again on every morning and every melt, because the player's puppet is made once per friend and lives across mornings. Nobody else is dressed for snow: Shepard's animals aren't. Snow on a puppet is a **snow-clump** model attached at a node, shown only when its moment needs it and hidden once the moment plays: on Pooh's head (`HeadTop`), on Eeyore's back (his existing `Back` node) and on Tigger's head (`HeadTop`), for the moments below.

**The friends' snowy moments** (on every snowy day, tale or not, whoever you are). Each NPC friend, when the placement rule leaves them at home, is doing a small snowy thing there. They have their own snowy talk lines, and Do on them plays a little staged moment (data: `weather.json` `npcs`, and `toys` in tales.json with `when: { weather: "snow" }`):

| Friend | Where | What they're doing | Do / a line |
|---|---|---|---|
| Pooh | his door | humming, a little snow on his head (the clump on `HeadTop`) | He sings two lines of the Snowy Hum. "The more it snows (Tiddely pom), the more it goes (Tiddely pom)..." As Pooh, your walking hum on a snowy day is the Snowy Hum. |
| Piglet | his door, in his scarf | sweeping the snow from his step (his `sweep` clip, which he already has), as in Milne: "One fine winter's day when Piglet was brushing away the snow in front of his house..." | "I'm quite warm, thank you. Sweeping is very warming, if you do it fast. I do it fast." |
| Eeyore | in his house of sticks at Pooh Corner (once tale 6 is done in that Forest), else at the Gloomy Place, with snow on his back (the clump on `Back`) | standing in the snow | He shakes the snow off (his new `shake` clip and a staged puff; the clump hides). "There. Now I'm only cold." Before tale 6: "Snow. On me, mostly. Not that anybody's noticed." |
| Owl | his door (The Chestnuts or the Wolery) | a new notice by his door: "PLES WIPE YOR FEET. SNOE." | "Snow, you know, is merely Frozen Weather. My Uncle Robert had a great deal of it." |
| Rabbit | his patch | digging his carrots out of the snow | "All present and correct. Under the snow, but correct." |
| Kanga and Roo | by a drift at her door | Roo jumping into a snowdrift, only his ears and nose showing (Roo staged in a drift shown at 1.6 times, Roo sunk about 0.12 m) | Roo: "Look, Mama! I'm a snowdrift!" Kanga: "So you are, dear. A snowdrift that will want a hot bath." |
| Tigger | under a snowy beech at Kanga's | bouncing | A bounce knocks a clump of snow off the branch onto him (a staged flump; the clump lands on `HeadTop` and slides off). "Tiggers like snow! Tiggers don't like it down their necks." |
| Christopher Robin | his gate, in muffler and wellingtons | looking at the snow | "Snow is the best sort of weather for tracking things. Everything leaves footprints, even Woozles." |

Talk gets `when: { weather: "snow" }` (the most particular line wins, as before). That is about 40 snowy lines: each of the nine speakers to anyone, plus a second line each for the snowy days that come back by the rhythm (`when: { weather: "snow", again: true }`, such as Rabbit's "Snow again. I've only just finished counting the last lot."), plus a few pairs, plus snowy arrival lines for the ten best-known places.

**Tale 3S, "In Which Pooh and Piglet Go Hunting and Nearly Catch a Woozle"** (Pooh, Piglet; `weather: snow`, `insteadOf: "3"`).

- **Why this way:** the Woozle hunt in the book happens on a snowy winter's day, and to Pooh and Piglet. So for those two the snowy day *is* tale 3, re-staged, and they don't also get the green one. Tale 3 keeps `for: "all"` (Pooh and Piglet still appear in it as partners, and old saves still find it for them); Pooh's and Piglet's orders list 3S where 3 was. Nobody plays the spinney twice in a new game.
- **One resolved order.** A single function, `resolvedOrder(friend, save)`, turns a friend's listed order into the order they really have: if this friend's save already has tale 3 (open or done), 3 stands where 3S was; and once tale 3 is done, 3S comes back straight after it as a **bonus** tale (`bonus: true`). tales.js (`order()`, `nextClosed()`, the finale's `requiresAllDone`, the where-next thought), journal.js's tale list, play-tales.js, tale-check and data-check all read this one function, never `orders` or `for` directly.
- **The bonus 3S (old saves):** a Pooh or Piglet whose save has tale 3 done gets 3S as a snowy tale like any other: its morning card and lead-in on a morning at home (by the weather rules below), its own line in the journal's tale list, marked "a snowy day, extra". It is not in tale 13's `requiresAllDone`, so the finale never waits for it, and a save with 13 done can still play it. Their snow rhythm starts from tale 3 being done.
- **As Pooh** (order: 1, 9, 4, 2, **3S**, 5, 6, ...):
  - Morning card: "It was a fine winter's day, and the snow lay all over the Forest, very quiet." Lead-in (a thought): "Pooh thought he would go for a walk in the snow. Round the Larch Spinney, perhaps, where the snow would be fresh. West of Piglet's house."
  - `tracks` (enter the spinney; ring, 1 lap): the snow in the spinney is fresh and untrodden (its prints are cleared as the step opens). A thought: "Nobody has walked here yet. Pooh thought he would go round the Larch Spinney, past the four stumps, and see if anybody had." When you come back to the first stump, the ring of round paw prints you have just made is there in front of you: "Tracks! Somebody has been going round the Larch Spinney. A Woozle, perhaps. I shall track it, past the four stumps."
  - `round` (ring, 2 laps, counted by stumps as in tale 3). After the first, Piglet runs up (staged): "Hallo! What are you doing?" "Hunting." "Hunting what?" "Tracking something." "Tracking what?" "That's just what I ask myself. I ask myself, What?" "What do you think you'll answer?" "I shall have to wait until I catch up with it." Pooh: "Would you mind coming with me, Piglet, in case they turn out to be Hostile Animals?" Piglet now walks the ring beside you (cast) and his prints go down beside yours. After the second, at the first stump, Pooh: "A third animal has joined the other two!" Christopher Robin's whistle comes from the low branch; Piglet: "I think that I have just remembered something. I have just remembered something that I forgot to do yesterday and shan't be able to do to-morrow." Then, seeing who it is: "You'll be quite safe with him. Good-bye," and he trots off home. Christopher Robin calls down from the branch (0.4 m, the tale shot), in his muffler: "Silly old Bear, what were you doing? First you went round the spinney twice by yourself, and then Piglet ran after you and you went round again together, and then you were just going round a fourth time..." Pooh: "Wait a moment." He puts a paw in a track: "I have been Foolish and Deluded, and I am a Bear of No Brain at All." Christopher Robin: "You're the Best Bear in All the World." Pooh: "Anyhow, it is nearly Luncheon Time. At home."
  - `lunch` (Do at the larder at home): "And Pooh went home for his lunch, which was the right sort of lunch for a snowy day: a large one." Done. The Woozle peeks round a larch in the snow as you leave the spinney (as tale 3).
- **As Piglet** (order: 1, 2, 16, 4, 18, **3S**, 5, 14, ...):
  - Morning card: "One fine winter's day when Piglet was brushing away the snow in front of his house, he happened to look up, and there was Winnie-the-Pooh." (the book's own opening). No lead-in visitor: the first step is at your door.
  - `sweep` (Do at your door: "Sweep the snow"): a staged sweep, and Pooh goes by, walking in a circle, thinking of something else. "Hallo! What are you doing?" "Hunting." "Hunting what?" "Tracking something." "Tracking what?" "That's just what I ask myself. I ask myself, What?" Pooh: "Round the Larch Spinney, just West of here, is where I'm asking it."
  - `tracks` (enter the spinney): fresh snow, with one ring of Pooh's prints in it, and Pooh on the ring. Pooh: "Would you mind coming with me, Piglet, in case they turn out to be Hostile Animals?" Piglet: "I don't mind at all. Round past the four stumps, Pooh."
  - `round` (3 laps, Pooh walking beside you). After the first, Pooh: "A third animal has joined the other two!" After the second: "It is either Two Woozles and one, as it might be, Wizzle, or Two, as it might be, Wizzles and one, if so it is, Woozle." After the third, Piglet: "I think that I have just remembered something. I have just remembered something that I forgot to do yesterday and shan't be able to do to-morrow." Christopher Robin on the branch: "Piglet, what were you doing? Round and round the spinney with Pooh, after your own tracks!" Piglet: "Oh. Then I needn't have been frightened at all. I shall finish my sweeping. At home. Good-bye!"
  - `home` (Do at your door: "Finish the sweeping"): "Piglet swept the last of the snow from his step, and thought that it had been, all things considered, a Brave sort of morning." Done.
- Stages: `piglet-joins`, `snow-tracks` (staged extra prints between laps, so the joke reads even if you walk the ring fast; added only where your own prints are missing), `robin-branch-snow` (the tale 3 shot in the muffler), `piglet-sweeps`, `pooh-goes-by`, plus tale 3's `woozle-peek`.

**Tale 17, "In Which It Snows, Tiddely Pom"** (Eeyore, Owl, Rabbit, Kanga and Roo, Tigger; `weather: snow`, `snowUntil: "6"`). It comes **directly before tale 6** in each of their orders, as in *The House at Pooh Corner*, chapter 1, where the snow, the Snowy Hum and the house for Eeyore are one story. Tale 6 has `needsDone: ["17"]` (read only where 17 is in the friend's order), so it always follows. Eeyore has no house at Pooh Corner yet; his own house of sticks is still in the Little Pine Wood, where Pooh and Piglet will take it for a heap of sticks in tale 6.

- Morning card: "It snowed in the night, and in the morning it went on snowing, softly, all over the Forest." Lead-in, Pooh at your door: "Good morning, {you}. I've made up a Hum. It's a Snowy Hum, the sort that is Hummed Hopefully to Others. I'm going to sing it to Eeyore, at the Gloomy Place, because he's out in all this snow." As Eeyore, a thought: "It snowed in the night. Eeyore noticed, because a good deal of it was on him. He stood in it, at the Gloomy Place, under some snow."
- `home`: your own snowy moment at home (`replace` per friend). The line ends by naming the Gloomy Place.
  - Owl: Do at the door: write the notice (his `read` pose and the pencil sound). "PLES WIPE YOR FEET. SNOE. There. Now everybody will know what it is. To the Gloomy Place, for this Hum."
  - Rabbit: Dig at his patch. "All present and correct. Under the snow, but correct. Now, the Gloomy Place. Briskly."
  - Kanga and Roo: Do at the drift. Roo is in it, then out (Roo staged, never parked). "A snowdrift that will want a bath, dear. After the Gloomy Place."
  - Tigger: Bounce under the snowy beech. The clump falls. "Tiggers don't like snow down their necks. The Gloomy Place! Hoo-hoo!"
  - Eeyore: Plod at the Gloomy Place: you shake the snow off (`shake`). "There. Now I'm only cold. Pooh said something about a Hum. I'd better stay here, in case."
- `hum` (enter the Gloomy Place; cast Pooh, Piglet in his scarf, and Eeyore standing in the snow with snow on his back): the staged Snowy Hum. Bubbles in turn, with the bassoon hum sound: "The more it snows (Tiddely pom), / The more it goes (Tiddely pom), / The more it goes (Tiddely pom) / On snowing. // And nobody knows (Tiddely pom), / How cold my toes (Tiddely pom), / How cold my toes (Tiddely pom) / Are growing." (Milne's own Hum, from *The House at Pooh Corner*.) Eeyore: "Very nice. And how many people heard it? Three. That's a great many, for a Tuesday." Pooh: "Is it Tuesday?" Eeyore: "It might be. You never know, with snow." Piglet: "Somebody ought to see that everybody's warm. Everybody in the Forest." Pooh: "{you} could. Three friends, wherever they are. Their footprints will say where. And then Christopher Robin's house, to get warm ourselves." As Eeyore, you stand in the snow while they sing to you: "A Hum. For me. In the snow. I expect it was the snow they were thinking of, mostly."
- `warm` (`talks`, n 3, among Owl, Rabbit, Kanga, Tigger and Christopher Robin, not you; tale 11's step kind): each has gone a little way from home in the snow, and **their own footprints** lead from their door to where they are (Friends' trails, above): Tigger's bouncy prints with long gaps, Rabbit's long hind feet, Kanga's long feet with Roo's tiny ones beside, Christopher Robin's wellingtons, and Owl's three-toed prints that stop where he took off (he's on a branch just above). Each has a "Warm?" exchange in their own voice. Rabbit: "Warm? I'm far too busy to be cold." Tigger: "Tiggers are always warm. It's the bouncing." Owl: "Warm, yes. One's feathers, you know." Kanga: "Quite warm, dear. Roo's mostly snow, but he's warm underneath." Christopher Robin: "I've got my muffler. Come round to my house when you've seen everyone." The where-next thought names the nearest friend not yet asked by their prints ("Tigger's prints, going North.").
- `fire` (enter Christopher Robin's; cast Christopher Robin at the step, Pooh and Piglet beside him): a staged card, like the crash card, with the `fireside` music: "And they all went in and sat round Christopher Robin's fire until their toes weren't cold at all, and Pooh sang his Snowy Hum again, only quieter." Then Pooh: "Piglet, I've been thinking. Eeyore has nowhere to go out of the snow. Tomorrow we'll build him a house. At Pooh Corner." As Eeyore, the card is the same and Pooh says it to Piglet when he thinks you're asleep by the fire. Done. The snow stays (`until: 'tale'`, `tale: "6"`) through the nights until tale 6 is done, so you can go on wandering in it, and tale 6's lead-in comes next morning in the snow ("It was still snowing.").
- **Tale 6 in the snow** (for these five, and for anyone whose 6 opens while snow is lying): the same tale, with snowy lines (`when: { weather: "snow" }`) where it matters, the sticks carried through the snow, and when Eeyore tells Christopher Robin about his house, his lines are Milne's own: "It's snowing still," said Eeyore gloomily. "And freezing." "However," he said, brightening up a little, "we haven't had an earthquake lately." The snow melts on the morning after tale 6 is done.
- **Old saves** where tale 6 is already open or done when 17 opens: 17 plays its earlier version, with the Hum at Pooh Corner, at Eeyore's house of sticks with snow on its roof, every "Gloomy Place" line naming Pooh Corner instead (`ifStarted: { "6": { place: "pooh-corner", ... } }`, about 8 lines), and the fire card without Pooh's plan; the snow then melts the next morning as usual.
- Stages: `snowy-hum`, `eeyore-shakes`, `roo-drift`, `tigger-flump`, `rabbit-digs-out`, `owl-snow-notice`, `fireside`.

**How the weather runs** (tales.js):

- A weather tale's `weather` gets an optional `kind` (`"snow"`) beside `card`, `variants` and `after`. Opening a snow tale sets `fs().weather = { kind: 'snow', until: 'tale', tale: <this tale or its snowUntil>, day }`. When that tale is done, `until` becomes `'morning'`, and the next morning clears it with the melt card.
- **Weather changes only on a real night.** `onMorning()` also runs when you carry on at home without a night (main.js, resuming at home), so the weather is keyed on the day: `fs().weather.day` records the `fs().day` it was set on, and weather is set, kept, melted or rolled only when `fs().day` has moved on since. Reloading the page never melts or re-rolls the snow.
- **Weather tales never stack.** A weather tale's lead-in waits while another weather tale is open or while snow is lying for a tale (17 through 6), and never comes on a melt morning. The where-next thought names the one that's open ("Tale 17's snow first"), and "Have a rest" then brings it on a later morning. So rain (7) and the wind (14) never fall on snow, and sound.js and the light never see two weathers at once.
- **Order position isn't enough.** `nextClosed()` returns the first unstarted tale even while earlier ones are open, and arriving at a tale's place offers it. So any tale may say `needsDone: [ids]` (ids not in this friend's resolved order are ignored): it is skipped by `nextClosed()`, by offers on arrival and by the where-next thought until those are done. Tale 18 needs 2, tale 6 needs 17, the bonus 3S needs 3. The weather tales also wait as above.
- The rhythm is in `weather.json`: `snow.rhythm: { every: 5 }`. It starts once the friend's own snowy tale is done (3S, 17, or tale 3 in an old Pooh or Piglet save), counts `day` in the friend's save, and is skipped while any weather tale is open or next, and while tale 12 or 13 is open or next. The where-next thought, "Have a rest" and the conflict order treat 3S and 17 exactly like 7 and 14.

### 2. Christopher Robin's school-bag (the eighth collection)

**The twelve things** (finds.json, `friend: "all"`, `kind: "treasure"`). Each is something a boy of the books might really carry: three of them are like the things in the Special Pencil Case that Christopher Robin gave Pooh at his party (*Winnie-the-Pooh*, chapter 10: pencils marked "HB" for Helping Bear, an india-rubber, a ruler with inches marked on it), because he chose them to be, and none is a thing already collected by a friend (Roo already has a conker and a button, Tigger the sandwiches). Each has a found line (a thought) and Christopher Robin's line when it goes in.

| # | Id | Thing | Where | Christopher Robin says, when it goes in |
|---|---|---|---|---|
| 1 | `cr-pencil` | a pencil marked HB | the Sandy Pit, by the birches | "It's just like the ones in Pooh's Special Pencil Case. HB for Helping Bear. I chose them." |
| 2 | `cr-rubber` | an india-rubber | Pooh Corner, by the pines (clear of the build spot) | "My india-rubber, for rubbing out anything you've spelt wrong. Pooh has one just like it, in his Special Pencil Case. He doesn't spell wrong very often, because he doesn't spell very often." |
| 3 | `cr-ruler` | a ruler with inches marked on it | the Six Pine Trees | "My ruler, with inches marked on it, in case you want to know how many inches anything is. The Six Pine Trees are a great many." |
| 4 | `cr-chalk` | a stub of blue chalk | Poohsticks Bridge, the west end | "My blue chalk. I drew a river on the bridge with it, to show the river where to go." |
| 5 | `cr-marble` | a glass marble with a twist of green in it | the Tall Pine, among the roots | "My best marble. It has a bit of the Forest inside it, if you look." |
| 6 | `cr-whistle` | a tin whistle | the Heffalump Trap, by the gorse | "My whistle. It's for calling people. Not Heffalumps. Well, perhaps a small one." |
| 7 | `cr-sixpence` | a sixpence, bright, lying tilted against a pebble so it shows its face | the Floody Place, on the flat stone | "A whole sixpence! I was keeping it for buns. I'll keep it for buns again." |
| 8 | `cr-string` | a ball of string | Up the Stream, by the stepping stones | "A ball of string. String is always useful, Pooh says, though he never says what for." |
| 9 | `cr-boat` | a little wooden boat with a red hull and a paper sail | the Stream Bend, at the edge of the pool | "My boat! It sailed away down the stream, and now it's sailed back. Clever boat." |
| 10 | `cr-top` | a spinning-top | **the woods** | "My spinning-top. It spun right out of my bag, I expect. It's very good at spinning." |
| 11 | `cr-hanky` | a red-spotted handkerchief with a knot in it | **the woods** | "My handkerchief, with a knot in it. The knot is to remember something by. I can't remember what." |
| 12 | `cr-copybook` | a dark blue marbled copy-book, CHRISTOPHER ROBIN on the cover | **the woods** | "My copy-book. I wrote 'Pooh is a Bear' in it ten times. It was a lesson in writing, and also true." |

- **Every friend can reach every one.** The nine on the paths are on screens every friend reaches (no crossing-only place, no Owl's house, nothing that a variant moves), they need no knack (`needs: null`), and they stay put in every variant (the Floody Place's flat stone is dry when it floods). data-check proves this for all seven. Roo, when he's out of the pouch, can pick them up too.
- **The three in the woods:** when a new woods screen's find roll comes up (40%), and N ≥ 2 on this outing, and a woods treasure is still unfound and in nobody's pocket, then with chance 0.5 it is the first such one, in order (top, hanky, copy-book), lying at the screen's find spot. This is one pure function, `woodsTreasure(rng, N, schoolbag)`, used by both woods.js and wander-sim. It is rolled from the screen's own seed and the save state when the screen's basics are first made for the visit, so a woods screen stays the same while you're on this outing. Woods screens aren't saved, so one left lying there is simply gone at the next visit, to turn up again elsewhere. wander-sim measures how long it takes (below).
- **Finding one:** Do on it (it glints like any find, with a little blue paper star instead of the gold, so it reads as different on snow and grass). It goes into **this friend's pocket**, and the shared save marks it found by them, so it vanishes from every other friend's Forest at once. The first time any friend finds one, a thought: "This looks like Christopher Robin's. It must have fallen out of his school-bag. To his house, then." Later ones just say their found line.
- **The pocket:** one bag icon (the school-bag sprite) at the top of the screen, with a number on it. Treasures are never dropped and never lost. Switching friends leaves them in that friend's pocket, and the shared page says so ("in Pooh's pocket").
- **Giving:** at Christopher Robin's, the bag hangs on the gate (a new stand `school-bag`). Do: "Put Christopher Robin's things in". Everything in your pocket goes in, one at a time, with his line for each if he's at home. If he's away (fetched for a tale), it all still goes in, and a thought says: "He'll find them when he comes home."
- **Before any are found,** Christopher Robin has a line for anyone at his house: "There's a hole in my school-bag, and things keep falling out of it, all over the Forest. If you find any, they go in here."
- **Where next:** treasures in your pocket never take the hint from a tale. When no tale is open, the where-next thought says "Christopher Robin's things, to his house." On a morning with a lead-in, it is the second where-next line, after the tale's. When only woods treasures are left: "Christopher Robin's things are deep in the woods. Two steps from any path, at least." The School-bag page always has its own line ("Three more on the paths, I think, and some in the woods."), and Christopher Robin says, once any are in: "The rest fell out somewhere properly far off in the woods, where you'd have to get quite lost."
- **When it's full** (the twelfth goes in, with Christopher Robin at home; if he's away, the moment waits for the next time any friend comes to his house and he's there): the staged moment `schoolbag-full` in the tale shot. He takes the bag off the gate, tips it out, and the twelve things lie in a row on the grass (their own models). He counts them ("...ten, eleven, twelve. All of them!"), finds the hole (sculpted in the bag's corner, so it shows from the start), and ties it up with the ball of string: the bag's hidden `mend` part (a few turns of string and a bow) is shown from then on. He uses the robin's new `tip` and `tie` clips and carries the bag at a new `HandR` node. Then: "I get a gold star at school when I've been good. This one's for everybody." A gold star goes on the School-bag page and on Christopher Robin's card in **every** friend's journal. A small notice appears on his gate in every Forest: "THANK YOU EVRYBODY. C.R." After that his line is "It doesn't have a hole in it any more. It has string in it instead, which is better." The moment plays once per save; any friend can see it again with Do at the bag ("Look in the school-bag").
- **How it sits with each friend's own twelve:** the school-bag is separate. It never counts towards a friend's "n of 12", their woods extras, their curiosities or the finale (13 doesn't need it). Each friend's journal shows the same shared page. The choose-a-friend screen shows one line under the row once anything is found: "Christopher Robin's school-bag: 5 in the bag (2 in pockets)".
- **Old saves:** they load as they are. `migrate()` only merges when the version differs, and the version stays 1, so `loadSave()` itself fills every missing field: top-level `schoolbag: { found: {}, given: [], full: false, fullSeen: false }`, and for **every** friend in the save, `pocket: []`, `weather: null` and `snowDays: null` (and `freshFriend()` gains them too). "Erase all progress" clears it with the rest.

### 3. The Heffalump's tale

**Tale 18, "In Which Piglet Meets a Heffalump, Who Has Heard of Piglets"** (Piglet). It goes in his order after tale 4: **1, 2, 16, 4, 18, 3S, 5, 14, 6, 7, 8, 11, 12, 13**, with `needsDone: ["2"]`, so it never opens (by lead-in or by arriving) until tale 2 is done, where Piglet glimpsed the real Heffalump between the trees and told nobody. The Heffalump is never staged in the trap and at the Six Pine Trees at once.

- **Lead-in** (a morning thought at home): "Piglet woke up thinking about the Heffalump he had seen between the trees. It had looked, he thought, rather Anxious. 'I shall go and see it,' said Piglet, very bravely. 'At the Heffalump Trap. Just to look.'"
- **Offer** (arriving at the trap before the lead-in): "Somebody very large has been sitting here, and sighing. Perhaps later."
- `prints` (enter the Heffalump Trap): very big round footprints lead out of the pit and off East (staged `heffalump-prints`; on a snowy day they are real snow prints). "Footprints. Very big round ones. Going East, to the Six Pine Trees. Oh dear. I'm Quite Brave. Mostly."
- `hiding` (enter the Six Pine Trees; cast the Heffalump at a new stand `hide`, just behind the front pine at [0.16, 0.34], so it shows on both sides of the trunk): a staged moment in the tale shot (`heffalump-hides`, its `tremble` clip). A thought: "There, behind one of the pines, was the Heffalump, trying very hard to be thinner than the pine." Then the Heffalump: "Oh! Oh dear. Are you... are you a Piglet?" Piglet: "Y-yes." The Heffalump: "I've heard about Piglets. They're very Fierce, and they jump out at you, and they dig Cunning Traps with sticks over." Piglet: "I don't jump out. Hardly at all." The Heffalump: "Please don't catch me. I'm only a small Heffalump, for a Heffalump." Piglet: "Then I shall be small too, so you needn't be frightened. Squeezing, here at the Six Pine Trees."
- `small` (Squeeze, Piglet's knack, at a new stand `meet`): Piglet makes himself very small (`squeeze`, held), and the Heffalump peeps out and sits down (`sit`; from here it is about 0.5 m tall, inside the play frame). The Heffalump: "Oh. You are rather small. Smaller than I'd heard." Piglet: "I was frightened of you, you know." The Heffalump: "Of ME?" Piglet: "Yes. Very." The Heffalump: "Nobody has ever been frightened of me. Except me, sometimes, in the night." Piglet: "Me too. In the night." The Heffalump: "I ate the haycorn in the Pit. I'm sorry. It was a very good one." Piglet: "Would you like another? There are lots at my house." The Heffalump: "Are there Traps on the way?" Piglet: "Only the one, and I know where it is." The Heffalump: "Then I'll go the quiet way, round the back of the Forest, and meet you at your house."
- `tea` (Do at the Heffalump at Piglet's house, carrying a haycorn from your jar, the home source that's right there; cast the Heffalump sitting at a new stand `heffalump`, [0.6, 0.25], front half): the staged `haycorn-tea`. Piglet holds out the haycorn, and the Heffalump takes it with its trunk and eats it (`eat`, a crunch). The Heffalump: "That's a very good haycorn. I shall tell all the other Heffalumps that Piglets aren't Fierce at all." Piglet: "Oh. Must you? Perhaps... a little fierce?" The Heffalump: "A little fierce, then. But kind." It ambles off South, humming (`heffalump-hum`). A thought: "Piglet didn't tell anybody, not even Pooh. But after that, whenever he heard a Heffalump humming somewhere far off in the Forest, he felt Quite Brave, and hummed back, very small." Done; flag `heffalump-friend`.
- **Lasting change:** in Piglet's Forest only, the woods wonder "the gentle Heffalump far off" becomes the Heffalump sitting a little nearer. Do on it gives one of six lines ("Hallo, Piglet. I told them. A little fierce, but kind. They were very impressed."). Now and then it hums, faintly (`heffalump-hum`, quiet), and Piglet's own pip answers, very small. In tale 2's later glimpses nothing changes.
- **The Heffalump as a cast member:** it joins the NPC list for casting (`npcs.heffalump` in friends.json: name, model, height 0.75, radius 0.16, pip `tuba` played lower, colour). It is cast only by tale 18 and staged in tale 2, so it never conflicts. "Went the quiet way" is the existing fetch rule (it's at Piglet's house when you get there). Nobody follows anybody, so no follower rules are needed.
- **The finale:** tale 13 `requiresAllDone` reads Piglet's order, so 18 (and 3S) must be done before Galleons Lap. An old Piglet save whose other tales are all done gets 18's lead-in on the next morning, then 13. One that has already done 13 keeps it done, and 18 (and 3S, or 3) show as new tales in the list. The same goes for every friend's 17.
- **Clips:** the Heffalump puppet is re-baked with its ears made separate parts (`earL`, `earR`, each on its own node, so they can tremble; today they are pieces of the head), a `TrunkTip` node for the haycorn, and four new clips: `idle` (it had none, which the cast needs), `tremble` (a 4-frame shiver with its ears flapping), `talk` (a nod and a trunk-lift) and `eat` (trunk to mouth). Piglet needs nothing new.

### Tales and orders after the change

| # | Tale | Who | Kind |
|---|---|---|---|
| 3 | In Which We Track the Woozles | all (unchanged); in Pooh's and Piglet's orders only where their save already has it | unchanged |
| **3S** | In Which Pooh and Piglet Go Hunting and Nearly Catch a Woozle | Pooh, Piglet | snowy weather tale, instead of 3; a bonus after 3 in an old save |
| **17** | In Which It Snows, Tiddely Pom | Eeyore, Owl, Rabbit, Kanga and Roo, Tigger | snowy weather tale, directly before 6; snow lasts through 6 |
| **18** | In Which Piglet Meets a Heffalump, Who Has Heard of Piglets | Piglet | needs tale 2 done |

| Friend | Order | Tales |
|---|---|---|
| Pooh | 1, 9, 4, 2, **3S**, 5, 6, 7, 8, 11, 12, 13 | 12 |
| Piglet | 1, 2, 16, 4, **18**, **3S**, 5, 14, 6, 7, 8, 11, 12, 13 | 14 |
| Eeyore | 1, 4E, 2, 3, 5, **17**, 6, 7, 8, 11, 12, 13 | 12 |
| Owl | 1, 4, 3, 14, 5, **17**, 6, 7, 8, 11, 12, 13 | 12 |
| Rabbit | 1, 11, 2, 4, 3, 15, 5, **17**, 6, 7, 8, 12, 13 | 13 |
| Kanga and Roo | 16, 1, 2, 4, 3, 5, **17**, 6, 7, 8, 11, 12, 13 | 13 |
| Tigger | 10, 1, 2, 4, 3, 15, 5, **17**, 6, 7, 8, 11, 12, 13 | 14 |

20 tales (1 to 18, 4E, 3S), **90 tale plays** (was 84). The weather tales are 7 (rain), 14 (wind), 3S and 17 (snow). No friend has two weather tales next to each other; for the five, 17's snow lies through 6, and 7's rain waits until the morning after the melt. The first snow now comes at tale 6 to 8 of a friend's order (it was 9 to 11). Conflict order: **7, 14, 3S, 17, 8, 12, 16, 15, 2, 18, 6, 4/4E, 5, 11, 9, 10, 3, 1, 13**.

**Breakable-puzzle check for the change:** nothing in 3S, 17 or 18 can be used up, dropped or undone. The haycorn comes from Piglet's endless jar, Roo's drift moment never parks him, and the Heffalump and Pooh are fetched to their places. Snow can't strand anyone, because no exit changes. A snow tale that is still open (or 17's snow, until 6 is done) keeps the snow on through the nights; no other weather tale can open meanwhile, and none is ever blocked for good, because 6 needs nothing the snow takes away. Every `needsDone` points back along the resolved order, so it can't loop. Treasures can't be lost (pockets keep them), every one is reachable by every friend, and the full moment waits for Christopher Robin if he's away. tale-check models the snow state (keyed on the day), `insteadOf` and the bonus 3S through `resolvedOrder`, `needsDone`, the new casts and the new triggers, and asserts that no two weather states are ever on at once. A small school-bag solver checks every order of finding across two or more friends, with switches, and that every treasure can always be given and the full moment always reached.

### Data (what changes, all JSON)

- **`tales.json`:** tale 3 keeps `for: "all"`; new tales 3S, 17, 18 (with `weather.kind`, `insteadOf`, `bonus` (3S), `snowUntil` (17), `ifStarted` (17's older version), `needsDone` (18, 6, 3S), per-friend `replace` for 17's `home` step, and `talks` lines for its `warm` step); orders; `conflictOrder`; new stages (`piglet-joins`, `snow-tracks`, `robin-branch-snow`, `piglet-sweeps`, `pooh-goes-by`, `snowy-hum`, `eeyore-shakes`, `roo-drift`, `tigger-flump`, `rabbit-digs-out`, `owl-snow-notice`, `fireside`, `heffalump-prints`, `heffalump-hides`, `heffalump-small`, `haycorn-tea`, `heffalump-goes`, `schoolbag-give`, `schoolbag-full`); snowy `toys` (`when: { weather: "snow" }`); props (Owl's snow notice, the THANK YOU notice `when: { schoolbagFull: true }`, the school-bag on the gate); item `cr-things` (the pocket's bag icon).
- **`finds.json`:** the 12 treasures (`friend: "all"`, `kind: "treasure"`, `woods: true` on three, `given` line). Optional winter curiosities go in `curiosities.json` with `weather: "snow"`: `icicles` and `bird-tracks` (22 in all, the extra two shown as "seen on a snowy day").
- **`weather.json` (new):** `snow`: `card`, `againCard`, `stillCard` ("It was still snowing."), `meltCard`, `rhythm` (with `skipWhile: ["12", "13"]`), `light` (with exposure), `arrow` (the snowy exit-arrow colour), `dust` (the allow-listed kinds), `attach` (the snow-clumps: model, node, moment), `ground` (colours, cover field), `dusting` (threshold, colour, edge noise), `backdrops` (winter card per backdrop id), `swap` (models), `cover` (drop and add), `flakes`, `prints` (cap, merge distance, shapes), `breath`, `ice`, `wonders` (and the juice life turned off), `music` (paths, woods, fireside), `ambience` (the explicit replace map), `footsteps` (crunch level under the own step), `npcs` (each friend's snowy moment: place, stand, clip, shown parts).
- **Places:** `christopher-robins` (the school-bag piece on the gate, stand `school-bag`); `six-pines` (stands `hide`, `meet`); `piglets-house` (stand `heffalump`); `kangas-house` (stands `drift`, `snow-branch`); the treasures' places need no change (finds carry their own spots). An optional `snow` block in any place file can add drifts or turn ice off.
- **`friends.json`:** `pooh.snowHum` (the hum lines for walking), `piglet.snowShow: ["scarf"]` and `hide` gains `scarf`, `npcs.robin.snowShow: ["muffler", "boots"]` (with `hide` the same, and `sandals` hidden when they show), `npcs.heffalump`.
- **`talk.json`:** about 30 snowy lines, the Heffalump's six woods lines, Christopher Robin's school-bag lines (the first mention, the woods hint, after it's full), tale 6's snowy lines, and thoughts (`treasureFirst`, `treasureAway`, `schoolbagNext`, `schoolbagWoods`, `snowAgain`, `snowStill`, `weatherWaits`, `melt`).
- **`models.json`, `audio.json`:** the new models and sounds (from models-sync and tune.py). DATA.md is updated with each new field at build time.
- **The save:** top level `schoolbag { found { id: friend }, given [ids], full, fullSeen }`; per friend `weather { kind, until, tale, day }`, `pocket [ids]`, `snowDays` (when the last snowy morning was). Footprints are not saved (they live in the visit). `loadSave` fills missing fields for every friend; nothing in an old save is renamed or removed.

### Art

Every new model matches the style anchor (Pooh) and the style line. Exp means the sibling *An Expotition to the North Pole* (`expotition/.gamegen/clay/`), which was all snow and has the snow helpers.

| ID | What | Height (m) | Kind, target | From | Tool | Priority |
|---|---|---|---|---|---|---|
| school-bag | Christopher Robin's satchel: soft brown leather, a strap with a pale edge, a buckled flap with a pale buckle (a `flap` node opened in code), a hole in one corner, and a hidden `mend` part (turns of string and a bow), hung by its strap | 0.16 | set, ≤ 3,000 | new | claygen | must |
| cr-pencil, cr-rubber, cr-ruler, cr-chalk, cr-marble, cr-whistle, cr-sixpence, cr-string, cr-boat, cr-top, cr-hanky, cr-copybook | the twelve treasures, chunky toy proportions (pencil, ruler and sixpence made thicker, 4 cells thick at their detail, rather than larger); the pale ones given colour that reads on snow and grass (the red-spotted handkerchief, the dark blue marbled copy-book, the red-hulled boat, the sixpence tilted to show its face) | shown by longest side at the game's find scale: marble 0.04, sixpence 0.035, chalk and whistle 0.05, top and string 0.06, rubber 0.05, hanky and copy-book 0.08, boat 0.09, pencil and ruler 0.11 (the glint carries readability, as for the button and conker) | find, ≤ 2,000 (lower than 3,000 to keep the models class under its limit) | new | claygen | must |
| gold-star | a small gold paper star, a little puffy | 0.08 | find, ≤ 1,000 | new | claygen | must |
| drift | a low soft snowdrift for the edges | 0.10 to 0.14 | undergrowth, ≤ 1,500 | Exp `drift`, re-made lighter | claygen | must |
| snow-clump | the clump that falls on Tigger, and sits on Pooh's head and Eeyore's back (attached at a node, shown for its moment) | 0.06 | find, ≤ 1,500 | Exp `snow-clump` | claygen | must |
| piglet (re-bake) | + a hidden `scarf` part: a little knitted scarf, a soft faded red with ribs (Exp muffler knit material), ends hanging | 0.22 | puppet | wander `piglet.model.js` + Exp knit | claygen | must |
| robin (re-bake) | + hidden `muffler` and `boots` (wellingtons) parts, taken back from the Exp robin's source (which this robin was re-dressed from); a `sandals` part hidden when the boots show; a `HandR` node to carry the bag; clips `tip` (tipping the bag out) and `tie` (tying the string) | 0.62 | puppet | wander + Exp `robin.model.js` | claygen | must |
| heffalump (re-bake) | ears split into `earL`/`earR` on their own nodes, a `TrunkTip` node; + clips `idle`, `tremble`, `talk`, `eat` | 0.75 | puppet | wander `heffalump.model.js` | claygen | must |
| eeyore (re-bake) | + clip `shake` (4 frames, shaking snow off his back; the `Back` node is already there) | 0.38 | puppet | wander `eeyore.model.js` | claygen | must |
| pooh, tigger (attach only) | a `HeadTop` attach node added (they have none); no change to the shape, proved by a before-and-after sheet | 0.35, 0.38 | puppet | wander | claygen | must |
| stump-snowy, log-snowy, signpost-snowy | wander's own stump, log and signpost with a sculpted snowcap (Exp `snowcap.js`) | 0.2, 0.15, 0.35 | as their bases | wander + Exp | claygen | should (the dusting covers them meanwhile) |
| pine-a-snowy, pine-b-snowy | the two pines with snow heaped on each tier | 1.2 | tree, ≤ 4,000 | wander pines + Exp `snowcap.js` | claygen | should (only if the dusting on pine crowns reads flat in review) |
| icicles | a short row of icicles for the winter curiosity | 0.08 | find, ≤ 1,500 | new | claygen | nice |

- **Concept pictures** (imagegen2, medium, Pooh's picture as `--image`, several subjects a picture, as before): treasures sheet A (six), sheet B (six, the satchel and the gold star; split in two if it comes out mushy), Piglet's scarf with Christopher Robin's winter dress re-checked against Shepard (the Exp robin's concept is reused for the muffler and boots), and one **snowy target picture** (Pooh at the snowy Larch Spinney, made from a game screenshot as reference) that the snow dusting, ground and light are tuned to. 4 pictures, about $0.08 each, $0.50 with a retry.
- **Winter backdrops** (nanogen `pro`, 21:9 at 2K, cropped like the others). Each is an **edit of the existing card**, with the prompt "keep every tree's shape and soft sage-green foliage, with snow lying on top of the crowns and on the ground; a pale winter sky; the same warm gouache, the same composition", so the tree line stays in the band the camera sees and the Forest stays green under its snow. Each card is checked side by side with its summer card and with a snowy screenshot. In snow, the 3D crowns' greens drop about 10% in saturation to sit with the cards. Must: `winter-woods` (from beech), `winter-pine` (from pine), `winter-top` (from forest-top), `winter-stream` (from stream-valley). Should: `winter-birch` (from birch), `winter-heath` (from heath). The other moods map to the nearest (bluebell, mossy and misty to `winter-woods`, stream to `winter-stream`). They load only on a snowy morning. 6 cards, about $0.20 each, $1.80 with retries.
- **Journal art** (free): the School-bag page header (the satchel by `claygen sprites`, 256 px), the twelve treasure icons and their silhouettes (`claygen sprites --angle three-quarter --size 128 --no-shadow` and Pillow, as the other icons), the gold star sprite, the sixth tab's icon and the pocket's bag icon (the satchel at 56 and 128 px). The page itself is the journal paper.
- **The treasure row** (the twelve laid out in the full moment) and every treasure where it lies go through the contrast pass on snow and on grass.
- **Drawn in code** (free): snow ground, the snow dusting, falling flakes, the 10 footprint shapes and bird tracks, the icy rim and frozen puddles, breath puffs, the winter light and sky, the blue paper-star glint, the treasures laid out in the full moment.
- **Map stamps** stay green (the map is of the Forest, not the weather).

### Audio (audiogen, ElevenLabs Creator)

| ID | What | Length | Est. |
|---|---|---|---|
| music `snow` | paths on snowy days: celesta and music box with a soft clarinet, slow, in the key and tempo family of paths-morning (written into the prompt; music only, no names) | 100 s | $0.50 (×2 tries $1.00) |
| music `snow-woods` | the woods on snowy days: a sibling of `snow`, sparser and quieter, the same key, like woods-bright to paths-morning | 100 s | $0.50 (×2 $1.00) |
| music `fireside` | tale 17's fire card and the fire at Christopher Robin's on snowy evenings: a warm, slow little tune, music box and bassoon | 60 s | $0.30 (×2 $0.60) |
| ambience `snow-hush` | muffled snowy woods: a soft breeze, the odd hush of snow sliding off a branch, a distant robin | 25 s loop | $0.12 (×2 $0.24) |
| sfx | snow-crunch ×3 (footsteps, pitched per friend in code); snow-flump (a clump falling); snow-sweep (Piglet's broom on snow); eeyore-shake (shaking snow off); roo-drift (a soft plop into a drift); ice-tink (near the icy rim); satchel-buckle (the school-bag opened); treasure-tumble (small things tipped onto grass); string-tie; gold-star (a small bright ping); heffalump-tremble (a wobbly low tuba tremolo); heffalump-step (a soft heavy thump); heffalump-hum (a low, gentle tuba hum, as it goes, and faint from its woods wonder); haycorn-crunch; snowy-hum ×3 (Pooh's bassoon hums, a lilting little tune) | 19 effects | $2.28 (×1.5 retries $3.42) |
| reused | the find chime (treasures play it one pentatonic step above the friend's), tale stamp, fanfare, pencil-write, broom-sweep, Piglet's pip (answering the Heffalump's hum), the home and home-evening music (which play as usual on snowy days) | | free |

Audio is re-encoded with ffmpeg as before (music 48 kbps mono, ambience 64, effects 64 to 96) and tuned to the one key by tune.py.

### Cost and download

| Group | Tool | Est. |
|---|---|---|
| Concept pictures (4) | imagegen2 | $0.50 |
| Winter backdrops (6) | nanogen pro | $1.80 |
| Music (3), ambience, 19 effects | audiogen | $6.30 |
| Models, sprites, icons, code art | claygen, code | free |
| **Total** | | **about $8.60 (up to $11 with extra retries) of the $20** |

The change keeps its own tally, apart from the first build's $21.58 of $50: design/ASSETS.md gains a "Change 1" section for it.

Download: the models class is at 11 MB of its 12 MB limit now. The change adds about 0.8 MB (the treasures kept at ≤ 2,000 triangles, quantized; the re-bakes about 0.2 MB). The class limit is raised to 13 MB if the should-models push it over, and the whole game stays under 30 MB (about 27.5 MB). Images go up about 0.9 MB (4 MB limit, about 3.4 MB). Audio goes up about 2 MB with the three pieces of music (11 MB limit, about 9.7 MB). Snowy models, cards and sounds load in the background on a snowy morning, behind the morning card, so the first load is unchanged.

### Code (for the build)

- `tales.js`: `resolvedOrder(friend, save)` (`insteadOf` and the bonus 3S; used by `order()`, `nextClosed()`, the finale's `requiresAllDone`, journal.js, play-tales.js, tale-check and data-check), `needsDone` (in `nextClosed()`, offers and where-next), `weather.kind`, `snowUntil`, the no-stacking rule and the day-keyed weather in `onMorning()`, the snow rhythm, the `schoolbag` where-next lines, and the Heffalump as a castable NPC.
- `main.js`: the stage cache key, `setLight` with the winter set (and exposure), the morning, still and melt cards, re-applying shown and hidden parts to the player's puppet each morning and melt, the pocket, Do at the school-bag, and the step-down: flakes, prints and breath halved at its first step.
- `stage.js` and `ground.js`: snow ground, ice, the snowy exit arrows, and the dusting (its own material key and one shared uniform, on the allow-listed kinds).
- `dress.js`: snowy cover.
- `woods.js`: woods treasures through the pure `woodsTreasure()`, snowy wonders.
- `juice.js`: flakes, breath, and the summer life (bees, butterflies, dragonflies, fireflies) off in snow.
- New `prints.js`: footprints as visit data, merged re-treads, and trails.
- `sound.js`: snowy music, ambience and footsteps.
- `journal.js`: the sixth page and the stars on the Friends page.
- `choose.js`: the school-bag line.
- `save.js`: the new fields, filled in `loadSave()` for every friend.
- `talk`: `when.weather`.
- `models.js`: hidden or shown parts by weather, and the snow-clump attachments.
- The debug hook gains `weather(kind)` (which clears the stage cache), `schoolbag()` and `snowMorning()`.

### How it's tested

What the change can break, and what proves it (change.md's table):

- **Progression and the world (the last row):** new tales, new orders and the weather state in tales.js; the shared save; the woods find roll; every screen's build. So **every friend's tale replays** (tools/solve, `play-friend.sh` for all seven, at 1280 and 844) and **the whole Pooh run** (New Game to the finale) run once at the end, after the targeted checks below.
- **data-check:**
  - every treasure is reachable by all seven in every variant, is placed once, needs no knack and is on no crossing-only place;
  - exactly 12 treasures, 3 with `woods`;
  - every new stand is inside the frame at the four sizes, the Heffalump with its standing and sitting heights;
  - every new step's last line names the next step's place;
  - `weather.json`'s models, cards and sounds exist;
  - every toy, prop and talk `when` key is one the game knows;
  - the triangle targets;
  - every place and variant's summed budget **with snow on** (drifts in place of flowers, flakes, 260 prints, breath);
  - `resolvedOrder` and `needsDone` for every friend (and for old-save shapes), read from the same function the game uses;
  - `weather.json`'s ambience map leaves none of the summer ambiences, wonders or juice life on in snow, and the dusting allow-list names only `tree`, `set` and `undergrowth`.
- **tale-check:**
  - 3S, 17 and 18 for each friend they're for: alone, in pairs with every other tale open, and all open at once;
  - the snow state as a morning that's always reachable;
  - `insteadOf` and the bonus 3S with saves where tale 3 is closed, open or done;
  - `needsDone`: 18 never before 2, 6 never before 17 for the five, and nothing ever waits for good;
  - weather: no two weather states at once (17's snow through 6, then 7), a resume at home without a night changes nothing, and the rhythm skips 12 and 13;
  - the finale with the new orders;
  - plus the school-bag solver (above).
  - Its count of checked cases goes up from 562.
- **wander-sim:** the same targets, run again with snow on (the results must be identical, since snow changes no exits). Plus a new measure, through the same `woodsTreasure()` the game uses: woods screens walked until all three woods treasures are found. Target a mean of 40 or fewer and a 95th percentile of 90 or fewer, across one friend, and tune the 0.5 chance if it misses.
- **budget.mjs and frame time:**
  - all 28 places in every variant, in snow, at evening and morning, and 50 seeded woods screens in snow: main pass ≤ 300,000 triangles, shadow pass within its limits, ≤ 250 draw calls (snow adds about 4: flakes, prints, breath, ice); plus 3S's worst case (about 350 prints walked, merged under the cap);
  - the frame-time gate (≤ 1.5× bench.html at 844×390; the worst screen is already at ×1.50, so snow must cost nearly nothing) on **every place and variant in snow**, the spinney with its prints and four puppets, the Gloomy Place with the Hum's cast and the bridge included;
  - the download classes.
- **Old saves:** fixtures saved from the published game before the change: each friend with no progress, mid-tale, with tale 3 open (Pooh) and done (Piglet), with 13 done (Owl), and a friend stopped in the woods. Each loads with no errors, keeps every find, tale and variant, gets the right next lead-in (18 or 3S/17 as the new order says, tale 3 kept where `insteadOf` applies, and the bonus 3S for Piglet with tale 3 done), and shows the empty School-bag page. Plus Eeyore with tale 6 done and 17 not (the older 17).
- **Browser play-tests:**
  - each new tale and variant played through (Pooh 3S, Piglet 3S and 18, and 17 as each of the five, Eeyore's own side included), every waiting step heard saying what it waits for, at 1280 and 844;
  - every tale-shot moment screenshotted with its subject in frame (the branch in the muffler, the Snowy Hum, the Heffalump behind the pine, the haycorn tea, the full school-bag);
  - every place in snow at 1440, 1280, 844 and 667, with exits, markers, labels, glints, pale finds (letters, egg-shell, feather, wool) and treasures all readable on white (a numeric contrast check: exit arrow against sampled ground ≥ 3:1, and the blue glint);
  - 3S as Pooh: the spinney's snow fresh, your own prints the tracks, still there after leaving and coming back;
  - a reload at home on a snowy morning, and on 17's snow before 6: the snow stays;
  - a free snowy morning by the rhythm;
  - the school-bag across two friends (Pooh finds five and gives three; switch to Piglet, who finds the rest and gives them; the full moment; the stars in both journals; Erase clears it);
  - keyboard, touch, mouse and both pads on the new Do and Knack moments;
  - Reduce motion (flakes few, no breath).
- **Art and sound only:** each new model in every scene that draws it at every size; each sound where it plays, its volume and mute.
- **Afterwards:** the walkthrough gains a short snowy chapter (Pooh's 3S), and the art sheet gains the new models and winter cards. The trailer doesn't show the change, so the report says `/gamegen --trailer` makes a new one. The README gains a line for each of the three. Then "Run `/gamegen --publish` to put this version online."

Before the full replays, the build says in an update how long they'll take (every friend's tales plus the whole run, a few hours).

### Risks

- **The dusting on the kit's clay material.** `onBeforeCompile` has to chain with claygen's own shader changes, on plain and instanced meshes. Test it on the camera page (`game/spike`) first, against the snowy target picture. Fallback: sculpted snowcaps (Exp `snowcap.js`) on the trees and pieces that show most, with the rest left green-topped under falling snow.
- **White washes things out.** Exits, cream exit arrows, labels, glints and pale finds on snow may not read, and the current light (key 3.2, exposure 1.08) would clip near-white to flat. In snow the arrows are strong red-ochre paper, pale finds get the warm bloom, the treasures their blue star and colour, the ground's snow is about #dcdcd4 and exposure about 0.9. Checked by the numeric contrast pass.
- **The dusting shares programs or materials by mistake.** The kit keys its programs `'clay2'`, and templates share materials, so the dusting has its own key and a single uniform, and only the allow-listed kinds. A spike on the camera page proves puppets and finds stay clean.
- **Frame time on phones** with flakes, prints and breath, with the gate already at ×1.50. All three are single instanced meshes with caps, prints are opaque (alpha-test, no blending), the snow mask is worked out in the vertex stage, all three are halved at the step-down's first step, and frametime.mjs runs every place in snow.
- **Old saves and the new orders.** The insertions make the new tales the next lead-in for most saves (wanted); `resolvedOrder` keeps Pooh and Piglet's tale 3 where they have it and adds the bonus 3S after it; 17 has its older version where tale 6 is already under way; `loadSave` fills the new fields for every friend. Proven by the fixtures.
- **The Heffalump's height** (0.75 m) in the play frame. It stands only in the tale shot behind the pine, and sits everywhere else (about 0.5 m). data-check projects its stands.
- **The Milne quotations** (the Woozle dialogue, "Best Bear in All the World", the Snowy Hum, Piglet brushing away the snow, "Hummed Hopefully to Others", Eeyore's "It's snowing still", the Special Pencil Case) are short and from the two books (public domain in the US), checked against the text at the design review, and the new lines are in his voice. A writing pass reads every new line aloud for voice, and checks every quotation against the books again.
- **The models class limit:** treasures at ≤ 2,000 triangles, should-models last, and the limit raised to 13 MB only if needed.
- **Woods treasures taking too long to find:** wander-sim tunes the chance, and a hint on the School-bag page says they're in the woods.

### Cut list (in order)

1. The winter curiosities (icicles, bird tracks).
2. The sculpted snowy pines, stump, log and signpost (the dusting only).
3. The should backdrops (winter-birch, winter-heath map to winter-woods and winter-top).
4. Breath puffs.
5. The `fireside` piece (the home music plays) and `snow-woods` (the snow piece plays in the woods too).
6. The snow rhythm (snow comes only on the snowy tale's days).
7. The friends' snowy Do moments beyond the ones 17 needs (they keep their snowy lines).
8. Christopher Robin's boots (he keeps the muffler) and Piglet's scarf.

Never cut from the change: the snowy Forest (ground, snow on top, falling snow, footprints, winter light and the four must backdrops), tales 3S, 17 (with the friends' trails its `warm` step follows) and 18, tale 6 in the snow, the bonus 3S for old saves, the twelve treasures, the shared page, giving at the gate, the full moment, and old saves loading.

### Effort

- **About 22 models:** the 12 treasures, the school-bag, the gold star, the drift, the snow clump, and 4 puppet re-bakes (Piglet, Christopher Robin with 2 clips, the Heffalump with split ears and 4 clips, Eeyore with `shake`), 2 attach-node-only re-bakes (Pooh, Tigger), plus 6 should models.
- **4 concept pictures and 6 backdrop edits.**
- **21 sounds and 3 pieces of music.**
- **Code:**
  - a Forest-wide weather state and the snow look (the biggest part: the ground, the dusting, flakes, prints, ice, breath, the light);
  - the shared save and the sixth journal page;
  - woods treasures;
  - three tales with seven variants, tale 6's snowy lines, `resolvedOrder`, `needsDone` and the weather rules.
- **Writing:** about 160 new lines.
- **Riskiest:** the snow dusting's look, readability on white, and phone frame time.
