# Assets

Image pricing (estimated): imagegen2 gpt-image-2.6-flare at medium 1024² ≈ $0.05, 1536×1024 medium ≈ $0.08; nanogen ≈ $0.04–0.07 a picture. ElevenLabs Creator credits at audiogen's rates (about $0.30 a minute of music, $0.12 a sound effect). claygen is free (counted as sculpting rounds).

Budget: $50. Spent so far: $21.58 (running total below).

| ID | File | Tool | What | Takes | Cost |
|---|---|---|---|---|---|
| mockup pooh-house | design/mockups/pooh-house.png | imagegen2 (Pooh anchor as reference) | Pooh's house diorama | 1 | $0.08 |
| mockup poohsticks-bridge | design/mockups/poohsticks-bridge.png | imagegen2 | the bridge, Pooh and Piglet | 1 | $0.08 |
| mockup woods | design/mockups/woods.png | imagegen2 | a generated woods screen | 1 | $0.08 |

## Phase 4 plan (heads-up given)

About 82 clay models (free, claygen), about 25 concept pictures (several subjects per picture, ≈ $1.50), 10 music pieces, 10 ambience loops, 10 pips and about 75 effects (≈ $15 to $22), 9 or 10 painted backdrops and the journal paper (≈ $1). Shares: cast-a $1, cast-b $1, cast-c $1.50, trees $1.50, places $2, finds-a $1.50, finds-b $1.50, audio $22. Helpers keep their ledgers in .gamegen/assets/<task>.md; totals are folded in here as they report.

## Audio (done; ledger: .gamegen/assets/audio.md)

| Group | Files | Tries | Est. cost |
|---|---|---|---|
| Music | 11 (16.2 min generated) | 12 | $4.86 |
| Ambience loops | 10 | 10 | $1.20 |
| Pips + find chime | 11 | 14 | $1.68 |
| Effects | 76 | 81 | $9.72 |
| **Audio total** | 108 | | **$17.46** |

Spent so far: $0.24 (mock pictures) + $17.46 (audio) + $0.15 (finds-a concepts) + $0.26 (cast-c concepts) + $2.10 (backdrops, paper) + $0.55 (trees concepts) + $0.28 (finds-b concepts) + $0.12 (cast-b concepts) + $0.42 (places concepts) = **$21.58 of $50**. places: 34 models done. cast-b: 4 puppets done. cast-a: 4 puppets done ($0). finds-b: 21 models done. finds-a: 20 models done. cast-c: 12 models done.
Needs a listen by ear in the play-test: pooh-hum-2/3, heffalump-oh, tigger-taste, eeyore-sigh, the music; ui-back is quiet (−9 dB).
Trees: 18 models done (crowns lowered to ~0.42 m after the camera check). Pooh's larder: not made yet (a shelf of honey-pot clones, in code).

## Change 1

The change's own tally ($20), apart from the first build.

### Change 1 audio (change-audio; audiogen, ElevenLabs Creator, est. at $0.30/min music, $0.12/sfx)

