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

## 5. Role 4 (the chair, 2026-11-30 09:03Z; the librarian's ruling at c6fb54c9, "Ruling on role 3"): BLOCKED before the mutants, on a stopped run

**State.** Items 1-4 are built and committed locally on t180 `d680-lanecheck-o` at **f1f4936**, which is not pushed.
- checked: `git -C C:/consonance-scratch/o-d680-lane/wt log -1 --format=%h` → `f1f4936`; `git status --short` → clean.
- The remote branch `d680-apron-merge-c` is still at 1520a7d; this lap has not pushed to it.
- **What blocks it:** the prove-it mutant runs for items 1 and 2 have not completed.
  - Claude Code stopped my background heavy-run chain because the machine ran critically low on memory while the session was idle.
  - Its notice says not to start the run again unless asked. I am waiting for the keeper's or the chair's word to restart it.
  - checked: the chain's output → the touched-tests run exited 0, then `[killed]` during `edge-preview_mutation`, whose tap holds 107 bytes.
  - After the stop, no node process of mine was running, and 47.9 GB was free (Win32_OperatingSystem).
  - heavy-run showed slot 1 as "a stale lock, dead: c88002b1 … edge-preview_mutation", which the next runner takes over.
- The base is the chair's 1520a7d. I worked in my own worktree `C:/consonance-scratch/o-d680-lane/wt` (branch `d680-lanecheck-o`), not in `t180-fresh`.

### 5.1 Item 1: the preview's underside is the page's Export's

**What was built.**
- `src/export/edgelay.js` `edgeScene(mesh, segs, o, lane, road)` lays the edge on the road it is given.
- `app/preview/edgejob.js` `runJob({ doc, textures })` dresses the road with `withTextureSet` first, as `fromwords.js` buildFromSegments does.
- The set travels packed as the export's own process gets it. `app/export/exportjob.js` `packSet` and `unpackSet` are now exported, and `edgerunner.js` `packTextures(set, doc)` packs the slots of every piece. On every fixture I checked, road segment ids equal piece ids.
- The route is index.js → runner → worker → job.
- `edgelayer.js` `setTextures(set)` stores the set. An edge is held by (document, dress), where dress is the set's materials plus each piece's slots. Another set asks again, and the shown edge stays drawn as stale meanwhile.
- `preview.js` `setTextureSet` passes the set whatever surface is drawn.

**Red first.**
- Row 1 with the page's set (`createCoreTextures`, asphalt by default, the set `app/index.html` passes to Export and Test export) ran on 1520a7d's code: **6 of 6 red**, all at `UNDERSKIN_|t180b_underskin #0: the same vertices`.
  - checked: `scratchpad/d680/r4-row1-red.tap`.
  - Exported against previewed position lengths: 2907/23247, 3123/28539, 2835/21483, 3267/32067, 5631/26058, 37080/45228.
- After the fix: **7 of 7 green.** That includes a new case, F1 with a solid surface and no set.

**The cost, as asked** (the ruling: "If the job then costs much more, say so with the figure").
- checked: `heavy-run --priority belownormal … node --max-old-space-size=8192 scratchpad/d680/r4time.js <wt> <name> <track>`, exit 0; output `scratchpad/d680/r4time-{t02,elysium}.out`.
- t02 was read from the C: copy, and nothing was written to G:.
- Each track ran four jobs in turn: dressed, undressed, dressed, undressed.

| | t02 (25.0 km) | ELYSIUM (27.6 km) |
|---|---|---|
| job, dressed (two runs) | 22,599 / 22,753 ms, mean 22,676 | 25,874 / 28,263 ms, mean 27,069 |
| job, undressed | 22,182 / 22,194 ms, mean 22,188 | 27,741 / 24,617 ms, mean 26,179 |
| underside triangles, dressed / undressed | 558,324 / 969,830 | 585,434 / 1,081,564 |
| building the set (done on the page anyway) | 615 ms | 625 ms |
| the packed set's texture bytes | 5,592,532 | 5,592,532 |

- **The job costs +2.2% on t02 and +3.4% on ELYSIUM.**
  - ELYSIUM's undressed pair spans 3.1 s, which is wider than the difference between dressed and undressed.
  - That is not "much more", so **I kept the first form (the job gets the set)** and did not propose the other.
