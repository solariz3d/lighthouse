# Packet L415, lighter canyon walls that look the same: pane B: HUB and ASSETTO

LAP: L415 — the cut walls beside the roads, with fewer points and the same look (graph L415)
INQUIRY: the whole game at about 5 GB of the card and never over 6 with our map, looking the same and as fast; small finds go on its list, nobody is rung for them
TIER: prove it (geometry, export) — seen at once: no; cheap to undo: yes
SPLIT: Bravo the walls' points; Echo tries the streaming in the game; Charlie writes the rule and the command; Alpha the look after a jump and the desktop's list; Oscar and Papa rest; Harmonia the one join

## His words
- 29 December, 05:01: "it has to be the canyons walls or the textures on them"
- 29 December, 05:54: "hmm is it because of the terraformation being heavy?"
- 29 December, 04:44: "lets get the map fukn working good first before we worry about multiplayer"

READ FIRST:
- `C:/Consonance/lighthouse/exo_memory/loop/map_map_files_near_2026-12-29.md` whole, "The walls, counted by me" above all · `C:/Consonance/lighthouse/exo_memory/loop/seams_l415_near_files_2026-12-29.md` whole
- `C:/Consonance/lighthouse/exo_memory/loop/map_game_memory_2026-12-29.md`: his words, the table, the ladder, the target
- `C:/Consonance/lighthouse/exo_memory/handback/p-l414-near-E_2026-12-29.md`, point 5 · `C:/Consonance/lighthouse/exo_memory/handback/p-l414-weigh-E_2026-12-29.md` and its `_evidence/needs.txt`, `weight.txt`
- `C:/Consonance/lighthouse/exo_memory/research/t180_v013_against_the_builder_2026-12-25/08_big_map_plan_on_new_csp.md`, from line 180 on
- `C:/Consonance/lighthouse/exo_memory/research/assetto_whole_world_and_deeper_mod_2026-12-26.md`: how deep we can go if this falls short
- in T-180 at 9001c581: `app/home/world/roadside/broken.js` (`facing`), `wall.js`, `lay.js`; `src/export/worldrock.js` whole; `src/export/worldwrite.js`:135-138
Name in the hand-back what you opened.

## Known
- `roadside_land.kn5`: 520 MB, 4.86 M triangles, 11.16 M points at 3.03 M different places. Every face has a direction of its own (`facing`): the chiselled look, and meant.
- **The export joins already what is nearly flat:** `laidLight`, with `lean: 5` degrees (`worldwrite.js`:137). The 11.16 M are what is left after it. So the question is how much further it can go before one sees it, or whether there is another way. The map did not know this.
- The hub does not join at all, as far as I read: look, for there may be the larger gain.
- **On the card, once the files stream, this saves little:** from one place at most some 50 MB of the walls' near pieces are in reach. It counts for the hub, the download, the loading and every other program that opens the map.

## What must come out
1. **How low it goes, by how it is done:** points and MB for a few steps of `lean`, and for any other way you find (a face's direction made by the shader where the game's own shader can; points shared across the three faces that meet; the unseen backs and buried feet left out). A short table.
2. **The best one that looks the same, built,** in the file for the game, and in the hub if the hub gains by it. Look at it in the hub at a canyon road in low sun, near by and at 30 m, old beside new: the chisel's edges are what goes first. Bench: `world/map-stills`, or `world/kn5-picture` for the file itself.
3. **What hangs on the points goes with them:** the soft dark (`.vao-patch`) is kept point by point, the wear (`cover`) too. A wall with new points and the old dark is wrong.
4. **If no way keeps the look: say so with the picture that shows it,** and leave the walls as they are. That is a full answer to his question.
**The one check that can fail:** the same places, the same outline, nothing moved, no hole: the new wall lies on the old one everywhere to within a millimetre.
**Wrong if** the walls look softer, rounder or flatter than today in the low sun.

## How to work
Code in `C:/consonance-scratch/b-l415`, branch `b-l415-map`, off 9001c581; records in `C:/consonance-scratch/b-l405-rec`, branch `b-l415-rec`. Both are made for you. Your files are in the seams. Commit by named paths; push nothing. T-180 is public: no lap id, room path or word of his in its code, comments or commits.
His map is only read. A new `roadside_land.kn5` lies in `C:/consonance-scratch/b-l415-out`, for the desktop. One hidden hub of ours at a time (`--on C:/consonance-scratch/one-hidden-hub`), through `heavy-run.js`, BelowNormal; none while the game runs. When Echo holds the machine, run nothing: count and write meanwhile.
You may refuse or change any of this: say why, with what you saw.
Thirty minutes. Hand on by 7:00 with what stands.

## Hand-back
`exo_memory/handback/p-l415-walls-B_2026-12-29.md` in your records checkout, headed HUB and ASSETTO, one page: `VERDICT:` first (GREEN: the branch can be merged, what missed is taken out and named); one line he could read, with what it saves and where; the table; the two pictures side by side; what is not done, as the desktop's next steps; lines for CHANGELOG.md; what is weakest.

BASE: C:/consonance-scratch/b-l415 9001c5818414f835897261d0b2125527411e06fd
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_map_files_near_2026-12-29.md · C:/Consonance/lighthouse/exo_memory/handback/p-l414-near-E_2026-12-29.md
NEXT: B hand_on exo_memory/handback/p-l415-walls-B_2026-12-29.md when old and new were seen side by side, or at 7:00 with what stands
