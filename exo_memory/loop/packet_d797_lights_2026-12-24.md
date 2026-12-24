# Packet D797, node lights: pane A: the circuit alive by night: marshal posts and lights

LAP: D797 — lights
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: O the line, then the walls and the pictures; B the Needle; P the ground, then the one bake; E five small seams; C the stand that looks at the Needle; A the lights and posts. Yours here: lights.

## His words
11:49 today: "u see the racing circuit? what if we added like, banking and intelligent elevation changes to the track to make it more diffcult but fun". 11:58, after riding the model: "just so you know, this circuit blows me away completely, good job, and it will look even better when its fully fleshed out, completely amazing". (map, "HIS, 11:49" and "11:58, HIS YES")

## What must come out
1. By night the lap can be driven and is good to look at from the stand: light where a driver needs it (the braking places, the hairpins, the arch and the slot), dark between, so the canyon stays a canyon.
2. The marshal posts look manned and ready: the light panel lit, something of a post's own gear. The shapes stand already (`areas/circuit/parts.js`, `beside.js`); where they stand is `edge.js`, which O redoes on the new land after you, so hang everything on what `edge.js` gives and on the lap's own fields, never on a fixed place or metre.
3. Light that costs little: his mark on this PC is 2.8 ms for the whole frame. Say how many draws and triangles it adds, at most and from one seat.
The tower's own light is B's, the stand's is C's.
**Wrong if** by night it reads as a lit motorway, or a lamp stands in the run-off.

**READ FIRST,** and name in the hand-back what you opened: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_2026-12-24.md, whole ("For the build" at its end; where it says to wait for his look, his yes of 11:58 overtakes it); C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_needle_2026-12-24.md, whole; the research: C:/Users/nname/Desktop/lighthouse/exo_memory/research/race_circuit_2026-12-24/01_shapes_measured.md:15-25, :101-117 and :176-195, C:/Users/nname/Desktop/lighthouse/exo_memory/research/race_circuit_2026-12-24/04_cut_into_the_land.md:1-70. For this piece: `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-l405-circuit-O_2026-12-24.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/race_circuit_2026-12-24/03_the_place_around_it.md`.

## Yours
`areas/circuit/lights.js` (new), `beside.js`, `parts.js`, `index.js` in the same folder.
Aim: 30 minutes. Leave the drift track alone: it waits for his yes.

## How to work
- Code: worktree `C:/consonance-scratch/a-d797-lights`, branch of that name, from T-180 main 99c12374, in the repository of `C:/Users/nname/Downloads/t180-fresh`, which itself is never built in. Hand-back: worktree `C:/consonance-scratch/a-d797-lights-rec` from `C:/Users/nname/Desktop/lighthouse/` at 2147be392.
- One look, with `world/map-stills` (`node C:/Users/nname/Desktop/lighthouse/consonance/benches/bench.js show map-stills`); `bench.js find "<what for>"` before any script. No new tests: Harmonia runs the test files once at the landing.
- Heavy work through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, started in your own checkout, with an end of its own at 6 minutes. Look at `--status` first; nothing runs in another seat's timing hold.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`.
- The repository is public: no lap ids, room paths, his words or other makers' names in code or commits. Push nothing.
- Helpers: up to two swarm-workers, for parts of your own piece with files of their own.
- You may refuse or change this brief: say why, with what you saw. A road's join (hub/roads_joins.js) or the pictures' bench may be widened when your piece needs it. Another file that is not yours: `raise_pull` before you hand on.

## Hand-back
`exo_memory/handback/p-d797-lights-A_2026-12-24.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row above with what you saw; what you opened of READ FIRST; the changelog line and one `MAP.md` line for each new file, under `## MAP.md lines for Harmonia`; what is weakest. GREEN means the branch can be merged; what missed its mark is taken out and named. This BASE line only:
    BASE: C:/consonance-scratch/a-d797-lights 99c12374e8ae4a3e8053528f13c3294a9e91e769

BASE: C:/consonance-scratch/a-d797-lights 99c12374e8ae4a3e8053528f13c3294a9e91e769
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_2026-12-24.md, C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_circuit_banked_line_2026-12-24.json
NEXT: A hand_on exo_memory/handback/p-d797-lights-A_2026-12-24.md when one night picture from the seat and one from the pits' stand show it
