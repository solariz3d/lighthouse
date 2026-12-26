# Packet D946, node ground: pane P: what a car drives on in Assetto, and canyons that do not jump

LAP: D765 — ground (graph D946)
TIER: prove it (export) — seen at once: no; cheap to undo: yes
SPLIT: Papa first the ground a car meets in Assetto (D946); Alpha beside the palms the run gate's count (D947); Charlie the C: drive (D938), then the builder's desert at once under his road (D945), then the player's own cars on the tables in Assetto (D942); Echo the Sports-125 (D931) and the shots' table (D935) as soon as the machine is free, and between them where roads meet in the Assetto world (D943); Alpha what the world costs in Assetto (D940), then the wind, the palms and the green (D934); Bravo the frames after the hub shows (D926), then the hub's return from a lost graphics device (D944), then the hub's skin list (D944), then the loader that loads only what shows (D936); Oscar the light of the world in Assetto (D939), the sand's gain (D937) when the game is closed; Papa how the other places meet their roads (D941), and between them the Assetto world made lighter (D940) as soon as its limit is named, Harmonia the timing and the landings

## His words
26 December, 16:18: "one of the entrances where you drive down the slope into the circuit, it doesnt actually drive down". 15:39: "also durinng the day u can see glitching and pop in with the canyons a bit".

## Where it stands
Section 1 of C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_pits_ramp_and_circuit_lamps_2026-12-26.md has the proof and the cause: `MOST_HIT` and `groundOf` in `src/export/worldwrite.js` drive a big place in its far shape, and the pits' far shape has its ramps paved over. The canyons are done in your code already (ced16e22, one land sheet written).
Why a piece of its own: D940's second node waits for Alpha's figures, so it is not yours by the gate's count yet, and your export runs were counted as the yards'. This takes points 0 and 2b out of D940. The new world (points 1 to 4) stays in D940 and comes on top of this branch.

## What must come out
1. Floors and ramps a car can reach come from the near shape, at every place that takes the far one today; what no car reaches is left out; walls may stay coarse.
2. Those places by name, each with where its two floors part by more than 5 cm, along every road, ramp, tunnel and bridge.
3. The tunnel's middle line in numbers: in, under the track, up to the paddock, no step, 5 m of headroom, nothing driven standing in it and the land open under it.
3b. **Added 16:38:** thin sheets lying on the ground (the sundial's painted floor, a centimetre thick) have their upright rims written as walls 1 cm high; walls that low are left out at every place (`hitMeshes`). **Wrong if** a car catches on a painted line.
3c. **Added 16:42, his, 16:37:** "also the drivemovie place is in deep dirt, there is no like road or drive path in it". All land is named `1SAND_LAND_` (`src/export/worldland.js:137` on your branch), the game's gravel trap, so every metre off a road drags. The land gets a surface of its own that is written into the world's `surfaces.ini`: firm desert, loose but quick, its dust and sound kept, hardly any drag. Section 1 of C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_drive_in_and_desert_drag_2026-12-26.md has figures to begin from; the feel is his to judge, so they stand in one place where one number changes them. His dirt roads stay as they are. Shown by the written files: every land piece names the key, and the key is defined. **Wrong if** a car crawls off the road anywhere in the desert; or a land piece names a surface nobody defined; or the dirt roads drive otherwise than today.
4. The canyons: skyline and shade stay through the switch, and it costs the card no more, by count. **Added 16:35, his, 16:30:** "canyons are also still flickering a lot, like shadows of them or idk in the distance and also more rarely up close, popin and spawn in". C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_canyons_flicker_2026-12-26.md measured the world he drives, which is older than your branch:
   - Its cause 1 (a far copy casts no shadow) your commits already answer, by reading: `stepsOf`'s `casts`, and c03447e5 for the places. Show it by the count of its instrument, `land_switch.cjs`, on your own written land sheet beside his world's: how many tall pieces lose their shade inside 1,500 m, before and after.
   - **Its cause 2 stands in your code:** `sealed` in `src/export/worldland.js` still keeps every fine piece until the last coarse one is there, so both are drawn in one place for a stretch, and joined copies may make that longer. Near nothing is the aim, with no gap opened. Same instrument, before and after.
   - Close by, inside 500 m, neither explains it: say what you find, do not guess it away.
5. **Added 16:30: no hole in a roof from inside.** He drove into the racers' garage and saw the sky through its gable. Point 1 of C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_garage_gable_and_sand_2026-12-26.md has the place (`app/home/world/areas/hidden_canyon/ends.js`) and the line to try; the hub has the same hole. A commit of its own, so the hub's build can take it alone. Then every building a car can now drive into: which have faces missing toward the room, by name, and those mended. This point is just do it: one look from inside each, all in one run when his game is closed. A building that needs more than a few faces is named and left.
**Wrong if** he drives at a slope and stays on top, there or anywhere; or he can fall through or drive out somewhere he could not before; or a canyon still jumps as he drives at it by day.

READ FIRST: exo_memory/research/assetto_whole_world_and_deeper_mod_2026-12-26.md, then C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_pits_ramp_and_circuit_lamps_2026-12-26.md, section 1.

## How to work
- Go on in `C:/consonance-scratch/p-d799-dress` on `p-d940-lighter`.
- Rock faces share paint on the land's sheets (Oscar's count, on the board): older than you both, not in this piece.
- The yards (D941) have one more look, granted here, for the visitors' stop, the drive-in and the mended tracks: when his game is closed, in one run. Say "D941" in its --cmd. It goes after this piece.
- **While acs.exe is open (this drive): no hidden browser, no world write, nothing over 2 GB, small runs one at a time, BelowNormal, through heavy-run.** Look for a timing's hold before a run. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d946-ground-P_2026-12-26.md` in `C:/consonance-scratch/p-d769-small-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/p-d799-dress 823dcaa6aeceaaa7bcbdf190db7fad664fd52ab2

BASE: C:/consonance-scratch/p-d799-dress 823dcaa6aeceaaa7bcbdf190db7fad664fd52ab2
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/change_pits_ramp_and_circuit_lamps_2026-12-26.md
NEXT: P hand_on exo_memory/handback/p-d946-ground-P_2026-12-26.md when the slope can be driven by the numbers and the places are listed
