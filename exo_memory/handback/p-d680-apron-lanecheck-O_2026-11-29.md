# Hand-back: D680, the preview's pit-lane check reported on the HUD and run only when the lane's inputs change (pane O, D, 2026-11-29)

**Order:** the chair, sent 15:55:45Z. It amends my edge job on the merge branch `d680-apron-merge-c` at 2269b4d (C's hand-back
`exo_memory/handback/p-d680-apron-merge-C_2026-11-29.md` §4). The librarian's ruling:
1. The worker REPORTS the lane's reds on the HUD ("pit lane: N problems the export would refuse"). It does not hide the apron.
2. The worker runs the lane check only when the lane's inputs change. Key it exactly, red first, with a mutant for a stale key.
3. Time t02 and ELYSIUM, for one edit away from the lane and one at it.

Tier: prove it. "The lane's inputs cannot be keyed exactly" is a result I may return.

My worktree: `C:/consonance-scratch/o-d680-lane/wt`, branch `d680-lanecheck-o` from 2269b4d, pushed onto `d680-apron-merge-c`.

## 1. Registration, before any code (16:2xZ)

### 1.1 What the lane check reads (by reading, at 2269b4d)

`laneForExport(mainPath, mainSegments, mainMesh, pitLane)` (`src/export/pitlane.js:21-47`) returns the lane, its mesh with the infill,
its reds and info. It reads:
- **The lane's fields:** `pitLane`, all of it.
- **The s of every piece:** the anchors, `starts` and `segStarts` read every segment's id and length and `path.samples[0].s`
  (`src/geom/pitlane.js:73-79`).
- **The road along the lane, by s:**
  - `buildPitLane` reads the path's samples and the segments between leave and rejoin, plus the sample bracketing each end;
  - `infill` reads samples and mesh cells within 4 m of the lane's ends;
  - `spanGaps` reads samples and mesh cells within **10 m** (`src/export/pitlane.js:105-145`).
- **The road anywhere near the lane, by place:**
  - `laneCheck` (`src/geom/pitlane.js:159-191`) tests every lane triangle against every road triangle whose box meets its own;
  - it tests every lane vertex's normal segment, **2 m** each way (`stackedM`), against the road;
  - each road triangle carries its s from the self-check's soup (`src/geom/bvh.js:64-78`: a cell's `rowS`, or a seam's s);
  - such a triangle can be far away in s: a bridge over the lane.

Measured (`C:/…/scratchpad/d680/lanetry.js`, the crossing of `test/stacked_not_red.test.js` with a 400 m lead and a lane from 150 to 380 m):
- only the far pass rolled 0.15 rad (`over`, from s 517.8 m, outside the lane's 10 m window), and the lane's reds go **2 → 18**, now
  including self-intersection;
- so a key by s alone would be stale. The key needs both parts.

### 1.2 The design

- **`app/preview/edgejob.js` gets `createLaneCache()`.** `runJob({ doc }, { laneCache })` takes the lane from the cache when the inputs
  are equal. Otherwise it runs `laneForExport` with the check ON and stores the result.
  - The worker holds one cache. A test makes its own.
  - **Never `selfCheck: false`:** on a hit nothing runs again. Every lane drawn and every red reported came from a run of the check on
    inputs equal to the present ones. The guard `export-selfcheck.test.js` stays as it is.
- **The key, compared exactly** (stored copies compared element by element, no hash, so no collision):
  - (a) the lane's fields;
  - (b) `path.samples[0].s`, and every segment's id and length;
  - (c) the window, the stored lane's [leave − 10 m, rejoin + 10 m]. Its bounds are valid only after (a) and (b) are equal (same
    anchors, same starts, same s). Within it:
    - the path's samples there, one more at each end;
    - the segments overlapping it, whole;
    - the road mesh's cells overlapping it: cell record, matrix, positions, normals, uvs, indices, and the soup's s.
  - (d) the region: every road cell whose box meets the stored lane mesh's box grown by 2 m. It carries the same data as (c).
    - The lane mesh is unchanged when (a)-(c) are equal, so its box is too.
    - The region is a superset of what `laneCheck` can reach: it costs misses, never staleness.
- **The job's result gains `lane: { red: n, kept: bool }`**, or null without a lane.
  - `edgelayer.js` `state()` gains `laneRed`.
  - The HUD shows " · pit lane: N problems the export would refuse" when N > 0, and the apron stays drawn.