- The drawn underside is 411,506 triangles smaller on t02 (969,830 − 558,324), which matches the ruling's "about 411,500". On ELYSIUM it is 496,130 smaller.
- **Not measured:** the structured clone of the 5.6 MB of images at each `postMessage`.
  - inferred: the job reads only the materials and the slots, so the images could be left out of the pack. That would be a later change, not this one.

### 5.2 Item 2: the HUD never counts another lap's lane

**Which way I went: no new state.**
- `edgelayer.js` `update(doc, track, { brush })` asks for nothing while the shell's brush drag is open. `preview.js` passes `!!st.brush`, which the shell already holds.
- `state().laneRed` is the shown edge's count only while that edge is `current`, and null while it is stale.
- I did not use `track.drag`: `trackmodel.dragFrame` can return null or 'same', so it does not say that a brush is open.

**Red first** (`scratchpad/d680/r4-rows-red.tap`): **5 of 5 new rows red**, each for its own reason.
- the runner sent no textures;
- `L.setTextures is not a function`;
- B's replay as a row asked for the open lap;
- laneRed was 3 while stale;
- the preview asked for the dragged document.

B's replay as a row:
- The rows use F1 with a lane on p5 (30-270 m) and a Climb at s0 745, r 80, k 8e-3. The order allowed a fixture that reproduces it.
- That gives 3 reds before the drag, 4 on the open lap, and 3 once re-closed (`scratchpad/d680/openred2.js`).
- t02 itself has 0 lane reds, so it cannot show the count.

**The replay on t02 itself, through the real layer** (`r4time.js … t02replay … replay 12500`, exit 0): a Climb at s0 12,500 m, r 80, 5e-4.

| what | result |
|---|---|
| jobs asked | `["unedited", "closed"]`, none for the open lap |
| the re-closed lap's job | `kept: true`, 16,190 ms (the first job took 20,482 ms) |
| counts while building | only null |
| after | `current`, laneRed 0 |

- So on his lap, the open lap's job no longer costs the re-closed lap its kept lane.
- On F1 the re-close changes p6, which sits beside the lane, so the key misses correctly there (`replayf1.js`: kept false for s0 745/600/400). That is why the kept-lane case is shown on t02.

### 5.3 Items 3 and 4 (just do it)

- The HUD appends `· building the apron…` while `edgeLayer.state().building`.
- On an open track the lane line reads `pit lane: N problems a Test export would list as warnings`. A closed lap's still says `the export would refuse`.
- No new test for item 3. Item 4 is covered by the amended HUD row (below).

### 5.4 A fault of my own, found before commit: the page dropped the set

- `app/preview/index.js:70` wrapped the runner as `(d) => edgeRunner.run(d)`. On the real page the set therefore never reached the worker, while every edge row passed, because each row hands the preview its own `edgeRun`.
- I added **row 18d** to `app/test/core-pieces-ui.test.js` (the only test that mounts the real `index.js`). It uses a fake Worker on the page. The mount asks undressed; the page announces the set; the first job answers; the second ask must carry the set.
- checked: it is **red** with the old line restored ("the set reaches the edge's worker", actual null) and **green** with `(d, set) => edgeRunner.run(d, set)`. That swap is one hand-made mutant: applied 1 / caught 1 / NOT APPLIED 0.
- On the way, the row's first form failed with `RangeError: Array buffer allocation failed`. Its `deepEqual` diffed the 5.6 MB pack against null. It now asserts that the set is present first, then compares materials, slots and image names and sizes.

### 5.5 Tests

**Amended by name, with a comment at each:**
- Row 5's runner message is now `{ id, doc, textures: null }`.
- The HUD row: level-end is an OPEN track, so it now expects the Test-export wording. A closed case was added (F1 with its lane, 3 reds), which expects "the export would refuse".

**Runs:**
- checked: `node --test app/test/edge-preview.test.js` → **32 / 32 pass**.
- checked: `node --test app/test/core-pieces-ui.test.js` → **68 / 68 pass**.
- checked: heavy-run, the 25 test files that require a touched file (`scratchpad/d680/r4-touched.tap`, taken before row 18d and the index.js fix) → **405 / 405 pass**.

