# The builder's CI in the cloud: today's reds, where the time goes, and a sharded run

Reader for the librarian seat, 2026-12-03. Read only: nothing in the builder repository was changed, committed or run (apart from
`node scripts/test-fast.cjs --list` on two extracted copies in scratch). Logs and tools are in my scratch folder
`C:\Users\zackn\AppData\Local\Temp\claude\0d67fc0e125090b2\0c0c0c0b-0000-4000-8000-00000000115b\scratchpad\ci\` and `...\scratchpad\tools\`.

## The answer in five lines

1. Main ea93c66 (run 47065919966) has 15 reds and tag v0.4.43 (run 47062434410) has 16. Neither commit contains `ci-reds-l278`, so every L278 red is still there. There are **three new kinds of red**: leftcolumn rows 6, 7, 8 and 11 (the same mount wait), `preview-close-reuse` (a timing ratio), and leftcolumn row 9 failing a second way (`'0s' !== '0.2s'`, the fade read before any emulation).
2. Setup is **14 to 41 s** out of 49 to 65 minutes, so about 99% of the job is tests. The 360 files add up to **245 min** of file time (main run) or 186 min (tag run). That is run 4 at a time, and one file, `pick-cull.test.js`, takes **23.0 min** on its own.
3. The `ci-reds-l278` run was cancelled at 75 min while **`leftcolumn-page.test.js` was still running** (67 min in; row 1 alone took 46.5 min, and it passed). Next to it, `markwindow-page.test.js` took 45 min and `edge-preview.test.js` 49 min. With the branch's 120 s page waits, the page rows **pass but crawl** on the 4-core runner. Only 86 of 357 files had reported by the cut.
4. The proposed sharding (`--shard i/N`, greedy longest-first over a measured weight table): each job takes about **25 min** (slow run) or **18 min** (fast run) for N = 6, 8 or 10 alike. The floor is the single longest file (pick-cull 23 min, menubar-page 16.5 min), so **N = 6 is enough**. To go lower, split pick-cull, preview-async and menubar-page by test.
5. A split run can give a different verdict mainly through **timing rows**, because each shard has different neighbours: `preview-close-reuse`, the heap row, the page-mount waits, and D642 (moved out on the branch). Each shard must also keep `fetch-depth: 0`. Shared temp folders, ports and order were checked: the browser-slot folder and the Chrome ports are per machine or free ports, no test writes into the repo, and Node sorts the files itself.

## 1. Which tests failed, today

checked: `gh run list --limit 15` (the run ids, heads and times below); `gh run view <id> --log` and `--log-failed`, saved to scratch `ci/<id>.log`; the
"failing tests:" block of each log paired with its `test at <file>:<line>` lines (an awk over the log).
checked: `git merge-base --is-ancestor origin/ci-reds-l278 origin/main` → not an ancestor. **Neither run below contains the branch's fixes**, so every L278 red is expected in both.
checked: the ⚠ entries in "failing tests" are the 3 todos (summary `todo 3`), not failures: `aclook.test.js:219`, `core-extra-bank-drag-cost.test.js:111` (the hold row, L281), and `core_bank_flow.test.js:197`.

**Run 47065919966, main ea93c66, 2026-12-03T08:22Z, 4,071 tests, 15 fail** (checked):

| file:line | test | message | in the L278 lists? | fixed on `ci-reds-l278`? |
|---|---|---|---|---|
| `app/test/core-extra-bank-drag-cost.test.js:94` | D642, rolling drag within 2 × (p95) | 2.63 × | yes (ci0442) | **taken out of CI**: the branch adds the file to `FRAME_TIMING` (checked: branch `scripts/test-fast.cjs`). Still red by hand; the fix is L280 |
| `app/test/leftcolumn-page.test.js:85, :100, :117, :162, :236, :247` | rows 1, 2, 3, 5, 9, 10 | "the menus mounted … 'not mounted'" | yes | the wait becomes 120 s on GitHub (checked: `git diff 2406936 origin/ci-reds-l278 -- app/test/leftcolumn-page.test.js`, `LOAD_TRIES`). Rows 1 and 2 **passed** in the branch run, slowly (§3) |
| `app/test/leftcolumn-page.test.js:193, :216, :254` | **rows 7, 8, 11** | "the menus mounted … 'not mounted'" | **no, new** | inferred yes: the same `load()`, so the same 120 s wait covers them. Not observed: the branch run was cut before them |
| `app/test/markwindow-page.test.js:77, :96, :114` | rows 1, 2, 3 | "shows one window ([])" / "the length handle is on the page" | yes | **yes, observed**: all four markwindow rows passed in branch run 46881599968 (checked: its log, 13:44:34) |
| `app/test/preview-close-reuse.test.js:43` | Close's rebuild of a 24 km track costs at most half a full build | "1244 ms against 1593 ms (share 0.78, bound 0.5)" | **no, new** | **no**: the branch does not touch the file (checked: `git diff --stat origin/main origin/ci-reds-l278`). It **passed** in the tag run (109.5 s) at nearly the same commit, so this is a timing row that flips with load (inferred) |
| `app/test/undo-values.test.js:125` | R8, the released reader (3b33b38) | `git archive … 3b33b38` fails | yes | yes by `fetch-depth: 0` (checked: branch `ci.yml`). Not observed: the branch run was cut before `undo-values` |

**Run 47062434410, tag v0.4.43 (14eef4a), 2026-12-03T07:58Z, 4,063 tests, 16 fail** (checked): D642 (2.98 ×); R8; leftcolumn rows 1, 2, 3, 4, 5, 7, 8, 9 and 11, **and row 6 (new)**; markwindow rows 1 to 4 (row 4 is in ci0441).
- **Leftcolumn row 9 fails a new way here**, not on the mount. `leftcolumn-page.test.js:238` reads `'0s' !== '0.2s'` ("the fade"), right after `load()` and *before* the row emulates reduced motion.
  - inferred: Chrome on the runner already reports `prefers-reduced-motion: reduce`. Windows Server likely has its animations off, and the app answers that with no fade. That would fail on every run where row 9 mounts.
  - The branch does not change this row's check, so **row 9 is likely still red on the branch**, and it needs its own runner-only fix or skip. Not reproduced.
- Leftcolumn row 5 failed in the tag run with P's TEST message ("a press inside the fade laid no piece"), which P fixed on the branch.

**Not in either run:** heap row 3 (`nativefiles.test.js`) passed in both today. It is a load-dependent red (B: red in 1 of 19 runs).

## 2. Where the time goes

**Setup against tests** (checked: `gh run view <id> --json jobs`, step start and end):

| run | queue + set up | checkout | setup-node | test step | after |
|---|---|---|---|---|---|
| 47065919966 main | 3 s + 2 s | 22 s | 13 s | **64 min 11 s** | 2 s |
| 47062434410 v0.4.43 | 2 s + 1 s | 5 s | 6 s | **48 min 46 s** | 2 s |
| 47062420851 main 14eef4a | 2 s + 1 s | 5 s | 6 s | 52 min 9 s | 1 s |
| 46881599968 ci-reds-l278 (`fetch-depth: 0`) | 2 s + 2 s | 7 s | 8 s | 74 min 47 s (cancelled) | 4 s |

- So setup is **14 to 41 s before the tests and 1 to 4 s after**. The full history adds no measurable checkout time (7 s).
- The test step itself has about 0.4 s of its own before Node starts (08:23:03.43 to 08:23:03.82, checked).

**Per file** (checked by an instrument, not read off a line): `scratchpad/tools/perfile.js` sums each top-level test's printed duration per file.
- **How the files are found.** Node's spec reporter prints no file names, so each title is matched to a source file. The sources come from `git archive ea93c66` into scratch. The matcher relies on Node running and reporting the files in sorted order:
  - checked: the run's output starts with `app/test/aclook`, while `test-fast` lists `test/` first;
  - checked: a probe in scratch, `node --test --test-concurrency=1 z.test.js a.test.js`, runs `a` first.
- **Coverage.** 4,069 entries matched to 355 of 360 files; 224 titles (dynamic ones) went to the file in progress.
- **Calibration.** The sum is 14,696 s. A 4-worker simulation of it gives 62.9 min against the real 64.2 min (tag: 47.9 against 48.8), so the per-file figures are about 2% low (module load is not in them).
- What the figures are: file time with 4 files sharing 4 cores, which is not a file run alone.

**The 25 slowest files** (seconds; main run 47065919966, with tag run 47062434410 beside it):

| # | file | main | tag |
|---|---|---|---|
| 1 | app/test/pick-cull.test.js (2 tests: 779 s, 603 s) | 1,382 | 862 |
| 2 | app/test/menubar-page.test.js | 1,233 | 987 |
| 3 | app/test/preview-async.test.js (row 1 alone 809 s) | 1,225 | 780 |
| 4 | app/test/leftcolumn-page.test.js (fails fast at 30 s waits) | 946 | 928 |
| 5 | app/test/sound-bands.test.js | 852 | 626 |
| 6 | test/core_close_banks_lap.test.js | 815 | 627 |
| 7 | test/export_finalscene.test.js | 449 | 328 |
| 8 | app/test/edge-preview.test.js | 357 | 557 |
| 9 | test/core_close_best.test.js | 333 | 255 |
| 10 | test/finalscene_heap.test.js | 287 | 202 |
| 11 | app/test/validate-ui-incval.test.js | 280 | 196 |
| 12 | app/test/preview-close-reuse.test.js | 239 | 110 |
| 13 | test/core_piece.test.js | 224 | 171 |
| 14 | app/test/close-worker.test.js | 215 | 147 |
| 15 | app/test/sculpt-drag-model.test.js | 199 | 143 |
| 16 | test/validate_xsec.test.js | 176 | 128 |
| 17 | test/tube_cases.test.js | 151 | 120 |
| 18 | app/test/shell-close.test.js | 143 | 89 |
| 19 | app/test/core-pieces-ui.test.js | 136 | 108 |
| 20 | test/underskin.test.js | 135 | 102 |
| 21 | test/export_acready.test.js | 133 | 95 |
| 22 | test/doc-e2e.test.js | 125 | 90 |
| 23 | app/test/export.test.js | 119 | 39 |
| 24 | test/stacked_not_red.test.js | 115 | 58 |
| 25 | test/doc-connector.test.js | 108 | 69 |
| | **all 360 files** | **14,696 (245 min)** | **11,174 (186 min)** |

- The 25 hold 10,377 s, **71% of the main run's file time** (checked: `sort -k2nr pf_main.tsv | head -25`, summed). 47 files take 60 s or more; the other 313 average 8.4 s.
- The same commit's run varies by 1.3× from run to run (64.2 against 48.8 min, checked), so a budget needs the slow figure.

## 3. Why the `ci-reds-l278` run was cancelled

checked: `gh run view 46881599968 --log`, the tail and the parsed per-file table (`scratch ci/pf_branch.tsv`).

- **The cancel.** The test step ran 12:29:47 → 13:44:34. The log ends `##[error]The operation was canceled.` at 75 min, and the output stops mid-line ("✔ W2").
- **Running at the cut:** `app/test/leftcolumn-page.test.js`, reported as a cancelled file at **4,038 s** (it started about 12:37).
  - Row 1 ("in every look … flush") passed in **2,789 s (46.5 min)**.
  - Row 2 passed in 304 s.
  - Rows 3 to 11 were unfinished.
