# Critic: commit 67d425b5c (JS suite side by side), against bb6badbb8

Scratch for everything below: `C:/consonance-scratch/b-l398-ev/critic/` (diffs, `cd-wrap.js`, `rt/` = a copy of the runner, its test and `mut.js`).
Nothing in the worktree was edited. Stopped early at the coordinator's four-minute call: what was not run is marked "by reading only".

## Blocks

None shown. No run I made produced a lost verdict, a test that cannot go red for its reason, or product code touched
(`git show --stat`: 20 test files and js-suite.js only, none under exo_memory).

## Open, worst first

1. **The acceptance claim is not met by any run in the evidence folder: "same verdict on each, 227 green, 2 failed".** should fix (the claim, or the two files)
   - `after1.log` (the one whole run of the committed tree): `js-suite: 182.4 s, 16 at a time`, `225 green · 4 failed`. Extra reds: `consonance\tools\sourced.test.js`, `exo_memory\loop\claimrec\frame.test.js`.
   - Earlier runs: par1 360.6 s (gen-consumer CRASH at the limit, second-reader, frame red), par2 244.5 s of 228 files, par3 341.3 s (heavy-run, state-sync red). So the time goal is met once (182.4 s); the verdict goal never.
   - frame.test.js is red ALONE now: `FULL=1 node idle.js .../claimrec/frame.test.js` -> exit 1, `2026-09-14 librarian: sealed 96L/17D, mine 0L/0D` for all 60 cells. Cause: the six seat transcripts under ~/.claude/projects now hold only 12-21/12-22 (`node -e` over `F.readSeat`: every seat's day keys are `2026-12-21 L | 2026-12-22 L`; files 1-12 MB). Not caused by this commit; it was green in base, par2, par3 and red in par1, after1.
   - sourced.test.js is green alone (`idle.js` -> exit 0, the live row skipped: "the live session is short (3 messages of text; this row needs 200)") and red in after1 (`expected: true, operator: '=='`). Its one live-data assertion is sourced.test.js:118, on the chair's transcript. Cause not shown; inferred to be the same live transcripts. Changed since in f5d0c3cac, which I did not read.

2. **Four new runner paths are pinned by no test** (mutants of a copy of js-suite.js, run against a copy of js-suite.test.js: `node critic/rt/mut.js <name>`; baseline `M0_none: 60 passed, 0 failed`). should fix
   - `M7_output_unlimited` (js-suite.js:377, the MAX_OUTPUT kill removed): `60 passed, 0 failed  SURVIVED`. The limit itself agrees with the old runner on a real file (2 MB then a summary: old and new both `CRASH big.test.js (exit timeout/signal)`, exit 1), but nothing holds it there.
   - `M14_classify_error_swallowed` (js-suite.js:564, `}, reject)` -> ignore): SURVIVED. A file whose classification throws would then never print and the run would never end.
   - `M6_no_kill_on_exit` (js-suite.js:366): SURVIVED.
   - `M5_buckets_unsorted` (js-suite.js:570): SURVIVED. The FAILED/CRASHED detail blocks would come out in finish order.
   - `M19_default_one` (default JOBS forced to 1): SURVIVED, and `M20_env_jobs_ignored` (JS_SUITE_JOBS): SURVIVED; `grep -c JS_SUITE_JOBS js-suite.test.js` = 0. Nothing notices the suite going back to one by one.

3. **A spawn that throws now ends the whole run with exit 2 and no summary; before it was one CRASHED file.** by reading only. minor to should fix
   - js-suite.js:368-386: `spawn()` and `child[name].setEncoding` run inside the Promise executor; a synchronous throw (or stdout missing after EMFILE/ENFILE, where node returns before making the streams) rejects, goes through runFile and classify to `reject` (:564), then `.catch` -> "the runner itself failed", exit 2. Every verdict already gathered is lost with the summary. Old: execFileSync's throw was caught and the file was CRASH. More likely now, with 16 children and their trees open at once.

4. **Time bounds that only the file itself protects.** by reading only. should fix or state
   - state-sync.test.js:1-2 keeps the race row apart from second-vantage only. Its header gives the cause as any stalled disk ("a writer stalled between truncating and writing defeats the race row"); gen-consumer's four real builds, install-only and carrier-drift's tree copy also write heavily and are not named. par3 showed the red (`state-sync.test.js: 139 passed, 1 failed`).
   - launch.park.test.js `bounded` rows (`w.ms < 6000`, `r.ms < 45000`, `fetch_ms < 30000`) and launch.fuse (`w.ms < 30000`) run one at a time inside the file but beside 15 other files; neither file has a SHARES or LONG line. testAlone rows in state-sync and close are alone in the file, not on the machine. I did not load the machine to break them.

5. **"checkout" covers three files; other readers of the real checkout were not examined by the commit, nor fully by me.** by reading only. minor
   - Declared: gen-consumer, shelf-recursion, d121_relay/harness.test.js (named by path; exists). The builder's trace (`trace2.txt:147`) shows guard-census.test.js making `./consonance/data/guard-census` in the checkout, and second-vantage runs `git worktree add/remove` on the real repo (`trace2.txt:352`). Tools that read `git status` or `git worktree list` of the real repo: dispatch-gate.js:256, janitor.js:218, state-block.js:75, scratch.js:479. I found no test that compares two such readings, but did not finish the search.
   - A SHARES name that matches nothing is accepted silently, only the first SHARES line of a header is read (js-suite.js:543, `SHARES.exec` once), and one below line 40 is ignored. A typo in a path separates nothing and says nothing.

6. **Commit message against the diff.** minor
   - "prints, buckets and exits exactly as before": one new line, `js-suite: N s, JOBS at a time`, printed under `--quiet` too (js-suite.js:678).
   - "--jobs 1 is the old one-by-one run": LONG files still start first (the new test asserts `z a b`), so the run order is not the old one; the printed order is.
   - "Three tests read a file another process was still writing": par1's second-reader, par3's heavy-run and state-sync are covered; frame.test.js, red in par1, is not mentioned.
   - A fixture run (JS_SUITE_ROOT) now loads heavy-run.js and through it state-manifest.js just for the default job count (js-suite.js:536); before, it loaded neither. Seen when the copy in `rt/` died with `Cannot find module './state-manifest.js'`.

7. **Pre-existing, seen in passing.** not this commit
   - dream-gate.test.js writes `C:/Consonance/data/inbox-token/<session>.json`, the live data folder (`trace2.txt:119`).
   - gen-consumer.build.test.js:745 filters js-suite's output with `/^\s*(FAILED|CRASHED|SILENT)\s+\S+/`; the runner prints `FAILED: path`, with a colon, so it matches nothing.

## What I tried that held up

- **Test counts**: `test(`-style rows before and after are equal in all 19 changed test files (js-suite.test.js 49 -> 60); gen-consumer's test names are identical (`diff` of the sorted names: empty).
- **carrier-drift, the MUTATION row moved from the real tree to a copy**: the tree is red, so that row stops at its first assertion in both versions and the new code never runs. With that one assertion removed in memory (`WHICH=new|old node idle.js critic/cd-wrap.js "--test-name-pattern=MUTATION over the REAL"`), new and old both pass the armed half, the new `occurrences` equality included, and both stop at the same line, `disarmed: the same findings are PENDING, not red` (new 16.9 s, old 34.3 s). Same verdict, same place.
- **Runner mutants that are caught** (`rt/mut.js`): SHARES ignored (3 rows red), no self name (1), lines in finish order (1), LONG ignored (1), head-of-line blocking (1), no timer (1), a killed file read as exit 0 (1), --times not written (1).
- **Odd children, old runner against new** (`rt/d1`, `rt/d2`, JS_SUITE_TIMEOUT_MS=3000): 2 MB of output -> CRASH in both, exit 1; a file that exits 0 leaving a child of its own running for 6 s -> green in both, exit 0, neither waits.
- **By reading, no fault found**: install-only, install-holds, install-failclosed (a killed PowerShell now rejects instead of reading as "not 0", which is stricter; shared repo hashed at the end; exit code 1 until every row reports); forget-rate (sizes by blob hash from one ls-tree are exact; `base()` had no caller passing arguments); corpus-age and shelf-recursion (the readFileSync stub removes citations only; the strict half is harder than before); gen-consumer (a dry build is never refused for a dirty tree, gen-consumer.js:2766, so one shared `{dry:true}` build answers the `allowDirty` callers; the tree is checked after each reader and hashed at the end; a child that gives no answer fails each row that asks); state-sync and close worker pools (a row no thread answers for is a FAIL; a copy that still names its template is refused); second-vantage (thread error or exit without a finding rejects the row).
- **New comments**: a grep of the added lines for lap ids, dates, seat letters and personal paths hit only lines that already existed and were re-indented.

## Not done

- No load run against launch.park, launch.fuse or the testAlone rows.
- No demonstration of finding 3.
- state-sync fixtures: not mutated (state-sync.js broken, old test against new).
- touched-tests.js and heavy-run.js callers: read only as far as touched-tests.js:408; not run.
- f5d0c3cac not read.
