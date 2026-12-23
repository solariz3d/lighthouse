# Packet D776, node gates: pane C: two answers that name the wrong cause

LAP: D776 — gates: two answers that name the wrong cause
TIER: prove it (gates) — seen at once: no; cheap to undo: yes
SPLIT: A has the app's delivery, O the shelf; `forget` is yours too and comes after.

## His words
12-23 14:11: "keep working all day". 14:22: "no swarm again?" 04:14: "over relying on tests again there is no way?"
None on these faults: the room found them, the librarian mapped them.

## What must come out
For each a test red on today's code, then the mend.
1. **`graph_gates.rs:566`, the tests gate in a sparse checkout.** Today: "no such test file", and good work went red (D774, `delivery`). When the file is not on the disk the gate looks in the checkout's commit. There but not on the disk: it says "sparse checkout" and how to get the file, and that is "not run", not a failed test. In neither place: red, as today.
2. **`graph.rs:1896`, `ask_again`.** It says "the machine was busy" whatever the reason was. It says the real one: a full disk is not a busy machine.
**Wrong if** a test named wrongly in a graph now passes, or a node is asked again without end.

## Yours
`consonance/src-tauri/src/graph_gates.rs`, `consonance/src-tauri/src/graph.rs`
The gate runs these, by these names: `consonance/tools/file-size.test.js`, `consonance/tools/portable-paths.test.js`. Run them before you hand on.

## How to work
- Worktree `C:/consonance-scratch/c-d776-gates`, branch of that name, from `C:/Users/nname/Desktop/lighthouse` at 9548ba270, a full checkout, not a sparse one. The hand-back and your map line go in the same worktree. Named paths; all committed or removed before you hand on; notes and logs in `C:/consonance-scratch/c-d776-out/`.
- B's flights (D775) have first call on the machine: in a hold, only read, write, commit small, and use helpers that do the same. A build or more than three test files goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`.
- Rust: the tests of the modules you touch, not the whole suite. It goes live at his next opening. Never: push, install, restart Consonance, touch his files.
- A file at its size limit (`file-size.test.js`) does not grow: new code and its tests go in a file of their own.
- If the hub's hitches turn out to be in your piece, B will ask you on the board; answer that first.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d776-gates-C_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row with its test and the command; what is weakest; `## MAP.md lines for Harmonia` for each new file, and the changelog line. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/c-d776-gates 9548ba270e6c28e4068c095ebe87f08bd009ecf2

BASE: C:/consonance-scratch/c-d776-gates 9548ba270e6c28e4068c095ebe87f08bd009ecf2
SOURCES: C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/graph_gates.rs; C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/graph.rs; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d765_hitches_and_d774_2026-12-23.md
NEXT: C hand_on exo_memory/handback/p-d776-gates-C_2026-12-23.md when what must come out holds
