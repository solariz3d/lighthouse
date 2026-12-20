# Hand-back: D749 pass 2, node graphwrite (pane P)

Packet: `exo_memory/loop/packet_d749_pass2_2026-12-20.md` (node `graphwrite`). Tier: prove it. Seat: P, on D.

## What stands
The work is pass 1's, unchanged: `exo_memory/handback/p-d749-graphwrite-P_2026-12-20.md`, at 851ca9cf6 on branch `d749-graphwrite` off 9dd9584d5. Item 6 (the graph-write hook refuses a clause that writes a registered graph, not one that only mentions it). Its figures, each with its command, are in that file: 22/22 tests with 4 red on the base first, mutation applied 36 / caught 36 / NOT APPLIED 0, 0 of the 44 ledger refusals still refused.

## What this pass changed
- Only the verdict line. Pass 1's line 75 carried the verdict word with a sentence after it on the same line, which the verdict gate reads as a near miss and fails closed (`graph_gates.rs`:461-464: the word, then only blanks). The rule is COMMITTEE.md:203-209, "nothing after the word"; my pass-1 line broke a written rule, and the gate was right.
- Pass 1's hand-back is not edited (the packet's order: the room's copy lands as a record, and a differing copy at the same path is red, `graph_gates.rs`:483-489). This new file carries the machine line, at the end, with the reason on the line after it.
- No code change. `git status --short` in the worktree printed nothing before this file; HEAD was 851ca9cf6 (`git rev-parse HEAD`).

## Checked this pass
- checked: `node --test consonance/hooks/graph-write-gate.test.js` in `C:/consonance-scratch/p-d749-graphwrite` at 851ca9cf6 → `tests 22 / pass 22 / fail 0`, exit 0 (output kept at `C:/consonance-scratch/p-d749-graphwrite-ev/pass2-test.txt`). The packet asked for no re-test; this is one file, no lock needed, and it confirms the tree the edge's `tests` gate will run is the one pass 1 measured.
- checked: `node consonance/tools/heavy-run.js --wait-game` → no game of his running; `--status` → no exclusive hold, slot 1 Harmonia's D749 landing check, slot 2 free. Run read after, not in the same command.
- checked: `git diff --stat 9dd9584d5..HEAD` → 9 files changed, 723 insertions, 45 deletions (pass 1's, unchanged).

## Corrections
- Mine, from pass 1: the verdict line carried its reason on the same line, against COMMITTEE.md:203-209. Fixed here. inferred: the pass-1 packet named "BASE then VERDICT" without the form (the librarian's map says so of A's packet; I did not reopen mine), so the form came from memory rather than the rule.

## Left out
- Nothing of the node. "For E to judge" in the pass-1 hand-back still stands for E's review.

## Left on disk
- Worktree `C:/consonance-scratch/p-d749-graphwrite` (branch `d749-graphwrite`) and `C:/consonance-scratch/p-d749-graphwrite-ev/` (now with `pass2-test.txt`), until the land. Nothing running.

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d749_pass2_2026-12-20.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d749_red_2026-12-20-D.md:1-60 · C:/consonance-scratch/p-d749-graphwrite/exo_memory/handback/p-d749-graphwrite-P_2026-12-20.md (tail, and its line 75 by grep) · C:/consonance-scratch/p-d749-graphwrite/consonance/src-tauri/brief/COMMITTEE.md:200-212 · C:/consonance-scratch/p-d749-graphwrite/consonance/src-tauri/src/graph_gates.rs (grep of its verdict and base lines)
NEXT: E review when digest, graphwrite and baton are green; then Harmonia lands with the pass
BASE: C:/consonance-scratch/p-d749-graphwrite 9dd9584d5f4af7627f30d52dfad8491975b339bf
VERDICT: GREEN
Item 6 is done and unchanged since pass 1 (851ca9cf6); the gate's test file is 22/22 again this pass.