### 1.3 The rows, red first

In `app/test/edge-preview.test.js`, unless named otherwise:
1. **Kept:** level-end banked at s 2000 (away from its lane, 100-900 m). The second job keeps the lane (`kept: true`), and its edge equals a
   fresh job's to 0 m.
2. **Re-run at the lane:** level-end banked at s 500 (inside the lane). Not kept, and equal to fresh.
3. **Re-run on a lane field:** `offsetM` changed. Not kept.
4. **The region:** the crossing above, at the lane function's level. Cached at roll 0, then roll 0.15. Not kept, reds 18, equal to a fresh
   `laneForExport`.
5. **Soundness:** over a sequence of edits (bank away, bank at the lane, a lane field, back again), every result equals a fresh
   `laneForExport` in red count and the lane mesh's positions.
6. **The HUD:** a lane with reds shows the line, and the apron is drawn. With no reds, no line.

Mutants, each a stale or useless key, in `app/test/edge-preview_mutation.test.js`:
- (d) dropped;
- the window's cells dropped;
- the segment lengths dropped;
- the lane fields dropped;
- the window cut from 10 m to 4 m;
- the cache never kept;
- the HUD line dropped;
- the reds not counted.

### 1.4 Predictions

- **P1:** the key costs under 300 ms a job on t02 and ELYSIUM.
- **P2:** an edit away from the lane (a bank in mid-lap) keeps the lane. Its job is back to the check-off time, C's 14.2-16.0 s,
  ± 0.5 s.
- **P3:** an edit at the lane re-runs, at C's check-on time, 18.0-19.9 s, ± 0.5 s plus P1's key cost.
- **P4:** the kept results equal the fresh ones exactly (row 5; on his tracks, the edge equal to 0 m).

### 1.5 The outcomes I would not want, in the words that would make them true

- **U1:** "the kept lane is not the lane the check would give": any difference in row 5, or on t02/ELYSIUM, a kept edge that is not equal
  to a fresh one.
- **U2:** "the key misses on an edit away from the lane on his tracks", so nothing is saved.
  - Possible cause: a closed lap's path moving the lane's window on every edit.
  - Then I report it, with which input changed.
- **U3:** "the key costs more than it saves".
- **Falsifier:** a bank edit in mid-lap on t02 or ELYSIUM that does not keep the lane.

## 2. Results

### 2.1 What was built (t180, `d680-lanecheck-o` from 2269b4d)

- `app/preview/edgejob.js`:
  - `createLaneCache()`, `laneOf(cache, path, segments, mesh, pitLane)` and the key `laneInputs`;
  - `runJob({ doc }, { laneCache })` returns `lane: { red, kept }`.
  - `laneForExport` still runs with its self-check ON. There is no `selfCheck` flag anywhere: on a hit nothing runs.
- `app/preview/edgeworker.js` holds one cache.
  - The runner terminates the worker only on cancel or dispose, and the layer asks for one job at a time and never cancels it. So the cache
    lives across edits.
  - A fresh worker starts empty: one check, never a stale lane.
- `app/preview/edgelayer.js` `state().laneRed`. `app/preview/preview.js` HUD: ` · pit lane: N problems the export would refuse` when N > 0.
  - The apron is drawn all the same.
