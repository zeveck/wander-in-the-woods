# A Wander in the Woods

## Requests

1. (new game) `A gentle 3D stop-motion claymation exploration game in the Hundred Acre Wood, after A. A. Milne's Winnie-the-Pooh (1926) and The House at Pooh Corner (1928), with E. H. Shepard's original drawings as the only reference for the look of the friends and the Forest. You choose a friend (Pooh, Piglet, Eeyore, Owl, Rabbit, Kanga and Roo, Tigger) and explore the Wood as them. It's about exploration, whimsy and the beauty of the woods: the fun and imagination of the books and a little beyond. Nobody is ever hurt, and there's no failing, only finding.

The Wood is a map of screens. Each screen is a small clay diorama of one place in the Wood that you walk around in, and from most screens you can go north, south, east or west, unless there's a reason you can't (a stream, a steep bank, a big tree, a fence).

There are two kinds of screens:
- Explicit path screens are hand-made. Some of their exits are defined to lead to another explicit screen, forming paths to planned places, finds, challenges and moments: Pooh's house, Piglet's house, Owl's house, Eeyore's Gloomy Place, Rabbit's house, Kanga's house, Poohsticks Bridge, the Six Pine Trees, the Heffalump trap, the Woozle tracks round the spinney, the floody place, the Enchanted Place at the top of the Forest, and so on. Use only places, events and things from these two books, or new ones in their spirit.
- Woods screens are generated. Taking an exit on a path screen that isn't defined puts you on a generated woods screen: lovely, varied, sometimes with a small thing to find. Generated screens stay the same if you come back to them in the same visit.

The rules for getting lost and found:
- From a woods screen, each exit has a chance to bring you back onto the explicit paths. If it does, you land on a path screen within N steps (along the paths) of the screen where you left them, where N is the number of woods screens you have crossed since leaving. Otherwise it leads to another woods screen. Tune the chance so wandering feels like an adventure, not a maze.
- Going south three times in a row through the woods always brings you home: back to the friend's own home area, the way Pooh finds his way home through the mist by thinking of his honey pots.

The explicit paths, the places and the things to find are all data, so more paths, places and finds can be added later without changing the code. Make the first set enough to fill out a satisfying first game.

Each friend has their own home, things they love to find and collect (Pooh's honey pots, Piglet's haycorns, Eeyore's thistles, Owl's letters, Rabbit's carrots and his Relations, Kanga and Roo's things, Tigger's search for what Tiggers like), and a way of moving that suits them. Some places are only reachable, or only make sense, for certain friends. Along the paths are little puzzles and gentle challenges from the books (Poohsticks, catching a Heffalump, tracking the Woozles, finding Eeyore's tail, a house for Eeyore, Piglet entirely surrounded by water, getting Tigger down from the tree) and small moments where friends meet and talk in Milne's voice. A journal keeps what you've found, and progress is saved.

--share-design --art-sheet --walkthrough --trailer --gamepad --feedback --publish --budget 50 --no-confirm`

- "A Wander in the Woods makes more sense? It's called the 100 Acre Woods, and that has better alliteration?" → the game is now *A Wander in the Woods* (folder wander-in-the-woods/).
- "Add the three proposals." (2026-12-15) → the three ideas from the last report: a snowy winter day in the Forest, with Pooh and Piglet tracking footprints round the spinney in the snow; Christopher Robin's school-bag of small treasures as an eighth collection all the friends can add to; the Heffalump's own side of the story as a tale for Piglet. Change budget: $20 (default).
- "Yes, publish." / "no-confirm" (2026-12-17) → publish Change 1.
- "At least on the title screen, everybody is rippling too much even standing still. Oddly, this was a bug I thought we'd already fixed generally." (2026-12-17) → the puppets' boil: smaller and on every other frame.
- "Rabbit looks a little evil and Eeyore a little angry. They should be cuter. The compass looks odd/confusing." (2026-12-17) → softer, cuter faces for Rabbit and Eeyore; a clearer compass. Publishing waits for these.
- "I should be able to pan rotate the camera on the title screen, like in a typical --scene, if that'd work. we can keep it lower res if there's a performance concern." (2026-12-17) → drag to look around the title diorama, within limits.
- (2026-12-20) `/gamegen --fix #1 #2 --no-confirm --plans none`
  - #2: You can walk and fly through the walls of Rabbit's house (and Kanga's) (https://github.com/zeveck/wander-in-the-woods/issues/2)
  - #1: Add a larger text size, and make the setting stick (https://github.com/zeveck/wander-in-the-woods/issues/1)

