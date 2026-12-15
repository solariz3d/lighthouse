# L374 piece 5 (D720), B: landed-live reads consonance/tools/scratch.js as drift. Built, not landed.

Orders: exo_memory/loop/D720/B.md (tier: prove it, base 4eb1052af), then [chair:MAIN] 00:23:58Z (tier: check it, base 6b63449c7, HOLD on landing until after 23:00). Newest wins on base and hold. I kept "prove it" because a tier can be raised, never lowered.
stopped at: nothing. The order reached a fresh seat with no work in progress.

## The finding: the fix was already on main before I started
- checked: `git log --oneline 4eb1052af..6b63449c7 -- consonance/tools/landed-live.js` → `b493b44ed landed-live: read HEAD's blobs from every directory the installer copies from` (librarian seat, 2026-12-14 18:03 -0600).
- checked: `git merge-base --is-ancestor b493b44ed 6b63449c7` → ancestor. So the chair's base already contains the packet's fix. `headBlobs(repo, ref, from)` now lists every dirname of a `$files` From (landed-live.js:106-110 at 6b63449c7), and b493b44ed added a test for the LIVE case.
- What was left of the packet: "a drifted copy still reads DRIFT (the edge)". That is the only thing this piece adds. **landed-live.js is not changed.**

## What was built
Branch `b-l374-landedlive`, worktree C:/consonance-scratch/b-l374, one commit: `c8790b790a6e6b891b56c87386cfa0c527e0bae9` (`git rev-parse HEAD`), parent 6b63449c7. It touches only consonance/tools/landed-live.test.js (+13 lines).
- New test: a library whose From is under `consonance/tools`, installed at an OLDER commit's bytes, with HEAD's newer bytes in the repo → lib.js `OWED`, the hook that requires it `OWED`, and the output names `requires lib.js, not HEAD's`.

## Checks, each figure with its command
- checked: `node --test --test-reporter=tap consonance/tools/landed-live.test.js` (worktree) → `# tests 18 # pass 18 # fail 0`, exit 0.
- checked, varied (a temp copy, removed afterwards): the mutant `same: !!buf && blob === head,` → `same: !!buf && !!head,` (presence, not bytes), `--test-name-pattern="consonance/tools"` → new test `not ok`, the LIVE test `ok`. The new test can fail.
- checked, varied: the pre-fix landed-live.js (`git show 4eb1052af:consonance/tools/landed-live.js`), same pattern → the LIVE test from b493b44ed `not ok` (this confirms its "red on the old code"), and the new test `ok`. That is expected: the old code read every tools/ file as not live, so the edge test does not prove the fix. It guards against the fix being widened later to "everything under tools/ is live".
- checked: credential scan of the diff's added lines (node, regex for password/secret/token/api key/email/private key) → `ADDED 13 HITS 0`.
- checked: `node consonance/tools/heavy-run.js --status` before the runs → `EXCLUSIVE HOLD: none`, slot 1 Harmonia (D718 h0). One test file, so no lock was taken.

## Corrections (my own)
- My first draft of the test installed bytes that exist in no commit. The tool rightly read them as `LOCAL EDIT`, not `OWED` (run1: actual 'LOCAL EDIT', expected 'OWED'). I changed the fixture to two commits, with the installed copy from the first, which is the real case of a stale install. The packet's word "DRIFT" is install.ps1 -Check's byte word (landed-live.js row.bytes). landed-live's state for a stale landed copy is OWED.

## Left out, and why
- No row added to landed-live.mutants.js for the presence-not-bytes mutant. The packet's FILES name only landed-live.js and its test file. The harness also holds the heavy-run lock and runs the whole suite for each mutant, which the hold order excludes. Worth a row when mutants.js is next opened.
- No MAP.md line: no source file was added, split or reshaped.
- Not landed, not pushed, not merged (HOLD until after 23:00; the landing is the lander's).

## On disk
- Worktree C:/consonance-scratch/b-l374 (branch b-l374-landedlive, kept for the lander). Run logs C:/consonance-scratch/b-l374-run1.txt and b-l374-run2.txt. The mutant copy C:/consonance-scratch/b-l374-mut has been removed (count 0). Nothing is running.