- `MAP.md` (the edge's line) and `CHANGELOG.md`.

### 2.2 The rows, red first

checked: `node --test --test-name-pattern "lane check" app/test/edge-preview.test.js`, before any code → 6 of 6 red:
- 5 fail with `J.createLaneCache is not a function`;
- the HUD row fails with `laneRed` `undefined`.

After the code → 6 of 6 green.

The rows as they stand: 7, all on the real job or `laneOf`, none faked.
- **Kept:** banked at s 2000.
- **Run again:**
  - banked at s 500;
  - the lane moved onto the road (`offsetM` 12 → 0), which gives real reds;
  - the far pass of the crossing rolled onto the lane (by place), with reds 2 → 18;
  - a piece renamed to the lane's word (added after the mutants, §2.3).
- **Soundness:** eight edits, each result equal to a fresh `laneForExport` in its reds (reason and detail) and its lane mesh's positions.
  Kept exactly at `[false, true, false, false, false, true, false, true]`.
- **The HUD:** with the lane's real reds, and with none.

checked: `heavy-run … node --test app/test/edge-preview.test.js app/test/preview.test.js app/test/preview-lod.test.js app/test/export-selfcheck.test.js`
→ tests 117, pass 117, fail 0 (`scratchpad/d680/lane-touched-2.tap`).
- The guard `export-selfcheck.test.js`: 2 of 2, unchanged.

### 2.3 Mutants, and the stale lane the first rows missed

checked: `heavy-run … node --test app/test/edge-preview_mutation.test.js`.

**Run 1** (`lane-mut.tap`): 34 tests, 31 pass, 3 fail. The fails were the three I had registered as "run to see":
- L9 (the key without the piece ids, lengths and first s);
- L10 (without the window's cells by s);
- L11 (a 4 m window).

**L9 was a real stale lane, not an equivalent.**
- `anchorS` (`src/geom/pitlane.js`) takes the FIRST piece with the lane's word. Rename a piece far before the lane to that word and the lane
  jumps to it.
- Meanwhile every sample, every segment in the window and every cell in the region is unchanged. Only the ids in part (b) of the key see it.
- A new row ("a piece far before the lane renamed to the lane's word") was written. Run by hand under L9 it fails with `kept: true`: a
  stale lane at 450 m where a fresh check puts it at 50 m.
- The key as built already held the ids. The rows did not test them until then.

**L10 and L11 are EQUIVALENT by reading,** and were removed as E1 was, with the reason beside them in the harness.
- L10: the window's cells are built from its samples and segments, which the key compares.
- L11: the lane's reds are kept to within 2 m of the lane (`spanGaps`), each gap takes its nearest station's s, and the ray reaches 1 m
  (`limits.js` `downforceRay.aheadM`). So road read 4-10 m out cannot change a kept result.
- Empirically, the soundness row stayed exact under both.
- The key keeps both parts anyway: they match what the code reads, and over-keying costs a miss, never a stale lane.

**Run 2** (`lane-mut-2.tap`): tests 32, pass 32, fail 0.
- The lane mutants: applied 9 / caught 9 / NOT APPLIED 0 (L1-L9).
- The harness's other 21: applied 21 / caught 21 / NOT APPLIED 0.
- CONTROL and the crash stand-in pass.

**Correction:** in run 1, an edit to `edgejob.js`'s header comment landed while the harness was copying trees. It changed comments only, no
anchor. Run 2 is on the finished files.

### 2.4 The other harnesses that name the touched files

checked: through heavy-run, before the stop (`scratchpad/d680/lane-<name>.tap`). All passed:

| harness | tests | pass | fail |
|---|---|---|---|
| `app/test/mutation.test.js` | 114 | 114 | 0 |
| `theme-mutation` | 51 | 51 | 0 |
| `core-mutation` | 70 | 70 | 0 |
| `core-xsec-mutation` | 35 | 35 | 0 |
| `core_cup_mutation` | 50 | 50 | 0 |

## 3. STOPPED here (the chair's pause, 16:29Z; his word at 10:28: "i think it is chill to pause all work for today")

- **Pushed:** t180 `d680-apron-merge-c` at **398f130**, a WIP commit, fast-forward from 2269b4d.
  - checked: `git ls-remote origin d680-apron-merge-c` → `398f13076fce`.
  - push-gate `allow`; privacyScan `{"ok":true,"found":[]}`; keyscan of the 189 added lines `{}` (its control found every key term).
- **Nothing running.**
  - I stopped my chain (task `buudd5fyp`) while it was queued for the first timing run.
  - checked: `heavy-run.js --status` → no exclusive hold, both slots free.
  - checked: no node process of mine (`o-d680-lane`, `lanetime`, `t180-edge-mut`) in the process list.
- **Not done:**
  1. **The timing (ruling 3), so P1-P3 and the falsifier are UNSCORED.** The script is ready, local and uncommitted:
     `scratchpad/d680/lanetime.js <tree> <name> <track>`. It runs one bank edit in mid-lap (away from the lane) and one at the lane's
     middle, a cached job against a fresh one, and checks the edge is equal.
     Next step: run it on t02 (`G:/consonance-scratch/o-d680/his/t02.t180track`) and ELYSIUM (`test/fixtures/elysium-2026-10-22.t180track`)
     through heavy-run at BelowNormal.
  2. P4 on his tracks (the kept edge equal to a fresh one) rides on the same script.
  3. The CHANGELOG line says "not yet timed". It needs the measured figures once (1) has run.
- **Worktree:** `C:/consonance-scratch/o-d680-lane/wt`, branch `d680-lanecheck-o` = 398f130, clean.

## 4. Resumed (the chair, 2026-11-30 07:13Z; his word 01:09, "track builder work"): the timing, scored

**The t02 copy.** checked: `cp G:/…/his/t02.t180track C:/consonance-scratch/o-d680/his/` then `cmp` → equal.
- The run read the C: copy. Nothing was written to G:, and the G: copy is untouched.

**The run.** checked: `heavy-run --priority belownormal … node --max-old-space-size=8192 scratchpad/d680/lanetime.js <tree at 398f130>
<name> <track>`. Exit 0 on both; heavy-run capped it to 8 of 16 CPUs. Output: `scratchpad/d680/lanetime-{t02,elysium}.out` (summary
numbers only). Each track had:
- one job to fill the cache;
- the key timed on a hit;
- a bank sculpt (`phi`, r 40 m, δ 0.15) half a lap from the lane's middle ("away");
- the same at the lane's middle ("at").

Each edit is a cached job, then a fresh job with no cache, compared chunk by chunk (every position and index exactly) and in the red count.

| | t02 | ELYSIUM |
|---|---|---|
| closed, lap, lane length | yes, 25,046 m, 800 m | yes, 27,592 m, 800 m |
| lane reds | 0 | 0 |
| first job (check runs) | 20,103 ms | 24,038 ms |
| key on a hit | 36 ms | 41 ms |
| away: kept / cached ms / fresh ms / saved | true / 16,125 / 20,787 / 4,662 | true / 19,114 / 25,873 / 6,759 |
| at: kept / cached ms / fresh ms / saved | false / 22,737 / 23,491 / 754 | false / 25,470 / 24,531 / −939 |
| every cached result equal to fresh | true, true | true, true |

**Scored against §1.4.**

- **P1, the key under 300 ms:** HELD.
  - 36 and 41 ms on a hit.
  - A miss builds it twice, once to compare and once to store. inferred: about 80 ms; not timed separately.
- **P2, an away edit keeps the lane: HELD** on both. **P2's time: MISSED as written.**
  - I predicted C's check-off times from another run: 14.2-14.6 s on t02 and 15.6-16.0 s on ELYSIUM, ± 0.5.
  - Measured 16.1 s and 19.1 s.
  - The whole run was slower: its own fresh jobs took 20.8 and 25.9 s, where C's check-on took 18.0-19.1 and 19.7-19.9.
  - Against this run's own fresh jobs, the kept lane saved 4.7 s and 6.8 s. C's measured check cost was +4.2 and +4.0 s.
  - The cross-run baseline was the error in the prediction, not the cache. A within-run comparison is the one to quote.
- **P3, an edit at the lane re-runs: HELD** on both. **P3's time: MISSED as written**, for the same reason (22.7 and 25.5 s against
  18.0-19.9).
  - Within the run, the re-run cost what a fresh job cost: −0.8 s and +0.9 s.
  - That ±1 s is this run's noise, by inference from these two pairs alone, not measured separately. Both savings above exceed it.
- **P4, the kept edge equals a fresh one on his tracks: HELD** on all four comparisons, exactly.
- **The falsifier** ("a bank edit in mid-lap on t02 or ELYSIUM that does not keep the lane"): **did not fire.**
- **U1:** not seen. **U2:** not seen; the closed lap did not move the window on a bank edit. **U3:** not seen (about 40 ms against 4.7-6.8 s
  saved).

**Limits, named:**
- One run each (n = 1).
- Bank edits only. A mid-lap edit that moves the road (heading or pitch) changes the s or the position of everything after it. On a closed
  lap that may reach the lane. Not tested. inferred: it misses, which costs time, not correctness.
- Both lanes had 0 reds, so the HUD line was not seen on his tracks. Its rows use the level-end lane laid on the road (1611 reds).

**Corrections:** P2's and P3's times were predicted against another seat's run on another occasion. They should have been stated as savings
within one run.

**CHANGELOG:** "not yet timed" was replaced with the measured figures. t180 `d680-apron-merge-c` is at **1520a7d**.
- checked: `git ls-remote origin d680-apron-merge-c` → `1520a7de`.
- push-gate `allow`; privacyScan `{"ok":true,"found":[]}`; keyscan of the added lines `{}`.

Nothing of mine is running: the background chain exited 0.