- **Finished next to it, and printed only at the cut** (Node prints in file order, so they waited behind leftcolumn): `markwindow-page.test.js`, all rows passed in 1,791 + 162 + 705 + 26 s ≈ **45 min**.
- **Earlier in the same run:** `edge-preview.test.js` lane-check rows took **977 s, 430 s and 860 s**; the file totals 2,962 s, against 357 s on main.
- inferred: the 120 s waits keep three Chrome-heavy files alive at once on 4 cores with software rendering, and everything else on the machine slows with them. On main the same rows give up after 30 s per look, which is why main finishes in about an hour.
- **Not visible:** which other files were running at the cut. Only 86 of 357 files had been printed, and nothing alphabetically after `markwindow.test.js`. The run gave **no reading of R8 or the heap row** (both sort later). B's hand-back promised a §7 reading of this run; there is no §7 in `handback/p-l278-ci-B_2026-12-02.md`.
- **Consequence for any plan.** The branch's page fix is right for the verdict but too slow for the runner. Sharding helps only if leftcolumn-page and markwindow-page sit in different jobs. Even then, leftcolumn row 1 may need P's named fallback (the runner-only skip of its looks loop, P §4). inferred.

## 4. The change: `--shard i/N`, balanced by measured times

`scripts/test-fast.cjs` (checked, `git show origin/main:scripts/test-fast.cjs`, 48 lines) builds the fast list and runs `node --test --test-concurrency=4 <files>`. The smallest change:
- read `--shard i/N`;
- split the fast list by greedy longest-first over a weight table (the 47 files of 60 s or more, from run 47065919966, rounded to 10 s; every other file counts 8 s);
- keep shard i's slice.

