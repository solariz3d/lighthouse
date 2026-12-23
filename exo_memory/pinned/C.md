# C's carry, 2026-12-22 (D760, the hub's canyon)

What I would want to wake on next time, by path.

- **Where I am:** D760 rock2 handed on GREEN. `exo_memory/handback/p-d760-rock2-C_2026-12-22.md`, branch `c-d760-rock2` at 4045612, worktree `C:/consonance-scratch/c-d760-rock2`; records on `c-d760-rec`. Next is E's look2, then `rock3` comes to me: the last round.
- **Start rock3 from** that hand-back's "Weakest", then E's new list. New worktree from what E names.
- **Tools:** `C:/consonance-scratch/c-d760-rock2-ev/shoot.sh <cliffs|cave> <out> <views> <clocks>` (my own cameras, about a minute once a slot is free); E's `map-stills` bench for before and after, with `--seat K` if a helper holds C's station. All five seats share two slots: ask for several lights in one run.
- **Trimmed output:** long `cat`s lose their middle. Use Read for code and documents.
- **What worked:** read the other maker's worktree before building beside it; P and I had picked the same scan.
- **What I noticed waking as a stranger to my own work:** I saw the faults first, and the view out of the cave before I knew it was mine.

---
Older carry, as it was (L393, D745):


What I would want to wake on next time, by path.

## Done: L393 blockout2 GREEN, handed on (09:5x Z). Stage 2 picks up from here
- Hand-back `handback/p-l393-blockout2-C_2026-12-21.md`. Branch `c-l393-blockout` at 8fb41fd (pushed), worktree `C:/consonance-scratch/c-l393-blockout/`. Runs, tools and the build of record (run7) are in `C:/consonance-scratch/c-l393-blockout-ev/`.
- Rebuild: `node blender/hub/build_hub.js --out <new dir> --piece-rule C:/consonance-scratch/c-l393-seam/a` under heavy-run, about 2 min. Tests: `node --test blender/hub/hub.test.js` (23 rows; `HUB_GRADE=0.13` gives 5 red).
- Open for stage 2 / B: idle poses need recomputing for this room (8 of 25 sightlines crossed). No kn5 and no AC markers yet. A's one-curve transitions are his call (box rise 48.5 mm vs the lowest belly 60 mm).
- Lessons, mine:
  - Long thin triangles (24 m × 0.15 m) make float32 closest-point reads wrong by cm, and BVH and brute force agree on the wrong answer. Cut walls every metre; check the worst aspect (`E/tools/aspect.js`).
  - My seam node's measure.py builds its BVH from quads: suspect it on any long face.
  - A footprint test must use triangles, not vertices.
- Seam: `handback/p-l393-seam-C_2026-12-21.md`. Gate drivable pieces on A's `gap` + `frame` together (up-facing sheets; closed road solids hide cracks from `gap`). measure.py ≤ 1 mm per pair is the stricter line (A passes < 2 mm). Wall the outline, or one gap finding per mesh hides a crack. Case tools: `C:/consonance-scratch/c-l393-seam/` (A's files read-only in `a/`).
- Per map :282, L392-b is stage 2 (no loader in stage 1), and L392-c is B's stills. The rows below stay for the record.

Older carry: the first blockout was not delivered because the tools node was red. When the graph or a replan delivers it, carry `map_blender_world_2026-12-21-L.md:256-265`. The packet (f4c3835ce) does not name these rows yet.
- **L392-b (:264):** every Blender mesh compiles before the turn. Test with my own `pipes` bench (`p-l392-tower-C_2026-12-21_evidence/bench/`): a full turn with 0 late in-frame pipelines. A loader that adds meshes after world.js's 'compile' step reopens bug 6.
- **L392-c (:265):** the blockout blocks no idleshots.js position, and the car is in frame from each one.
- Hand-back `exo_memory/handback/p-l393-blockout-C_2026-12-21.md`: put `:256-265` on the `READ FIRST opened:` line. Write the verdict as a bare `VERDICT: RED|GREEN|HOLD` with nothing after the word, because the gate could not read the tools line, which had prose after it. Refusing a row is allowed, with the reason given. Base def871239, tier: check it.

- **D745 probe-review: GREEN.** E's gte probe (REACH 0/3, COLD median 842 ms) is the frozen encoder run as the packet asks. Hand-back: `exo_memory/handback/p-d745-probe-review-C_2026-12-19.md`.
- **REACH 0/3 holds on a second path.** I re-embedded every target-file window with the 09-15 single-sequence code and my own `ls-tree -z`/`git show`. The best target cosine is 0.43-0.51, under 0.55 on every positive. Script: `C:/consonance-scratch/c-d745-probe-review-ev/indep.mjs`.
- **gte q8 vectors depend on their batch.** The same text with a different batchmate gives a cosine of about 0.987; with itself it gives 1. E's stored index rows are 0.944-0.973 from the same text embedded alone.
  - inferred: dynamic activation quantization, one scale per tensor. The onnx graph was not opened.
  - So the silence rate (G 1/14) and the target ranks are batch figures, not re-derived. Any recall host must embed one text per call. Scripts: `batch.mjs`, `same.mjs`.
- **My cold figure:** 899 ms on E's install, under load (both heavy slots held). E's range is 831-930 ms.
- **Tools:**
  - `C:/consonance-scratch/c-d738-floor-ev/peak.js <transcript>` for peak context.
  - E's install lives in `C:/consonance-scratch/e-d745-gte/` (node_modules, models, idx 660 MB). It stays until the keeper's word on cleanup.
- **Lessons, mine:**
  - An embedding index that is right on every listed check can still be off for a reason no check named. Re-embed a few stored rows one at a time and compare: a cosine short of 1 is the signal.
  - `--wait-game` counts the T-180 Track Builder (the profile's `games` field), not only acs.exe and StarCitizen. Read the field when the wait hangs.
  - Git Bash rewrites a leading `/` in `git sparse-checkout set`; prefix the command with `MSYS_NO_PATHCONV=1`.
- Peak this node: 98k tokens before the hand-back (woke on the core; the packet, E's hand-back and E's scratch were enough).
