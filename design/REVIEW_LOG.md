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
