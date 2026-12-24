# Packet D797, node ground: pane P: the circuit's own ground takes the new heights and banks; no bake yet

LAP: D797 — ground
TIER: prove it (core geometry: ground that goes into the baked land) — seen at once: no; cheap to undo: no
SPLIT: O the line, then the walls and the pictures; B the Needle; P the ground, then the one bake; E five small seams; C the stand that looks at the Needle; A the lights and posts. Yours here: ground.

## His words
11:49 today: "u see the racing circuit? what if we added like, banking and intelligent elevation changes to the track to make it more diffcult but fun". 11:58, after riding the model: "just so you know, this circuit blows me away completely, good job, and it will look even better when its fully fleshed out, completely amazing". (map, "HIS, 11:49" and "11:58, HIS YES")

## What must come out
1. `tools/land/circuit_land.cjs` shapes the ground to the new lap: the dive, the hill under the slow part, the corkscrew's 17 m, the waves on the shelf, the banks up to 18 degrees. In the model about 440,000 m3 go in and 270,000 come out.
2. **A bank turns about its inside edge**, so the inside does not dig in; its ends are eased over 60 m. A bank reads as earth, not as a T-180 wall.
3. What is written in metres of the old lap moves: `SOFT`'s second piece, 10,180 to 11,620, lies 1,160 m further on now (read by me on main). Best found by place.
4. The lap crosses itself a second time at the Needle, 33.9 m apart: the upper road must not fill the ground over the lower one there, nor the lower cut the upper's.
5. O lays the lap in code while you work and `layCircuit` keeps its fields: until it is in, feed `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_line_2026-12-24.json` in its place. B writes `tools/land/needle.cjs`; you call it at the join.
**The proof, one:** the ground against the tar round the whole lap, from the sums and without a bake: the most over it, the most under it, with the metres.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_2026-12-24.md, whole ("For the build" at its end; where it says to wait for his look, his yes of 11:58 overtakes it); C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_needle_2026-12-24.md, whole; the research: C:/Users/nname/Desktop/lighthouse/exo_memory/research/race_circuit_2026-12-24/01_shapes_measured.md:15-25, :101-117 and :176-195, C:/Users/nname/Desktop/lighthouse/exo_memory/research/race_circuit_2026-12-24/04_cut_into_the_land.md:1-70. For this piece: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_line_2026-12-24.json`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/race_circuit_2026-12-24/banked/shape.mjs`; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l405-floor-B_2026-12-24.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l405-dive-B_2026-12-24.md`.

## Yours
`tools/land/circuit_land.cjs`, `tools/land/south.cjs`, `tools/land/earthwork.cjs`, `tools/hub-land.cjs`, `hub-circuit-land.test.js`. No land file is written in this piece.
Aim: 30 minutes. Leave the drift track alone: it waits for his yes.

## How to work
- Code: worktree `C:/consonance-scratch/p-d797-ground`, branch of that name, from T-180 main 99c12374, in the repository of `C:/Users/nname/Downloads/t180-fresh`, which itself is never built in. Hand-back: worktree `C:/consonance-scratch/p-d797-ground-rec` from `C:/Users/nname/Desktop/lighthouse/` at 2147be392.
- One look, with `world/map-stills` (`node C:/Users/nname/Desktop/lighthouse/consonance/benches/bench.js show map-stills`); `bench.js find "<what for>"` before any script. The proof above is the only check of yours: Harmonia runs the test files once at the landing.
- Heavy work through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, started in your own checkout, with an end of its own at 6 minutes. Look at `--status` first; nothing runs in another seat's timing hold.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`.
- The repository is public: no lap ids, room paths, his words or other makers' names in code or commits. Push nothing.
- Helpers: up to two swarm-workers, for parts of your own piece with files of their own.
- You may refuse or change this brief: say why, with what you saw. A road's join (hub/roads_joins.js) or the pictures' bench may be widened when your piece needs it. Another file that is not yours: `raise_pull` before you hand on.

## Hand-back
`exo_memory/handback/p-d797-ground-P_2026-12-24.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row above with what you saw; what you opened of READ FIRST; the changelog line and one `MAP.md` line for each new file, under `## MAP.md lines for Harmonia`; what is weakest. GREEN means the branch can be merged; what missed its mark is taken out and named. This BASE line only:
    BASE: C:/consonance-scratch/p-d797-ground 99c12374e8ae4a3e8053528f13c3294a9e91e769

BASE: C:/consonance-scratch/p-d797-ground 99c12374e8ae4a3e8053528f13c3294a9e91e769
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_2026-12-24.md, C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_line_2026-12-24.json
NEXT: P hand_on exo_memory/handback/p-d797-ground-P_2026-12-24.md when the ground's sums hold round the whole lap