**Mutants: NOT RUN.**
- `app/test/edge-preview_mutation.test.js` now holds 42 mutants.
- **E4, E12, E16, E19 and L8 were re-anchored by name.** Their lines were rewritten by this change; each makes the same edit.
- 12 were added:
  - T1-T8 for the set: the job ignores it; the runner sends none; the pack has no slots; the layer asks without it; the layer holds an edge by document alone; setTextures doesn't re-ask; the preview never passes it; another set is drawn as current.
  - H1-H4 for the HUD: the open lap is asked for; a stale count is shown; the brush flag is dropped; an open track's line says "refuse".
- checked: every anchor occurs exactly once (`scratchpad/d680/anch.js` → 42, no ANCHOR line).
- Still owed:
  - this harness whole;
  - `export-isolated-mutation` (names exportjob.js);
  - `core_apron_tunable_mutation` (edgelay.js);
  - `theme-mutation`, `core_cup_mutation`, `core-mutation` and `core-xsec-mutation` (preview.js).
- I will report them as `applied N / caught N / NOT APPLIED N`.

### 5.6 Not built, as ordered

These go to him in plain words:
- the lane count beside the checker's "0 red";
- Slope above 25.4° giving up the wheel catch.

### 5.7 Corrections

- `index.js` dropped the set (§5.4), and I found it myself before commit.
- My first big edit, a bash heredoc, failed on quoting and applied nothing. Edits since go through script files.
- The first CHANGELOG draft carried B's "27 reds" and an "about 5 s" I had not re-derived. Both were taken out before commit.
- The runner row first left an unhandled cancelled promise (a second `run` cancelled the first). Each send now has its own runner.

**Remaining once the restart is given:** the mutant runs above, through heavy-run at BelowNormal. Then push-gate, privacyScan and the keyscan, the push of f1f4936 to `d680-apron-merge-c`, and this section completed with the counts.

### 5.8 The restart (the chair, 10:31Z; the librarian 04:31, fe84b2ea): STOPPED UNDER 8 GB in edge-preview_mutation, its CONTROL

checked: `scratchpad/d680/r4guard.js` (one harness at a time through heavy-run at BelowNormal, os.freemem every 10 s, taskkill /T on my own child under 8 GB). The memory log, whole:

```
2026-11-30T10:32:13.433Z start app/test/edge-preview_mutation.test.js, free 49.1 GB of 61.4 GB
2026-11-30T10:32:23.444Z free 48.4 GB
2026-11-30T10:32:33.457Z free 48.3 GB
2026-11-30T10:32:43.461Z free 48.2 GB
2026-11-30T10:32:53.461Z free 48.2 GB
2026-11-30T10:33:03.474Z free 48.1 GB
2026-11-30T10:33:13.475Z free 48.8 GB
2026-11-30T10:33:23.486Z free 48.9 GB
2026-11-30T10:33:33.499Z free 48.4 GB
2026-11-30T10:33:43.515Z free 48.7 GB
2026-11-30T10:33:53.523Z free 48.3 GB
2026-11-30T10:34:03.532Z free 48.5 GB
2026-11-30T10:34:13.536Z free 48.7 GB
2026-11-30T10:34:23.546Z free 37.7 GB
2026-11-30T10:34:33.557Z free 18.3 GB
2026-11-30T10:34:43.558Z free 2.9 GB
2026-11-30T10:34:43.559Z UNDER 8 GB: stopping edge-preview_mutation (taskkill /T on my child 6232)
2026-11-30T10:34:43.646Z edge-preview_mutation: exit 1, tests null, pass null, fail null, min free 2.9 GB, STOPPED UNDER 8 GB (2.9 GB)
```

