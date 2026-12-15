# A Wander in the Woods

*Choose a friend, step out of your door, and wander the Forest*

Choose one of the friends from A. A. Milne's two Pooh books (Pooh, Piglet, Eeyore, Owl, Rabbit, Kanga and Roo, or Tigger) and wander the Forest as them, one little clay diorama at a time. Play Poohsticks, track the Woozles, help build a house for Eeyore, get gloriously lost in the woods, and always find your way home: three steps South and you're back at your own front door. Nobody is ever hurt and nothing can be failed. There is only finding.

<!-- PLAY-LINK -->
**Play it locally** in your browser: see [Playing locally](#playing-locally). No install, and it works on desktop and on phones.

![The title screen: the friends outside Pooh's house](media/screenshots/title.jpg)

[![Watch the trailer](media/trailer.jpg)](https://synapticnoise.com/plans/wander-in-the-woods/trailer/)

More about how it was planned: the [design](https://synapticnoise.com/plans/wander-in-the-woods/), the [art sheet](https://synapticnoise.com/plans/wander-in-the-woods/art/) of every clay model, and a [walkthrough](https://synapticnoise.com/plans/wander-in-the-woods/walkthrough/).

## The friends and the Forest

Seven friends to wander as, each with a home, a way of moving, a **knack** and twelve things of their own to find: Pooh thinks (and finds his honey pots), Piglet squeezes through gaps (haycorns), Eeyore plods on regardless through streams and thickets (thistles), Owl flies (letters), Rabbit digs (carrots, and his Relations), Roo hops out of Kanga's pouch to explore on his own (Roo's Interesting Things), and Tigger bounces (Things to Try, to find out what Tiggers like).

The Forest has 28 hand-made places from the books, and between them the woods: made fresh on every visit, in eight moods, with twenty curiosities to come across. There are 17 tales, "In Which" chapters after the books, from Poohsticks and the Heffalump Trap to Piglet entirely surrounded by water and the Enchanted Place at the top of the Forest.

| | |
|---|---|
| ![Choose a friend: the seven stand in a row](media/screenshots/choose.jpg) | ![Pooh at his front door on a fine morning](media/screenshots/pooh-house.jpg) |
| **Choose a friend.** Each starts at home in the morning, or carries on where they stopped. | **Pooh's House**, under the name of Sanders. |
| ![Pooh and Piglet on Poohsticks Bridge](media/screenshots/poohsticks-bridge.jpg) | ![Kanga's house on washing day, with Tigger and Rabbit](media/screenshots/kangas-house.jpg) |
| **Poohsticks Bridge.** Drop your stick on the upstream side and see whose comes out first. | **Kanga's House**, on a fine washing day. |
| ![Eeyore and Piglet at the Gloomy Place](media/screenshots/gloomy-place.jpg) | ![Piglet meets Eeyore in a woods screen by a little stream](media/screenshots/woods.jpg) |
| **Eeyore's Gloomy Place.** "They do keep coming." | **The woods.** Wander off the paths and you might meet anyone. |
| ![Pooh floats up to the bee tree on a blue balloon](media/screenshots/tale-moment.jpg) | ![The journal's map of the places Pooh has visited](media/screenshots/journal.jpg) |
| **The tales.** Pooh goes after honey with a balloon. | **The journal** keeps your finds, tales, places (a map drawn as you go), curiosities and friends. |

![On a phone: Rabbit sets off on a busy day, with the Dig and Do buttons](media/screenshots/phone.jpg)

*On a phone, held sideways.*

## How to play

- **Walk:** WASD or the arrow keys; or click (or tap) the ground to walk there. On a phone you can also drag on the left half for a stick.
- **Do** (talk, pick up, use, read, next line): Space, E or Enter. Click or tap a friend or a find to walk over and do it.
- **Knack** (your friend's special thing): Q, K or X. **Hold** it to wonder where to go next.
- **Journal:** J or Tab. **Pause:** Esc or P. **Mute:** M.
- **Skip a staged moment:** hold Space (or Do) for a second.
- **Controller:** left stick or d-pad to walk; the bottom button (✕ on PlayStation, A on Xbox) to Do; the left button (□ / X) for the Knack, held for where next; the top button (△ / Y) for the Journal; Options / Menu to pause; the right button (○ / B) to go back.
- **On a phone**, hold it sideways and use the on-screen **Do** and **Knack** buttons, bottom right. You can install it as an app (Settings, then Install as an app, or your browser's menu) to play full screen, even offline.

Walk about and look for things. If you're not sure where to go, hold your knack. If you're lost, go South three times.

There's no losing: no health, no timer. Each friend has their tales to finish and their twelve finds to collect, and the Enchanted Place waits at the end. Everything is saved in your browser as you go (each friend's finds, tales, places visited and where they stopped, and your settings); Settings has Erase all progress.

## How it was made

A Wander in the Woods was made by [Claude Code](https://claude.com/claude-code) with [gamegen](https://github.com/zeveck/gamegen), from this request:

> A gentle 3D stop-motion claymation exploration game in the Hundred Acre Wood, after A. A. Milne's Winnie-the-Pooh (1926) and The House at Pooh Corner (1928), with E. H. Shepard's original drawings as the only reference for the look of the friends and the Forest. You choose a friend (Pooh, Piglet, Eeyore, Owl, Rabbit, Kanga and Roo, Tigger) and explore the Wood as them. It's about exploration, whimsy and the beauty of the woods: the fun and imagination of the books and a little beyond. Nobody is ever hurt, and there's no failing, only finding.
>
> The Wood is a map of screens. Each screen is a small clay diorama of one place in the Wood that you walk around in, and from most screens you can go north, south, east or west, unless there's a reason you can't (a stream, a steep bank, a big tree, a fence).
>
> There are two kinds of screens:
> - Explicit path screens are hand-made. Some of their exits are defined to lead to another explicit screen, forming paths to planned places, finds, challenges and moments: Pooh's house, Piglet's house, Owl's house, Eeyore's Gloomy Place, Rabbit's house, Kanga's house, Poohsticks Bridge, the Six Pine Trees, the Heffalump trap, the Woozle tracks round the spinney, the floody place, the Enchanted Place at the top of the Forest, and so on. Use only places, events and things from these two books, or new ones in their spirit.
> - Woods screens are generated. Taking an exit on a path screen that isn't defined puts you on a generated woods screen: lovely, varied, sometimes with a small thing to find. Generated screens stay the same if you come back to them in the same visit.
>
> The rules for getting lost and found:
> - From a woods screen, each exit has a chance to bring you back onto the explicit paths. If it does, you land on a path screen within N steps (along the paths) of the screen where you left them, where N is the number of woods screens you have crossed since leaving. Otherwise it leads to another woods screen. Tune the chance so wandering feels like an adventure, not a maze.
> - Going south three times in a row through the woods always brings you home: back to the friend's own home area, the way Pooh finds his way home through the mist by thinking of his honey pots.
>
> The explicit paths, the places and the things to find are all data, so more paths, places and finds can be added later without changing the code. Make the first set enough to fill out a satisfying first game.
>
> Each friend has their own home, things they love to find and collect (Pooh's honey pots, Piglet's haycorns, Eeyore's thistles, Owl's letters, Rabbit's carrots and his Relations, Kanga and Roo's things, Tigger's search for what Tiggers like), and a way of moving that suits them. Some places are only reachable, or only make sense, for certain friends. Along the paths are little puzzles and gentle challenges from the books (Poohsticks, catching a Heffalump, tracking the Woozles, finding Eeyore's tail, a house for Eeyore, Piglet entirely surrounded by water, getting Tigger down from the tree) and small moments where friends meet and talk in Milne's voice. A journal keeps what you've found, and progress is saved.

with gamegen's options to share the design, make an art sheet, a walkthrough and a trailer, add controller support and a Report a bug button, and publish it when done.

Then, to rename it:

> A Wander in the Woods makes more sense? It's called the 100 Acre Woods, and that has better alliteration?

which gave the game its name, *A Wander in the Woods*.

gamegen designed the game, had review agents polish the design, made the art, animation, music and sound with these plugins, built it, and play-tested it:

<img src="media/making-of/clay-pooh.jpg" alt="Pooh's clay model from the front, three-quarter, side, back and below, beside his concept picture" width="100%">

- [claygen](https://github.com/zeveck/claygen): every model in the game, sculpted in code as stop-motion clay: the friends, Christopher Robin, the Heffalump and the Woozle and their walks, hops and waves, the creatures, the trees, the houses and the bridge, and every find. Also the icons (the finds, the friends and their knacks), and the clay look itself: the surface, the boil on twos, the miniature set and the tilt-shift lens.
- [imagegen2](https://github.com/zeveck/imagegen2): the concept pictures each clay model was sculpted from, and the mock pictures on the design page.

  <img src="media/making-of/concepts.jpg" alt="Concept pictures in clay: the Heffalump, Owl's chestnut tree and door, Kanga and Roo, and a beech tree with a door" width="100%">

  <img src="media/making-of/mockup.jpg" alt="A mock picture of Pooh's house as a clay diorama, made for the design page" width="48%">
- [nanogen](https://github.com/zeveck/nanogen): the painted backdrops of sky and far trees behind each diorama, and the journal's paper.

  <img src="media/making-of/backdrop.jpg" alt="A painted backdrop: beech trees under a soft blue sky" width="100%">
- [audiogen](https://github.com/zeveck/audiogen): the music, the ambience of each place, each friend's little speech-bubble voice, and the sounds.

## Replaying the tests

The play-test's tools are in `tools/`. The first three run in Node (18 or later) with nothing to install:

- `node tools/data-check.mjs` checks the game's data: every place, link, exit, find, sign and stand, and that everything a camera must show is inside the frame on phone and desktop screens.
- `node tools/tale-check.mjs` proves every tale can be finished by every friend it's for, by running the game's own tale engine: from New Game to the finale following only the where-next hints, out of order, one tale at a time and all at once, and with the save written and read back along the way (`--friend pooh` for one friend).
- `node tools/wander-sim.mjs` runs the getting-lost-and-found rules 10,000 times per friend and checks the tuning (how long you stay lost, that three steps South always bring you home).

Two need the game served and a browser ([playwright-cli](https://www.npmjs.com/package/@playwright/cli)):

- `node tools/budget.mjs --url http://127.0.0.1:8000/` (with the game served, see below) measures the triangles and draw calls on every place, in every variant and light, and on 50 woods screens (`--phone` for the phone budget).
- `tools/solve/play-friend.sh <friend> [seed]` plays every one of a friend's tales from New Game by real inputs, following the where-next thought, and screenshots each staged moment. Open the game in a playwright-cli session first, then run it:

      playwright-cli -s=tales open http://127.0.0.1:8000/
      tools/solve/play-friend.sh pooh

  The moves go to `tools/solve/pooh.log` and the pictures to `design/screenshots/tales/` (a sample of them is kept there).

## Playing locally

A Wander in the Woods is a plain web page with no build step. Serve the `game` folder with any static web server, for example:

    cd game
    python3 -m http.server 8000

then open http://localhost:8000.

## Credits

- Idea: Rich Conlan.
- After *Winnie-the-Pooh* (1926) and *The House at Pooh Corner* (1928) by A. A. Milne, with drawings by E. H. Shepard.
- Made with [gamegen](https://github.com/zeveck/gamegen) and [claygen](https://github.com/zeveck/claygen), whose clay look began with [claymation by Narinthon Yangngam](https://github.com/fournarin/claymation).
- Fonts: [IM Fell English](https://fonts.google.com/specimen/IM+Fell+English) by Igino Marini and [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) by Patrick Wagesreiter, under the SIL Open Font License (the licences are in `game/fonts/`).
- [three.js](https://threejs.org/), under the MIT License (`game/vendor/claygen/three/LICENSE`).
