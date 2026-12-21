# Packet L396, readerfix (C, root, sink): land the L395 reader after its map and private reds; EFFORT high

LAP: L395 (the LAP.md row, token plumbing; this is its fix pass, a mini lap) … LEDGER ID: L396. Collation: `exo_memory/loop/collation_l395_2026-12-21-L.md` (7c80da382), "The fix pass" item 2.
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: O meterfix and C readerfix, two roots, each a sink (`exo_memory/loop/graph_L396.json`); Harmonia lands both (`exo_memory/loop/packet_l396_land_2026-12-21.md`). A, B, E and P: no piece. Their L395 nodes landed, and the next lap (the credit lane, `loop/map_credit_lane_2026-12-21-L.md`) opens only after this pass lands, per the collation's "Next".

## READ FIRST, copied from the map, `exo_memory/loop/map_token_plumbing_2026-12-21-L.md` :5-9, then the collation :3
His, 2026-12-21, verbatim:
- 03:2x "but wait arent we supposed to be saving like more than half our usage with how we changed things?"
- 03:3x "i wonder if we could some how save even more, lmfao bro we just need to look at hugging face and see the metrics for the best harnesses and then research what they do that saves them tokens to see if we can just STEAL their plumbing instead of our goofy ass shit if it is better of course"
- 03:3x "either way, when it completes its forward motion to harmonia, it should still auto compact after handing off, if it doesnt its bugged, every seat and builder doing the graph needs to compact after"
- 03:38 "yes, once current hub work lands park it and move back to lighthouse work. We have more to do, take the three things to steal and effectively plan out how to execute the build into consonance to help its efficiency. As well, before you do, read into it again even more to find things we missed, spawn in reader agents to help."
His on this node's constant, `research/api_credit_lane_2026-12-21.md` :67 and :73, verbatim:
- 05:36 "but i am thinking, shouldnt the effort for haiku be higher? since it wouldnt make it that much more expensive, and we need it to reason as best as it can"
- 05:37 "high sounds good"
The collation's READ FIRST: `loop/map_token_plumbing_2026-12-21-L.md` (piece 6 and the falsifier); `research/api_credit_lane_2026-12-21.md` (effort, his word high, at the end); `loop/map_credit_lane_2026-12-21-L.md` (the next lap); `handback/p-l395-land-R_2026-12-21.md` (§3 the reds, §6 findings).
Also scan `exo_memory/research/INDEX.md`. Your hand-back's opened line names what you opened.

## What went red, and why (Harmonia's L395 hand-back §3)
- Your L395 node, branch `c-l395-reader` 7f13ed11f: lap, digest, scope and verdict were green.
- **map RED:** haiku-reader.js, its test and `fixtures/haiku-reader/sample.txt` were created with no MAP.md in the diff. The cause was the packet's: your allow held `consonance/tools/fixtures/haiku-reader/**`, which matches a MAP.md in that folder, so `may_write_map` (graph_gates.rs:267-282) ruled you owned the map.
- **private RED:** your hand-back :31 and :65 spell the private gate's own patterns (the folder names the rule tests for). They are not paths to a file, but the gate cannot tell a pattern's name from a path.

## The job
1. In your worktree `C:/consonance-scratch/c-l395-reader`, cut a new branch `c-l396-readerfix` from the base, a23576435481b8fcecb215e17eb0025cf839ab09. Bring in your L395 code, either by merging `c-l395-reader` or with `git checkout c-l395-reader -- <paths>`.
2. **EFFORT `high`**, his word, 05:37. `haiku-reader.js:69` reads `const EFFORT = 'low'`. Its comment marks it a keeper's number; it is now his.
3. **MAX_TOKENS** (`:70`, 8000) rises to fit thinking at high effort, since thinking counts against it (api_credit_lane :71). Pick the figure from the docs (`platform.claude.com/docs/en/build-with-claude/effort`, plus the Haiku 5.5 output limit), keep it in the one named constant, and give the figure with its source in the hand-back.
4. Update the test that pins either constant, if one does.
5. **Reword** `exo_memory/handback/p-l395-reader-C_2026-12-21.md` :31 and :65, so that neither line spells the private folder's path patterns. Describe them instead ("the forms mcp.rs's rule tests for"; "a missing file under the private folder"). Your new hand-back must not spell them either. Check with `grep -n -iE 'consonance[/\\]private|private[/\\]third_place'` on both files, and expect 0.
6. **MAP.md is not yours in this pass** (O writes it). Put your rows in your hand-back under the heading `## MAP.md lines for Harmonia`, one line per created file, naming each by file name: `haiku-reader.js`, `haiku-reader.test.js`, `sample.txt` (`map_by_hand_back`, graph_gates.rs:313-321). The fixture is named in your allow, not globbed, so the trap cannot fire.
7. **The allow-list (C :52):** find where a pane's permission allow-list for MCP verbs is set, and name it path:line in the hand-back. Do not change it. A seat setting is his (L395 standing), and the verb is not live until the app's next rebuild.
8. One smoke run: `node --test consonance/tools/haiku-reader.test.js`. No cargo run is owed; mcp.rs is unchanged from 7f13ed11f, and Harmonia runs the cargo rows. Push the branch. Then `hand_on`.

## Files (disjoint; every other file belongs to O or Harmonia)
- Yours:
  - `consonance/tools/haiku-reader.js`;
  - `consonance/tools/haiku-reader.test.js`;
  - `consonance/tools/fixtures/haiku-reader/sample.txt`;
  - `consonance/src-tauri/src/mcp.rs` (carried from your branch only; no new change);
  - `exo_memory/handback/p-l395-reader-C_2026-12-21.md` (the two rewordings only).
- Your map line: `exo_memory/map/C.md`.

## Measure against
- `node --test consonance/tools/haiku-reader.test.js`: 24/24 on your L395 branch, by your hand-back.
- The grep in step 5: 0 hits, on both hand-backs.
- `git diff --name-only a23576435 HEAD` in the worktree: expect the five paths above, C.md and your hand-back only. Print it.

## Standing
- "Trust the process; build" (his, 12-21): build, one smoke run, hand on.
- No API call and no credential from any pane. The credential line is his, through the librarian.
- Never edit C:/Consonance/lighthouse itself. His game never pauses a run.
- **You may refuse:** `VERDICT: HOLD`, with the reason.

## Hand-back
- Path: `exo_memory/handback/p-l396-readerfix-C_2026-12-21.md`. First line: `VERDICT: GREEN|RED|HOLD`. Then an opened line naming what you read.
- Its BASE line: `BASE: C:/consonance-scratch/c-l395-reader a23576435481b8fcecb215e17eb0025cf839ab09`
- Commit it on your branch, push, then `hand_on`.

BASE: C:/Consonance/lighthouse a23576435481b8fcecb215e17eb0025cf839ab09 (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\collation_l395_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\loop\map_token_plumbing_2026-12-21-L.md · C:\Consonance\lighthouse\exo_memory\handback\p-l395-reader-C_2026-12-21.md · C:\Consonance\lighthouse\exo_memory\research\api_credit_lane_2026-12-21.md · C:\Consonance\lighthouse\consonance\src-tauri\src\graph_gates.rs · `git show c-l395-reader:consonance/tools/haiku-reader.js` · `git rev-parse HEAD`
NEXT: C hand_on exo_memory/handback/p-l396-readerfix-C_2026-12-21.md when the branch is pushed and the hand-back is committed on it
