# D749 pass 2, node `digest` (A): the machine verdict line, nothing else

Packet: `exo_memory/loop/packet_d749_pass2_2026-12-20.md` :34-36. Tier: prove it (the work's). This pass changes no code and runs no test, as the packet rules: the code is unchanged, so a re-run would only repeat pass 1's figures.

## What stands, and where
- The work is pass 1's, in full: `exo_memory/handback/p-d749-digest-A_2026-12-20.md` (on this branch, unedited this pass, as the packet requires). Red first (13 passed / 5 failed on the base, four reds the friction itself), green after (70 passed / 0 failed, `cargo test --bin consonance digest`), mutants applied 10 / caught 10 / NOT APPLIED 0, no existing test changed. Those figures and their commands are in that file, :15-29, with the logs in its `_evidence/` folder.
- checked: `git rev-parse d749-digest HEAD` in `C:/consonance-scratch/a-d749-digest` → `5f77a5e066f62d56becc115439ea45b5e9e84045` twice, before this pass's commit. The code commit under it is fb05a43ea (`git log --oneline -3 d749-digest` → 5f77a5e06, fb05a43ea, 9dd9584d5).
- checked: `git merge-base --is-ancestor 9dd9584d5f4af7627f30d52dfad8491975b339bf d749-digest` → exit 0 (`base-ok`).
- `consonance/src-tauri/src/mcp.rs` is not touched this pass. C applies its wiring patch to mcp.rs on `d749-baton`; the chair dry-ran that patch against 5f77a5e06 and it applied (packet :44). inferred: Harmonia's merge of digest then baton meets no conflict in mcp.rs, on the chair's dry run, not on a run of mine.

## What this pass changed
- This file and one map line (`exo_memory/map/A.md`). Nothing else.
- Pass 1 went red only on the form of its verdict line: the word was followed by a reason on the same line. This file carries the machine form, alone on its line, with the reason on the next.
- checked: `graph_gates.rs` :448-465 (`verdict_shaped`, `verdict_word`) on this branch. Any line whose start reads as "verdict" then a colon, past markdown marks, counts as a verdict line, and a near miss is red. So this file has exactly one such line, at its end, and pass 1's old line is described here and not quoted.

## Corrections
- None to pass 1's work. Its verdict line is wrong in form only, and the packet forbids editing that file, so it stays as it is. The gate reads this file, the node's pass-2 hand-back (`graph_D749.json` :37, read with Read).

## Met again (P's node, item 6)
- At about 12:38Z, a `node -e` that only read `exo_memory/loop/graph_D749.json` was refused by the graph-write hook ("only the chair rewrites it"), as in pass 1. P's fix is on `d749-graphwrite`, not yet landed, so this is expected and not new. I read the graph with Read instead.

## Left on disk
- Worktree `C:/consonance-scratch/a-d749-digest` (branch `d749-digest`), kept for the land. Nothing running, no slot held. No cargo run this pass.

BASE: C:/consonance-scratch/a-d749-digest 9dd9584d5f4af7627f30d52dfad8491975b339bf
VERDICT: GREEN
Item 5 stands as pass 1 proved it, at fb05a43ea under 5f77a5e06; this pass adds the machine verdict line and no code.
