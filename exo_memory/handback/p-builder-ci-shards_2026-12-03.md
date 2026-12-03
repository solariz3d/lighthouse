# Hand-back: the builder's tests on GitHub in six jobs (pane P, machine L, 2026-12-03)

Packet: `exo_memory/loop/packet_t180_ci_shards_2026-12-03.md` (librarian fa07b7c), the chair's L288 message of 11:00Z.
Report leaned on: `exo_memory/research/builder_ci_cloud_shards_2026-12-03.md` §4 (the change) and §5 (the timing rows).
Evidence: `p-builder-ci-shards_2026-12-03_evidence/` (the six slice lists, the red lists per run, the job times, the two scripts).

## §0000 The answer

Six jobs work on **time and coverage**, but the **registered red comparison fires**. The split is wrong as drawn on one count.

- **Time.** The run took 18 min 8 s from start to the last job's end; the single job on main took 64 min. The slowest job took 18 min 4 s, under 30.
  - checked: `gh run view 47092140837 --json jobs` → `evidence/jobs.tsv`.
- **Coverage.** Every file is in exactly one job.
  - checked: the six `--list --shard i/6` outputs together equal the unsharded `--list` (361 files, 0 in two).
  - checked: GitHub's test counts are 592 + 798 + 590 + 737 + 703 + 658 = 4,078, which is main's 4,071 plus the 7 new rows.
- **Reds.** The falsifier fires on **`export-isolated.test.js` row 2**: green in the single run on main, red in its slice in both attempts. Its message is `EXPORT_LOST: the export ran out of memory`. It is not one of §5's timing rows.
  - Three more rows also differ only in the split runs, each red once in two attempts:
    - export-isolated row 4b (same message);
    - `preview-speed.test.js` row 6, a speed comparison: 102.9 ms against 102.8 ms;
    - **R8**, which differs the other way: green in the split run because of the packet's `fetch-depth: 0`.
- Nothing is merged to main, and none of the 15 reds was fixed.

## §1 What was built (branch `ci-shards`, 4d9ff48, from origin/main ea93c66)

checked: `git rev-parse` on the worktree's HEAD → 4d9ff48f9579ebf51756f4c3831700dd42e2335a; `git ls-remote origin refs/heads/ci-shards` → the same.
Pushed as a new branch, not main. The local main in the builder checkout (3b33b38) was not touched.

- **`scripts/test-fast.cjs`:** `--shard i/N` and the report's 47-file `WEIGHT_S` table, verbatim; every other file counts 8 s.
  - It also has the report's greedy longest-first `shards()` and `parseShard()`.
  - An empty slice throws.
- **One addition the report did not have: `APART`.** It holds leftcolumn-page and markwindow-page; an APART file goes to the lightest slice that holds no other APART file.
  - Why: the report's weights alone put both files in slice 4.
  - checked: my first `--list --shard 4/6`, before the rule, listed both.
  - Faking markwindow-page's weight (the report's suggestion) would have mis-stated a measured time. A named rule says what it does.
  - After the rule, leftcolumn-page is in slice 4 and markwindow-page in slice 2 (checked: `evidence/s2.txt`, `s4.txt`).
- **`.github/workflows/ci.yml`:**
  - matrix `shard: [1..6]`, `fail-fast: false`, job name `fast (i/6)`;
  - `timeout-minutes: 45`;
  - `fetch-depth: 0` on the checkout. Main's ci.yml had no fetch-depth line; it came from `ci-reds-l278`, so on ea93c66 it is new, not kept.
  - The mutation job is unchanged.
- **`test/test_fast_shards.test.js`:** 7 rows, the report's list plus the APART row.
  - They were **not run on the laptop**, as ordered, so they were never seen red. inferred: before the change, `require(...).shards` is undefined, so every row would throw.
  - All 7 passed on GitHub, in slice 6. checked: the run log, `✔ 1.` to `✔ 7.`.
- **Docs:** one CHANGELOG `[Unreleased]` Changed line, the `test-fast.cjs` and `.github/` lines in `MAP.md`, and two lines in the builder's `CLAUDE.md`.
- **Grep of the 133 added lines** for lap ids, room paths, room words and long quotes: 0 hits (checked: `git diff | grep '^+'` then the pattern).