## Settings

- Platform: both (desktop and phone)
- Target: web
- Stop-motion: yes
- 3D: yes
- Kinds: adventure (exploration)
- Scope: large (seven friends, many places, a world to explore)
- Gamepad: yes
- Feedback: on
- Budget: $50
- Rounds: 2
- Share design: page (mockups $5 of the budget)
- Art sheet: yes · Walkthrough: yes · Trailer: yes
- Publish: yes, at the end (GAMEGEN_DOMAIN synapticnoise.com, gallery zeveck/synapticnoise, plans page synapticnoise.com/plans, making-of on)
- No-confirm: yes
- Credit: Rich Conlan (from GAMEGEN_CREDIT)
- ElevenLabs tier: creator
- Available: imagegen2, nanogen, audiogen, anim8gen, claygen, playwright-cli, ffmpeg, Pillow; 32 cores, 47 GB
- Game folder: wander-in-the-woods/ (a new folder, next to other projects)
- Plans page: yes
- Trailer: media/trailer.mp4 (62 s); page: https://synapticnoise.com/plans/wander-in-the-woods/trailer/
- Design shared: https://synapticnoise.com/plans/wander-in-the-woods/
- Walkthrough: https://synapticnoise.com/plans/wander-in-the-woods/walkthrough/ (committed in the gallery clone, not yet pushed; no Play now button until the game is published)
- Carry-over from expotition: credit only Milne's two books and Shepard's drawings as the source, and name no film studio anywhere (README, credits, pages, alt text).

## Phases

- [x] 1 Brief: design/BRIEF.md, with the checklist of everything asked for.
- [x] 2 Design: large scope; 7 friends, 28 path places, 8 woods moods, 13 tales, journal. Cast reused from expotition's clay models.
- [x] 3 Design review: two rounds (round 1: 30 findings, 4 must-fix; round 2: 29 findings, 3 must-fix), all fixed; converged. Re-read against the request: everything is in. Camera settled on a test page (game/spike).
- [x] 3b Share design: page with 3 mock pictures, map and cast; card on the plans page (Planned)
- [x] 4 Art and audio: 113 clay models (8 friends, Christopher Robin, Heffalump, Woozle, 9 creatures, 18 trees/tree-houses, 34 places/props/undergrowth, 41 finds and props), 10 backdrops + journal paper, 11 music, 10 ambience, 11 pips/chime, 76 effects. $21.58 of $50. Walk speeds re-set from measured clip speeds. Art sheet: https://synapticnoise.com/plans/wander-in-the-woods/art/. Pooh's larder: in code.
- [x] 5 Build: milestones 1–5 done and committed (core; look, audio, map, juice, gamepad, settings, offline; all tales, talk, finds; fixes).
- [x] 6 Play-test: every place/variant/woods at 1440, 1280, 844, 667; keyboard, mouse, touch, PS5 and Xbox pads; every friend's tales replayed at 1280 and 844; full Pooh run New Game → finale after last change; offline/install/update; first-load filmstrips; all checks pass (data-check 0 warnings, tale-check 562, wander-sim, budget, frame time worst ×1.50). Real-phone fps unknown (ask the person to try ?fps).
- [x] 7 Final review: two rounds (round 1: 1 must-fix + 18 others; round 2: no must-fix, 13 others), all fixed; checks pass; every friend's tales replayed at 1280 and 844.
- [x] 8 Polish (+ walkthrough, trailer): polish review done, all findings fixed (bubbles on phones, title framing, bubble blink, skip prompt, Eeyore floats, 44 px buttons, HUD over menus, map names, compass, journal icon, loading bar). Walkthrough (one full Pooh run, 65 pictures) and a 62 s trailer made; the walkthrough's run found a doubled finale line and the promise after the closing cards: both fixed.
- [x] 9 Wrap up (+ publish): README with making-of, 10 screenshots, social card and GitHub preview, Pages workflow, design screenshots slimmed to 38 MB. Published at https://wanderinthewoods.synapticnoise.com/ (HTTPS on), repo zeveck/wander-in-the-woods, top of synapticnoise.com; plans card Published, walkthrough and trailer pages have Play now, art sheet links the game's files.

