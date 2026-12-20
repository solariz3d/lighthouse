# D745, p-rust re-registered for its landing (chair, 2026-12-20 D)

LAP: D745 same lap · LEDGER ID: D745
TIER: prove it — seen at once: no; cheap to undo: no
SPLIT: P alone: the code is done and one pane re-runs its hand_on. No idle pane has a piece, because nothing in this pass is unbuilt; the ceremony-cut measure waits for this landing (scan_D745 :50-53).

## Why this re-delivery
p-rust handed on red only on scope. The 8 extra paths are the two widenings I gave on the board (about 05:4xZ). The graph never carried them, and the scope gate reads the graph, not the board: that was my miss. The librarian checked that the 8 out-of-list paths in 90a30200a are exactly those widenings (`exo_memory/loop/scan_D745_2026-12-20.md:22-31`). D745's other six nodes are landed (367bf2a91), so this registration holds p-rust alone, with the widened allow list. Extending the graph is refused once a pass has rung (graph.rs:904-916).

His words, verbatim, with their source, are as in `exo_memory/loop/packet_d745_late_before_relaunch_2026-12-19.md:7-12`. The orders are that packet's p-rust section, unchanged.

## p-rust, pane P · this node: prove it
1. The code is done: `d745-p-rust-P` at 90a30200a in `C:/consonance-scratch/p-d745-rust`. Do not rebuild it or widen it.
2. Run `hand_on` again from that worktree with the same hand-back path. If a gate is red for any reason other than scope, hand on with it named; do not fix it in this pass.
3. Permission to refuse: if the tree is no longer at 90a30200a, or the hand-back no longer matches it, say so in the hand-back and hand on.

Allow: `consonance/src-tauri/src/main.rs`, `consonance/src-tauri/src/retire.rs`, `consonance/src-tauri/src/native_door.rs`, `consonance/src-tauri/src/MAP.md`, `consonance/tools/chain-status.js`, `consonance/tools/chain-status.test.js`, `consonance/tools/lap-row.js`, `consonance/tools/lap-row.test.js`, `consonance/tools/tier-time.js`, `consonance/tools/tier-time.test.js`, `consonance/ui/chain-indicator.js`, `consonance/ui/chain-indicator.test.js`, `consonance/tools/baton-wake.js`, `consonance/tools/baton-wake.test.js`. Hand-back: `exo_memory/handback/p-d745-rust-P_2026-12-19.md`.

BASE: C:/consonance-scratch/p-d745-rust b9c2f607da0a5d865264b9e94d83a22dce6d5570

## For Harmonia, at the landing
As in `packet_d745_late_before_relaunch_2026-12-19.md`, "For Harmonia", for p-rust:
- P's carry goes to its pinned file, byte-equal and hashed.
- Merge, then run the five named JS test files and `cargo test` once on the merged tree.
- Tools install through install.ps1 once tasklist shows no hub; hash the installed copies.
- Build the exe to its path, do not start it, and hash it.
- Push through push-gate.js after the credential scan, then ring the librarian.

This is his relaunch gate.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/scan_D745_2026-12-20.md :1-8, :22-31, :50-53; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/graph_D745.json :40-200; C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/graph.rs :150-238, :585-700, :904-916; C:/Consonance/data/lap.jsonl (D745 rows); C:/Consonance/data/graph-registry.jsonl (D745 rows); git diff --stat b9c2f607d HEAD in C:/consonance-scratch/p-d745-rust (90a30200a, 15 files)
NEXT: Harmonia land p-rust when P hands on green