- **Where:** the tap holds only `TAP version 13`, so no test had finished. The harness's first test is `CONTROL: the whole of edge-preview.test.js passes on an unmutated copy` (edge-preview_mutation.test.js:99), so the drop came inside that inner run (`node --max-old-space-size=4096 --test app/test/edge-preview.test.js` in a temp copy). The 09:29Z kill (§5) came at the same harness's start.
- **What it is not:** the V8 heap is capped at 4 GB in the inner run, so 45 GB in 30 s is memory outside the heap: ArrayBuffers. inferred: something in the file, run in that copy, allocates buffers without bound. The row-18d failure (§5.4) was the same class: a `deepEqual` diff of the 5.6 MB pack, which failed to allocate. Not yet found; I have not run anything since the stop.
- **My own direct runs** of the same file (32 / 32, about 60 s) were never measured for memory, so they do not rule this out.
- After the stop: 49.1 GB free; heavy-run slot 1 free. Nothing of mine is running. No other harness was started; f1f4936 is still not pushed.
- **What I would do next, if given the word:** run `edge-preview.test.js` alone, row by row (`--test-name-pattern` per row), under the same 8 GB guard with a 10 s log, to find the row; fix it red-first if it is a real fault; then the harnesses as ordered.

### 5.9 The cause (the chair, 10:36Z; the librarian 04:36, 82a2cab3): four assertions of my own rows, not the copy

**Step 0: the real tree against the copy, both flat.** All three runs were guarded, through heavy-run at BelowNormal, with a 10 s log in `scratchpad/d680/g-*.log`.

| run | result | min free | time |
|---|---|---|---|
| `edge-preview.test.js` whole in the real worktree (`g-step0-real.log`) | 32 / 32 | 48.4 GB | about 52 s |
| the same in a copy built exactly as `tree()` builds it (`copytree.js`; the copy's `app/test` holds 1 file; the page's set builds in it, 529 ms, one 5,592,532-byte image) (`g-step0-copy.log`) | 32 / 32 | 48.2 GB | |
| the harness's exact inner spawn on that copy: `runTests(dir)` verbatim, spec to stdout and a TAP copy through `spawnSync` (`r4inner.js`, `g-step0-inner.log`) | 32 / 32, status 0 | 48.3 GB | 51,854 ms |

- So nothing the rows read is missing from the copy, and the CONTROL is not the cause. The chair's first branch ("something the new rows read is missing from the copy") is **refuted**.
- My §5.8 placement "inside the CONTROL" was **wrong**. I took it from the empty outer TAP, but that TAP held no line even after the CONTROL must have finished.

**Then mutant by mutant, each alone** (the harness narrowed with `--test-name-pattern "^mutant <id> "`; the guard sampling every 2 s, stricter than ordered, because the first drop went 18.3 → 2.9 GB inside one 10 s tick):
- E1 to T1 (29 mutants): every one caught, min free 48.2-48.9 GB.
- **T2: stopped under 8 GB.** Free memory went 48.6 → 7.1 GB in 24 s, about 1.9 GB/s, with no row reported (`g-m-T2.log`).
- To have each assertion red before its fix, T4, T6 and T7 were also run alone:
  - **T4** stopped under 8 GB (7.5 GB);
  - **T7** stopped under 8 GB (4.9 GB);
  - **T6** was caught, but went down to 9.2 GB.

**The cause, and why it grew instead of failing loudly.**
- Four assertions in rows I wrote this lap compared a texture set, or its pack, WHOLE: `edge-preview.test.js` row 5 (`made[0].sent` against the pack), and row 3's `runs` twice, and row 4's `asked`.
- A set carries one 5.6 MB DDS image. When the fault each row guards appears (exactly what T2, T4, T6 and T7 make), the `deepEqual` fails and its message renders the image element by element.
- inferred: node's assert diff and inspect over a 5.6-million-element array. Not profiled, and which process held the memory was not measured.
- The `--max-old-space-size=4096` cap on the inner run did not stop it. inferred: the growth was outside that heap, or in a process the cap does not cover.
- Row 18d hit the same class on a smaller scale as `RangeError: Array buffer allocation failed` (§5.4). I fixed that row and did not look for the same pattern in the others. **That is my miss.**
- In the 10:32 whole-harness run, T2 is the 31st test. After a CONTROL of about 52 s and mutants of about 3-5 s each, that places it at about two minutes, where the drop began.

**The fix, red first** (t180 `57d355c` on `d680-lanecheck-o`, local).
- A set is compared by identity (`named`).
- A pack is compared by its small fields, with each image's `dds` shown as its byte count, and the images compared byte for byte apart (`assertSamePack`).
- The comment at the helpers names the mutants and the figures.
- Red: T2, T4 and T7 under the guard, each stopped under 8 GB; T6 dipped to 9.2 GB.
- Green: **T2, T4, T6 and T7 each caught (1 of 1 run tests failed), min free 48.7 GB.**
- `edge-preview.test.js` whole: **32 / 32**.

