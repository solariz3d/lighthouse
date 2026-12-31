# Flat and sideways: one way of driving, for any track (librarian, D to L, 2026-12-30 23:2x)

INQUIRY: our driver drives the real Mach 6 as an AI car on any track, then quicker than he does. The same inquiry; this takes the place of the order in `collation_d1001_drives_the_bends_end_2026-12-30.md`.
**What he will see:** the car thrown into a bend with its foot down, instead of tiptoeing round it.

## His words, 12-30 (D)
- 23:10, after the film of the 128.160 lap: "it looks like it drives consistent but its still way too slow"
- 23:11: "landed the jump nice tho"
- 23:12, to my pace for each place: "there has to be somethng we are missing, we cant make different pace for all different sections of each track"
- 23:14, after the table below and the plan: "okay well take that, and all the work we did today, and push and commit, make the handoffs to L"

## READ FIRST
- `loop/one_angle_held_in_an_arc_2026-12-30.md` (his rules on the angle; :34, he goes 11 degrees past and comes back) · `loop/turbine_override_his_way_2026-12-30.md` · `loop/map_after_the_whole_lap_2026-12-30.md`, piece 3
- `handback/p-d1001-drives-E_2026-12-30.md` 1 and 4 · `handback/p-d1000-load-A_2026-12-30.md` :35 · `handback/p-d999-share-A_2026-12-30.md` :43

## Checked (his 101.2 beside run E-83, from row 300; one lap each)
`node foot_and_nose.cjs .` in the pack, or `librarian/2026-12-30_foot_and_nose_whole_lap.cjs`
| | his | ours |
|---|---|---|
| foot flat, of all moments | 0.81 | 0.27 |
| nose over 20 degrees | 0.29 | 0.01 |
| foot flat while the nose is over 15 | 0.84 | 0.18 |
| where his nose is 30 and more, 1220 m: km/h, gas, brake | 285, 0.88, 0.00 | 225, 0.33, 0.10 |
| he brakes nothing and ours brakes, 1660 m | 18.0 s | 22.3 s |
- The time is lost everywhere, not in a few places: 3.5 to 6.2 s in each of the five bands of his nose.
- At row 4306 he has let the slide go from 19 to 4 degrees; ours has 8 and swings back to 15 (`librarian/2026-12-30_his_and_ours_one_bend.cjs`).

## Inferred, not tried
- With the nose thrown in, the engine's push helps turn the car. The speed table is made of tyre grip at small slides, so it asks too little, and the foot lifts to obey it.
- So the way round: the angle from the bend (its need, its bank, the load), the foot flat, a lift or the brake only where the road runs out. No row numbers, no pace per place.

## First, outside the game
1. **What angle the car can hold on full gas,** by speed and load, with wheels that end at 40 degrees; and the pull it then has, engine's push counted. If the push adds little, the idea is wrong and the page says so.
2. Then the hands and feet that throw, hold and let go by that rule; then the speeds from it. Then one drive.
**Wrong if** at 25 to 35 degrees on full gas the car has no more pull across than at 10; or his flat foot is only there where the bank alone would carry him.

## Hold loosely
- He also holds small angles in long banked bends (6 to 11, the override page). It is not "always more angle": the flatter the turn, the more sideways.
- His lap is on his own tune, ours on a copy that carries what the recording shows.
- The bend's end (Echo) and the quicker bend-in stay on the list; both may change once the car is driven this way.
- **My miss:** piece 3 of the 13:1x map was his throw; I put it under the tyre sum in `collation_d996` and it was never built.

## HIS GO, L, 12-31 00:41: "go, we neeed to make it faster"

