# Design review log

## Round 1 (Player, Builder, Art and sound director; then refiner)

Must-fix found: P1 (tale next steps hidden), B1 (Kanga and Roo could never cross a gap: soft-lock), B2 (prop triangle counts), B5 (NPC placement across tales). All fixed.

| Finding | Outcome |
|---|---|
| P1 | tale lead-ins naming places, waiting steps said aloud, hold-Knack where-next thought, rain/birthday triggers, Galleons Lap not-yet lines |
| P2 | finds ≥0.15 m, tiny things ≥0.08 m, glint and bob, phone blur 0.8 |
| P3 | woods knack spots (1 in 4), Pooh's smackerel spots; woods-edge crossings not taken (would muddle lost-and-found) |
| P4 | direction weights 4/1, South-streak p(N)×0.4, wander-sim targets |
| P5 | Eeyore 0.48, Owl walk 0.40, helpers meet you; South×3-to-tale not taken |
| P6 | own tales 14 (Very Grand Thing/Wolery), 15 (Tigger unbounced in the mist), 16 (Kanga and Roo arrive) |
| P7 | first-morning hook |
| P8 | whole stage framed; exit arrows; compass with South dots; low south dressing |
| P9 | tap-to-walk on touch; Owl flight toggles |
| P10 | coloured tufts on Poohsticks |
| A1 | camera settled on a test page: 26-30°, fov 30, full 3 m width |
| A2 | Christopher Robin re-dressed for summer |
| A3 | Heffalump grey-blue, Woozle brown-grey, Tigger lankier |
| A4 | one base model per object family |
| A5 | missing props, icons and UI listed |
| A6 | icons via claygen sprites, map stamps from stage |
| A7 | map drawn from data; water steps at 12 fps |
| A8 | ~70 effects, 10 pips, tuned to C pentatonic |
| A9 | music by kind, keeps position |
| A10/B2 | triangle targets per kind, 25 MB goal, renderer.info checks |
| B1 | Roo on his own through gaps to path screens |
| B3 | three checkable performance gates |
| B4 | clip per tale beat (46 new, ~20 ported) |
| B5 | NPC placement priority; tale-check models positions |
| B6 | South streak counts all woods South steps; home wins; arrivals only via woods edges |
| B7 | flood specified: trigger, places, launch spot |
| B8 | complete asset list (~75 models) |
| B9 | signs as CanvasTexture planes |
| B10 | tiny creatures 0.08-0.12 m with glints |

## Round 2 (Player, Builder, Art and sound director; then refiner)

Must-fix found: P2/B1 (Tigger and friends with no finds had no bait or present: soft-lock), P3 (weather tales never prompted a night's rest), B5 (Kanga's tales 8 and 12 needed Roo parked). All fixed. Converged: no must-fix left; should-fixes all taken.

| Finding | Outcome |
|---|---|
| P1 | "current tale" drives where-next; arriving only offers a tale; lead-in friends reserved; NPC priority only for clashes |
| P2/B1 | endless home supply of each friend's thing (Tigger: a jar of Something Tiggers Might Like) for bait and presents |
| P3 | "go home and have a rest" hint; rest available whenever a weather tale is next |
| P4 | every step names the next place; data-check enforces |
| P5 | where-next appears by itself after ~40 s or 6 screens without progress |
| P6/B5 | "park Roo" rule (tales 8, 12, 16) |
| P7 | Woozle ring inside the edges, laps by stumps, kept across leaving |
| P8 | Knack is Q, K or X (no Shift: Sticky Keys) |
| P9 | Eeyore tailless until tale 4; cut list removes tales from orders; tale 16 wording |
| A1 | new oak bee tree (hole high in the trunk, no hanging hive) |
| A2 | trees with low crowns that show in the camera |
| A3 | ground-cover kind (≤600 tris, massed instances), moss in vertex colours |
| A4 | sibling music pieces; music prompts never name books, friends or studios |
| A5 | map stamps from the play camera's angle |
| A6 | backdrops at 21:9, mock pictures as references, + top-of-the-Forest card |
| A7 | bench, owl-door, spoon, root arch, Roo's box, Tigger's jar; mist in code |
| A8 | knack icons cropped from 384 px sprites; Eeyore plod pose |
| A9 | no bell-pull on Pooh's door |
| A10 | tasting, bridge steps, wing flutter, bed chime; Kanga walks with a big soft bound |
| B2 | camera re-verified: fov 30, 28° down, look-at (0,0,+0.25), 3.4 m wide; all exits within ±0.88 at every size |
| B3 | lower triangle targets; per-screen cost summed from models.json; correct renderer.info measuring |
| B4 | gltf-transform quantize (0.59×), music 48 kbps mono, ≤30 MB with per-class limits |
| B6 | per-screen walk grid for tap-to-walk, reachability and Owl's landing; knack spots staged |
| B7 | "tale shot" camera for tall moments; perches ≤0.8 m |
| B8 | wordless exit arrows + HTML labels near; sign planes 2 mm proud; pot labels on cylinders |
| B9 | gorse-bush–bridge link dropped (33 links); per-home `homeEdge` for going home |
| B10 | shadow map updates when a puppet moves |
| B-nice | clip count 45; tale 15 mist an overlay; finale pans the map stamps; follower crossing rule |