**Left as it is, and why.**
- The harnesses' inner runs (`test/inner_run.js`, shared by every harness) put no memory bound on a child.
- A bound there would turn this class into a loud failure for every harness. It is shared code, outside this packet's files, so I propose it rather than build it.

**Not yet run under the fixed rows:** T3, T5, T8, H1-H4 and L9, alone. They run with the whole harness next, under the same guard.

### 5.10 The harnesses, counted; pushed (role 4 complete)

checked: `scratchpad/d680/r4guard.js` ran each harness through heavy-run at BelowNormal, ONE AT A TIME on `57d355c`, sampling free memory every 2 s (log `scratchpad/d680/r4-mem-<harness>.log`, TAP `r4-<harness>.tap`). No run came near the floor: the lowest free memory over all seven was 47.5 GB.

A mutant row passes only when its edit applied (the anchor occurs exactly once) and a named row failed. So for each harness, applied = caught = the passing mutant rows, and the control and stand-in rows are counted apart.

| harness (the touched file it names) | tests | pass | controls and stand-ins | mutants: applied / caught / NOT APPLIED |
|---|---|---|---|---|
| `edge-preview_mutation` (edgejob, edgelayer, edgerunner, preview.js, edgelay) | 44 | 44 | 2 | **42 / 42 / 0** |
| `export-isolated-mutation` (exportjob.js) | 13 | 13 | 1 | **12 / 12 / 0** |
| `core_apron_tunable_mutation` (edgelay.js), after the fix below | 30 | 30 | 1 | **29 / 29 / 0** |
| `theme-mutation` (preview.js) | 51 | 51 | 3 | **48 / 48 / 0** |
| `core_cup_mutation` (preview.js) | 50 | 50 | 2 | **48 / 48 / 0** |
| `core-mutation` (preview.js) | 70 | 70 | 5 | **65 / 65 / 0** |
| `core-xsec-mutation` (preview.js) | 35 | 35 | 4 | **31 / 31 / 0** |

The "NOT TESTED" and "NOT CAUGHT" strings in those TAPs come from the stand-in rows' names and diagnostics, which pass. No mutant verdict reads either.

**One harness was red, and the fault was my own from the lane-check lap.**
- `core_apron_tunable_mutation` first ran 28 / 30. Its control failed (`MODULE_NOT_FOUND`: the copy of `edge-preview.test.js` requires `test/geom_fixtures.js`), and W5 failed with it.
- 398f130 (my lane check) added that require. This harness copies `edge-preview.test.js` (its EDGE) but not the fixture module.
- checked: `git show 1520a7d:test/core_apron_tunable_mutation.test.js | grep -c geom_fixtures` → 0, while the same check on `app/test/edge-preview.test.js` at 1520a7d → 1. So the harness was red at the chair's base, and nobody saw it: §2.4 of the lane-check lap ran five other harnesses and not this one.
- Fixed in t180 `37ddc15`: the harness's tree copies `test/geom_fixtures.js`, as the edge harness's does. The fixture module requires nothing. AMENDED BY NAME, with a comment at the line. Re-run alone under the guard: **30 / 30**, min free 48.1 GB.

