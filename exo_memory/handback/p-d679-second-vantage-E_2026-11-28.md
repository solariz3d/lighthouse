# D679: the second-vantage row that "lost under load" (pane E, machine D, 2026-11-29)

**Outcome:** it is not the load, and it is not the machine. It is a defect in `resolveRepo`, and a clock in the test that hits it about 1 run in 26.
- The world-check row's test makes a commit at test time, so the commit's sha changes with the clock's second.
- `resolveRepo` (`consonance/tools/second-vantage.js`) counted a cited token as a commit only if it held **a letter AND a digit**. About 3.8% of 7-character short shas are all digits ((10/16)^7 = 3.73%) or all letters ((6/16)^7 = 0.10%). Those were dropped, so the claim stayed in this repo and the row went red.
- **Mended in the implementation:** every hex run of 7 to 40 is now asked of git (`hasCommit`, `git cat-file -e <sha>^{commit}`). That was already the real test of a sha, and a figure counts only if it is a commit in a candidate repo.
- **Three new rows** forge a commit whose short sha is all digits, then all letters, so the case runs every time. A third row checks that a seven-digit figure which is no commit stays in this repo.
- The rows were red first at the base and are green at the mend. Three mutants are caught. The probe reads 10 of 10 all-digit runs red at the base, and 0 of 8 at the mend.

**Tier:** prove it.
**Branch:** `e-d679-second-vantage`, from origin/main 10c35833, one commit. **P lands it.**

## 1. The cause, measured

**P's own failure names it.** P's TAP at the leftovers landing (its scratch `d679b/tap.out:18144-18166`, kept local because it carries account paths) reads:
- expected `[46214894…, 6f9f05d8…]`, which is `[other.shas[1], other.shas[0]]`;
- actual `[6468ed17…]`, which is the lighthouse merge's own HEAD.

So:
- **The cited short sha** was `other.shas[1].slice(0, 7)` = `4621489`: **all digits**.
- **The reader was sent to this repo, not the temp repo.** At this repo's row head (`deadbeef…`, not a commit), the world check's `git worktree add` fails, so no second reader is spawned.

**The probe** (`probe.js`) runs the row's body as written, N times, and logs every `spawnSync` with its status and stderr. It counts each run's short sha by class.

| run | where | N | all digits | all letters | mixed | red |
|---|---|---|---|---|---|---|
| probe_alone | base 10c35833, one slot, no other run of mine | 300 | (not counted) | (not counted) | (not counted) | **13**: 12 all digits, 1 all letters (`ffcbbfa`), every one `by: default` |
| probe2_base | base, worktree `lh-base`, clean | 300 | 10 | 0 | 290 | **10**: all 10 all-digit runs, 0 of 290 mixed |
| probe2_after | the mend | 300 | 8 | 0 | 292 | **0** |

- **The class alone decides it:** 100% red for all-digit short shas and 0% red for mixed, at the base.
- **The red runs come in runs of 1 to 3 in a row:** the commit's content, name and message are fixed, so its sha changes only with the second it is made in. That is the "clock" in the test.
- **Load only moves which second a run lands in.** It is why the red looked like load: alone 3 times is about 89% likely to be green by chance (0.962^3).
- **No git call failed** in any red run, apart from the `worktree add` and `remove` on `deadbeef`. The `worktree remove` exits 128 after a failed add; that is older than this change, harmless, and left alone.
- **N6's red** (js-suite, the earlier landing) has no failure text on disk (`d679/js-suite.out` prints FAIL only), so its sha cannot be read. inferred: the same cause, since every red in 600 probes at the base had an all-digit or all-letter short sha.

**What the filter was protecting** (inferred; the commit that added it, 95cd82f5 for D632, gives no reason): figures and words, so that "1234567" stays a figure. `librarian-route.js:162` says so of its own copy.
- In `resolveRepo` that protection was never needed. Every token is checked with `git cat-file -e`, so a figure moves a claim only if it IS a commit in another candidate and not in this one: about N/16^7 per figure per repo (for 10,000 commits, 4 × 10^-5).
- The new figure row pins it: `events.log holds 2213000 lines` stays in this repo, `by: default`.
- No time bound was involved.

## 2. The mend

`second-vantage.js` `resolveRepo`, one line and a comment:
- **Before:** `…(text.match(/\b[0-9a-f]{7,40}\b/gi) || []).filter(s => /[a-f]/i.test(s) && /\d/.test(s)).map(…)`
- **After:** the `.filter` is gone; every run is asked of `hasCommit`.