- GitHub preview image: to upload (none set)
- Published: https://wanderinthewoods.synapticnoise.com/ (repo zeveck/wander-in-the-woods)

## Change 1: winter day, school-bag, Heffalump's tale (2026-12-15)

- [x] Design the change + one review round: 3 reviews (1 must-fix, 23 should-fix, 9 nice incl. the refiner's), all fixed in the design; tale 17 now directly before 6 (Milne's snowy chapter), `needsDone` and no stacked weather, bonus 3S for old saves, exact Milne quotes; about $8.60 of $20 (design/REVIEW_LOG.md).
- [x] Assets (claygen models, snow look, sounds)
- [x] Build
- [x] Play-test + every friend's replays (2026-12-16, review fixes, shots in design/screenshots/change1-fixes/): a weather tale holds the tales after it shut (tale-check visits every friend, place and stand at every step; the solver fails on a detour), and a friend an open step wants a word with is talked to before their snowy moment or a screen's offer; the Heffalump's face out of the pine crown; snowy paths a grey-brown slush and the pits a darker hollow; the school-bag full moment laid nearer Christopher Robin with no exit arrows, read at 667; the bag face-on on the gate post in darker red leather, undusted, with its own stand beside it (tap walks you there); Eeyore's snowy line plain speech; tale shots fade the larches in front of the cast and ease fully; snowy pills behind the prompts and skip hint; treasures fly to the pocket; the gate's look after the full moment is one short thought; a friend a staged moment brings on itself waits out of sight (two Piglets in 3S); Kanga's House snow lighter (frametime x1.42). Snow lasts across a reload from 17 to 6, the rhythm snow and melt cards, reduce-motion snow still. Every friend replays at 1280x720 and 844x390 with 0 shortcuts and 0 console errors.
- [x] Whole run: Pooh from New Game to the finale with real inputs (3S in the snow), then on to a full school-bag; bugs it found (faded NPCs, fire step, lead-in speakers, off-screen lines, bed card) fixed; every friend replayed at 1280 and 844 after, 0 errors, 0 off-screen lines
- [x] Walkthrough (21 chapters, 97 pictures), art sheet, design page and README updated; gallery commits e5b1909, 768e31b, 4af7822, bff7a64 not pushed (go online with the next publish). Change cost $7.07 of $20. Trailer unchanged (shows no snow).