Every job computes the same split from the same checkout, so the shards are disjoint and cover the list. A new file gets the default weight and still lands in exactly one shard. `module.exports` keeps `MUTATION`, which `test/mutation_sets.test.js:12` imports (checked).

```diff
--- a/scripts/test-fast.cjs
+++ b/scripts/test-fast.cjs
@@ -5,6 +5,8 @@
 //   node scripts/test-fast.cjs            (prints the files it leaves out, then runs node --test on the rest)
 //   node scripts/test-fast.cjs --list     (prints the files it would run, and runs nothing)
 //   node scripts/test-fast.cjs --mutation (runs ONLY the mutation harnesses: CI's weekly job)
+//   node scripts/test-fast.cjs --shard 2/6 (runs only the 2nd of 6 slices of the list; with --list, prints that slice. CI runs one slice per job.
+//                                          The slices are balanced by WEIGHT_S, each job computes the same split, and every file is in one slice)
 //
 // It is every test/*.test.js and app/test/*.test.js (--test-concurrency=4) minus three groups, each left out for a
@@ -23,6 +25,40 @@ const DIRS = ['test', 'app/test'];
 const MUTATION = /mutation\.test\.js$/;   // group 1, by the harnesses' own naming (CLAUDE.md: "*_mutation.test.js"; app/test also has mutation.test.js and *-mutation.test.js)
 const FRAME_TIMING = new Set(['app/test/drag-frame.test.js', 'app/test/release-frame.test.js', 'app/test/sculpt-frame.test.js']);   // group 2
 
+// Seconds each slow file took on GitHub's runner (run 47065919966, 4 files at once), rounded to 10 s: only files of 60 s or more. Every other
+// file counts DEFAULT_S. These only balance the slices; a wrong or missing entry makes a slice longer, never drops a file.
+const DEFAULT_S = 8;
+const WEIGHT_S = {
+  'app/test/close-worker.test.js': 220, 'app/test/core-check-lean.test.js': 70, 'app/test/core-pieces-ui.test.js': 140,
+  'app/test/core-shell.test.js': 60, 'app/test/edge-preview.test.js': 360, 'app/test/export-apron-setting.test.js': 60,
+  'app/test/export.test.js': 120, 'app/test/layoutsexport.test.js': 70, 'app/test/leftcolumn-page.test.js': 950,
+  'app/test/markwindow-page.test.js': 70, 'app/test/menubar-page.test.js': 1230, 'app/test/overlap-lap.test.js': 90,
+  'app/test/pick-cull.test.js': 1380, 'app/test/preview-async.test.js': 1230, 'app/test/preview-close-reuse.test.js': 240,
+  'app/test/preview-speed.test.js': 70, 'app/test/sculpt-drag-model.test.js': 200, 'app/test/shell-close.test.js': 140,
+  'app/test/sky-caustics-aurora.test.js': 70, 'app/test/sound-bands.test.js': 850, 'app/test/validate-ui-incval.test.js': 280,
+  'test/core_close_banks_lap.test.js': 810, 'test/core_close_best.test.js': 330, 'test/core_cup_export.test.js': 110,
+  'test/core_cup_fixtures.test.js': 100, 'test/core_even.test.js': 100, 'test/core_finish.test.js': 80,
+  'test/core_finish_bank.test.js': 80, 'test/core_finish_joints.test.js': 70, 'test/core_landing_xsec.test.js': 70,
+  'test/core_piece.test.js': 220, 'test/core_sharp.test.js': 80, 'test/doc-connector.test.js': 110, 'test/doc-e2e.test.js': 130,
+  'test/export_acready.test.js': 130, 'test/export_apron.test.js': 80, 'test/export_finalscene.test.js': 450,
+  'test/export_words.test.js': 70, 'test/finalscene_heap.test.js': 290, 'test/lighthull.test.js': 60,
+  'test/stacked_not_red.test.js': 120, 'test/texture_flow.test.js': 60, 'test/tube_cases.test.js': 150,
+  'test/underskin.test.js': 140, 'test/validate_bounds.test.js': 60, 'test/validate_raygap_lean.test.js': 90,
+  'test/validate_xsec.test.js': 180,
+};
+
+function parseShard(argv) {
+  const k = argv.indexOf('--shard'); if (k < 0) return null;
+  const m = /^(\d+)\/(\d+)$/.exec(argv[k + 1] || '');
+  if (!m || +m[2] < 1 || +m[1] < 1 || +m[1] > +m[2]) throw new Error(`test-fast: --shard takes i/N with 1 <= i <= N, got ${JSON.stringify(argv[k + 1])}`);
+  return { i: +m[1], n: +m[2] };
+}
+
+/** the list cut into n slices: longest first, each onto the slice with the least time so far; ties by name, so every job cuts the same */
+function shards(list, n) {
+  const w = (f) => WEIGHT_S[f] ?? DEFAULT_S, bins = Array.from({ length: n }, () => ({ s: 0, files: [] }));
+  for (const f of [...list].sort((a, b) => w(b) - w(a) || (a < b ? -1 : a > b ? 1 : 0))) {
+    let b = bins[0]; for (const x of bins) if (x.s < b.s) b = x;
+    b.s += w(f); b.files.push(f);
+  }
+  return bins.map((b) => b.files.sort());
+}
+
 function files() {
@@ -34,7 +70,11 @@ function main(argv) {
   const all = files(), mutation = all.filter((f) => MUTATION.test(f));
   for (const f of FRAME_TIMING) if (!all.includes(f)) throw new Error(`test-fast: ${f} is listed as frame-timing but does not exist; update the list`);
   const fast = all.filter((f) => !MUTATION.test(f) && !FRAME_TIMING.has(f));
-  const run = argv.includes('--mutation') ? mutation : fast;
+  const whole = argv.includes('--mutation') ? mutation : fast, sh = parseShard(argv);
+  const run = sh ? shards(whole, sh.n)[sh.i - 1] : whole;
+  if (sh && !argv.includes('--list')) console.log(`test-fast: shard ${sh.i}/${sh.n}, ${run.length} of ${whole.length} files`);
+  if (run.length === 0) throw new Error(`test-fast: shard ${sh.i}/${sh.n} has no files; use fewer shards`);
   if (argv.includes('--list')) { for (const f of run) console.log(f); return 0; }
@@ -48,4 +88,4 @@ function main(argv) {
 if (require.main === module) process.exit(main(process.argv.slice(2)));
-module.exports = { files, MUTATION, FRAME_TIMING };
+module.exports = { files, MUTATION, FRAME_TIMING, shards };
```

