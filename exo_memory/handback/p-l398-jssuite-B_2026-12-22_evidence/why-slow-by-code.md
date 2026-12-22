# H2: why the JS suite is slow, from reading the code

Read at `bb6badbb` in `C:/consonance-scratch/b-l398-jssuite`. `js-suite.js` was edited in that checkout at 01:05:57 while I read; my line numbers for it are the committed version's.
No test was run. Seconds are for one file alone on an idle machine, and are **inferred** (spawn count x rough cost, plus fixed waits) unless marked MEASURED or RECORDED.
Costs used: node 50-60 ms, git 30-45 ms, bare powershell 0.3-0.6 s, one `install.ps1` run 0.9-1.5 s.

## Answer

1. The runner starts one file at a time (`js-suite.js:381`, `execFileSync` at :361). My estimates sum to about 950 s (plausible 700-1,400). Running files side by side is the largest cut and changes no test.
2. After that the longest file is the floor. gen-consumer is about 124 s, so side by side alone could fit under 240 s, with little margin once files compete for the machine.
3. Three cuts lower the floor: share one dry build in gen-consumer, stop repeating the text search in corpus-age, and overlap the PowerShell runs in install-only.

## Files, by estimated seconds

T = `consonance/tools/`, H = `consonance/hooks/`. "Changes what is tested?" is about the cut.

| # | File | Est. s (range) | Cause | Cut | Changes what is tested? | Sure? |
|---|---|---|---|---|---|---|
| 1 | T`gen-consumer.test.js` | 124 (RECORDED, `js-suite.js:153-155`) | 60 textual build calls in 46 tests, about 1.9 s each. Each build transforms, scans, writes, then re-reads the whole shipped tree (`gen-consumer.js:2475-2589`, :2649-2666, :2716-2733). `scan()` builds a new RegExp for every line of every leak class (:2266-2271). | (a) One shared dry build for the read-only tests, about 35 by my reading of the outline. Keep a fresh build where the test changes EXCLUDE, SEEDED, the fork hook, env or staging (e.g. :402, :504, :550, :1308, :1318, :1886), and for every real `--out` build. (b) Compile each RegExp once, outside the line loop. | (a) Slightly: fewer independent builds, so a state leak between tests is less likely to show. Hash the shared tree at the end to prove nobody changed it. (b) No. | Time: high. Share count: medium |
| 2 | T`corpus-age.test.js` | 95 (60-130) | `review('loop')` runs three times (:120, :121, :127). Each reads 9,801 files into one 105 M-character string, then searches it up to three times for each of 1,821 loop files (`corpus-age.js:141-151`, :210). MEASURED with my own script, 40-file sample: 27.7 s of searching per review, plus 5.1 s to build the string. Grows with files x text. | :120 and :127 make the same call: make it once. Or cache the string and the "referenced" answers per folder inside the tool, so `minDays` still runs for real. | No, if `propose` is still computed per call | Cause: high. Seconds: medium (small sample) |
| 3 | T`install-only.test.js` | 90 (70-115) | About 76 `install.ps1` runs, strictly one after another (`run` :100-105, sync harness :45). Each copies and hashes the manifest's files (55 `From` rows). About 49 `mkRepo` calls also copy some 105 files each (:60-83). | Make `run` async and run 4-6 tests at once. Each test already has its own repo and home. | No | High on cause |
| 4 | `consonance/launch.park.test.js` | 80 (70-95) | About 50 s is real waiting that the tests assert: 24 MiB throttled to 1 MiB/s (:225, :248, must exceed 20 s at :264), the 20 s ceiling (:268-286), and two wait-helper tests (:342, :352). The rest is 14 worlds of about 20 git calls plus PowerShell. | Overlap the four waiting tests with the others in the file (needs async spawn). A smaller blob, about 21-22 MiB, saves 2-3 s. | Overlap: no. Do not shorten the 20 s ceiling; that is the thing tested | High |
| 5 | T`landing-train.test.js` | 70 (45-120) | 17 `runTrain` calls. The file itself records 3.3-11.3 s per train on machine D (:29-30). Each is dozens of git calls plus node check and guard processes. 18 worlds with a clone and a worktree (:47-91), 23 branches of about 6 git calls. | Build one template world and copy it, rewriting the origin and worktree paths. | No, if paths are rewritten correctly; worktrees hold absolute paths, so this is fiddly | Medium |
| 6 | T`state-sync.test.js` | 60 (40-80) | About 100 node runs of the tool, each with several git calls and up to a 150 ms settle wait (`state-sync.js:106`, :237). Every world does init, clone and 2 configs (:87-105); two-machine tests clone again (:502, :906, :1243, :1649). One 2 s race loop (:276-284). | Copy a template bare+clone per world. Backdate fixture mtimes where settling is not the subject. | Template: no. Backdating: keep the settle tests as they are | Medium |
| 7 | T`carrier-drift.test.js` | 35 (20-60) | 11 full scans of the real repo (:239, :316, :348, :356, :361, :505, :511, :519, :538, :545, :787). Each walks the tree and re-reads and collapses every carrier (`carrier-drift.js:460-466`); the repo has 6,016 .md files, 80.6 MB, before trace skips. The four historical trees are small (209-296 files). | Let `scan` take a cache of the collapsed text, so the disk is read once and all 11 judgements still run. | No | Medium |
| 8 | T`heavy-run.test.js` | 35 (25-50) | Many one-off node and PowerShell processes; about 9 s of fixed holds (:64, :262, :551, :558, :991); real CPU-affinity checks through nested PowerShell (:813, :954). | Little. Shorter holds would weaken the "second one waits" tests. | Yes, if holds are shortened. Leave alone | Medium |
| 9 | T`close.test.js` | 28 (18-40) | About 20 closes, each a full state-sync child plus git. A deferred set waits 1.2 s and retries (`close.js:84`, :222). 24 worlds. | Same template world as state-sync. | No | Medium |
| 10 | `dev/shell/install-failclosed.test.js` | 20 (16-27) | About 18 installer runs in series (:14). | Overlap with async spawn. | No | High on count |
| 11 | T`handoff-check.test.js` | 20 (14-30) | About 28 `room()` calls at 7 git calls each (:23-33), 30 commits at 3 each. | Copy a template room. | No | Medium |
| 12 | `consonance/launch.fuse.test.js` | 19 (17-23) | A fixed 8 s sleep (:138) proving a killed 5 s child wrote nothing; 10 PowerShell runs. | Overlap the sleep with other tests. | No. Do not shorten the sleep below the child's 5 s | High |
| 13 | T`touched-tests.test.js` | 18 (12-25) | 35 fixture repos at about 6 git calls, and 35 tool runs that each call git. | One base repo, copied per case. | No | Medium |
| 14 | T`forget-rate.test.js` | 18 (12-25) | The all-time test (:305) runs `git log --numstat` over about 13,000 commits twice (`forget-rate.js:166`, :186). MEASURED: 7.6 s for that query. | Read it once and split the result. | No | High if the default mode runs both, which I did not trace |
| 15 | T`scratch.test.js` | 15 (11-20) | Three more full generator builds (:88, :98, :107), a 2.5 s hang timeout (:161), about 40 other spawns. | The RegExp fix in row 1 helps. | No | Medium |
| 16 | `consonance/ui/pane-hidden.test.js` | 14 (10-18) | Headless browser plus fixed page sleeps (:66, :75, :100, :272-326). | Leave. | Yes, if sleeps are cut | Medium |
| 17 | `dev/shell/install-holds.test.js` | 13 (10-17) | About 10 installer runs. | Overlap. | No | High on count |
| 18 | T`js-suite.test.js` | 12 (9-16) | About 49 runs of the runner, each starting its fixture files. | Leave. | n/a | Medium |

