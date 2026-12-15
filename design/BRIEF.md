# Brief: A Wander in the Woods

**In one sentence:** a gentle 3D claymation-style exploration game in which you choose one of the friends from Milne's two Pooh books and wander the Forest as them, one little clay diorama at a time: visiting the friends' houses, playing Poohsticks, tracking Woozles, helping with the books' small adventures, getting gloriously lost in the woods and always finding your way home.

**The feeling:** a summer afternoon inside the books. Cosy, curious, quietly funny, never anxious. There is no failing, only finding: nobody is hurt, nothing can be lost for good, and being lost in the woods is part of the fun, because three steps South always bring you home.

## What they asked for

- [ ] A **gentle 3D stop-motion claymation exploration game**
- [ ] Set in **the Hundred Acre Wood / the Forest**, after **Winnie-the-Pooh (1926)** and **The House at Pooh Corner (1928)**
- [ ] **E. H. Shepard's original drawings are the only reference** for the look of the friends and the Forest
- [ ] **Choose a friend** (Pooh, Piglet, Eeyore, Owl, Rabbit, **Kanga and Roo**, Tigger) and **explore as them**
- [ ] About **exploration, whimsy and the beauty of the woods**; the fun and imagination of the books **"and a little beyond"**
- [ ] **Nobody is ever hurt; no failing, only finding**
- [ ] **The Wood is a map of screens**, each a **small clay diorama of one place you walk around in**
- [ ] From most screens you can go **N, S, E or W**, **unless there's a reason** you can't (**a stream, a steep bank, a big tree, a fence**)
- [ ] **Explicit path screens**, hand-made, some exits defined to lead to other explicit screens, forming **paths to planned places, finds, challenges and moments**
- [ ] The named places: **Pooh's house, Piglet's house, Owl's house, Eeyore's Gloomy Place, Rabbit's house, Kanga's house, Poohsticks Bridge, the Six Pine Trees, the Heffalump trap, the Woozle tracks round the spinney, the floody place, the Enchanted Place at the top of the Forest**, *"and so on"* (loose: more places from the books are welcome)
- [ ] **Only places, events and things from the two books, or new ones in their spirit**
- [ ] **Woods screens are generated**: an undefined exit leads to one; **lovely, varied, sometimes with a small thing to find**
- [ ] **Generated screens stay the same if you come back in the same visit**
- [ ] **From a woods screen, each exit has a chance of bringing you back onto the paths**, landing **within N path-steps of where you left**, N = woods screens crossed since leaving; otherwise another woods screen
- [ ] **Tune the chance** so wandering feels like **an adventure, not a maze**
- [ ] **South three times in a row through the woods always brings you home** (the friend's own home), as Pooh finds his way home through the mist thinking of his honey pots
- [ ] **Paths, places and finds are all data**: more can be added **without changing the code**
- [ ] **The first set is enough for a satisfying first game**
- [ ] **Each friend has their own home**
- [ ] Each friend has **things they love to find and collect**: Pooh's honey pots, Piglet's haycorns, Eeyore's thistles, Owl's letters, Rabbit's carrots **and his Relations**, Kanga and Roo's things, **Tigger's search for what Tiggers like**
- [ ] Each friend has **a way of moving that suits them**
- [ ] **Some places are only reachable, or only make sense, for certain friends**
- [ ] **Little puzzles and gentle challenges from the books**: Poohsticks, catching a Heffalump, tracking the Woozles, finding Eeyore's tail, a house for Eeyore, Piglet entirely surrounded by water, getting Tigger down from the tree
- [ ] **Small moments where friends meet and talk in Milne's voice**
- [ ] **A journal keeps what you've found**
- [ ] **Progress is saved**
- [ ] Options: share the design (page), art sheet, walkthrough, trailer, gamepad, "Report a bug", publish at the end, budget $50, no confirmations

## Who plays, where, how long

- Families: a child playing with a grown-up, or a grown-up who loves the books. Gentle and readable for a six-year-old (with help reading), with enough to find to keep a grown-up wandering.
- Desktop (keyboard, or a PS5-style controller) and phones and tablets (touch, landscape).
- A sitting is 10 to 30 minutes; every friend's tales and finds come to a few hours in all. Progress is saved, so it's played in many short wanders.

## Style references

No links were given. What to aim for:

- **E. H. Shepard's drawings in the two books** for the friends and the Forest. Pooh is a plump, bare teddy bear (no shirt); Piglet is very small, bare and pale pink; Eeyore is a droopy grey stuffed donkey whose tail is pinned on with a nail; Owl is a solemn brown owl; Rabbit is a real-looking brown rabbit; Kanga is a tall soft kangaroo with Roo in her pouch; Tigger (1928) is a lanky stripy toy tiger; Christopher Robin is a boy with a bob of hair, a smock and shorts. The Forest is Ashdown-like: tall pines and beeches, heather and bracken on the high open Forest, sandy banks, a stream with a wooden bridge, gorse, and the circle of trees at the top.
- **Avoid** every later or studio version: Pooh's red shirt, Piglet's striped jumper, Eeyore's pink bow, a yellow Rabbit, a bright orange cartoon Tigger, Christopher Robin's yellow shirt, and any known voices, songs or lettering. Also avoid the colours Shepard added to his drawings decades later (such as Piglet's green jumper). The game doesn't mention any studio anywhere.
- **The place names and events** are from the books (Pooh's house under the name of Mr. Sanders, Piglet's TRESPASSERS W, Owl's The Chestnuts and its bell-rope, Rabbit's hole in the sandy bank, Eeyore's Gloomy Place, the Six Pine Trees, the larch spinney, Poohsticks Bridge, the floody place, Galleons Lap, the North Pole by the stream). Short quotations come from the books, which are public domain in the United States; most lines are new, written in Milne's voice.
- **Claymation:** a miniature set on a table, warm light, soft plasticine with thumb marks, the puppets stepping "on twos". The look is claymation-style, made in code.

## Settings and decisions

- Web (no build step), desktop and phones, 3D stop-motion (claygen models in three.js), gamepad, "Report a bug" button, budget $50 (up to $5 of it on mock pictures for the shared design page), two review rounds, art sheet, walkthrough, trailer, published at the end. No confirmations needed.
- **Scope: large.** Seven playable friends, about two dozen hand-made places, a generated Forest between them, thirteen tales from the books, and a journal: a world to wander for hours.
- **Name:** *A Wander in the Woods* (the person's choice: it echoes the Wood, and alliterates). Neither "Winnie-the-Pooh" nor "Hundred Acre Wood" goes in the title, since both are trademarks; the Wood is still called the Hundred Acre Wood in the game, as in the books. The credits say "after *Winnie-the-Pooh* (1926) and *The House at Pooh Corner* (1928) by A. A. Milne, with drawings by E. H. Shepard".
- **The cast starts from the clay friends sculpted for An Expotition to the North Pole** (the person's earlier game), re-checked in 3D from every side and given the new clips this game needs. New sculpts are for the Forest's places, props and small creatures.
- **No spoken voices.** Friends speak in speech bubbles, each with a soft instrument "pip" of their own.
- **Kanga and Roo are one choice**: you play Kanga with Roo in her pouch, and Roo can hop out to explore small places.