Slice weights by the table (checked: `node weigh.js <worktree>` → `evidence/weigh.out`):

| slice | files | weight s | its heavy files (≥ 200 s) |
|---|---|---|---|
| 1 | 58 | 2,428 | pick-cull 1380, sculpt-drag-model 200 |
| 2 | 62 | 2,430 | menubar-page 1230, validate-ui-incval 280 (and markwindow-page 70) |
| 3 | 62 | 2,430 | preview-async 1230, preview-close-reuse 240 |
| 4 | 63 | 2,430 | leftcolumn-page 950, core_close_best 330, core_piece 220 |
| 5 | 58 | 2,432 | sound-bands 850, edge-preview 360, finalscene_heap 290 |
| 6 | 58 | 2,432 | core_close_banks_lap 810, export_finalscene 450, close-worker 220 |

## §2 GitHub's run: minutes per job

Run 47092140837 on 4d9ff48, pushed 11:03:16Z. Attempt 2 re-ran only the two failed jobs (`gh run rerun --failed`) to get a second reading of the new reds.
checked: `gh run view 47092140837 --json jobs` (attempt 1 → `evidence/jobs.tsv`; attempt 2 → `evidence/jobs2.tsv`).

| job | attempt 1 (job, its test step) | fail | attempt 2 |
|---|---|---|---|
| 1/6 | 6 min 3 s (5 min 38 s) | 0 | — |
| 2/6 | 15 min 31 s (15 min 10 s) | 6 | 6 min 12 s, 4 fail |
| 3/6 | 10 min 21 s (10 min 0 s) | 0 | — |
| 4/6 | **18 min 4 s** (17 min 37 s) | 6 | 14 min 14 s, 7 fail |
| 5/6 | 16 min 4 s (15 min 37 s) | 0 | — |
| 6/6 | 12 min 4 s (11 min 45 s) | 0 | — |

- The slices are **not balanced in practice**. Slice 1, holding pick-cull (23 min in the single run), took 6 min, and slice 2 took 15.5 min then 6.2 min on the same code.
- inferred: the weights were measured with 4 files sharing 4 cores under the whole suite's load. With fewer heavy neighbours, the heavy files run much faster and the page files dominate instead.
- The slowest job is the leftcolumn-page slice both times. Re-weighing from this run's own per-file times would rebalance it; not done, since this lap does not ask for it.

## §3 The reds by name: the single run on main against the six jobs

Main is run 47065919966 on ea93c66: 4,071 tests, 15 fail (checked: `node reds.js main.log` → `evidence/main.reds`).
The six jobs are attempt 1 (`evidence/shard.reds`) and attempt 2 of slices 2 and 4 (`evidence/shard2.reds`). "—" means the slice was not re-run.

| row | main | split, attempt 1 | split, attempt 2 | §5 timing row? | difference |
|---|---|---|---|---|---|
| core-extra-bank-drag-cost:94 D642 | RED | RED (s2) | ok | yes | flips |
| leftcolumn rows 1, 2, 3, 5 | RED | RED (s4) | RED | yes, the mount wait | none |
| leftcolumn row 9 | RED, mount | RED, **'0s' !== '0.2s'** | RED, same | — | the same row; a different kind (below) |
| leftcolumn row 4 | ok | ok | RED, mount | yes | flips |
| leftcolumn row 6 | ok | RED, mount | ok | yes | flips |
| leftcolumn rows 7, 8, 10, 11 | RED, mount | ok | ok | yes | green in the split |
| markwindow rows 1, 2, 3 | RED | RED (s2) | RED | yes, the mount wait | none |
| preview-close-reuse:43 | RED | ok (s3) | — | yes | green in the split |
| undo-values:125 R8 | RED | ok (s4) | — | **no** | green: `fetch-depth: 0`, the packet's own line |
| **export-isolated:198 row 2** | ok | **RED** (s2) | **RED** | **no** | **red in the split, 2 of 2** |
| export-isolated:269 row 4b | ok | RED (s2) | ok | **no** | red once |
| preview-speed:146 row 6 | ok | ok (s4) | RED | no (a speed comparison) | red once |

