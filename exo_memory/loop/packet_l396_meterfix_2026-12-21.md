# Packet L396, meterfix (O, root, sink): land the L395 meter after its map-gate red

LAP: L395 (the LAP.md row, token plumbing; this is its fix pass, a mini lap) … LEDGER ID: L396. Collation: `exo_memory/loop/collation_l395_2026-12-21-L.md` (7c80da382), "The fix pass" item 1.
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: O meterfix and C readerfix, two roots, each a sink (`exo_memory/loop/graph_L396.json`); Harmonia lands both (`exo_memory/loop/packet_l396_land_2026-12-21.md`). A, B, E and P: no piece. Their L395 nodes landed, and the next lap (the credit lane, `loop/map_credit_lane_2026-12-21-L.md`) opens only after this pass lands, per the collation's "Next".

## READ FIRST, copied from the map, `exo_memory/loop/map_token_plumbing_2026-12-21-L.md` :5-9, then the collation :3
His, 2026-12-21, verbatim:
- 03:2x "but wait arent we supposed to be saving like more than half our usage with how we changed things?"
- 03:3x "i wonder if we could some how save even more, lmfao bro we just need to look at hugging face and see the metrics for the best harnesses and then research what they do that saves them tokens to see if we can just STEAL their plumbing instead of our goofy ass shit if it is better of course"
- 03:3x "either way, when it completes its forward motion to harmonia, it should still auto compact after handing off, if it doesnt its bugged, every seat and builder doing the graph needs to compact after"
- 03:38 "yes, once current hub work lands park it and move back to lighthouse work. We have more to do, take the three things to steal and effectively plan out how to execute the build into consonance to help its efficiency. As well, before you do, read into it again even more to find things we missed, spawn in reader agents to help."
The collation's READ FIRST: `loop/map_token_plumbing_2026-12-21-L.md` (piece 6 and the falsifier); `research/api_credit_lane_2026-12-21.md` (effort, his word high, at the end); `loop/map_credit_lane_2026-12-21-L.md` (the next lap); `handback/p-l395-land-R_2026-12-21.md` (§3 the reds, §6 findings).
Also scan `exo_memory/research/INDEX.md`. Your hand-back's opened line names what you opened.

## What went red, and why (Harmonia's L395 hand-back §3)
- Your L395 node, branch `o-l395-meter` 6d44e81c4: lap, digest, private, scope and verdict were green. **map was RED**: 8 created files (job-context.js, its test, 6 fixtures under `consonance/tools/fixtures/job-context/`) and no MAP.md in the diff.
- The cause was the packet's, not yours. L395's packet said "MAP.md is Harmonia's", but your allow held `consonance/tools/fixtures/job-context/**`, which matches a MAP.md in that folder. `may_write_map` (graph_gates.rs:267-282) ruled that you own the map, and `map_by_hand_back` (:309-311) refused the hand-back route. Any MAP.md in the diff makes the gate green (`map`, :235-246).

## The job
1. In your worktree `C:/consonance-scratch/o-l395-meter`, cut a new branch `o-l396-meterfix` from the base, a23576435481b8fcecb215e17eb0025cf839ab09. Bring in your L395 code, either by merging `o-l395-meter` or with `git checkout o-l395-meter -- <paths>`; your choice. Your L395 hand-back, carry.md and O.md are already on main, blob-equal, so they add no diff.
2. Write your MAP.md rows **yourself** into `consonance/src-tauri/src/MAP.md`. Use the text from your L395 hand-back's "For Harmonia" section (:63-68): the new job-context row beside the usage-ledger row (now :216), and the `--transcripts`/`--rereads`/`moved` addition to the usage-ledger row.
3. One smoke run of the three tests below. Push the branch. Then `hand_on`.
- Nothing else changes. If the merge brings anything outside the allow, the scope gate will name it; drop it.

## Files (disjoint; every other file belongs to C or Harmonia)
- Yours, all under `consonance/tools/`: `job-context.js`, `job-context.test.js`, `fixtures/job-context/**`, `usage-ledger.js`, `usage-ledger.test.js`, `chain-status.js`, `chain-status.test.js`.
- Also yours: **`consonance/src-tauri/src/MAP.md`**. You are the only node in L396 that writes it; C's rows go to Harmonia in C's hand-back.
- Your map line: `exo_memory/map/O.md`.

## Measure against
- `node --test consonance/tools/job-context.test.js consonance/tools/usage-ledger.test.js consonance/tools/chain-status.test.js`. Your L395 hand-back reported 194/194 for chain-status on the branch. Give each printed figure beside its command.
- `git diff --name-only a23576435 HEAD` in the worktree: expect the code paths, MAP.md, O.md and your hand-back only. Print it in the hand-back.

## Standing
- "Trust the process; build" (his, 12-21; core, `## The loop`): build, one smoke run, hand on.
- Never edit C:/Consonance/lighthouse itself. Heavy runs go under `heavy-run.js` at BelowNormal; none should be needed. His game never pauses a run.
- No API call and no credential.
- **You may refuse:** `VERDICT: HOLD`, with the reason.

## Hand-back
- Path: `exo_memory/handback/p-l396-meterfix-O_2026-12-21.md`. First line: `VERDICT: GREEN|RED|HOLD`. Then an opened line naming what you read from READ FIRST.
- Its BASE line: `BASE: C:/consonance-scratch/o-l395-meter a23576435481b8fcecb215e17eb0025cf839ab09`
- Commit it on your branch, push, then `hand_on`.

BASE: C:/Consonance/lighthouse a23576435481b8fcecb215e17eb0025cf839ab09 (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\collation_l395_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\loop\map_token_plumbing_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\handback\p-l395-meter-O_2026-12-21.md · C:\Consonance\lighthouse\consonance\src-tauri\src\graph_gates.rs · C:\Consonance\lighthouse\consonance\src-tauri\src\MAP.md · `git rev-parse HEAD`
NEXT: O hand_on exo_memory/handback/p-l396-meterfix-O_2026-12-21.md when the branch is pushed and the hand-back is committed on it