```diff
--- a/.github/workflows/ci.yml   (on top of ci-reds-l278's fetch-depth line)
+++ b/.github/workflows/ci.yml
@@ jobs:
   fast:
     if: github.event_name == 'push' || github.event_name == 'pull_request'
     runs-on: windows-latest
-    timeout-minutes: 75   # measured: ...
+    strategy:
+      fail-fast: false          # every slice reports, so one red does not hide the others
+      matrix:
+        shard: [1, 2, 3, 4, 5, 6]
+    name: fast (${{ matrix.shard }}/6)
+    timeout-minutes: 45   # a slice measured about 25 min on the slowest run (pick-cull alone is 23)
     env:
       NODE_OPTIONS: --max-old-space-size=4096   # the core tests' own headers ask for it
     steps:
       - uses: actions/checkout@v7
         with:
           fetch-depth: 0   # R8 and core_edgeneg read history and tags; every slice needs it
       - uses: actions/setup-node@v7
         with:
           node-version: '24.14.1'
-      - name: Fast subset
-        run: node scripts/test-fast.cjs
+      - name: Fast subset, one slice
+        run: node scripts/test-fast.cjs --shard ${{ matrix.shard }}/6
```

The tests for the change, to be written red first by the pane that builds it (`test/test_fast_shards.test.js`):
- for N in 1..12, the slices of the real fast list are disjoint and their union is the list;
- the same list gives the same slices twice;
- an unknown file lands in one slice;
- `--shard 0/6`, `7/6`, `2` and `a/b` throw;
- N greater than the file count throws on the empty slice.