## Final review, round 1 (Playtester, Bug hunter)

Checked by the lead; severities set by "The bar".

| # | Finding | Severity | Outcome |
|---|---|---|---|
| B1 | Tale find lost if the page closes during its staged moment (tale applied and saved before the find beat) | must-fix | fix: record the find with the step |
| B2 | GPU memory grows every screen (sign textures, cache cleared without dispose) | should-fix | fix |
| B3 | Rabbit's burrow travel not built | should-fix | build it |
| B4 | Staged moment carries over after Choose a different friend | nice | fix (small) |
| B5 | Esc/P/Options can't pause during moments | nice | fix |
| B6 | Music keeps playing in a hidden tab | nice | fix |
| B7 | Owl can land stuck in water at the Little Island | nice | fix |
| B8 | Erase progress while muted leaves audio muted | nice | fix |
| B9 | Controller-only players may get no sound | nice | fix (prompt) |
| P1 | Exit label over the friend's head; phone pile-up on arrival; bubbles over HUD | should-fix | fix |
| P2 | Friend hidden behind set pieces/NPCs (no occluder fade) | should-fix | fix |
| P3 | Journal thin: no clay icons, no Curiosities or Friends pages | should-fix | build |
| P4 | Tale 9: Pooh hidden in the canopy, balloon left on the ground; doubled gorse line | should-fix | fix |
| P5 | First honey pot invisible inside the stump | should-fix | fix |
| P6 | Front halves of dioramas sparse; Sandy Pit flat; Owl's door not visible | should-fix | fix |
| P7 | Tale objects not tappable / no marker; where-next vague at the place | should-fix | fix |
| P8 | Choose-a-friend shows dots, not the friends | should-fix | fix |
| P9 | Keyboard walking catches on round props | should-fix | fix |
| P10 | Small: Poohstick tufts, Tigger greets absent Roo, long lead-in, Kanga knack label, tale-done tick, Report a bug in pause | nice | fix |

All 19 fixed (fix-systems: B1–B9, P9, P10 partly; fix-look: P1–P8, P10 rest). Checks after: data-check 0 warnings, tale-check 562 pass, wander-sim pass, budget pass (desktop and phone), every friend's tales replayed. A must-fix was found, so a second round follows.

## Final review, round 2 (Playtester, Bug hunter)

No must-fix. Every round-1 fix holds. To fix:

| # | Finding | Severity |
|---|---|---|
| R1 | Journal can't scroll with controller/keyboard (Rabbit's Relations, Curiosities cut off) | should-fix |
| R2 | Burrow ring buttons overlap on phones with three burrows known | should-fix |
| R3 | Phone map cut off, can't scroll; desktop map labels overlap stamps | should-fix |
| R4 | Eeyore and Rabbit get "Perhaps later" offer lines about themselves at home | should-fix |
| R5 | Roo still in Kanga's pouch during Piglet's bath (tale 16 as Piglet) | should-fix |
| R6 | Piglet's haycorn "jar" doesn't exist on the table | should-fix |
| R7 | Where-next names two places when the NPC has been moved | should-fix |
| R8 | Burrow dive allowed while tale beats wait | nice |
| R9 | Back on choose while loading opens Pause | nice |
| R10 | "Kanga and Roo lives"; pad up on choose switches friend; old waves keep going; Eeyore half off-screen on choose | nice |
| R11 | Two neighbouring woods screens share a name | nice |
| R12 | Tale 11: identical replies; Small on Pooh's back unseen | nice |
| R13 | Bee tree fades away during the balloon float; Heffalump glimpse not shown | nice |

### Round 2 fixes

| # | Fix |
|---|---|
| R1 | Journal page scrolls by right stick, up/down when no button is that way, Page Up/Down, Home, End (ui.js, input.js) |
| R2 | Burrow: a plain list ("Stay here" last) on short screens; the desktop ring fills its height |
| R3 | Map fits its page both ways; on a short screen a well-visited map keeps a readable size and scrolls; rows 116 apart |
| R4 | Offers per friend (`{ default, <friend> }`), none about the friend themself; the arrival thought comes first (arrival thoughts were also skipped after every path exit: fixed) |
| R5 | Tale 16 as Piglet: Roo hops out to Rabbit first and stays at the Sandy Pit for the bath (step cast) |
| R6 | A jar of haycorns on Piglet's table; Owl's notebook by his door |
| R7 | `{at_<npc>}` in tale lines; talk hints that name a moved friend's home name where they really are |
| R8 | No burrow while tale beats hold the exits |
| R9 | Back and Pause ignored while a friend loads |
| R10 | "Kanga and Roo live"; up from Start returns to the chosen friend; the last wave stops; choose shot frames all seven |
| R11 | A woods screen never shares a name with the one you came from (or the one before) |
| R12 | Tale 11: each friend Told answers in their own voice; Small on Pooh's shoulder in a closer shot |
| R13 | Trees behind a floating friend stay solid; Piglet glimpses the real Heffalump between the back trees |

## Change 1 design review (2026-12-16)

One round, three reviewers (player, builder, art and sound director; their findings are in .gamegen/review/change1-*.md). Every factual claim was checked against game/src, game/data, tools/, the claygen kit and the .model.js sources, and the Milne quotations against the Project Gutenberg texts of *Winnie-the-Pooh* (67098) and *The House at Pooh Corner* (73011). Where findings met: the player's placing of tale 17 directly before tale 6 won over the builder's "17 needs 6 done", with the builder's `needsDone` gating taken generally; the bonus 3S for old saves uses the builder's `resolvedOrder` with tale 3 kept `for: "all"`.

