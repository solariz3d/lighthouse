# Packet D774, node gates: pane B: three gates that judge by the wrong sign, and one note

LAP: D774 — gates: three gates that judge by the wrong sign, and one note
TIER: prove it (gates, and his address) for rows 1, 3 and 6; check it for row 10 — seen at once: no; cheap to undo: yes
SPLIT: P has the app's own files (`app`), A has `graph.rs`. Rows 1, 3 and the two hooks share no file: a helper each if you want them.

## His words
- 12-23 14:11: "keep working all day". 14:22: "no swarm again?" 04:14: "over relying on tests again there is no way?"
None on these faults: the room found them itself, and the librarian mapped them (`exo_memory/loop/map_d773_reds_and_rows_2026-12-23.md`).

## What must come out
Rows of the second read (`exo_memory/handback/p-d773-read-A_2026-12-23.md`), in this order. Each: a test red on today's code, then the mend.
1. **Row 1, `graph_gates.rs:562`:** a test run that never began is "not run", with its exit code and its words said, never a failed test. A run that began and failed stays red. First, because it can turn good work red today.
2. **Row 3, `cut_at_handback.rs:123`:** only the start of a tool's own result counts as a running task, not a text that quotes the line. C was left alone at 16:0x for 8 tasks: its transcript is a real case, read only. Were those tasks real? If they were, say so and look at what else kept C long. Your test uses made-up lines, never C's.
3. **Row 6, `consonance/hooks/address-gate.js:44`:** a file that is there and cannot be read makes the answer "not known", and the gate refuses. Tests use a made-up address.
4. **Row 10, `consonance/hooks/wake-gate.js:255`:** a note that cannot be read is written down as unreadable, not as read.
**Wrong if** a gate now passes when it could not look.

## Yours
`consonance/src-tauri/src/graph_gates.rs`, `consonance/src-tauri/src/cut_at_handback.rs`, `consonance/hooks/address-gate.js`, `consonance/hooks/address-gate.test.js`, `consonance/hooks/wake-gate.js`, `consonance/hooks/wake-gate.test.js`
The gate runs these, by these names: `consonance/hooks/address-gate.test.js`, `consonance/hooks/wake-gate.test.js`, `consonance/tools/file-size.test.js`, `consonance/tools/portable-paths.test.js`. Run them before you hand on.

## How to work
- Worktree `C:/consonance-scratch/b-d774-gates`, branch of that name, from `C:/Users/nname/Desktop/lighthouse` at a952f3dfe. The hand-back and your map line go in the same worktree. Named paths; all committed or removed before you hand on; notes and logs in `C:/consonance-scratch/b-d774-out/`.
- D765 and D767 have first call on you and on the machine. A build or more than three test files goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. During another's timing hold: reading, writing, small commits and helpers that only read and write.
- Rust: the tests of the modules you touch, not the whole suite. It goes live at his next opening of the app. Never: push, install, restart Consonance, touch his files.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d774-gates-B_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row with its test and the command; what is weakest; `## MAP.md lines for Harmonia` for each new file. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/b-d774-gates a952f3dfef098889286f55bb2b928422970236a5

BASE: C:/consonance-scratch/b-d774-gates a952f3dfef098889286f55bb2b928422970236a5
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d773_reds_and_rows_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d773-read-A_2026-12-23.md
NEXT: B hand_on exo_memory/handback/p-d774-gates-B_2026-12-23.md when what must come out holds
