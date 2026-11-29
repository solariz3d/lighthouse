# D679 second-vantage landing: E's mend merged and pushed to main; on the real ledger it moves 9 claims, all to the repo they cite, and none by a figure (pane P, 2026-11-29)

Seat: pane P (sibling-372c8abc), the landing pane. Tier: prove it. E wrote the change; I wrote none of it.
- **S** names this seat's scratchpad folder `d679sv/`. It is not committed: its TAP and the ledger read carry account paths and claim
  text. Every figure below names the file in S it was read from.

## 0. The answer first

- **The merge:**
  - `e-d679-second-vantage` 0cfbc2d4 over origin/main 41d48c13 gives **e788c690**.
  - Then origin/main 5680a3f5 (the mutant 5 landing and exo_memory commits) gives **1a9f357e**.
  - Both merged with no conflict.
  - checked: `git diff --stat origin/main 1a9f357e -- . ':!exo_memory'` → E's two files only, `second-vantage.js` +4/-2 and its test +50.
- **I land it; the mend does not admit false positives that matter.**
  - Measured over the real sourced ledger (19,873 rows), the mend changes where **9** claims go. **All 9 cite a real commit in context**,
    and the mend now sends each to the repo that holds it. **0** are moved by a figure (§2).
  - **No new row is needed.** E's figure row already pins the guard (a 7-digit figure that is no commit stays here). What is left is a
    property of short shas themselves, which a row cannot remove (§2).
- **The suite at the merge 1a9f357e:**
  - the five files that load `second-vantage.js`: **75 of 75**;
  - js-suite: **204 green · 3 failed** (the three standing reds) · 0 crashed · 1 canary · 1 not-run, of 209;
  - TAP: **3493 tests, 3476 pass, 9 fail**, 8 skipped.
  - The 9 are the standing reds' 5 rows and the canary's 4. **second-vantage is green in both runners** (§3).
- **The push and the stub:** §4.
- **A correction of my own:** at the leftovers landing I called the second-vantage red "a row that loses under the suite's load". E showed
  it is a bug, and the measurement agrees (§5).

## 1. The delta, read

**`second-vantage.js` `resolveRepo`:** the `.filter(s => /[a-f]/i.test(s) && /\d/.test(s))` is gone. Every 7-40 hex run in a claim is
asked of `hasCommit` (`git cat-file -e <sha>^{commit}`) in each candidate. A comment says why. Nothing else in the function changed:
- a path the claim names still wins first;
- the candidate holding the most cited commits wins next;
- this repo wins a tie (`score[0] < best`);
- otherwise the claim stays here.

**`second-vantage.test.js`: +50, three rows after the unchanged world-check row.**
- `d632Forged` computes a commit with fixed dates whose short sha has the wanted class, has git make it with `commit-tree`, and asserts
  git's sha is the computed one. So the rows are deterministic, not clock-bound.
- The three rows:
  - all digits → the reader goes to the holding repo, `by: commit`;
  - all letters → the same;
  - `events.log holds 2213000 lines` (no commit) → it stays here, `by: default`.

**E's evidence, read:** the probes (300 runs each), red first (46/44/2), and the mutants (3/3, with the backslash slip caught and
recorded). They support the account. I re-ran only the suite (§3). The probes and mutants are E's, and the code at my merge is
byte-identical in both files to E's tip (`git diff 0cfbc2d4 1a9f357e -- consonance/tools/second-vantage*.js` → empty).

## 2. The chair's question: figures that are commits

**The risk, stated:**
- Every figure of 7 or more digits (or 7+ letters a-f) in a claim is now asked of git in every candidate.
- A figure moves a claim only if (a) it is a commit in another candidate, (b) it is not one in this repo, and (c) the claim cites no
  commit of this repo that would tie it back.
- inferred: per figure per candidate, about N/16^7 for a 7-digit figure, where N is the candidate's commits, and 16 times less per extra
  digit. Mixed-hex figures (`1e10abc`) always had this exposure under the old filter. Only all-digit and all-letter tokens are new to it.

**Measured, not estimated** (S/fp.js, run under a heavy-run slot, `git cat-file` only):
- The read goes over every row of `C:\Consonance\data\sourced_ledger.jsonl` (the file second-vantage reads), each through `fromV2`, as
  `run()` does.
- The candidates are the room's repo plus `vantage_repos`: lighthouse, t180, t180-track-builder-history. Each row's head keys add to them,
  as in production.
