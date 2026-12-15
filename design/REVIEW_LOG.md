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