`second-vantage.test.js`, after the world-check row, which is **unchanged**:
- **`d632Forged(name, want)`** makes a repo with `d632Repo`. It then computes, in node, the sha1 of a commit object with fixed author and committer dates (1700000000), counting the message up until the short sha matches `want`.
  - It has git make that commit with `commit-tree` and asserts that git's sha is the computed one, and that the commit is in the repo.
  - It is deterministic: the same sha every run (`0980717` for digits, `cfbdaee` for letters; `dbg.js`).
- **The three rows:**
  - all digits → the reader goes to the repo holding it, `by: commit`;
  - all letters → the same;
  - a seven-digit figure that is no commit → it stays in this repo, `by: default`.

**What the row checks is not weakened.** The world-check row keeps its clock-dependent commit, so it still samples shas of every class. It can no longer lose on this one.

## 3. The proof

**Red first** (`red_first.tap`, the base code with the new rows): **tests 46, pass 44, fail 2**. Red: the ALL DIGITS row and the ALL LETTERS row. The figure row is green.

**Green** (`green_after.tap`, the mend; `second-vantage.test.js`, `second-vantage.history.test.js` and `attached.test.js`, the three files that load `second-vantage.js`): **tests 58, pass 58, fail 0**.

**Mutants** (`mutate.js` → `mutants.txt`, each mutant's line printed as written, the file restored byte-equal):

| mutant | line | caught by |
|---|---|---|
| M1 the old filter back (a letter and a digit) | `.filter(s => /[a-f]/i.test(s) && /[0-9]/.test(s))` | **CAUGHT**: ALL DIGITS and ALL LETTERS red |
| M2 a letter required | `.filter(s => /[a-f]/i.test(s))` | **CAUGHT**: ALL DIGITS red |
| M3 a digit required | `.filter(s => /[0-9]/.test(s))` | **CAUGHT**: ALL LETTERS red |

**A slip in my harness, caught before reading it:**
- The first `mutate.js` wrote `"\\d"`, which reached the file as `/d/`, the **letter d** (`mutants_slip_backslash.txt`, and `m1once.js`'s printout of the mutated line). Its M1 and M3 read "MISSED".
- `dbg.js` showed the forged rows were right (`cfbdaee` holds a d, so `/d/` kept it).
- The harness now uses `[0-9]` and prints each mutant's line.
- That slip's own red rows are one more reading of the cause: the clock-dependent D632 rows went red whenever their short sha held no letter d.

**The full suite** is P's, at the landing; I did not run it. Every run here went through heavy-run at BelowNormal, one slot each:
- 300-run probes three times;
- the test files twice;
- mutants twice, plus M1 once alone.

They ran beside C's and P's slots and never inside a timing hold.

## 4. Not mended here, and said

The same letter-and-digit rule lives in other places. Each is a choice for its own owner, out of this lap's scope:
- **`consonance/hooks/claim-check.js:146` (`OBJECT`):** an all-digit or all-letter sha is not seen as a checkable object.
- **`consonance/tools/essay-provenance.js:158`:** a letter is required, so all-digit shas are dropped.
- **`consonance/tools/librarian-route.js:162`:** a letter is required, on purpose ("so 1234567 stays a figure").

For the first two, a real sha is missed about 3.7% of the time. None of them asks git, so the cure here does not carry over unchanged.

## 5. Where things are

- **Committed:** this file, and `p-d679-second-vantage-E_2026-11-28_evidence/`:
  - `probe.js`, `mutate.js`, `m1once.js`, `dbg.js`;
  - `mutants.txt`, `mutants_slip_backslash.txt`;
  - `measurements.txt`: the probes' summary lines and failures, and the TAP totals.
- **Kept local, not committed** (they carry temp paths under the account):
  - the full probe JSONL and TAP: `G:/consonance-scratch/e-d679sv/` (`probe_alone.jsonl`, `probe2_base.jsonl`, `probe2_after.jsonl`, `red_first.tap`, `green_after.tap`, `m1.tap`);
  - the worktrees `lh` (this branch) and `lh-base` (10c35833, 0 changes).

BASE: lighthouse 10c35833 (origin/main when ordered)
SOURCES: P's `d679b/tap.out:18144-18166` (local); `second-vantage.js` `resolveRepo` and `hasCommit`; `git log -S` on the filter → 95cd82f5; `librarian-route.js:162`; the files in §5
NEXT: P lands `e-d679-second-vantage` with the full suite when the chair routes it
