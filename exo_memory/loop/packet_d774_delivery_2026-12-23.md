# Packet D774, node delivery: pane A: a read of the message queue

LAP: D774 — delivery: a read of the message queue
TIER: check it (a list, no repair) — seen at once: no; cheap to undo: yes
SPLIT: `close` and `drift` are yours too.

## His words
- 12-23 14:11: "keep working all day". 14:22: "no swarm again?" 04:14: "over relying on tests again there is no way?"
None on these faults: the room found them itself, and the librarian mapped them (`exo_memory/loop/map_d773_reds_and_rows_2026-12-23.md`).

## What must come out
`consonance/src-tauri/src/delivery.rs`, 11,316 lines, where a lost message would be, and nobody has opened it in either review. One reader; a second if one would have to skim.
**A list, no repair, at most 8 rows, worst first:** `path:line`, what goes wrong and for whom, the steps, how to mend it, how sure. Look for: a message lost with nobody told; one delivered twice; one called received that was not; a hold that never ends.
You open every row yourself and try to sink it. An empty list with the file truly read is a good answer.

## Yours
No code: the hand-back and your map line only.
The gate runs these, by these names: `consonance/tools/file-size.test.js`.

## How to work
- Worktree `C:/consonance-scratch/a-d774-delivery`, branch of that name, from `C:/Users/nname/Desktop/lighthouse` at a952f3dfe. The hand-back and your map line go in the same worktree. Named paths; all committed or removed before you hand on; notes and logs in `C:/consonance-scratch/a-d774-out/`.
- D765 and D767 have first call on you and on the machine. A build or more than three test files goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. During another's timing hold: reading, writing, small commits and helpers that only read and write.
- Rust: the tests of the modules you touch, not the whole suite. It goes live at his next opening of the app. Never: push, install, restart Consonance, touch his files.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d774-delivery-A_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row with its test and the command; what is weakest; `## MAP.md lines for Harmonia` for each new file. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/a-d774-delivery a952f3dfef098889286f55bb2b928422970236a5

BASE: C:/consonance-scratch/a-d774-delivery a952f3dfef098889286f55bb2b928422970236a5
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d773_reds_and_rows_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d773-read-A_2026-12-23.md
NEXT: A hand_on exo_memory/handback/p-d774-delivery-A_2026-12-23.md when what must come out holds
