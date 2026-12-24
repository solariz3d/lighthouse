# The race circuit with banks and hills (librarian, D, 2026-12-24 11:55)
**WAITS FOR HIS LOOK. Nobody digs before it.**

**HIS, 11:49:** "u see the racing circuit? what if we added like, banking and intelligent elevation changes to the track to make it more diffcult but fun"
Before it, 05:27: "maybe, even in some corners, subtle banking, not like a t-180 track, but say a mound is built up higher on the edges of some turns".

## What he will see
**Every hollow is banked and catches you; every crest is nearly flat and lets you go.** Until now the banks were all on the floor, and up on the rock every corner leaned the same 3 to 4 degrees.
- **The Bowl** (metre 2096): the second hairpin drops into a 16 degree bank (was 8).
- **The Corkscrew** (3100 to 3284): blind over a top, 17 m down (was 7), into a 12 degree right.
- **The Waves** (5650 to 7450): crests nearly flat (1.5 to 2.5), hollows banked 10, 12 and 13.
- **The dive:** the lip nearly flat, an 11 degree bank at the bottom.
- **The last bank** (12581 to 12821): 18 degrees (was 9). Earth, not a T-180 wall.

## The line
Same x and z everywhere, so the pits, the bridge, the kerbs' places and the roads near it stand. Only heights and leans change: `research/race_circuit_2026-12-24/banked/changes.json`, metres of the lap WITH the Needle (13.54 km); the lap on T-180's main has no Needle yet, so after metre 8500 its metres are other ones: go by the place, not the metre. Untouched: the bridge, the Needle, the start and the pits.
Climb in a lap 257 m (was 206). A GT3 about 4:04 in the model (was 4:10): the banks give speed, the crests take it. It stays on the ground; lightest 0.37 of its weight (was 0.51), heaviest 2.2. A T-180 is off the ground for about 220 m of the lap (was about 106).
Earth in the model: about 440,000 m3 in, 270,000 out.

## For the builder
- In `outside/circuit_line.js` a corner's fourth number is a least lean: a corner without one, or with less than the road's own, still leans about 4. The flat crests need the number to be the lean itself.
- A bank turns about its inside edge, so the inside does not dig in; its ends are eased over 60 m, or the car is thrown at the way out (it was, at 42).
- The land wants a new bake.
**Wrong if** a crest up on the rock still leans like the hollow before it; or if a car leaves the road at the way out of the last bank.

READ FIRST: `research/race_circuit_2026-12-24/01_shapes_measured.md:15-25`, `:101-117`.

## 11:58, HIS YES
"just so you know, this circuit blows me away completely, good job, and it will look even better when its fully fleshed out, completely amazing". Taken as yes to the model as he rode it, the Needle in it; told him so. This overtakes "WAITS FOR HIS LOOK" above and in `map_l405_needle_2026-12-24.md`.

## For the build, 12:04
- **The whole line as he rode it:** `loop/map_l405_circuit_banked_line_2026-12-24.json`, every 2 m, the Needle and the banks together. It stands above the corner list and the metres wherever they differ. The page: https://claude.ai/artifact/GZAD55dxnA8yEM1AHA7VVt
- **Base:** T-180 main 99c12374 (the roads and the Ring). The three gate roads and the lorries' tunnel meet the lap on the floor, where its heights change: they must still meet it.
- **Kinds of work in it:** the line and its land (one bake) · the Needle's arch, tower, ledge and slot · tar, kerbs, run-off and walls on the new heights · pictures from the seat and from the grandstand.
- **HIS,** 11:58: "it will look even better when its fully fleshed out". So the dressing counts: stands that look at the Needle, marshal posts, lights by night.
- **Beside it, small:** five seams of 4 cm and less on the way to the east climb, new in D794 and with no owner (`handback/p-d794-land-R_2026-12-24.md`, "Landed").
- **Not in it:** the drift track. Its hills and banks wait for his yes.
- READ FIRST as well: `loop/map_l405_needle_2026-12-24.md`, whole.
