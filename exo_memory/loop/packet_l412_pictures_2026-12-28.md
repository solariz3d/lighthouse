# Packet L412, each picture once, and packed: pane O: ASSETTO

LAP: L412 — each picture once, and packed (graph L412)
INQUIRY: the world in his game in a folder of 5 GB or less; small finds go on its list, nobody is rung for them
TIER: prove it (export) — seen at once: no; cheap to undo: yes
SPLIT: Alpha the land and its strip along the roads; Bravo what a car hits; Oscar the pictures; Charlie every shape that stands many times, once; Echo the trial in the game, then laying those shapes in; Papa the writer and the spares, then the one world of it all; Harmonia the landing
RESERVE: 2026-12-28 "after O and P are done, let them rest"

## His words
- 28 December, 00:26: "but also wait, the work i want to do first is that, how can we optimize the size of the map to be smaller, it reminds me of like, the helldivers 2 optimization black magic update that made it go from like 100+gb to under 25. we need to figure that type of thing out, the maps should be no larger than 5gb??"
- 27 December, 18:02: "we must find way to optimize the weight of the map too without making quality less"

READ FIRST: `C:/Consonance/lighthouse/exo_memory/loop/update_l412_land_and_packing_2026-12-28.md` whole, it corrects the map; `C:/Consonance/lighthouse/exo_memory/loop/map_small_world_first_2026-12-28.md` whole; `C:/Consonance/lighthouse/exo_memory/loop/map_lighter_world_2026-12-27.md` whole; the research `C:/Consonance/lighthouse/exo_memory/research/world_into_assetto_2026-12-23.md` section 3, `C:/Consonance/lighthouse/exo_memory/research/assetto_whole_world_and_deeper_mod_2026-12-26.md` part 1 and `C:/Consonance/lighthouse/exo_memory/research/csp_far_scenery_and_trees_2026-12-23.md`; `C:/Users/zackn/Downloads/t180-track-builder/src/export/worldpictures.js` and `C:/Users/zackn/Downloads/t180-track-builder/src/export/look/pictures.js`. Name in the hand-back what you opened.

## Known
- The world he has now: `C:/consonance-scratch/lib-world-1228/t180b_world_look`, written from T-180 77b2557a. Read only, for everyone. 12.9 GB without the spares: shapes that stand about 5.6, the land and its strip 3.3, pictures 2.2, what is hit 1.6 (added up by me from the two maps, rounded).
- The librarian's sum, inferred: shapes once 9.8, pictures 8.4, the strip 8.0, simpler hit shapes 7.2, the land perhaps 6.9. **5 GB in plain bytes is not in sight without a loss;** packed by Windows, such a world takes some 3 to 4 on the drive. So two figures are told, always both: the bytes, and what it takes on the drive. Yours: **2.2 GB of pictures down to about 0.7**. Nothing is made worse to reach a number: say how far it goes and what stands in the way; that is a good answer.
- 1,168 pictures lie in the files, 317 different ones; the different ones take 1.09 GB, and 0.44 of that is not packed.
- The writer has a packer for BC7 (`packDds`), which says itself how far off it is and leaves a picture alone where that is too much. It writes one of BC7's eight ways only (mode 6), weak where four channels each go their own way.
- The world's settings already give a material a picture by name (`RESOURCE_TEXTURE_0 = look_rock_n.dds` in `extension/ext_config.ini`), and no such file lies loose in the folder. Where the game takes it from, nobody has looked.
- The patch's script call `loadKN5LOD` takes its pictures from a main file; whether a track's own files can is not known.

## What must come out
1. **Can one file's picture serve another?** Answered from the patch's own files on this machine and its pages, with file and line. What only the game can tell goes to Echo on the board, first words "PICTURES L412:", as one question with the smallest file that would answer it.
2. **The sharing written,** by whatever way is sure; if none is, the fewest files that need the same picture.
3. **What is not packed, packed:** colours, normals, masks, each in the kind that keeps it. Judged close up beside the raw one; where one sees it, it stays raw and is named.
4. A picture larger than anything it is worn by can show: list them, change none without saying so.
**Wrong if** a surface goes grey or wears another's picture, a normal map shows steps in low sun, or a small picture got smaller to make the sum.

## How to work
- **Yours:** `src/export/worldpictures.js`, `src/export/look/pictures.js`, `src/texture/dds.js`, the pictures' part of `worldbaked.js`. Nobody else writes there; where you need a line in another's file, name it in the hand-back and Papa puts it in at the join.
- Code: `C:/consonance-scratch/o-l412`, branch `o-l412-pictures`, made for you, at 77b2557a. Records: `C:/consonance-scratch/o-l405-rec`, branch `o-l412-rec`. Pictures and written files: `C:/consonance-scratch/o-l412-out/`.
- A piece of the world is written with `tools/world-ac.cjs --world --only <files> --look C:/consonance-scratch/lib-world-1228/paint --out <your folder>`. **Nobody writes the whole world but Papa, at the end.** Anything over 3 GB goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js`, BelowNormal; this machine has 32 GB for all of us.
- Assetto is not opened: that is Echo's, on his word. The game's folder is read only. While his hub or his game is open: nothing over 3 GB.
- Pictures without the game: the benches `world/kn5-picture` and `world/written-above`; sizes: `world/kn5-weight`. One that does not fit is widened, no loose script.
- Nothing opens on his screen. No maker's name, nothing copied from another author's mod. T-180 is public: no lap ids, room paths or his words in code or commits. Push nothing.
- The check that can fail comes first: every material in the written files finds its picture, and the packed ones are measured against the raw. One look, old beside new, from where he drives. You may refuse or change this brief: say why, with what you saw. Aim: about an hour.

## Hand-back
`exo_memory/handback/p-l412-pictures-O_2026-12-28.md` in your records checkout, headed ASSETTO, ten lines at most: `VERDICT:` first (GREEN means the branch can be joined; what missed is taken out and named); megabytes before and after, with the command; the pictures' paths; branch and commit; what a later piece must know; what is weakest; changelog and MAP.md lines are in the branch; `BASE: C:/consonance-scratch/o-l412 77b2557a60116198717dc1a135ebd56228b5bb9d`.

BASE: C:/consonance-scratch/o-l412 77b2557a60116198717dc1a135ebd56228b5bb9d
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/update_l412_land_and_packing_2026-12-28.md · C:/Consonance/lighthouse/exo_memory/loop/map_small_world_first_2026-12-28.md
NEXT: O hand_on exo_memory/handback/p-l412-pictures-O_2026-12-28.md when the pictures of a few files, the made ones among them, are shared and packed and stand beside the old