**Estimated wall time per job** (inferred from the measured times). The tool is `scratchpad/tools/sim2.js`:
- assign by the weight table above;
- simulate each slice as Node runs it, 4 workers with files started in sorted order, on each run's true per-file times plus 2%;
- add 0.7 min of setup (the worst measured, 41 s).

| N | main run 47065919966 (the slow one): slowest job | tag run 47062434410: slowest job | what sets it |
|---|---|---|---|
| 1 (today) | 64.2 min measured | 48.8 min measured | the sum ÷ 4 |
| 6 | **24.7 min** (slices 24.0 / 21.9 / 21.9 / 16.8 / 15.6 / 15.0 + 0.7) | **18.0 min** | pick-cull (main), menubar-page (tag) |
| 8 | 24.8 min | 18.1 min | the same |
| 10 | 24.2 min | 17.5 min | the same |

- **N above 6 buys nothing.** The floor is the longest file (pick-cull 23.0 min, menubar-page 16.5 min on the fast run).
- **To go lower:** split pick-cull's two rows (779 s and 603 s) into two files, and preview-async row 1 (809 s) away from its file. That is a test-file change, not CI. inferred: the floor then becomes menubar-page (20.6 min slow, 16.5 min fast) unless it is split too.
- **Node's own `--test-shard=i/N`** (checked present in Node 24: `node --help`) cuts round-robin by sorted index. Simulated on the same times it reaches the same slowest job today (N = 6: 23.8 / 16.7 min, `scratchpad/tools/rr.js`), but it leaves slices as small as 1.3 to 4.3 min. That is a one-line alternative, balanced only by luck: a second heavy page file could land beside leftcolumn-page.
- **These estimates are for main as it is**, where the page rows give up at 30 s. With the branch's 120 s waits, leftcolumn-page ran past 67 min and markwindow-page took 45 min in the one branch run (§3).
  - **Re-measure after merging the branch,** and update `WEIGHT_S` for those two files. Their main-run weights (950 and 70) are far too low under the branch.
  - The greedy order already places leftcolumn-page (950) and menubar-page (1,230) in different slices. Raising markwindow-page's weight keeps it apart from them too.