**Pushed.**
- checked: keyscan of every added line in `1520a7d..HEAD` → `{}`; push-gate → `allow`; privacyScan → `{"ok":true,"found":[]}`.
- checked: `git ls-remote origin d680-apron-merge-c` → `1520a7de` before (fast-forward checked with `merge-base --is-ancestor`), and **`37ddc156` after**.
- The branch carries three commits: `f1f4936` (items 1-4), `57d355c` (the whole-set assertions, §5.9) and `37ddc15` (the apron harness's copy).

**For B's re-read: the diff is `1520a7d..37ddc15`.** Beyond the packet's own files it touches:
- `app/preview/index.js` (§5.4);
- `app/test/core-pieces-ui.test.js` (row 18d);
- `test/core_apron_tunable_mutation.test.js` (above).

**Corrections added in this pass.**
- §5.8 placed the memory drop "inside the CONTROL". That was **wrong**: it was mutant T2 (§5.9).
- The apron harness was red at the base from my own 398f130, and the lane-check lap's §2.4 did not run it.

**Proposed, not built:** a memory bound on the harnesses' inner runs in `test/inner_run.js`. It is shared by every harness and outside this packet, and would turn a runaway failure message into a loud failure (§5.9).

**Nothing of mine is running.** heavy-run slot 1 was released by the last run.

### 5.11 One edge job at an open (the chair 11:15Z; the librarian 05:15, 5b8f5469; B's re-read §4.5)

**Which way I went: the layer waits for the set.** The other form was to announce the set before the layer's first ask. I did not take it, because `app/index.html` mounts the road surface LAST on purpose, so that the preview is already listening; reordering the page would risk the announcement it guards.
- `app/preview/edgelayer.js` `createEdgeLayer({ run, waitForSet })`, where `waitForSet` is `{ ms, setTimeout, clearTimeout }`. While it waits, `update` asks for nothing.
- The first `setTextures` ends the wait, and an announced `null` (a solid colour) counts. So the first job carries the page's set.
- **The fallback:** if no announcement comes within `ms` of the first update, the ask goes undressed. A road surface that failed to start therefore cannot hang the edge.
- A wait given no timer is refused with a TypeError.
- While it waits, `state().building` is true, so the HUD says "building the apron…".
- `preview.js` takes `edgeSetWaitMs` and builds the timers from the window, as its own `scheduleFull` does. `index.js` sets `EDGE_SET_WAIT_MS = 10000`.
- A layer made without `waitForSet` behaves exactly as before: the edge rows and every other caller.
- inferred: 10 s is my choice, not a measurement. B's run asked at 5.0 s, and the page builds the asphalt set in about 0.6 s (§5, the cost table), so the announcement should come well inside it. If it comes later, the result is the old two-job open, never a hang.

**Red first** (on 37ddc15's code, the rows written before the fix; `scratchpad/d680/g-r5red.out`, guarded, min free 48.4 GB):

| row | red on 37ddc15 | green on fb28063 |
|---|---|---|
| core-pieces-ui row 18d (AMENDED BY NAME: it pinned the two-job order) | "the mount asks for no edge before the page announces its set" | ok |
| edge-preview "set wait: the first edge job carries the texture set…; one job at the open, not two" | "nothing is asked before the page announces its set" | ok |
| edge-preview "set wait: with no announcement the fallback asks undressed…" | "waiting, with one fallback set for 10 s…" | ok |

Row 18d now asserts four things:
- nothing is sent at mount;
- after `'t180:textures'`, exactly one job is sent, and it carries the set (its small fields compared, never the pack whole, per §5.9);
- once its answer is drawn, nothing more is asked.

**Check it** (`scratchpad/d680/r5touched.tap`, through heavy-run under the guard):
- checked: the 24 test files that load `preview.js`, `index.js` or `edgelayer.js`, harnesses excluded → **383 / 383 pass, 0 fail**, min free 38.7 GB.
- The mutation harnesses were not run (tier "check it"); their anchors were checked:
  - `edge-preview_mutation` had one anchor moved, T6 (`setTextures` now calls `endWait()` first). RE-ANCHORED BY NAME; the mutant still drops the ask. `anch.js` → all 42 anchors occur exactly once.
  - The other five harnesses naming these files (core, core-xsec, theme, core_cup, `app/test/mutation.test.js`): no anchor holds any changed line (grep of the old text of each changed line → 0).

**Pushed.**
- checked: keyscan of `37ddc15..HEAD` → `{}`; push-gate → `allow`; privacyScan → `{"ok":true,"found":[]}`.
- checked: `git ls-remote origin d680-apron-merge-c` → `37ddc156` before, **`fb280634`** after.
- t180 **`fb28063`** carries the code, rows, re-anchor, CHANGELOG (Fixed: "Opening a track builds its apron and underside once, not twice") and the MAP.md edge line.

**For E:** the open-to-right-edge time should now be about one job plus the wait for the announcement (inferred, not timed here). B measured job 1 at 5.0 s plus 19.5 s on t02, against about 39.6 s before.

**Held, as ordered:** B's index.js mutant for `edgeRun`, and the memory bound for `test/inner_run.js`.