| ID | File | Tool | What | Takes | Cost |
|---|---|---|---|---|---|
| music snow | music/snow.mp3 (95.4 s, loop crossfaded 2.5 s) | audiogen music | G major 4/4 100 BPM, celesta + music box lead, clarinet answers, nylon guitar, pizzicato bass, brushes; -20.3 LUFS | 2 (t1 kept; t2 came out D major) | $1.00 |
| music snow-woods | music/snow-woods.mp3 (89.7 s, xf 2.5 s) | audiogen music | sparser sibling, G major 100 BPM, celesta, music box, pizzicato, low clarinet; -21.0 LUFS | 2 (t2 kept, more even; both G major) | $1.00 |
| music fireside | music/fireside.mp3 (51.6 s, xf 2.0 s) | audiogen music | C major 72 BPM, music box + bassoon, harp, faint upright piano; -20.0 LUFS | 2 (t1 kept; t2 came out A minor) | $0.60 |
| ambience snow-hush | ambience/snow-hush.mp3 (25 s, native loop) | audiogen sfx --loop | soft breeze, a distant robin, a snow flump near the end; -30.4 LUFS (like mist-hush) | 2 (t1 kept; t2 breeze only) | $0.24 |
| snow-crunch-1..3 | sfx/snow-crunch-{1,2,3}.mp3 (0.48 s) | audiogen sfx | soft crunches into fresh snow, peak -6.5 dB like the footsteps | 3 | $0.36 |
| snow-flump | sfx/snow-flump.mp3 | audiogen sfx | a clump sliding off a branch, flump | 1 | $0.12 |
| snow-sweep | sfx/snow-sweep.mp3 | audiogen sfx | broom on snow (one long stroke) | 1 | $0.12 |
| eeyore-shake | sfx/eeyore-shake.mp3 | audiogen sfx | fur shake and pattering snow | 1 | $0.12 |
| roo-drift | sfx/roo-drift.mp3 | audiogen sfx | plop into a drift, powdery puff | 1 | $0.12 |
| ice-tink | sfx/ice-tink.mp3 | audiogen sfx | tiny ~4 kHz glassy tink, 96 kbps | 1 | $0.12 |
| satchel-buckle | sfx/satchel-buckle.mp3 | audiogen sfx | buckle unclasp, leather flap | 1 | $0.12 |
| treasure-tumble | sfx/treasure-tumble.mp3 | audiogen sfx | small things tipped onto grass | 1 | $0.12 |
| string-tie | sfx/string-tie.mp3 | audiogen sfx | string rubbed and pulled tight (quiet, -24 LUFS) | 2 (t2 kept; t1 cut off mid-pull) | $0.24 |
| gold-star | sfx/gold-star.mp3 | audiogen sfx | celesta/glockenspiel ping, a C-E-G chord, 96 kbps | 1 | $0.12 |
| heffalump-tremble | sfx/heffalump-tremble.mp3 | audiogen sfx + ffmpeg | low tuba C2; the take held still, so a 6.5 Hz vibrato + tremolo was added in ffmpeg | 2 (t1 kept + wobble; t2 off-key C#2) | $0.24 |
| heffalump-step | sfx/heffalump-step.mp3 | audiogen sfx | soft heavy padded thump | 1 | $0.12 |
| heffalump-hum | sfx/heffalump-hum.mp3 | audiogen sfx | low tuba, two notes C2 to A1 (peak -7, -18.9 LUFS like heffalump-oh) | 1 sfx + 2 music tries (both one held C, unused) | $0.18 |
| haycorn-crunch | sfx/haycorn-crunch.mp3 | audiogen sfx | one crunchy bite | 1 | $0.12 |
| snowy-hum-1..3 | sfx/snowy-hum-{1,2,3}.mp3 (1.7 to 2.5 s) | audiogen music (5 s solo bassoon, trimmed) | 1: A2 E2 A2 E2 bouncy; 2: D4 G4 F4 D4 / C4 D4; 3: A3 B3 D4 held. The sfx takes were one held note each, so these came from the music model | 3 sfx + 6 music (5 s) | $0.51 |

Processing (ffmpeg + numpy): music loop body cut before the ending and its last 2 to 2.5 s crossfaded (equal power) into the head, the cut nudged to the best onset match; gain to the old music's level (-20 to -21 LUFS), limiter at -1.5 dBTP, 48 kbps mono; ambience 64 kbps; effects peak-normalised to -3.4 dBFS (crunches -6.5), 80 kbps (chimes 96). tools/tune.py re-run: audio.json gains the 23 files (pips and chime rates unchanged). Audio total now 9.7 MB (+1.8 MB).

**Change 1 audio: 23 files, 37 generations, est. $5.57** (music 9.4 min generated $2.81, 23 sfx generations $2.76); real credits 8,595 (200,741 to 192,146).
Needs a listen: the snow piece (it builds about 15 dB to a fuller middle, LRA 13, like paths-morning), the three music seams, snowy-hum-1..3 (bassoon from the music model), heffalump-tremble (ffmpeg wobble), heffalump-hum.

### Change 1 art (change-art; imagegen2 gpt-image-2.6-flare medium 1536x1024 ≈ $0.08; nanogen pro 21:9 2K $0.134; claygen free; ledgers .gamegen/assets/change-art*.md)

| ID | File | Tool | What | Takes | Cost |
|---|---|---|---|---|---|
| concept treasures A | .gamegen/candidates/concepts/change1-treasures-a.png (crops in change1/) | imagegen2, Pooh anchor | pencil, rubber, ruler, chalk, marble, whistle | 1 | $0.08 |
| concept treasures B | .gamegen/candidates/concepts/change1-treasures-b.png | imagegen2, Pooh anchor | sixpence, string, boat, top, hanky, copy-book | 1 | $0.08 |
| concept satchel + star | .gamegen/candidates/concepts/change1-satchel-star.png | imagegen2, Pooh anchor | the school-bag (hole) and the gold star (sheet B split in two, as allowed) | 1 | $0.08 |
| concept winter dress | .gamegen/candidates/concepts/change1-winter-dress.png | imagegen2, Pooh anchor | Piglet's scarf, CR in muffler and wellingtons | 1 | $0.08 |
| snowy target | design/mockups/snowy-target.jpg | imagegen2 (spinney screenshot + winter-pine card as refs) | Pooh at the snowy Larch Spinney: ground, dusting, prints, light to tune to | 1 | $0.08 |
| winter-woods | game/assets/img/backdrop-winter-woods.jpg | nanogen pro edit of beech-glade-v2 | snowy crowns, sage green kept | 1 | $0.13 |
| winter-pine | game/assets/img/backdrop-winter-pine.jpg | nanogen pro edit of pine-needles-v3 | | 1 | $0.13 |
| winter-top | game/assets/img/backdrop-winter-top.jpg | nanogen pro edit of forest-top-v1 | (sky lost its clouds; foliage a little more ochre) | 1 | $0.13 |
| winter-stream | game/assets/img/backdrop-winter-stream.jpg | nanogen pro edit of stream-valley-v1 | (cropped from y=0 like its summer card) | 1 | $0.13 |
| winter-birch | game/assets/img/backdrop-winter-birch.jpg | nanogen pro edit of birch-bracken-v1 | v1 turned the leaves autumn-gold; v2 (stricter prompt) kept the green | 2 | $0.27 |
| winter-heath | game/assets/img/backdrop-winter-heath.jpg | nanogen pro edit of heather-sky-v1 | v1 added a big new tree; v2 kept the composition | 2 | $0.27 |
| 12 treasures | game/assets/models/cr-*.glb | claygen (detail 0.23 to 0.46) | at their shown sizes; 1,780 to 3,472 triangles | 3 to 5 rounds each | $0 |
| school-bag | game/assets/models/school-bag.glb | claygen | flap part, hole, hidden mend, Hang node; 4,820 triangles | 5 | $0 |
| gold-star, drift, snow-clump | game/assets/models/{gold-star,drift,snow-clump}.glb | claygen (drift, clump from Exp) | 1,084 / 1,264 / 1,368 triangles | 2 / 2 / 2 | $0 |
| stump-snowy, log-snowy, signpost-snowy | game/assets/models/*-snowy.glb | claygen + Exp snowcap.js | 2,044 / 2,688 / 5,664 triangles | 3 / 3 / 4 | $0 |
| piglet, robin, heffalump, eeyore re-bakes | game/assets/models/*.glb | claygen | scarf; muffler, boots, sandals, HandR, tip, tie; earL/R, TrunkTip, idle, tremble, talk, eat; shake | 6 / 4 / 1 / 2 | $0 |
| journal icons | game/assets/img/icons/cr-*.webp, -sil, gold-star(-256), school-bag(-56, -256) | claygen sprites + tools/icons.py | 12 treasures, star, satchel (pocket, tab, page header) | 2 | $0 |

**Change 1 art: 13 paid images, est. $1.50** (5 imagegen2 $0.40, 8 nanogen pro $1.07, reference input a few cents).

**Change 1 running total: $5.57 (audio) + $1.50 (art) = $7.07 of $20.**

## Kinder faces and the map button (faces-compass)

| ID | File | Tool | What | Takes | Cost |
|---|---|---|---|---|---|
| rabbit re-bake | game/assets/models/rabbit.glb | claygen (cast-b/rabbit-body.js) | face only: rounder bead eyes (0.023), short brows set high in the soft nose-brown (not dark), clear of the eyes from the game's high camera, inner ends a touch higher (they used to dip to the middle and read as a scowl), a small soft smile instead of the wide grin; 27,632 triangles (was 28,628); every node, part, clip, colour and height unchanged | 3 | $0 |
| eeyore re-bake | game/assets/models/eeyore.glb | claygen (cast/eeyore-body.js) | face only: rounder bead eyes (0.026), the heavy lids that sat on the eyes (a half-shut glare) now soft arched brows lifted clear of them, inner ends higher, outer ends drooping; the mouth's ends turned a touch up (no frown); 29,220 triangles (was 29,796); everything else unchanged | 3 | $0 |
| friend portraits | game/assets/img/friends/{rabbit,eeyore}.webp | claygen sprites (quantized GLB, three-quarter, front-right) + tools/icons.py --friends | re-rendered with the new faces; Rabbit's list paper and pencil (hidden in play) now left out | 2 | $0 |
| map button icon | game/style.css .ico-map | inline SVG | a folded paper map with a dotted path and a red cross, in the HUD's paper-and-ink style; replaces the compass and its South dots | 1 | $0 |

Sources kept as they were before in .gamegen/clay/pre-faces/; the old GLBs in .gamegen/models-pre-faces/ (quantized) and .gamegen/models-orig/pre-faces/ (raw). Before/after: design/screenshots/faces-compass/.