| Finding (reviewer, short title) | Severity | Evidence | What I did |
|---|---|---|---|
| Builder 7: `insteadOf` and tale 3's `for` change break old saves and the five readers | must-fix (leaned up from should: readers that disagree can block the finale for a returning player) | Verified: save.js 13-17 merges only on a version change; journal.js 53 lists raw orders; tale-check 229 and data-check 127 read `for` | Tale 3 keeps `for: "all"`; one `resolvedOrder(friend, save)` used by tales.js, journal.js, play-tales.js, tale-check, data-check; `loadSave` fills `pocket`, `weather`, `snowDays` for every friend and `schoolbag` at the top |
| Player 1: old Pooh/Piglet saves with tale 3 done never get 3S | should-fix | Verified against the design's own `insteadOf` rule | 3S comes back after a done tale 3 as a bonus snowy tale (journal line, not in 13's `requiresAllDone`); fixture added |
| Player 2: tale 17 placed late and away from Milne's snowy chapter | should-fix | Verified: *House at Pooh Corner* ch. 1 is the snow, the Snowy Hum and the house for Eeyore; the hum is meant for Eeyore and sung near his Gloomy Place | 17 directly before 6 for the five; Hum at the Gloomy Place to Eeyore in the snow; 17 ends with Pooh's plan for the house; snow lasts through 6 (`snowUntil`); 6 `needsDone: ["17"]`; Eeyore's own lines ("It's snowing still..." "However... we haven't had an earthquake lately.") in tale 6 where he tells Christopher Robin, as in the book; older 17 kept for saves with 6 already started |
| Player 3: the Special Pencil Case was Christopher Robin's present to Pooh | should-fix | Verified: WtP ch. 10 | Pencil, rubber and ruler lines rewritten ("It's just like the ones in Pooh's Special Pencil Case. HB for Helping Bear. I chose them." and the book's india-rubber and inches) |
| Player 4: tale 17 thin; footprints unused by the five | should-fix | Judgment | `warm` step follows each friend's own prints (Tigger's gaps, Rabbit's hind feet, Owl's stopping where he took off); where-next names the prints; friends' trails taken off the cut list (must for 17) |
| Player 5: 3S joke undercut by prints already there | should-fix | Verified: the design put a ring of prints in the spinney before you arrive | Fresh untrodden snow (spinney prints cleared); "Tracks!" on coming back to the first stump; Piglet walks beside you; `snow-tracks` only fills missing prints |
| Player 6: nothing says how woods treasures turn up | should-fix | Verified: only the School-bag page line existed | Christopher Robin's "properly far off in the woods" line; where-next "deep in the woods. Two steps from any path, at least." |
| Player 7: rhythm snow on tales 12 and 13 | nice | Judgment | Rhythm skips while 12 or 13 is open or next (cheap) |
| Player 8: off-voice lines (gold star, Kanga) | nice | Judgment | Both lines replaced as suggested |
| Player 9: a second snowy line per speaker for rhythm days | nice | Judgment | `when: { weather, again }` lines, about 10 more |
| Player 10: counter wording; treasure hint order | nice | Judgment | "5 in the bag (2 in pockets)"; the treasure hint is the second where-next line after a lead-in |
| Builder 1: order position isn't done (17 before 6, 18 before 2) | should-fix | Verified: tales.js 89-97 (`nextClosed`), 594-620 (`onMorning`), and 370-382 (arrival offers) | `needsDone` on tales, checked in `nextClosed()`, offers and where-next: 18 needs 2, 6 needs 17, the bonus 3S needs 3; data-check and tale-check prove it |
| Builder 2: weather tales stack; reload at home re-runs the morning | should-fix | Verified: main.js 388-396 runs `onMorning()` when carrying on at home; sound.js 22-32 picks one weather | No weather tale opens while another is open or its snow lies, or on a melt morning; weather keyed on `fs().day` (`weather.day`); tale-check asserts one weather at a time |
| Builder 3: the 260-print cap erases the 3S joke; stage cache too small to hold prints | should-fix | Verified: strides in sound.js 8; cache of 5 in main.js 164 | Prints are visit data per screen, rebuilt on enter; re-treads merge; tale and staged prints never fade; budget.mjs measures 3S's worst case |
| Builder 4: dusting vs the kit's clay shader and shared materials | should-fix | Verified: kit/clay.js 97 and 128 (`'clay2'` key); models.js 31-52 (shared templates) | Allow-list (`tree`, `set`, `undergrowth`, far trees); own program key `'clay2s'`; one shared `uSnow`; world normal via instance matrix; spike first |
| Builder 5: exit arrows vanish on snow; light clips white | should-fix | Verified: stage.js 324 (arrow 0xf1e6cc); main.js 140 (key 3.2, fill 1.7, exposure 1.08) | Snowy arrows are red-ochre paper; snow albedo about #dcdcd4; winter exposure about 0.9; pale finds get the bloom; numeric contrast ≥ 3:1 at four sizes |
| Builder 6: frame-time gate already at ×1.50 | should-fix | Verified: frametime.mjs 16 (`RATIO = 1.5`); main.js stepDown | Snow mask in the vertex stage; opaque alpha-tested prints; flakes, prints and breath halved at the first step-down; frametime.mjs on every place and variant in snow |
| Builder 8: wander-sim can't measure woods treasures | should-fix | Verified: wander-sim imports only wander.js; the find roll is in woods.js 34-35 | Pure `woodsTreasure(rng, N, schoolbag)` shared by woods.js and wander-sim; stable within a visit |
| Builder 9: puppet parts re-applied; snow props; Heffalump ears not separate | nice | Verified: main.js 196-203 hides parts only when a puppet is made; heffalump.model.js 66-70 ears are head pieces | Parts re-applied each morning and melt; snow-clump attachments; ears split in the re-bake |
| Builder 10: debug `weather()` should clear the cache | nice | Verified: stage key includes the weather | Debug hook clears the cache |
| Art 1: puppets get no snow; Eeyore has no `shake` | should-fix | Verified: Eeyore's clips have no `shake`; he already has a `Back` node (so no new one is needed); Pooh and Tigger have no `HeadTop` | Snow-clump attachments (Pooh and Tigger `HeadTop` by attach-only re-bakes, Eeyore `Back`); Eeyore re-baked with `shake` |
| Art 2: summer life and sounds go on in snow | should-fix | Verified: audio.json ambiences (bees, boggy-frogs, evening-crickets, birdsong-morning, summer-woods); juice.js bees | Explicit ambience map (`snow-hush` replaces them, stream at half, heath-wind stays); bees, butterflies, dragonflies, fireflies off; data-check asserts |
| Art 3: treasures "shown 0.15" out of scale | should-fix | Partly verified: the honey-pot is in fact shown at 0.15 (0.115 x 1.304) and the conker at 0.12, but small finds are shown at 0.02 to 0.05 (button 0.041), so a flat 0.15 is too big for a marble | Shown sizes by longest side, 0.035 to 0.11; thicker, not larger |
| Art 4: pale treasures vanish on snow | should-fix | Judgment | Red-spotted handkerchief, dark blue marbled copy-book, red-hulled boat, tilted sixpence; the treasure row in the contrast pass |
| Art 5: winter palette has to match the green cards | should-fix | Judgment | The edit prompt as suggested; side-by-side checks; warm key #f6f2ea; coolness in fill and rim; crowns -10% saturation in snow |
| Art 6: the full moment has no visible hole or mend | should-fix | Verified: robin.model.js has no hand node | Sculpted hole and hidden `mend` part; robin re-bake gains `tip`, `tie` and a `HandR` node |
| Art 7: Heffalump re-bake details and its hum | should-fix | Verified (as Builder 9) | `earL`/`earR`, `TrunkTip`; `heffalump-hum` effect (about $0.24); Piglet's own pip answers (free) |
| Art 8: one snow piece for the whole day | should-fix | Verified: one 100 s piece in the design | `snow-woods` and `fireside` pieces (about $1.60); home music plays as usual on snowy days |
| Art 9: Roo in the drift | nice | Judgment | Drift at 1.6 times, Roo sunk about 0.12 m (cheap) |
| Art 10: crunch layered with each friend's step | nice | Judgment | Crunch under the own step at about -10 dB (cheap) |
| Art, below the bar: concept sheet B, satchel edges, ASSETS.md section | nice | Judgment | Sheet B split if mushy; pale buckle and strap edge; ASSETS.md gains a Change 1 tally |
| Refiner: several 3S quotations not as Milne wrote them | should-fix | Verified against Gutenberg 67098: e.g. "Anyhow," he said, "it is nearly Luncheon Time."; "...shan't be able to do to-morrow."; Pooh, not Piglet, says "Hostile Animals"; the Wizzle line is "It is either Two Woozles and one, as it might be, Wizzle..."; Piglet's opening sentence has no comma after "day" | All 3S quotations replaced with the book's exact words; 3S laps re-timed so Christopher Robin's "twice by yourself... a fourth time" fits |
| Refiner: Eeyore's "And no house" contradicted his house in the Little Pine Wood before tale 6 | should-fix | Verified: tales.json tale 6 lead-in for Eeyore | Line changed to "Snow. On me, mostly. Not that anybody's noticed." |

Result: 1 must-fix, 23 should-fix, 9 nice, all dealt with. Cost now about $8.60 (up to $11) of the $20; download about 27.5 MB of 30. Still to check at build time: the Snowy Hum's exact text against the book (the text tool would not print song lyrics; the player review found it accurate), in the writing pass.
