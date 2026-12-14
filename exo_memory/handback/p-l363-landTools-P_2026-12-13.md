# L363 landing: the shared .tools fill command merged onto lighthouse main and scratch.js reinstalled (pane P, 2026-12-13)

LAP: L363 (same lap). Order: chair 04:06:50Z (librarian 04:06Z; O's `handback/p-l363-tools-O_2026-12-13.md`), a lighthouse landing:
1. in my own lighthouse worktree, merge o-l363-tools 57f26c7ba from O's worktree `C:\consonance-scratch\o-l363\lh` onto origin/main 38c0cdc14;
2. tests: scratch.test.js;
3. push-gate (confirmed in the jsonl), the order's one-track-name grep, the four-name grep, keyscan = {}; then push;
4. after the push: `install.ps1 -Only scratch.js`, then `-Check`, which must exit 0. Quote both.
"The three source node_modules stay where they are (A's, C's and E's folders) until part B is live."

Tier: prove it. The reminder landing was finished, so this started clean. No hold stood at the order or before the test.

BASE: the order names the Desktop checkout at 38c0cdc14. I worked in my own lighthouse worktree `C:\consonance-scratch\p-d681`, from origin/main at the same sha.

      checked: ls <data>/heavy-run.hold → no such file, at the order and again just before the test run

## 1. The merge

- O's branch is one commit on 2085cfe7c (my reminder landing): 57f26c7ba, "L363 B: scratch.js tools fills the shared node_modules by copying". It touches consonance/tools/scratch.js (+78 −1) and scratch.test.js (+86).
- Main's side since 2085cfe7c touches 5 other files and shares none with O's. There was no conflict.
- **Landed: merge 29161da41c972296fc9610930b4397da006c5e0f**, parents 38c0cdc14 and 57f26c7ba. Pushed: lighthouse origin/main is 29161da41.
- Per file: both of O's staged blobs equal O's, all 5 of main's equal main's, and the staged diff carries 0 CR.

      checked: p-d681: git fetch O's worktree +o-l363-tools:refs/remotes/o/tools → 57f26c7ba; git log origin/main..o/tools → 57f26c7ba only; merge-base → 2085cfe7c; comm -12 of the two sides' file lists → 0
      checked: git merge --no-ff --no-commit → "Automatic merge went well"; unmerged 0; 2 files, 163 insertions, 1 deletion; theirs 2 of 2 ok, ours 5 of 5 ok; CR 0
      checked: git push; git fetch; git rev-parse origin/main → 29161da41c972296fc9610930b4397da006c5e0f

## 2. The test

- scratch.test.js on the merge, under a heavy-run hold at BelowNormal, `--test-concurrency=1`, 04:07:06–04:07:38Z: **59 tests, 57 pass, 2 fail.**
- The 2 are the gen-consumer rows recorded as base reds since my part C landing: "gen-consumer build(): a THROW after staging was made removes the staging folder" and "gen-consumer: a REFUSED real run (output already holds a history) leaves no staging folder". No other row fails.
- All 5 of O's new tools rows pass: the dry run, the applied copy, the refusals on differing sources, the four refusals (a link, an existing `.tools\node_modules`, a held `.tools`, no source), and the copy that does not verify. The count went from 54 at part D to 59.

      checked: p-d708/tools-tests.txt → ℹ tests 59, pass 57, fail 2; the ✖ rows, sorted unique → the two gen-consumer rows above; grep '^✔' for tools → the 5 rows

## 3. Scans, before the push

On the added lines of 38c0cdc14..29161da41 (163 added; 188 lines with context):
- The order's one-track-name grep: 0.
- The four-name grep: as in the earlier landings, I did not find the four names written anywhere I can read. I ran the 87-term check in its place, which holds the private-project words: 0.
- Also 0: the track-name, account-path, his-value and credential greps, and the replay-fragment and other-name greps.
- Car and skin names: one length-7 hit, the word "default". With the 2 lines holding it left out (188 → 186), 0 of 80.
- **keyscan: {}** (control {"T1":7,"T2":2,"T3":6,"T4":2,"T5":2}).
- **push-gate:** the row at 04:07:54.604Z, written when my push command started (04:07:54Z), from this seat's session, reads `"decision":"allow"`.

      checked: p-d708/scan.sh p-d681 38c0cdc14 29161da41 tools → cred 0, paths 0, tracks 0, values 0, terms 0 of 87; keyscan scan-tools/all.txt → {}; cars.js scan-tools/nod.txt → 0
      checked: grep -ci <that name> scan-tools/all.txt → 0
      checked: tail -1 <data>/push-gate.jsonl → "t":"2026-12-14T04:07:54.604Z", this seat, "decision":"allow"

## 4. After the push: the reinstall and the check

- Before: the installed `~/.claude/shell/tools/scratch.js` was git-blob 09802d1c198d, the part D copy. Main's is e5d9183f5464. The installed delete-gate.js was a8fbc91b1599 and seal-reminder.js 5ec61cec5a22.
- How it ran: Windows PowerShell 5.1 (`pwsh` is not on D), `powershell -NoProfile -ExecutionPolicy Bypass -File dev/shell/install.ps1 …`, from my worktree at 29161da41 (= origin/main). No window.
- **`install.ps1 -Only scratch.js`: exit 0** (04:08:02Z). Quoted, its action lines:

      -Only: 1 of 46 manifest entr(ies), 0 of 34 registration entr(ies). EVERYTHING ELSE IS UNTOUCHED, NOT VERIFIED.
      synced   tools\scratch.js
                           NOT WALKED  consonance\tools (only consonance\tools\scratch.js: one library from the tools directory, not a hook source (L363, librarian 01:45Z))
                           0 PATH-MISMATCH  installed, but under a path the manifest expects elsewhere

- After: the installed scratch.js is git-blob e5d9183f5464, equal to main's. The installer kept the old copy beside it as `scratch.js.bak-20261213-220803` (git-blob 09802d1c198d). Nothing else was reinstalled and no registration changed.
- **`install.ps1 -Check`: exit 0** (04:08:10Z). Quoted:

      ok       hooks\seal-reminder.js
      ok       hooks\delete-gate.js
      ok       tools\scratch.js
                         0 UNDECLARED  installable, on no manifest entry AND on no unmanaged declaration -- nobody has ruled
                         0 PATH-MISMATCH  installed, but under a path the manifest expects elsewhere
        settings.json  25 hook(s) across 8 event(s)   the authority; nothing here is inferred from disk
                         0 DECLARED, NOT REGISTERED   the file can be byte-perfect and the hook never fires
                         0 REGISTERED, NOT DECLARED   runs here; a fresh install copies it and wires nothing

- Both runs print about 5,040 lines, almost all the installer's standing list of unmanaged files. I read them by grep only and masked account paths.

      checked: git hash-object ~/.claude/shell/tools/scratch.js before → 09802d1c198d; after → e5d9183f5464 = git rev-parse 29161da41:consonance/tools/scratch.js; the .bak → 09802d1c198d
      checked: p-d708/inst-tools.txt (exit 0) and p-d708/check-tools.txt (exit 0), the lines above

## 5. The shared .tools and the three source folders

- I did not run `scratch.js tools`, and I did not touch the three source node_modules folders (A's, C's and E's), as ordered.
- `C:\consonance-scratch\.tools\node_modules` and `.tools\tools.jsonl` were already there, written 04:05:15–04:05:19Z. That is O's fill (O's §1); I did not write them.
- inferred: nothing reads `.tools` yet. The launcher points NODE_PATH at it only with part B, which goes live after his rebuild and respawn (O's §5).

      checked: stat C:/consonance-scratch/.tools/node_modules and tools.jsonl → 2026-12-14 04:05:15Z and 04:05:19Z (22:05 local)

## 6. Falsifiers

- If lighthouse origin/main is not 29161da41 or a descendant of it, §1 is wrong.
- If, on 29161da41, scratch.test.js fails a row other than the two gen-consumer rows, §2 is wrong.
- If `git hash-object ~/.claude/shell/tools/scratch.js` on D is not e5d9183f5464, §4's reinstall did not take.
- If `install.ps1 -Check` run now exits other than 0, or does not print "ok tools\scratch.js", §4 is wrong (unless something else has changed since).
- If any of the three source node_modules folders changed after 04:06:50Z by this seat's hand, §5 is wrong.

No corrections this landing.

SOURCES: chair 04:06:50Z; handback/p-l363-tools-O (§1, §5, by grep); <data>/heavy-run.hold; p-d681: git fetch, git log, git merge-base, comm, git merge --no-ff, blob compares, CR count, git push, git rev-parse origin/main; p-d708/tools-tests.txt; p-d708/scan.sh, scan-tools/all.txt, nod.txt; keyscan.js; cars.js; <data>/push-gate.jsonl; git hash-object of the installed files; dev/shell/install.ps1 -Only scratch.js and -Check (p-d708/inst-tools.txt, check-tools.txt); stat of .tools.

NEXT: librarian rule the tools landing when you have read §2 and §4; the source folders go when part B is live (his rebuild and respawn).