**Files with special needs** (checked unless marked):
- **Chrome** (15 files use `launchChrome` or `chromePath`; checked by grep):
  - blenderexport-page, browser-cap, chrome-mute, export-isolated-page, leftcolumn-page, level-refusal-page, markwindow-page, menubar-page,
  - preview-lod-frame, sky-crisp, sky-dither, sound-bands, texture-page, vignette-page, vignette.
  - `windows-latest` has Chrome, so each slice finds it.
  - There is **no GPU** on the runner, so pages draw in software (P §2).
  - These already skip there by name: export-isolated-page, level-refusal-page, menubar-page (some rows), preview-lod-frame, texture-page, vignette-page, test/install_local (checked: grep `onGitHub(|ON_GITHUB`).
- **Must stay in one job:** none found. No file reads what another file writes:
  - checked: no `writeFileSync` / `mkdirSync` / `copyFileSync` / `rmSync` into `REPO`/`ROOT`/`__dirname` paths;
  - every other write I found goes under a `mkdtemp` folder;
  - `perf_soak_tempclean` spawns `perf_soak.test.js` itself in a private temp folder.
- **Needs git history in every slice:** `app/test/undo-values.test.js` (R8, `git archive 3b33b38`), `test/core_edgeneg.test.js:37` (`git show v0.4.7:…`, inside a try), `app/test/guides.test.js:233` (`git diff 510510e9 fa5fd93`, inside a try). So `fetch-depth: 0` goes on every slice. A one-commit clone would turn two of these into silent skips, not reds (inferred from the try blocks).

