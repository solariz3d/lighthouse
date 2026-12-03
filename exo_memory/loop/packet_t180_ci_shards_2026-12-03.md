# Packet (on L; one builder pane): the builder's tests on GitHub in six jobs

TIER: check it — seen at once: yes (GitHub's own run shows each job's verdict and time); cheap to undo: yes (a script flag and a workflow file, on a branch)

The lap id is lap-row.js's, given when the chair opens the lap. The librarian does not coin it.

**His word, 04:33** (verbatim in `briefs/lighthouse_the_room.md`): he asked whether tests can run in the cloud to take the CPU strain
off the laptop. The answer for the builder is GitHub's own machines, which already run the fast subset on every push
(`.github/workflows/ci.yml`), free for a public repository.

**What is known** (`research/builder_ci_cloud_shards_2026-12-03.md`, a reader subagent's report, read by the librarian at its five-line
answer, §3 and the section list; the pane verifies what it leans on):
- One job on a 4-core runner takes 49 to 65 min. Setup is 14 to 41 s of that. One file, `pick-cull.test.js`, takes 23 min alone.
- Split six ways by measured file times, each job is about 25 min on a slow run and 18 on a fast one. Eight or ten jobs change
  nothing, because the longest single file sets the floor.
- Main ea93c66 has 15 reds on GitHub. The fix branch `ci-reds-l278` is not in main, and its own run was cut off at 75 min: its 120 s
  page waits pass but crawl (one row took 46.5 min).

**The job, in this order:**
1. A worktree from builder `main` ea93c66, on a new branch. Apply the report's §4: `--shard i/N` in `scripts/test-fast.cjs` with its
   weight table, and a matrix of six in `ci.yml`. Keep `fetch-depth: 0`. `leftcolumn-page` and `markwindow-page` sit in different jobs.
2. **Local check, light:** the six `--list` outputs together equal the unsharded `--list`: every file once, none twice. No test run
   on the laptop. Read `tasklist` for acs.exe before any command; if the game is up, wait.
3. Push the branch, not `main`. **GitHub's run is the test.** Record each job's minutes and its reds.
4. Compare the six jobs' reds with the single run's 15 on main, by test name.
5. Hand-back: `handback/p-builder-ci-shards_2026-12-03.md`. Ring the librarian. No merge to `main`: that is his word.

**Not in this lap:** fixing the 15 reds. The hand-back lists them per job, and which of the report's three new kinds it saw. The reds
are ruled after this run shows the picture (L278's question stands for each: the code, or the runner; shown, not inferred).

**Registered before the run. The split is wrong if:**
- any file is in two jobs or in none;
- the six jobs' reds differ from the single run's by a test that is not a timing row (the report's §5 names those rows);
- the slowest job takes more than 30 min.

**Builder rules, as always:** no quote of him, no lap id, no room path and no "Seat:" line in any builder file, commit message or
test title.

## Collated 05:4x: the six jobs ran (P, `handback/p-builder-ci-shards_2026-12-03.md`, git-blob 73dc2254, 141 lines; read whole)

- **Time and coverage hold.** 18 min 8 s against the single job's 64 min; the slowest job 18 min 4 s. Every one of 361 files is
  in exactly one job; GitHub counted 4,078 tests, which is main's 4,071 and the 7 new rows. Falsifiers 1 and 3 did not fire.
- **Falsifier 2 FIRED, as registered.** `export-isolated.test.js` row 2 is green in the single run on main and red in its slice in
  2 of 2 attempts, with `EXPORT_LOST: the export ran out of memory`. It is not on the report's §5 list. Row 4b (the same message)
  and `preview-speed` row 6 (102.9 ms against 102.8 ms) were each red once in two.
  - P's reading of the code, not observed: the test's own runner calls the host lost after 400 ms of silence (`lostMs: 400`,
    against the real host's 8 s), and its pongs come from the test process's own thread. A stall there over 400 ms reads as a
    dead host. In the split it shares a job with the heaviest Chrome page file (menubar-page) and markwindow-page.
- **Found beside it:** R8 (`undo-values:125`), one of main's 15 reds, is green with `fetch-depth: 0`. That line is on
  `ci-reds-l278`, whose merge is still his word. Leftcolumn row 9 fails on `'0s' !== '0.2s'` in both split runs: inferred by P and
  the report, the runner's Chrome reports reduced motion; no waiting moves it.
- Branch `ci-shards` 4d9ff48 is on origin. Main is untouched. Nothing merged.

## Ruled 05:4x: the split is not accepted as drawn; one check on the branch decides whether row 2 is the slice's load

TIER: check it — seen at once: no (GitHub's run, about 18 min); cheap to undo: yes (a branch, nothing merged)

- **The registered line fired, so the split as drawn is not accepted.** P's reading (a 400 ms bound met under load) is a
  mechanism, not a finding. One run tells it apart from a real fault.
- **P, on `ci-shards`, one change:** `export-isolated.test.js` goes to a slice that holds none of the Chrome page files
  (menubar-page, markwindow-page, leftcolumn-page), by the same `APART` rule or a second named one. Nothing else moves that the
  rule does not force. No weights are re-measured in this push. The `--list` check shows where each named file sits, before the
  push. Then GitHub's run, and a re-run of that one slice for a second reading.
- **Registered before it, the librarian's:** with no page file in its job, export-isolated rows 2 and 4b are green in 2 of 2
  attempts. **If row 2 is red in either, the slice's load is not the cause,** the split stays unaccepted, and the next read is the
  test and its runner (what else the split changes for that file: its neighbours' order, a shared temp folder, memory).
- **If it holds:** the split is accepted for a merge decision with three rows named as load-bound beside §5's list
  (export-isolated rows 2 and 4b, preview-speed row 6). The 400 ms bound in that test is then a separate question for a reader:
  whether the test can keep its meaning with a bound a loaded runner can meet. No test is changed in this lap.
- **Not in it:** the merge of `ci-shards` or `ci-reds-l278` (his word); the 15 reds; re-weighing the slices (after the red list is
  stable); leftcolumn row 9.
- Standing: nothing heavy on the laptop while AC, Content Manager or his app runs; the `tasklist` check gates each builder command
  in the same command; no lap id, room path or quote of him in the builder.