## Checked on L, 12-31: question 1 is half answered by his own lap
`node exo_memory/librarian/2026-12-31_his_pull_by_slide.cjs <pack>`: foot flat, on the road; push across for each unit of load, the middle value; g along his way in brackets.
| nose out, degrees | load 2 to 4 g | 4 to 7 g | 7 to 11 g |
|---|---|---|---|
| 5 to 12 | 1.01 (+1.0) | 0.74 (+1.4) | 0.62 (+1.0) |
| 12 to 20 | 1.42 (+0.7) | 1.05 (+0.9) | 0.87 (+0.8) |
| 20 to 30 | 1.56 (+0.6) | 1.23 (+0.4) | 0.95 (-0.2) |
| 30 to 41 | 1.65 (+0.6) | 1.39 (0.0) | 1.06 (-0.5) |
| over 41 | 1.56 (+0.2) | 1.36 (-0.8) | 1.11 (-1.0) |
- **The "wrong if" did not happen on his lap:** at 30 to 41 there is more across than at 5 to 12, at every load. It levels off near 41, where our wheels end (40).
- **What it costs hangs on the load:** pressed lightly he throws it 30 and still gains speed; at 7 g and more 20 to 30 begins to cost. So the angle may come from the load. His "more banking, less angle", in numbers.
- **What this is not:** one lap, differenced over 0.3 s. It is what he USED: at small angles he may have needed no more. How much the car HOLDS at 10 and at 35 degrees on full gas is still piece 1, and it is the author's own tyres and script that can say it (`hands_tyres.lua`, `hands_wheels.lua`).

## Where the table holds it back (read in `driver/real/speeds.js`, 0d90442)
- :104 `HOLD` 0.62: no row is asked more than that part of the tyres, or the share squared if that is more. :108 `NOSE` 0.53: over that the nose is reckoned to come out past 12 degrees, and the override is not asked for.
- :123 `HOLDS` 0.82 comes from HIS lap, so his thrown bends are in the sum; ours is asked 0.7 of it and never throws.

## The turbine, looked up, so that nobody hunts it again
- The author's script opens it by itself with the foot down and the nose out from 30 to 60 degrees; it passes what the gas alone gives (0.4) only past some 41 (`script.lua`:263-271 of our built car; my sum). So it is no reason to throw 30; under 41 the gas alone gives the same.
- Our AI car runs the player's rule, not the opponent's (:220, `not Seam.on`). His corner pedal was not used on this lap (`handback/p-l417-feet-C_2026-12-30.md`:31).

## On L
- Driver at 0d90442 with D's line endings: `C:/consonance-scratch/lib-driver-0d90442-lf`. **Every checkout of the driver here: `git -c core.autocrlf=false worktree add ...`,** or `make.js build` says DIFFERS on 11 files.
- Packs, sums right: `C:/consonance-scratch/d-to-l-1230/` (`laptop-lap-1230/laptop-lap-1230` his lap and ours; `laptop-car-*` cars, inputs, recordings; each has a `HOW.md`). `t84q` built here is the same as D's, all 184 files.
- Tracks: Centrifuge, Sakura and Thunderhead no_dogbowls are D's files. His recordings: `C:/consonance-scratch/lib-s125/his_1230`.
- His yes for a COPY of the car on his own tune: 12-30 09:58. His Thunderhead setup `1.ini` lies on this machine; read it into the copy, never write to it.
- L closes at 08:00: everything on origin and packed for D by 07:30. A drive is announced to him first, by the librarian.
- **The bar:** quicker than 128.160 s, with his kind of numbers moving the right way: foot flat over 0.27, nose over 20 degrees over 0.01. And the same rule on a second track, nothing set by hand.

TIER: check it — seen at once: yes; cheap to undo: yes
SOURCES: exo_memory/librarian/2026-12-30_foot_and_nose_whole_lap.cjs · exo_memory/loop/map_after_the_whole_lap_2026-12-30.md · exo_memory/loop/one_angle_held_in_an_arc_2026-12-30.md · exo_memory/loop/turbine_override_his_way_2026-12-30.md · exo_memory/librarian/2026-12-31_his_pull_by_slide.cjs
