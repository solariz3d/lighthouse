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