- For each row it calls the mended `resolveRepo` twice: on the row, and on the row with every all-digit and all-letter run blanked. Blanking
  them reproduces the old filter exactly.
- checked: S/fp.out →
  - 19,873 rows; 1,768 selected by tier;
  - **84 rows hold such a run: 103 all-digit runs, 0 all-letter**;
  - **9 rows move.**

| row (ts) | tier | token | before → after | the claim's words around it |
|---|---|---|---|---|
| 2026-09-28 12:24 | artifact | 8868531 | lighthouse/default → t180-track-builder-history/commit | "**8868531** already carries it" |
| 2026-10-07 17:50 | — | 0014555 | the same | "the chair landing \`0014555\` and publishing 0.3.2" |
| 2026-10-10 04:57 | — | 8639987 | the same | "on the track builder's main branch and pushed (\`8639987\`)" |
| 2026-10-10 11:46 | — | 8639987 | the same | "\`8639987\` (Sharp on top of 0.3.4)" |
| 2026-10-19 11:52 | — | 3841908 | the same | "running on \`3841908\`" |
| 2026-10-19 14:45 | middle | 3841908 | the same | "3841908's TAP" |
| 2026-11-03 13:15 | artifact | 7639668 | t180-track-builder-history/commit → t180/commit | "v0.3.4 is 7639668 there" (t180-fresh) |
| 2026-11-03 13:17 | — | 7639668 | the same | "v0.3.4 is 2183c4d in the old clone and 7639668 in t180-fresh" |
| 2026-11-14 02:32 | floor | 1653150 | lighthouse/default → a head-key repo/commit | "the clean rebuild afterwards is stamped \`1653150\`" |

- **Every one is a commit the claim means.** Four of the 9 are tiered (one artifact, one middle, one floor, and one more artifact). Those
  are the claims the old filter sent to the wrong repo, the bug's real reach on this record.
- The 7639668 pair now lands in t180 rather than the history clone. Its words say that is where that sha lives.
- **The other 94 all-digit runs moved nothing.** Each is no commit outside this repo, or the claim also names a commit that ties it home.

**Ruling: no row.**
- The guard that can be pinned, "a figure that is no commit stays", is E's third row.
- The residual case is a figure that IS a commit elsewhere. It is not a defect of the mend: a 7-character token is ambiguous by
  construction, whatever its letters. It has 0 occurrences in 103 on the real record.
- A row would have to forge a figure-shaped commit and assert the claim is NOT moved, which would assert the wrong behaviour for a
  real short sha of the same shape.
- What would change my mind: a moved row in a later run of `fp.js` whose token is a figure. The script is in S and re-runs in about a
  minute.

## 3. The suite at the merge

S/run.js ran as the program of one heavy-run slot, at BelowNormal, in my worktree at 1a9f357e. It checked HEAD and a clean tree before and
after each part (S/run.log: "worktree clean" four times, 04:21Z-05:01Z).

| check | result | source |
|---|---|---|
| the five files that name it: `second-vantage.test.js`, `.history.test.js`, `attached.test.js`, `hooks/findings-return.test.js`, `dev/vantage/install_vantage.test.js` (E named the first three) | **tests 75, pass 75, fail 0** | S/sv_loaders.tap |
| js-suite.js | **204 green · 3 failed** (carrier-drift, forget-rate, install-only) · 0 crashed · 0 silent · 1 canary (targetless-pull) · 1 not-run (actors.evidence, MACHINE-BOUND) · 0 class-error, of 209; exit 1, 1180 s | S/js-suite.out |
| node --test TAP, the same 209 files, one at a time | **tests 3493, pass 3476, fail 9, skipped 8**; exit 1, 1224 s | S/tap.out |

- TAP's 9:
  - `carrier-drift.test.js` 741, 746 and 761;
  - the `forget-rate.test.js` and `install-only.test.js` file rows;
  - the canary's 2770-2773.
  - These are the same rows as at my two earlier landings today.
- TAP has 3 more tests than the leftovers landing's 3490: E's three rows.
- **Holds:**
  - A's exclusive hold of 04:23:16Z ("D642 diagnosis …") was taken while my slot was held (since 04:21Z). By design it waits on running
    slots.
  - At 05:01Z `heavy-run.js --status` reads it "stale (dead)", pid 21284.
  - inferred: it waited on my slot and its holder ended before mine did. Not read further; **for A** to check whether that run happened.

## 4. The push and E's stub

