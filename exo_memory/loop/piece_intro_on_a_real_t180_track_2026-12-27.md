# Piece: the intro on a real T-180 track, with a real T-180 (librarian, D, 12-27 18:5x)
**HIS, 18:52:** "i love the concept for the t-180 hub, but it needs to be on like a real looking t-180 track not flat, and it needs to be a real t-180, maybe random that spawns in each time, and it goes through a similar turn back and forth but its the banked cupped track we shape we make in the track builder. questions?" then: "I meant the intro my bad"

**What he will see:** the same drive as film A (the slide, the snap straight, the name), but on our builder's banked, cupped road, swinging from one bank to the other, and the car is one of the T-180s he has, another one each opening.
**NOT DISPATCHED:** waits for his answer on where it is set (night or the desert). Belongs to inquiry 5 (D985).

READ FIRST: his words; `handback/p-d985-sideways-B_2026-12-27.md` (Bravo's records); `app/home/intro/draw.js` at T-180 d6da43de; `src/core/README.md` and `src/core/adapter.js`.
- Checked: the intro is a flat 11 m road, y = 0 everywhere, drawn by a 2D context in a worker; its car is the hub's own plain coupe. So road and car are both new; the clock, the camera's lean, the snap and the name are kept.
- The road: a short track made in the builder's own core, its cup and bank from the core's shapes, never a look-alike drawn by hand.
- The car: his installed T-180s, read only, nothing of another author's in our repo.
**Leads, not checked:** a real car needs the graphics card in the worker, not the 2D context; a small copy of the next car kept ready from the opening before, so the hub opens no later; with none kept (first opening) or no T-180 installed, our own car.
**Wrong if** the hub opens later for it, the road could not be built in our builder, or the car floats over the bank.

**HIS, 18:53:** "why cant we just make a downgraded version of each car that runs better but looks good still". TAKEN: a lighter copy of each T-180 he has, made once and kept on his machine, never put in our repo or shipped.
- PRIOR ART: `app/home/world/roadside/ring/cars_cut.js` (with `cars_worker.js`) already cuts his installed cars lighter off the page's thread, for the marble cars; it drops the paint, so skins are the new part. His earlier word on the same: `loop/map_new_cars_cost_2026-12-27.md` Part 2 (03:23). One cutter for both.

## DONE 19:1x, by this seat (his 18:54: "cant u do it urself fast")
T-180 branch `lib-intro-track` b338f931, one commit on Bravo's `b-d985-sideways` d6da43de; checkout `C:/consonance-scratch/lib-intro`. Night, by my choice; the desert if he says so.
- Road from the builder's core (`tools/intro/make_track.js`), 1,008 m end to end for ever; car a light copy of his own, laid by in the browser's store as the hub reads it (14 of 14 kept, 0.3 to 6.7 MB each, no file read again). No triangles are dropped (I said they would be): the saving is the pictures, 512 a side.
- Seen: the hub opened twice, hidden, with his 14 cars; the second opening showed one of his; film on his page. All 14 looked at in one bend.
- Opening, s, three each, one after the other: new 13.6, 12.6, 11.8; before 13.3, 11.7, 12.1. No clear difference; so few runs would not show one under a second.
- Tests: 74 of 74 in the six named files. `home-opening.test.js` lost one row, which held the line of light of the intro Bravo had already replaced.
- NOT done: the first opening shows our plain coupe (no copy yet); the jet sits at the middle of each car's tail, not at its own outlets; not seen in the built app, nor on a card without WebGL 2, nor the still frame for less motion.