checked: the ✔ lines of attempt 1's log for leftcolumn rows 7, 8, 10, 11, preview-close-reuse and R8 (`grep` in the run log). R8 printed `✔ R8: the released reader (builder main 3b33b38) opens an undo file …`, so it ran and was not skipped.

**The report's three new kinds of red, as this run saw them:**
1. **The mount wait on leftcolumn rows 6, 7, 8, 11.** Seen on row 6 (attempt 1) and on row 4 (attempt 2); rows 7, 8 and 11 were green both times. The same rows flip between runs.
2. **`preview-close-reuse`, a timing ratio.** Not seen: green in its slice.
3. **Leftcolumn row 9's `'0s' !== '0.2s'`.** Seen both times, the only way row 9 failed in the split. In both split runs row 9 mounted, then failed on the fade.
   - checked: the message in both attempts' logs.
   - inferred, as the report: the runner's Chrome already reports reduced motion. This is the one red here that no amount of load or waiting moves.

**Export-isolated row 2, what the code says** (checked where a line is named; the stall itself was not observed):
- The message comes from `app/export/export.js:158`, which reads `e.lost` from the runner.
- `lost` is set at only one place, `app/export/exportrunner.js:109`: the host was silent longer than `lostMs`.
- The test file's runner uses `quick = { pingMs: 20, lostMs: 400 }` (`app/test/export-isolated.test.js:187`). Its pongs come from the test process's own thread, through `setImmediate` (`:178`).
- inferred: a stall of over 400 ms on the test process's thread reads as a dead host. That is a timing bound, though §5 does not list it.
  - The 400 ms is tight against the real host's 8 s.
  - The stall could come from GC, from cloning or serialising the large job and result messages, or from the runner taking the CPU.
- Its record:
  - checked: green in main's single run (`✔ row 2` in `main.log`), and absent from the L278 lists `ci0441_fails.txt` and `ci0442_fails.txt`;
  - red 2 of 2 in slice 2, whose neighbours are menubar-page (Chrome, the heaviest page file) and markwindow-page.
- What would show the cause, for a later lap: the same slice with `lostMs` raised in that test alone, or export-isolated moved out of slice 2. Not done; this lap fixes nothing.

## §4 The registered falsifiers, scored

1. *"any file is in two jobs or in none"*: **did not fire.** checked: union = unsharded list (361, 0 doubles); GitHub's total 4,078 = 4,071 + 7.
2. *"the six jobs' reds differ from the single run's by a test that is not a timing row (the report's §5 names those rows)"*: **FIRED.**
   - export-isolated row 2, red 2 of 2;
   - export-isolated row 4b, red 1 of 2;
   - preview-speed row 6, red 1 of 2, a speed comparison but not on §5's list;
   - and, by the letter, R8 (the other way, from `fetch-depth: 0`).
   - My reading is that rows 2, 4b and the preview-speed row are load-bound rows §5 did not list (inferred, mechanism above). The falsifier was written against §5's list, so it fires as registered. Ruling it is not mine.
3. *"the slowest job takes more than 30 min"*: **did not fire.** checked: 18 min 4 s (attempt 1, slice 4).

The answer is: **six jobs work as drawn for time and coverage. They do not keep the single run's red list: the split adds export-isolated row 2, reproducibly, and adds or removes several load-bound rows from run to run.**

## §5 State left behind

- Builder: branch `ci-shards` 4d9ff48 on origin and locally. Main is untouched on both (origin/main ea93c66, local main 3b33b38). Not merged; his word.
- My worktree `C:\Consonance\t180-wt-p-shards` is removed.
- Nothing was run on the laptop but `node scripts/test-fast.cjs --list [--shard i/6]` and `node --check`. No AC was up at any command (checked: `tasklist` for acs.exe, before each builder command).
- Scratch: `scratchpad/shards/` (the two logs, 1.0 MB and 0.38 MB, kept there, not copied into the room).

## §6 Corrections

- My first slice cut put leftcolumn-page and markwindow-page together (slice 4). Caught by the light check before any commit; fixed with `APART`.
- My first slice-weight print summed every file at 8 s (a regex that missed the table). Re-done with `weigh.js`; the table in §1 is the re-done one.
- My first `gh run watch` after the re-run returned at once, on attempt 1, before attempt 2 had registered. Re-watched.