- **The hand-back and map line** are committed on top of the merge, by named paths.
- **origin/main moved while the suite ran**, 5680a3f5 → 87277119: four commits by A, E and the librarian.
  - checked: `git diff --stat 5680a3f5 87277119 -- . ':!exo_memory'` → empty. None touches E's files or mine.
  - So I merged it in as **e484d836** (parents 1a9f357e, 87277119), with this commit on top.
  - checked: `git diff --stat 1a9f357e e484d836 -- . ':!exo_memory'` → empty. The code the suite ran is the code that lands.
- **The credential scan** covers origin/main 87277119 .. HEAD: E's commit, the three merges and this commit. Its result is in the ring.
  - It covers emails other than the noreply, account paths, key shapes and the reference key's track names, in the added lines and
    messages.
  - Paths outside exo_memory/ are only E's two files.
- **The push:** `git push origin HEAD:main`, a fast-forward. Its sha and the push-gate decision are in the ring and the board line.
- **E's stub**, `exo_memory/handback/p-d679-second-vantage-ring-E_2026-11-28.md` in the shared checkout:
  - checked: `git status --short` → `??`, untracked, 837 bytes.
  - Its text is a pointer: the hand-back's path on the branch at 0cfbc2d4, and a three-line result.
  - checked: `git ls-tree origin/e-d679-second-vantage` → the hand-back it points to is on the branch, and its Outcome carries that result.
  - The stub itself says "whoever lands the branch may delete it". Deleted after the push, that file only; the ring says so.

## 5. Corrections

- **Mine, at the leftovers landing** (`p-d679-leftovers-landing-P_2026-11-28.md` §4, and my map line): "a row that loses under the suite's
  load … not this change's". The second half held; the first was wrong. E measured it: the cited short sha's class decides it (100% red for
  all-digit, 0% for mixed), and load only moves which second the commit lands in.
  - My "green alone three times" was about 89% likely by chance, as E notes (0.962^3).
  - That entry is a dated trace and keeps its words. This is the correction, and my mutant 5 map line carries it too.
- None to E's figures. One addition: five test files load `second-vantage.js`, not three (§3).

## 6. Leftovers

As printed at 05:01:34Z, before my worktree was removed:

```
leftovers · 2026-11-29T05:01:34.546Z · read-only
tab proxies          UNCALIBRATED (read 0, and the control made none (0 → 0 → 0))
worktrees            Desktop/lighthouse 47 linked + main
strays               not scanned (give --strays <folder> --prefix <name>-)
fake roots           0
orphan browsers      0 headless roots whose parent is gone
our long-running     2 (older than 120 min, infrastructure left out)
  pid 4876  6h 56m  tail.exe  C:\Program Files\Git\usr\bin\tail.exe "C:\Program Files\Git\usr\bin\tail.exe" -n +1 -f G:/consonance-scratch/c-d679/run_harness.log
  pid 17008  6h 26m  tail.exe  C:\Program Files\Git\usr\bin\tail.exe "C:\Program Files\Git\usr\bin\tail.exe" -n +1 -f G:/consonance-scratch/c-d679/run_harness.log
```

- The two `tail.exe` are C's, as at the leftovers landing. Not mine, not ended; **for C**.
- The 47 include my `lh-d679sv-p`, removed after the push.
- **One process of mine went astray this lap and is ended.** At 04:17Z a wait loop (bash 22048 and its sleep 28588) was started with `&`
  outside the task tracker. I ended both by their own pids, without /T, and checked 0 left. It ran nothing but `sleep` and a file test.

BASE: Desktop\lighthouse 41d48c13 (origin/main) + 0cfbc2d4 (e-d679-second-vantage), merged at e788c690, then over 5680a3f5 at 1a9f357e, then over 87277119 at e484d836

SOURCES: git show 0cfbc2d4 (E's hand-back, measurements.txt, the diff); second-vantage.js :160-195, :249-252, :501-516, :536-548 at the
merge; C:\Consonance\data\sourced_ledger.jsonl through S/fp.js (S/fp.out); git grep of the loaders; S/run.log, sv_loaders.tap,
js-suite.out, tap.out, leftovers.txt; git status and git ls-tree for E's stub

NEXT: librarian read this hand-back and collate second-vantage as landed when it rings; the chair's planned default stands (the same filter
in claim-check.js:146 and essay-provenance.js:158 as a small lap). Those two do not ask git, so the cure there is not this one, as E's §4 says.
