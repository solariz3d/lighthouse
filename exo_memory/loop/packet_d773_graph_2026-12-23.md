# Packet D773, node graph: pane A: a hand-on is not lost when the app closes while it is sent on

LAP: D773 — graph: row 1 of the week's review
TIER: prove it (the room's own delivery) — seen at once: no; cheap to undo: yes
SPLIT: `tools` and `read` are yours too; no file is shared.

## His words
- 12-23 14:11: "keep working all day". 14:22: "no swarm again?" 04:14: "over relying on tests again there is no way?"
None on these faults: your own review found them, and the librarian mapped them (`exo_memory/loop/map_d770_ten_rows_2026-12-23.md`).

## What must come out
**The app closes while a green hand_on is being sent on. After the next launch, either the next packet goes, or somebody who can send it is told in words what did not go.** Today the pane is told to call again, the second call is refused as already green (`src-tauri/src/graph.rs:1583`), and the words in `waiting.rs:208` say nothing more is owed.
- Your own mend was: ask `already_green` at the launch (`graph.rs:1771`) and tell the chair. Take it, or a better one. What was sent before the close is not sent a second time; what was not is named: lap, node, and each edge or ring that did not go.
- *The restart in a test, red first,* for three moments: closed before the gates finish (as today), after the green row and before the first delivery, and between two deliveries of a fan-out. And the lap's last ring to Harmonia.
**Wrong if** anything is delivered twice, or a lap can still stop with nobody told.

## Yours
`consonance/src-tauri/src/graph*.rs`, `consonance/src-tauri/src/waiting.rs`.

## How to work
- Worktree `C:/consonance-scratch/a-d773-graph`, branch of that name, from `C:/Users/nname/Desktop/lighthouse` at f06d49a97. The hand-back and your map line go in the same worktree. Named paths; all committed or removed before you hand on; notes and logs in `C:/consonance-scratch/a-d773-out/`.
- D765 and D767 have first call on the machine. A build or more than three test files goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. During another's timing hold: reading, writing, small commits and helpers that only read and write; no tests, builds, new checkouts or wide searches.
- Never: push, install, restart Consonance, run `worktree-sweep --apply` on a real tree, or touch his files. Every trial of a delete or a fetch is on throwaway repositories in your out folder.
- You may refuse or change this brief: say why, with what you saw.
- Only the tests of these modules, not the whole Rust suite: that is Harmonia's. It goes live at his next opening of the app; nothing is restarted for it.

## Hand-back
`exo_memory/handback/p-d773-graph-A_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each moment with its test, red before and green after, and the command; what is weakest; `## MAP.md lines for Harmonia` for each new file. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/a-d773-graph f06d49a97bf5775f03d8aeab48ed5f678375ed0a

BASE: C:/consonance-scratch/a-d773-graph f06d49a97bf5775f03d8aeab48ed5f678375ed0a
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d770_ten_rows_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d770-review-A_2026-12-23.md
NEXT: A hand_on exo_memory/handback/p-d773-graph-A_2026-12-23.md when the restart tests hold