## 5. What could make a split run disagree with the single run

| risk | checked in the code | verdict |
|---|---|---|
| shared temp folders | the browser slots live in `os.tmpdir()/t180-browsers` (`app/test/soundrender.js:66`), capped by `T180_BROWSERS`, 4 by default. Each Chrome gets `mkdtemp` and `freePort()` (`:118`). Fixed-name temp paths: only `test/inner_run.test.js:59` (a path that must NOT exist) and `test/lookmatch.test.js:166` (parse only, nothing written) | **no risk across slices**: each matrix job is its own VM with its own temp folder. Inside a slice it is today's situation with fewer neighbours |
| ports | the 10 files that serve pages use `listen(0)` or `freePort()`. The only `listen(p)` is `test/prove_render.test.js:72`, on a `freePort()` | no fixed port |
| order | Node sorts the files and runs each in its own process (checked: probe). Files run in a different order and with different neighbours inside a slice | no file depends on another's output (above). Order matters only through **load** |
| `--test-concurrency=4` | kept per slice. The slice runs 4 files on 4 cores as today, but with different neighbours, and Chrome-heavy files no longer all crowd into one job | **this is the real difference: timing rows can flip**, in either direction. See below |
| git depth | R8 needs `fetch-depth: 0`. core_edgeneg and guides read tags and old commits inside a try | every slice needs the full checkout, or a red becomes a silent skip |
| env | `GITHUB_ACTIONS=true` in every job (`test/on_github.js`), and `NODE_OPTIONS` is set at the job level, so each slice inherits it | the same in every slice |
| a file in no slice, or in two | `shards()` assigns each file once by construction. A test should prove it (§4) | covered by the proposed test |

**The timing rows that can change verdict with their neighbours** (checked where named):
- `preview-close-reuse.test.js:43`: share ≤ 0.5; red at 0.78 on main today, green on the tag run.
- `nativefiles.test.js` heap row 3: the child's 120 s limit, 600 s on the branch.
- The page-mount waits in leftcolumn-page and markwindow-page.
- D642 (`core-extra-bank-drag-cost`), out of CI on the branch.
- A grep for elapsed-time asserts also finds `preview-lod-frame`, `core_close_best` and `core_piece`. That grep is partial: its pattern missed preview-close-reuse.
- inferred: with fewer heavy neighbours per slice these rows mostly get *greener*, which can hide a slow regression the single run would have shown. The honest fix for each is the one B and P used: a ratio inside one process, or a named runner-only rule. Not the split.

## Sources and instruments

- `gh run list --limit 15`; `gh run view 47065919966|47062434410|46881599968 --log` and `--log-failed`; `gh run view <id> --json createdAt,jobs` for 5 runs.
- `git show origin/main:scripts/test-fast.cjs`, `.github/workflows/ci.yml`. `git archive ea93c66` and `351da76` (test, app/test, scripts, .github) into scratch. `node scripts/test-fast.cjs --list` there: 360 and 357 files.
- `git diff 2406936 origin/ci-reds-l278 -- app/test/leftcolumn-page.test.js`; `git diff --stat origin/main...origin/ci-reds-l278`; `git merge-base --is-ancestor`.
- Scratch tools:
  - `tools/perfile.js` (per-file sums);
  - `tools/shardsim.js` (greedy on true times);
  - `tools/sim2.js` (greedy on the proposed weights, simulated on true times);
  - `tools/rr.js` (Node's round-robin `--test-shard`).
- Outputs: `ci/pf_main.tsv`, `pf_tag.tsv`, `pf_branch.tsv`, `ci/weights.txt`.
- Prior art read whole: `loop/packet_t180_ci_red_L278_2026-12-02.md`, `handback/p-l278-ci-B_2026-12-02.md`, `handback/p-l278-ci-P_2026-12-02.md`, `handback/l278_ci_evidence/ci0441_fails.txt`, `ci0442_fails.txt`.
- Note: the builder checkout's working tree is at 3b33b38, not main. Everything above was read from `origin/*` refs or the archived copies, and the checkout was not touched.