About 5-10 s each, low confidence, order not meaningful: `dev/shell/hooks/stop.test.js`, `install-fresh-home`, `install-pulse-machine`, T`gen-brief-gate` (7-10 PowerShell runs each); H`sources-gate`, H`dispatch-gate`, H`push-gate`, H`second-reader`, H`tier-gate`, H`reply-slot` (45-95 node starts each); T`big-transcript`, `claimrec/frame`, `dev/shell/hooks/session-end` (files over 536 MB, needed to pass V8's string limit); T`portable-paths`, T`identity-diff`, T`jev-shadow-runner`, T`landed-live`.

## General causes

- **Serial runner.** Certain. Start the longest files first, or a 124 s file starting last sets the finish time.
- **Process starts.** Certain on counts. Hook tests start a new node per case. That is the real contract (stdin in, exit code out), so I would not replace it with in-process calls.
- **Git worlds rebuilt per test.** Certain. A shared "copy a template world" helper serves rows 5, 6, 9, 11 and 13.
- **Tools that re-read the live repo on every call.** Rows 2, 7 and 14 get slower as the repo grows, so they come back if only the runner is fixed.
- **Real waits.** About 70 s across the suite (rows 4, 8, 12, 16). They overlap for free when files run side by side.
- **Machine-bound files run twice** (`js-suite.js:461`): `pulse-degrade`, `actors.evidence`, `userprompt_pulse`. Small, and the second run is a real check. Keep it.

## What could change a verdict when files run side by side

- Upper limits on wall time that a busy machine can break: H`second-reader-note.test.js:56`, :72, :75, :106; H`second-reader.test.js:83`, :257; `launch.park.test.js:286-287`, :347, :357; `jev/test/judge.test.js:259`; H`release-chime.test.js:150`; T`usage-ledger.test.js:213`. The 1,500 ms ones are the tightest. Run these alone or in a small group; do not loosen the limits.
- `heavy-run.test.js` measures real CPU affinity and state-sync has a race test at high priority. Keep both away from heavy files.
- The runner's lock can pin itself and every child to a few CPUs (`heavy-run.js:751`). This machine's profile is empty, so no cap applies here; `heavy-run.test.js:827-829` says machine D's was 8.
- The 300 s per-file timeout (`js-suite.js:157`) is only about 2.4x gen-consumer's time alone. Heavy contention could turn it into a crash.
- I found no test writing directly into the shared checkout. That was a pattern search over all 229 files; a write through a helper or a tool would escape it.

## Leads you gave

- Serial runner: confirmed.
- "69.6 s for a single test" in install-only: the code does not explain it. No test there makes more than three installer runs. It fits the whole file's time, or one stalled PowerShell. I cannot tell which.

## Limits

- I opened the heavy files in part, not all 229 in full. The rest were judged by pattern counts. A file that is slow purely in-process, as corpus-age is, could be missing from this list.
- `swell-head.test.js` calls a compiled `cochlea_replay` that is looked for under `src-tauri/target`; where it is absent those tests skip. Compare verdicts on the same machine state.
- **I disturbed the timing run.** My first scan started about ten small processes for each of 1,184 files and ran in the background from about 01:04 until some time between 01:09 and 01:11. A CPU-bound script (about 10 s) and an 8 s git query ran near 01:10-01:12. Timings from that window may read high.
- The scratchpad was shared. Another helper replaced my `scan.txt`, and I saw one line of theirs holding a past whole-suite time. I did not use it. My own `scan.js` may have overwritten one of theirs.