Design: drafted (2026-12-16), in design/GAME_DESIGN.md "Change 1: a winter day, the school-bag and the Heffalump's tale" (the tale, order, journal, save, asset, audio, cut-list, effort and done tables are updated to match). Reviewed and refined (2026-12-16). Assets made (2026-12-16). Built (2026-12-16): snow look and sound, tales 3S, 17, 18 and the snowy 6, every friend's snowy moment, the school-bag with its page and full moment; data-check, tale-check (with the old-save fixtures and the school-bag solver), wander-sim (same in snow; woods treasures mean 28.6, p95 57 screens), budget and frametime in snow all pass; every friend's tales replay at 1280x720 and 844x390. Follow-ups (2026-12-16): a puppet is never faded in a staged moment, and a faded friend now fades whole (the Heffalump at Piglet's House drew as shards); the Heffalump's tea stand moved off Piglet's tree; the full-moment bubble keeps off the treasure row; the place shots no longer carry thoughts over from the last screen. Gates re-run. Play-tested and the review's findings fixed (2026-12-16). Next: a whole run.
- **Winter day:** a Forest-wide snowy weather (snow ground, snow on every crown and roof via a shader dusting, falling snow, footprints for every walker kept for the visit, an icy stream rim, breath puffs, winter light, 4 to 6 winter backdrops). It changes no exits, so the wander and tale rules stay as they are. Pooh and Piglet get tale **3S** "In Which Pooh and Piglet Go Hunting and Nearly Catch a Woozle" on the snowy day, in place of tale 3 (`insteadOf`; old saves that have tale 3 keep it). The other five get tale **17** "In Which It Snows, Tiddely Pom" (a snowy thing at home, directly before tale 6: a snowy thing at home, Pooh's Snowy Hum for Eeyore at the Gloomy Place, three friends found warm by their footprints, Christopher Robin's fire; the snow lasts through tale 6). Old Pooh/Piglet saves with tale 3 done get 3S as a bonus; tales gate on `needsDone`, and weather tales never stack. Every friend has a snowy moment at home (Piglet sweeping in his scarf, Christopher Robin in his muffler and wellingtons). After that, every fifth morning is snowy.
- **School-bag:** 12 treasures of Christopher Robin's (9 on paths reachable by all seven, 3 in the woods). They go in the finder's pocket and are put in the bag on his gate. A shared sixth journal page shows them. When it's full, he mends the hole with the string, gives a gold star in every journal, and a THANK YOU notice goes up. The save gains a shared field, filled in for old saves.
- **Heffalump's tale:** tale **18** "In Which Piglet Meets a Heffalump, Who Has Heard of Piglets", after tale 4 in Piglet's order, `needsDone` tale 2. It needs 4 new Heffalump clips and split ears. Tale 13 waits for it.
- 20 tales, 90 plays. Estimated $8.60 (up to $11) of the $20; about 22 models (free), 4 concepts, 6 backdrop edits, 3 music, 1 ambience, 19 effects.
- Published Change 1 + boil/faces/map-button fixes 2026-12-17 (deploy OK, live checked at 1280 and 844, 0 errors); plans, walkthrough and art pages pushed. Walkthrough and art-sheet pictures still show the old compass and Rabbit/Eeyore faces; trailer shows no snow.
- Published the title look-around (drag to turn, scroll/pinch to zoom, right stick) 2026-12-17; live drag checked, 0 errors.
- Walkthrough re-shot (all 97 pictures, Map button, new faces) and republished 2026-12-17. Review noted model overlaps: Piglet/Eeyore at the birthday, Eeyore through Christopher Robin in Eeyore's tale, see-through Heffalump and snowy larch, gold star into Christopher Robin's head, satchel above gate rail, Eeyore in stick pile, Places-page label overlap.

## Fixes (2026-12-20)

- **#2, solid houses.** Box colliders have sizes now (`boxes` in models.json) and are marked on the walk grid as the piece is turned and scaled. Solid: Rabbit's and Kanga's houses, the Friends-and-Relations' bank, Kanga's bench, cupboard and Roo's box, the two poles of her washing line (you walk under the line), Christopher Robin's fence and gate, fallen logs in the woods. Not solid: thistle patches (low plants, walked through like ferns and flowers), the bridge (its deck and rails in the place's own data do the work), sticks and the tunic (only props and finds). Rabbit's doormat stays walkable.
  - Kanga's House was crowded: the house stood across her north way, her home edge, so solid it would have shut it. It stands 0.24 m further left at 0.85 size (as its sculptor's notes allow), the bench is turned beside the cupboard, and the door stand, the start, the feather and the condensed milk moved with them. Christopher Robin's notice board moved 4 cm, so Eeyore fits between it and the gate.
  - Left standing in something solid (an old save, or a moment that ended there), a friend is put on the nearest open ground.
  - data-check fails a collider without a size, a piece with a collider you can walk through, and any find, stand or burrow a friend can't get to.
- **#1, a larger text size.** Text size: normal / large / larger (1, 1.2, 1.5). Set from the save as the game starts, before the title. Every fixed size in style.css follows it, on phones too; the map's names too, with its rows further apart and the page scrolling. Paper screens, the strip of friends and the journal scroll by touch, Up and Down, Page Up and Down and the right stick, and keep the focused button in sight. In the bigger sizes a bubble picks a wide or narrow shape to keep off the friend speaking, and a line too long for a phone is said in parts (Next for each). The signs in the Forest stay as they are: the way out's label, in the chosen size, says the same names.
  - `tools/text-size.mjs` proves it: each size chosen, reloaded and shown on every screen, at 1280x720, 844x390 and 667x375 (design/screenshots/fix-text/).
- Checked after both: data-check, tale-check and wander-sim pass; every friend's tales replayed from New Game at 1280x720, and Pooh's and Kanga's at 844x390 in the larger text, with 0 shortcuts, 0 console errors and 0 off-screen lines. The trailer still shows Kanga's house where it stood (as it does the old compass), and so do the walkthrough's and art sheet's pictures of her house.
- 2026-12-27: "Report a bug" files reports itself through the shared report server, with a picture and no GitHub account (gamegen's current gh-feedback.js and report.js). Holding Create for a second opens it, so the map opens as Create is let go. The controller followed is the one in use.
