# Packet L412, every shape that stands many times, kept once, with a list of where it stands: pane C: ASSETTO

LAP: L412 — every shape that stands many times, kept once, with a list of where it stands (graph L412)
INQUIRY: the world in his game in a folder of 5 GB or less; small finds go on its list, nobody is rung for them
TIER: prove it (geometry, export) — seen at once: no; cheap to undo: yes
SPLIT: Alpha the land and its strip along the roads; Bravo what a car hits; Oscar the pictures; Charlie every shape that stands many times, once; Echo the trial in the game, then laying those shapes in; Papa the writer and the spares, then the one world of it all; Harmonia the landing

## His words
- 28 December, 00:26: "but also wait, the work i want to do first is that, how can we optimize the size of the map to be smaller, it reminds me of like, the helldivers 2 optimization black magic update that made it go from like 100+gb to under 25. we need to figure that type of thing out, the maps should be no larger than 5gb??"
- 27 December, 18:02: "we must find way to optimize the weight of the map too without making quality less"

READ FIRST: `C:/Consonance/lighthouse/exo_memory/loop/update_l412_land_and_packing_2026-12-28.md` whole, it corrects the map; `C:/Consonance/lighthouse/exo_memory/loop/map_small_world_first_2026-12-28.md` whole; `C:/Consonance/lighthouse/exo_memory/loop/map_lighter_world_2026-12-27.md` whole; the research `C:/Consonance/lighthouse/exo_memory/research/world_into_assetto_2026-12-23.md` section 3, `C:/Consonance/lighthouse/exo_memory/research/assetto_whole_world_and_deeper_mod_2026-12-26.md` part 1 and `C:/Consonance/lighthouse/exo_memory/research/csp_far_scenery_and_trees_2026-12-23.md`; `C:/Users/zackn/Downloads/t180-track-builder/src/export/worldplace.js`, `C:/Users/zackn/Downloads/t180-track-builder/src/export/worldwrite.js`; the counters `C:/consonance-scratch/lib-world-1228/repeats.cjs` and `repeats_scaled.cjs`. Name in the hand-back what you opened.

## Known
- The world he has now: `C:/consonance-scratch/lib-world-1228/t180b_world_look`, written from T-180 77b2557a. Read only, for everyone. 12.9 GB without the spares: shapes that stand about 5.6, the land and its strip 3.3, pictures 2.2, what is hit 1.6 (added up by me from the two maps, rounded).
- The librarian's sum, inferred: shapes once 9.8, pictures 8.4, the strip 8.0, simpler hit shapes 7.2, the land perhaps 6.9. **5 GB in plain bytes is not in sight without a loss;** packed by Windows, such a world takes some 3 to 4 on the drive. So two figures are told, always both: the bytes, and what it takes on the drive. Yours: **5.6 GB of standing shapes down to about 2.6**. Nothing is made worse to reach a number: say how far it goes and what stands in the way; that is a good answer.
- MB now, and once each: bursage 319 to 281 at one size, 7 at any size; creosote 98, 96, 4; farms 954, 496, 126; ring 149, 93, 24; the made ones 1276 to 486; hub 373, 88; solar farm 397, 74; the Well 327, 214; the nuclear plant 305, 184; grandstand, circuit and dam 303, 141.
- "Any size" counts two things as one that are only alike to a 60th of a piece. How that looks nobody has judged.
- The builders know the copies before they are written out (`worldplace.js`: one piece with all its instances in it). That is a surer source than looking for them in the finished file.
- The game's patch can load a model file once and stand it many times (`loadKN5`, "with sharing of resources such as vertex buffers"). Echo tries in the game what such a copy can and cannot do. **Which way they are stood is not yours to settle:** your list must serve a script, the patch's settings, or its trees alike.

## What must come out
1. **One table, from the builders:** each shape, how often it stands, megabytes now and once, whether a car hits it, near and far versions, its material and paint.
2. **The writer's half:** for the shapes that are worth it, a file with the shape once, near and far, and a list of place, turn, size and paint. A switch: with it on, they are left out of the world's own files; with it off, the world comes out as it does today, to the byte.
3. **What a copy would lose** is named for each: the soft dark a point carries where it stands, a paint of its own, a lean to the ground. Where he would see the loss, the shape stays written out.
4. What a car hits stays in `ground.kn5`, where it is: only what is drawn is shared.
5. The counters go into the bench `world/kn5-weight` as settings.
6. Begin with one plant and one pump, a file and a list each, for Echo's trial: on the board as soon as they lie there, first words "SHAPES L412:", with the path. Everything else after that.
**Wrong if** a thing stands twice, or nowhere, or a hand's breadth from where it stood; or a car hits what is not there.

## How to work
- **Yours:** `src/export/worldplace.js`, `src/export/worldwrite.js` but for `groundOf` (Bravo's), `worldsprig.js`, `worldcoarse.js`, a new file for the shapes; the bench `world/kn5-weight`. Nobody else writes there; where you need a line in another's file, name it in the hand-back and Papa puts it in at the join.
- Code: `C:/consonance-scratch/c-l412`, branch `c-l412-shapes`, made for you, at 77b2557a. Records: `C:/consonance-scratch/c-l405-rec`, branch `c-l412-rec`. Pictures and written files: `C:/consonance-scratch/c-l412-out/`.
- A piece of the world is written with `tools/world-ac.cjs --world --only <files> --look C:/consonance-scratch/lib-world-1228/paint --out <your folder>`. **Nobody writes the whole world but Papa, at the end.** Anything over 3 GB goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js`, BelowNormal; this machine has 32 GB for all of us.
- Assetto is not opened: that is Echo's, on his word. The game's folder is read only. While his hub or his game is open: nothing over 3 GB.
- Pictures without the game: the benches `world/kn5-picture` and `world/written-above`; sizes: `world/kn5-weight`. One that does not fit is widened, no loose script.
- Nothing opens on his screen. No maker's name, nothing copied from another author's mod. T-180 is public: no lap ids, room paths or his words in code or commits. Push nothing.
- The check that can fail comes first: every copy put back by the list lies where the written-out one lay, all of them, by place, turn and size. One look, old beside new, from where he drives. You may refuse or change this brief: say why, with what you saw. Aim: about an hour and a half.

## Hand-back
`exo_memory/handback/p-l412-shapes-C_2026-12-28.md` in your records checkout, headed ASSETTO, ten lines at most: `VERDICT:` first (GREEN means the branch can be joined; what missed is taken out and named); megabytes before and after, with the command; the pictures' paths; branch and commit; what a later piece must know; what is weakest; changelog and MAP.md lines are in the branch; `BASE: C:/consonance-scratch/c-l412 77b2557a60116198717dc1a135ebd56228b5bb9d`.

BASE: C:/consonance-scratch/c-l412 77b2557a60116198717dc1a135ebd56228b5bb9d
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/update_l412_land_and_packing_2026-12-28.md · C:/Consonance/lighthouse/exo_memory/loop/map_small_world_first_2026-12-28.md
NEXT: C hand_on exo_memory/handback/p-l412-shapes-C_2026-12-28.md when the shapes and their lists are written behind a switch, and with it off the world comes out as before
