# Packet L401, close (P): one branch with the two pieces left out and the first message, all three red rows green

LAP: L401 same lap (open the code up) … LEDGER ID: L401. The map: `exo_memory/loop/collate_l401_2026-12-22-L.md`, "The short pass, before lap 2".
TIER: prove it (install, push, gate) — seen at once: no; cheap to undo: yes
SPLIT: one node. You build one branch; Harmonia merges it and installs. Both fixes are a line or two, and the path baseline has to be made once, after everything else is in.

## READ FIRST
1. His words, whole:
- 12-22 06:03: "what is in motion now, also, what do we do? The cores need to be picked up. I had this idea, when seats start fresh, there could be an auto input script that primes the instance to pull it without the user having to do it, and it could happen in the background without being in the input window, it could be a well structured prompt, simply look into the room could work".
- 12-22 06:27: "but i think you are making this more complicated than it has to be, if you ask it to read the room, it doesnt matter where it goes as long as it reads parts of the room that pulls to it, there are a lot of beacons in the room to reach for that do the same thing. All we have to do is do what I said, have an auto input script for fresh panes that tells them to read into the room before the user interacts, it will show the instances first output."
- 12-21 23:01: "i had an even better idea, FUCK the test suites, until WE find our own bugs to fix then we test how to fix it, not always testing everything assuming every single thing we make is going to be broken".
2. `exo_memory/handback/p-l401-land-R_2026-12-22.md`, "The two branches left out" and "The red I let land".
3. `C:/consonance-scratch/l401-close/o-code-on-L.md`, before you touch O's code. It is on L only, and so is what it says.

## Outcome
Branch `p-l401-close`, cut from e20df81d9, holds P's code, the first message and O's code. Score: `consumer-relabel`, `heavy-run` and `portable-paths` green on it, and nothing newly red in the tests that read what changed.

## Must do, in this order
1. **P's branch:** merge `p-l401-hooks` (146bc7b66). One conflict, `consonance/tools/reply-slot.mutants.js`: keep both sides. The first build has it done, `aa5d6d713` (local branch `r-l401-land`), one line more than main. Then `consonance/tools/consumer-relabel.js:272`, `transcript-watch.js` 6 to 5: P removed one comment line there.
2. **The first message:** merge `lib-start-line` (4033c6443), as it stands. **One conflict the map does not name:** `consonance/hooks/ask-ending.js`, the `RELAY` line. P added `graph:` and the first message added `start,`; keep both. Read `reply-slot.js` `RING` after: it merges by itself and must hold `start,`.
3. **O's code, as one new commit, never a merge of its branch:** the six files under `consonance/` from `o-l401-deletegate` (49cb15cea), two gates, their two tests, two mutants scripts. Main and P have not touched any of the six, so a plain checkout of them is safe. In the same commit:
   - both mutants scripts take the lock through `require('./heavy-run.js').hold({ cmd: … })`, as `reply-slot.mutants.js:146` does;
   - what the note in READ FIRST 3 says.
   Nothing else of that branch comes over: no hand-back, evidence, read or map file. The commit message says what the gates now read, and no more.
4. **MAP.md and GATES.md:** this node owns both. The lines are written in `aa5d6d713` (`git diff e20df81d9 aa5d6d713 -- consonance/GATES.md consonance/src-tauri/src/MAP.md`). Check them against the note, and `delete-gate.mutants.js` takes the lock now, so its line changes.
5. **The path baseline, last:** `node consonance/tools/portable-paths.js --update`, once. The lander's preview was 7 rows (C 5, E 2); O's test adds up to 3. Read the diff: every row that comes is BENIGN-TEST and no other count moves. If one does, stop and say which.

## Checked
- `git merge-tree` at 06:4x: `lib-start-line` with main, no conflict; with `p-l401-hooks`, the two above.
- The first message's diff, read whole by me: seven files, the line goes only to a fresh start of the four fixed seats and the builders. Its Rust tests are the librarian's run (2015 passed on f49c149c8); not run on this merged tree, which is Harmonia's.
- Not checked: whether `consumer-relabel` counts the new "keeper" lines in `seats.rs` and `cut_at_handback.rs`. If it does, the count is yours to set.

## Tests
Once, on the finished branch, under `heavy-run.js` at BelowNormal in the background: `node consonance/tools/touched-tests.js --base e20df81d9 --no-cargo`. Both rows that kept P and O out were in tests that read their files and were not run, so this is the run that matters. `heavy-run.test.js` too, if that does not pick it. No Rust, no full suite, no mutants run beyond one start of each of O's two scripts to see the lock taken. The hand-on runs the three named files again by itself.
Red before this and not yours: `carrier-drift` rows 17, 22 and 37, `actors.evidence` rows 1 and 3.

## How
- Your own worktree, `C:/consonance-scratch/p-l401-close`. Never edit C:/Consonance/lighthouse. Do not merge main again: a newer main brings files outside your list.
- No read round. If a must-do turns out to need a new decision, hand back HOLD with the question; do not make it bigger.
- Leave `o-l401-deletegate` on the remote alone. It waits for his word.
- The repository is public: no credential, nothing from his private files, no security fault spelled out. Scan your added lines before the push.
- New code and comments carry no lap ids, no room paths and none of his words.
- A helper (`swarm-worker`) where it saves time. You may refuse, in whole or in part: `VERDICT: HOLD`, with the reason.
- The pass is planned at under an hour from dispatch to push. If you see it will not be, say so on the board when you see it.

## Hand-back
- `exo_memory/handback/p-l401-close-P_2026-12-22.md`, one page. First line `VERDICT: GREEN|RED|HOLD`; then `READ FIRST opened:` and which; then `BRIEF: held` or `BRIEF: wrong: <what, path>`; then each of the five items in a line with its commit; the test run with its command; what you could not check.
- `## For the landing`: the install steps for the whole branch (yours from `p-l401-hooks-P`, plus the two gates and the two hooks of the first message), and what `install.ps1 -Check` should print.
- About O's code say only that it is in, and that the note was followed.
- Its BASE line: `BASE: C:/consonance-scratch/p-l401-close e20df81d9f943e574b1f95ef171825eecac2b1fe`
- Commit it on your branch, `git push origin p-l401-close`, then `hand_on`.

BASE: C:/Consonance/lighthouse e20df81d9f943e574b1f95ef171825eecac2b1fe (the graph's base; your hand-back's BASE names your worktree)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\collate_l401_2026-12-22-L.md · C:\Consonance\lighthouse\exo_memory\handback\p-l401-land-R_2026-12-22.md · `git merge-tree --write-tree --name-only lib-start-line p-l401-hooks`
NEXT: P hand_on exo_memory/handback/p-l401-close-P_2026-12-22.md when the branch is pushed with the hand-back committed on it
