# Packet D794, node gates: pane O: roads from the south loop into the race circuit

LAP: D794 — gates
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: O the roads into the race circuit; P the ground, the short road and the join; E eastlink and the climb; B the Ring (D795); A the finder and C the unsent orders (D796).

**10:58, SENT AGAIN ONLY BECAUSE THE FILE LISTS GREW. If your hand-back for it is already written and handed on, nothing is left to do: build nothing, say so in one line. If you are at work on this, carry on where you are; nothing below is new work.** `app/home/world/hub/roads_joins.js` (`MOUTHS`: a road's rounded mouth) and `app/home/world/roadside/ring/ranks.js` are now on the lists of P, E and O: your own entries only, every other row stays.

## His words
10:41 today: "we need to pick up right where we left off from L". 07:29: "also there needs to be roads that connect to the south race circuit".

## What must come out
1. **Three ways in, off the south loop,** by the last table of the map: main gate (268 m, to the plaza behind the main stand), lorry gate (287 m, to the lorry tunnel), back gate (353 m, to the outside of the far bend). Lines: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_drift_bowl_lines_2026-12-24.json`, `roads`.
2. **At least one of them brings a car from the loop on to the race tar without leaving the road.** Look at the lorry tunnel first: in `areas/circuit_pits/paddock.js` its mouth under the pit lane is a black box, and `layout.js` tells of no far side. Open it through, or bring the way in by another place that works; say which, and why.
3. Where a way in crosses the guardrail or the tyre wall there is an opening with a gate, not a road that ends at a rail.
4. For your look bake in your own tree and leave the land files out of the commit: P makes the one bake.
**Wrong if** he has to leave the tar to get on to the race track, or a road ends at nothing.

**READ FIRST,** and name in the hand-back what you opened: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/handoff_chair_2026-12-24-L.md` ("Next on D, in this order"); `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/handoff_lighthouse_2026-12-24-L.md` ("For D's librarian, first"); then the map: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_l405_drift_bowl_2026-12-24.md`; his looks: `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/note_l405_his_look_2026-12-24.md`; the research: `C:/Users/nname/Desktop/lighthouse/exo_memory/research/race_circuit_2026-12-24/03_the_place_around_it.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/roads_for_real_cars_2026-12-24.md`.

## Yours
`areas/circuit_pits/`, `areas/circuit/`, `tools/land/circuit_land.cjs`, `outside/circuit_line.js`, a line file of your own. `outside/network.js` is shared with P and E: an import and your own rows, no other row.
Aim: 40 minutes. The look: from the loop at the main gate, and from the driver's seat where a car comes on to the race tar.

## How to work
- Code: worktree `C:/consonance-scratch/o-d794-gates`, branch of that name, from T-180 main 30cfb94f, in the repository of `C:/Users/nname/Downloads/t180-fresh`, which itself is never built in. L's branches stand there as `l-l405/*`: take their files over as new commits, never their history (it holds older copies of the big land file). Hand-back: worktree `C:/consonance-scratch/o-d794-gates-rec` from `C:/Users/nname/Desktop/lighthouse/` at e748440a0.
- One look, with `world/map-stills` (`node C:/Users/nname/Desktop/lighthouse/consonance/benches/bench.js show map-stills`; it takes an eye of your own). No loose shoot script. No new tests: Harmonia does them once at the landing.
- Heavy work through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core`.
- The repository is public: no lap ids, room paths or his words in code or commits. Push nothing.
- Changelog and `MAP.md` lines go into the hand-back, not into the files. You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d794-gates-O_2026-12-24.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row above with what you saw; what you opened of READ FIRST; what is weakest; and this BASE line only:
    BASE: C:/consonance-scratch/o-d794-gates 30cfb94fcfc3946b95042a715f4bea98ed0dc7c0

BASE: C:/consonance-scratch/o-d794-gates 30cfb94fcfc3946b95042a715f4bea98ed0dc7c0
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/start_from_L_2026-12-24-D.md
NEXT: O hand_on exo_memory/handback/p-d794-gates-O_2026-12-24.md when one of the three ways reaches the race tar in one look and the others end where they should
