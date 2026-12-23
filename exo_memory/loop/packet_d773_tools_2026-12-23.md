# Packet D773, node tools: pane A: the sweep, the launch and the train's lock

LAP: D773 — tools: rows 2, 3 and 10 of the week's review
TIER: prove it (deletes, and what a machine opens at launch) — seen at once: no; cheap to undo: no. Row 10 alone is check it.
SPLIT: two more nodes, both yours: `graph` (row 1) and `read` (the files the review did not open). They share no file, so helpers do them side by side.

## His words
- 12-23 14:11: "keep working all day". 14:22: "no swarm again?" 04:14: "over relying on tests again there is no way?"
None on these faults: your own review found them, and the librarian mapped them (`exo_memory/loop/map_d770_ten_rows_2026-12-23.md`).

## What must come out, in this order
1. **Row 2, `consonance/tools/worktree-sweep.js:145`:** a tree that holds a commit only its own history names is kept, and the sweep says why. It asks what the janitor asks before it removes (`tools/janitor.js:528-532`). *The test first:* a throwaway tree with such a commit, removed by today's code, kept by yours.
2. **Row 3, `consonance/launch.ps1:980`:** branch `x` gone from origin and `x/y` made: the launch goes on to `origin/main` when that did arrive, and says what did not. Really offline still says offline. *Tests with two throwaway repositories,* one for each case. Hold to it: "arrived" is shown by this fetch, not by an old copy of origin/main on the disk.
3. **Row 10, `tools/landing-train.js:276`:** a dead train's lock is not held by another program that got its number; compare the start time as `heavy-run.js` does. A lock written by the older form, with no start time, still counts as held while that number runs.
**Wrong if** a sweep can still remove work found nowhere else, or a launch that got nothing says it is up to date.

## Yours
`consonance/tools/worktree-sweep*.js`, `consonance/tools/landing-train*.js`, `consonance/launch.ps1`, `consonance/launch*.test.js`. If the janitor's questions want a shared home, `consonance/tools/janitor.js` may be read from, not changed.

## How to work
- Worktree `C:/consonance-scratch/a-d773-tools`, branch of that name, from `C:/Users/nname/Desktop/lighthouse` at f06d49a97. The hand-back and your map line go in the same worktree. Named paths; all committed or removed before you hand on; notes and logs in `C:/consonance-scratch/a-d773-out/`.
- D765 and D767 have first call on the machine. A build or more than three test files goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. During another's timing hold: reading, writing, small commits and helpers that only read and write; no tests, builds, new checkouts or wide searches.
- Never: push, install, restart Consonance, run `worktree-sweep --apply` on a real tree, or touch his files. Every trial of a delete or a fetch is on throwaway repositories in your out folder.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d773-tools-A_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row with its test, red on today's code and green on yours, and the command; what is weakest; `## MAP.md lines for Harmonia` for each new file. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/a-d773-tools f06d49a97bf5775f03d8aeab48ed5f678375ed0a

BASE: C:/consonance-scratch/a-d773-tools f06d49a97bf5775f03d8aeab48ed5f678375ed0a
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d770_ten_rows_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d770-review-A_2026-12-23.md
NEXT: A hand_on exo_memory/handback/p-d773-tools-A_2026-12-23.md when the three rows hold
