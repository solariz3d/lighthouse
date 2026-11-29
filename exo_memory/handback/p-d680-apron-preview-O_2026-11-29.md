# Hand-back: D680 role 1, the apron and the underside in the preview, from the export's own functions (pane O, D, 2026-11-29)

Seat: pane O (sibling-36313935, D). This answers the chair's D680 order (sent 2026-11-29T07:11:43Z) and role 1 of
`exo_memory/loop/packet_t180_apron_in_preview_and_tunable_2026-11-29.md` (`:37-48`, room 62511206). His words at 01:10 are in the packet and in
`exo_memory/briefs/t180_unmakeable_shapes.md:181`. Tier: PROVE IT.

- Builder branch: `d680-apron-preview-o`, from **0ba1da9** (origin/landing-1128-combined).
- Worktree: `G:/consonance-scratch/o-d680/wt`.
- Scratch (S): `G:/consonance-scratch/o-d680/`, local and uncommitted. His 27 tracks are copied there as `his/t01..t27` (byte-compared; the name map
  is `his/map.local.json`, local). Only counts leave S.

*Section 1 was written and committed before any code. Results follow from section 2 on.*

## 1. Registration, before any code (07:4xZ)

### 1.1 What was measured first (on 0ba1da9, nothing changed)

The question: run the export's own edge functions on the PREVIEW's mesh (the `createTrackModel().update` mesh), in the export's order and with its options. Is
that the export's edge, vertex for vertex? The export's order is `fromwords.js:315-319`: `withUnderskin` → `withApron` (`widthM`, the pit lane's `laneSpan`) →
`withLightHull`, then `flattenForAc` → `weldSeams` → `weldApronJoints` (`:339`) → `mergeForAc`. It is compared against the export's own `buildFromSegments(...sh.exportArgs({}))`
`.acScene`: its edge nodes (classes `1ROAD_APRON_`, `1GRIPnnn_APRON_`, `APRONSIDE_`, `APRONLIP_`, `UNDERSKIN_`), grouped by class and material NAME. The export puts the markers'
paint material first, so the indices differ by one and the names do not.

- **His biggest track, t02** (25.05 km, closed, with a pit lane; 12,531 cells):
  - checked: `node S/measure.js S/wt t02` →
    - preview's own build 4,520 ms (exists today);
    - the edge on top of it: the lane 650 ms + the layers 3,419 ms + the welds 1,983 ms = 6,052 ms; the edge-only merge 53 ms;
    - **128 chunks, 1,094,331 vertices, equal to the export's: 128 of 128 chunks, indices equal, max |d| = 0**;
    - the preview's own mesh is left untouched (sha of its positions before and after: equal);
    - the export itself took 85.6 s.
  - checked: `node S/classes.js S/wt t02` → the edge is **1,022,670 triangles**:
    - skin `UNDERSKIN_` 969,830;
    - apron top `1ROAD_APRON_` 49,744;
    - `APRONSIDE_` 3,096.
    - The road is 2,873,530 (12,525 nodes).
- **t11** (6 km, closed, no lane): checked: `node S/measure.js S/wt t11` → 19 chunks, 192,740 vertices, **max |d| = 0**, 0 differences.
- **A lean mesh is enough.** checked: `node S/leancheck.js S/wt t11` → the edge from the preview's mesh, from a full `buildMesh`, and from `buildMesh(…, { lean: true })`
  (the overlap worker's way) → **62 nodes each, max |d| = 0 both ways**. A worker can use the lean build.
- **The shell's own options** for the export (`coreshell.js` `exportArgs`, `:1686`): checked: `node S/args.js S/wt` → given on **26 of 26** of his tracks that open
  (closed with `{}`, open with `{ test: true }`; t27 cannot be opened, BAD_DOC). It takes up to 621 ms (the markers' layout), so it does not run on the page per edit.
- **Correction to myself, before it reaches anything:** in my notes I called t01 (19.66 km) his biggest. t02 and t03 are 25.05 km.

### 1.2 How the preview gets the export's geometry (the rule: the export's functions, never a second drawing)

1. **One shared composition, new: `src/export/edgelay.js`.**
   - `layEdge(scene, mesh, segs, o, lane)` is exactly the call `fromwords.js:317-319` makes today: `withUnderskin`, then `withApron({ widthM from o, lane })`, then
     `withLightHull` unless `o.lightHull === false`. `o` is the export's own options object.
   - `edgeOptsOf(doc)` gives the export options a document sets for its edge, set fields only (today `{ edgeApronM }`, as `coreshell.js:1691`).
   - `edgeScene(…)` = `layEdge` → `flattenForAc` → `weldSeams` → `weldApronJoints` → `mergeForAc` of the edge classes alone. These are the export's functions, called, not copied.
2. **In a worker, warm, after the overlap check's pattern** (`app/core/overlapjob.js`, `overlapworker.js`, `overlaprunner.js`; wired at `app/index.html:586-594`).
   - New files: `app/preview/edgejob.js` (pure `runJob({ doc })`: resolve → `buildPath` → `buildMesh({ lean: true })` → `laneForExport` when there is a pit lane →
     `edgeScene`), `edgeworker.js`, and a runner.
   - It returns transferable arrays per chunk, with the materials and each chunk's world box.
   - On the page there is no work per frame and no work per edit beyond posting the document. Where there is no Worker (node tests), the same `runJob` runs in place.
3. **The page keeps the result for the document it was built from**, and the preview draws it.
4. **Material.**
   - The apron and the skin wear the export's own `shadeOf` (`apron.js:65`, LIP_SHADE 0.88) over the road material the preview itself draws: the AC look's
     resolved road material, or the plain-road (Sigil) one. That is "the road's asphalt a little darker; the skin's dark" as the export makes it.
   - Where the export gives the skin its plain dark material (no apron laid on road), the preview uses that one.
   - In the word-colour look, the edge takes the road's word colour times the export's `LIP_SHADE`.
   - None of his tracks carries a texture set, so the textured case is covered by the fixtures only. Said here, not hidden.

**What I need from A, and what A needs from me (ringed through the librarian, not edited in A's files):**
- A's `apronSettingsOf(o)` (A's registration §1.2) goes INSIDE `layEdge`, so slope and depth reach the preview and the export through one call.
- A's two document fields go INTO `edgeOptsOf(doc)`.
- At the O+A merge, `fromwords.js:317-319` becomes one `layEdge(boxed, mesh, segs, o, laneSpan)` call, and `coreshell.js:1691` becomes
  `opts = { ...edgeOptsOf(doc()), ...opts }`. Both lines are A's files, so I do not touch them on my branch.
- Until that merge, the composition exists twice: `fromwords` and `layEdge`. The equality row (1.4) compares against the real export, so any drift between the two
  is red. **Falsifier:** the merged branch still has `withApron(` called from `fromwords.js` directly.

### 1.3 The per-frame cost, on his biggest track (t02, 25.05 km)

- **Geometry per frame: none.** The ~6.1 s edge, plus the worker's own lean mesh (≈4.5 s, the preview's figure on the same track), runs off the page. So on t02 a
  new shape's edge arrives about 10-11 s after the edit (inferred: the sum of the two measured parts, not yet timed in a worker).
- **Drawing per frame:**
  - at most **128 extra draws and 1,022,670 extra triangles** when all of it is near: +36% of the road's 2.87 M, and drawn whole, because it has no rows to thin;
  - so it is drawn **only within `LOD_FAR` (800 m, `renderer.js:262`) by box distance**: far chunks are not drawn, as the road is drawn coarser there. The opening view
    of a whole long track draws almost none of it. A 2 m strip at 800 m is about 2 px across in the default view (inferred, not measured);
  - the CPU per frame is one box-distance test per chunk (128 on t02);
  - a chunk's arrays are uploaded the first frame it is drawn, then kept by array identity (`renderer.js` `bufferFor`). So a new build's upload spreads over the frames
    that reach it.
- **Memory:** the t02 edge is 1,094,331 vertices, about 35 MB of positions, normals and UVs on the GPU plus about 12 MB of indices (inferred from the counts ×
  32 B and the index count). The worker holds a lean mesh of the track while it builds.
- **The frame rows** are `preview-lod-frame` 1-4 (row 1: the 100 km track's opening view, p95 ≤ 6.9 ms with `gl.finish`; row 3: at most 40% of the full mesh's
  triangles drawn), plus `drag-frame`, `sculpt-frame` and `release-frame`. **Timing them is E's**, after. I will run row 3, a COUNT and not a timing, only if no timing
  session holds the machine.

### 1.4 The rows, red first

1. **Equality** (`app/test/edge-preview.test.js`, new). The preview's edge, as handed to the renderer, against `buildFromSegments(...exportArgs)` `.acScene`'s edge nodes:
   by class and material name, chunk counts equal, indices equal, positions within **1e-6 m**.
   - Cases: F1 (closed, no lane), elysium (closed, pit lane), F1 with `edgeApronM` 3.5, and one open fixture against the TEST export.
   - Red at 0ba1da9: the preview has no edge at all.
2. **Drawn:** with the edge for the current document in, the preview's draw carries its chunks within 800 m and none beyond. Red at 0ba1da9.
3. **Stale:**
   - after an edit, a chunk lying beside road that changed is **not drawn** until the new build arrives;
   - a chunk beside unchanged road is still drawn;
   - the decision is made once per update of the track, not per frame;
   - during a drag, every chunk from the drag window's start on is hidden.
   - Red at 0ba1da9.
4. **His tracks** (local, `S/`): row 1's equality over his 26 tracks that open, counts only.
5. The mutation harnesses that name a touched file, whole, plus one for the new files: applied / caught / NOT APPLIED.

### 1.5 Predictions

- **P1:** rows 1 and 4 equal to 1e-6 m everywhere. Measured 0 on t02 and t11 by hand above; I expect exactly 0, not merely under 1e-6.
- **P2:** E's frame rows hold their margins with the 800 m cut. Row 3's count does not move, because the opening view is far.
- **P3:** the worker builds the t02 edge in under 15 s, and the 100 km fixture's edge without running out of memory.

### 1.6 The outcomes I would not want, in the words that would make them true

- **U1:** "the apron the preview draws is not the apron the export writes": any vertex more than 1e-6 m off, or a chunk in one and not the other, on a fixture
  or on one of his tracks.
- **U2:** "a stale apron floats off moved road", for even one frame.
- **U3:** "the apron blinks off along the whole track on every edit". On a long track the new edge arrives about 10 s later, so hiding everything stale is not
  acceptable.
  - Known part-miss, said now: a sculpt in the middle moves all the road after it, so the edge after it IS hidden for those seconds.
- **U4:** "the frame rows get slower beyond their margins because of the edge". If the 800 m cut does not hold them, I report the result the order allows: the
  export's functions cannot feed the preview inside the frame bar on this track, with the figure.
- **U5:** "the worker runs out of memory on a long track". Then no edge is drawn and the HUD says why; the page stays.
- **Degenerating:** an equality row that was never red, a cut widened after the timing to pass, or the composition left twice after the merge.

### 1.7 The shared signature: O's answer to A's proposal (the chair's relay of 07:13Z, delivered to O 07:57Z)

**Yes, as proposed.** The preview calls A's functions as they are. It needs no geometry-only entry and no entry without a scene: the worker runs the export's own
scene functions on its own lean mesh (`app/preview/edgejob.js`), so whatever `withUnderskin` and `withApron` take, the preview takes too.

What the merge needs, all on my side or at the merge, none of it in A's files:
1. `src/export/edgelay.js` `layEdge` becomes
   `const a = apronSettingsOf(o); withApron(withUnderskin(scene, mesh, segs, { depthM: a.depthM }), mesh, segs, { widthM: a.widthM, slopeDeg: a.slopeDeg, depthM: a.depthM, lane })`,
   then `withLightHull` as now. The light hull reads no depth or slope constant (`lighthull.js:34-35` takes only `ringCells` and `RUN_COLUMNS`), so it needs nothing new.
2. **One question for A, the only one:** do `apronSettingsOf(o)`'s option keys equal the document field names (`edgeApronM`, `edgeApronSlopeDeg`, `undersideDepthM`)? If yes,
   `edgeOptsOf(doc)` copies the set fields and `coreshell.js` spreads it into the export options (`opts = { ...edgeOptsOf(doc()), ...opts }`), so a value set in the document
   reaches the export and the preview by one path. If A's keys differ, `edgeOptsOf` maps to A's, and I need the names.
3. `edgeReachM(o)` (how far a change of road can move the edge, used by the stale rule) becomes `apronSettingsOf(o).widthM + apronSettingsOf(o).depthM`. Today it is the width plus
   `UNDERSKIN_OFFSET_M` (1.5). A deeper underside must widen what is hidden after an edit, or a stale skin could show beside moved road.
   inferred: the depth bounds the skin's horizontal reach (it hangs along the road's normal, `underskin.js:46`); measured only at today's 1.5.
4. At the merge, `fromwords.js`'s `withApron(withUnderskin(…))` line becomes one `layEdge(boxed, mesh, segs, o, laneSpan)` call, so the composition exists once. The
   falsifier stays as registered (§1.2): the merged branch still calls `withApron(` from `fromwords.js` directly.
5. My row 1 (preview against export, 1e-6 m) gains a case with a slope and a depth set, once A's fields exist. Then A's values are proven to reach the preview.

checked: `grep -n "require|UNDERSKIN_OFFSET_M|function withLightHull" src/export/lighthull.js` (wt, 0ba1da9) → requires `ringCells` and `RUN_COLUMNS` only, no offset constant.
checked: `exo_memory/handback/p-d680-apron-tunable-A_2026-11-29.md:26-37, 142` → the fields, the resolver, and A's note that the signature is agreed.

## 2. Results

**In one line:** the preview now draws the apron's top, its join and the underside skin, built off the page by the export's own composition (one file,
`src/export/edgelay.js`), in the export's materials, within 800 m of the eye. It equals the export to 0 m on the fixtures and on 25 of his tracks. A changed stretch is
hidden until the new edge arrives, and the rest stays drawn. On his 25 km laps that wait is 17-19 s, against the 15 s I registered (P3 missed).
Tip: t180 `d680-apron-preview-o` at **`46a00ca`**, pushed (push-gate allow, privacyScan found [], keyscan of the 784 published lines {}, control > 0; `git ls-remote origin d680-apron-preview-o` → 46a00ca7). No install, no release, no merge.

### 2.1 What was built (t180 branch `d680-apron-preview-o`, from 0ba1da9)

- **`src/export/edgelay.js`** (new): the export's edge composition, in one place.
  - `layEdge(scene, mesh, segs, o, lane)` is `withUnderskin`, then `withApron({ widthM, lane })`, then `withLightHull` (unless `o.lightHull === false`): the call
    `fromwords.js:317-319` makes.
  - `edgeScene(…)` is `layEdge`, then `flattenForAc`, then `weldSeams`, then `weldApronJoints`, keeping only the edge classes, then `mergeForAc`.
  - `edgeOptsOf(doc)` copies the document's set edge fields by the agreed keys (`edgeApronM`, `edgeApronSlopeDeg`, `undersideDepthM`; §1.7, the chair's 07:59Z relay).
  - `edgeReachM(o)` = the apron's width + the underside's depth (defaults 2 + 1.5): how far a change of road can move the edge.
  - **Until the merge**, `layEdge` reads only `edgeApronM`, as the export does at 0ba1da9. `fromwords.js` (A's file) is not touched, so the export still composes
    its own call. That is the one copy left, and it closes at the merge (§2.7).
- **`app/preview/edgejob.js`, `edgeworker.js`, `edgerunner.js`** (new): the edge built off the page in one warm worker, through those functions.
  - The job resolves the document as the overlap check does, builds the path as the export does (step 2, closed as the track is), and uses a lean mesh (the
    edge reads only the road's own vertices; equal to the full mesh's, measured in §1.1). It lays the pit lane as `laneForExport` lays it.
  - Its arrays are transferred to the page, never copied back.
- **`app/preview/edgelayer.js`** (new): which part of the last built edge may still be drawn while a newer one is building (2.3).
- **`app/preview/renderer.js`**: a new frame input, `extras.edge = { batches, materialOf, far }`. It is drawn after the road, in both looks, only the chunks
  whose box lies within `far` of the eye. It never goes through `chunksOf`.
- **`app/preview/preview.js`**:
  - The layer is told the document on each refresh, and the frame passes the edge with `far: LOD_FAR` (800 m).
  - The apron's material is `apronMaterial(road)` of the road material the preview itself draws; the skin's is the export's `t180b_underskin`.
  - The packet's "the road's asphalt a little darker; the skin's dark" is the export's own rule, not a second one.
- **`app/preview/index.js`**: the runner is made at mount. A page with no Web Worker draws no edge, and the HUD says "apron not shown: <why>".
- **`MAP.md`**: lines for the five new files. **`CHANGELOG.md`**: one entry, quoting his 01:10.

### 2.2 The rows: red first, then green

All in `app/test/edge-preview.test.js` (new):
- **Row 1, equality to 1e-6 m**, in 4 cases:
  - F1 closed;
  - F1 with a 3.5 m apron;
  - light-hull, open, against the TEST export;
  - level-end, open with a pit lane.
- **Edge options:** the keys, and the reach growing with depth.
- **Row 2:** the far cut, in both looks.
- **Row 3, stale**, in 5 cases:
  - an open track grows by a piece;
  - F1 banked in its middle;
  - a sculpt drag;
  - other edge options;
  - one job at a time.
- **Row 4:** the live preview hands the renderer the edge of the document on screen, in the export's shade.
- **Row 5:** the runner, the failed document, and a page with no Worker.

Red at 0ba1da9: the preview had no edge, so every row failed on its first assertion. The edge-options row was red on its own (actual `{ edgeApronM: 3 }`), after a
first red that was my syntax error (below).

checked: `node --test app/test/edge-preview.test.js app/test/preview.test.js app/test/preview-lod.test.js` (wt, final files) → tests 106, pass 106, fail 0
(`C:/…/scratchpad/d680/tap-touched-2.txt`).

### 2.3 The stale rule, as built

- While a newer edge builds, the last one is drawn **per run of 256 vertices** (`RUN_V`).
- A run is hidden when its box lies within `edgeReachM + 0.5 m` of any road that changed. The changed road is found by comparing each piece's road vertices,
  old against new.
- On an open track, the old end faces count as changed: an append changes the export's end faces (§1, the row-3 v1 premise was wrong).
- The decision is made once per document update, not per frame. A drag is judged once per drag key.
- A document with other edge options hides the whole last edge: its shape differs everywhere.
- **U2's unit:** every vertex drawn while stale lies within **0.04 m** (2 × the light hull's LIGHT_TOL_M) of the new edge's surface. Chosen after measuring:
  - exact vertex identity is impossible, because the light hull re-picks its rows;
  - in diag4, 4,734 vertices sat over 0.04 m near a change (max 2.35 m), and real moves reach 1.996 m.
- **U3 part-miss, as registered:** a sculpt in the middle moves all the road after it, so the edge after it is hidden until the new one arrives.

### 2.4 Predictions, scored

- **P1, held.** Equal, and exactly 0, not merely under 1e-6:
  - row 1, 4 cases;
  - row 4 local, **25 of his tracks compared, all equal, worst 0 m, 10,399,250 vertices**;
  - ELYSIUM (the registered row-1 case, run on its own): **equal, worst 0 m, 144 chunks, 1,218,795 vertices**, a closed lap with a pit lane through the real export. The job took 18,144 ms in node, the export 71,304 ms, heap 1,721 MB.
    checked: `C:/…/scratchpad/d680/row4ely2.out` → `{"tracks":1,"equal":1,"notEqual":0,"skipped":0}`.
  - Not compared:
    - t27 does not open (BAD_DOC, schema);
    - **t14 is refused by the export** (validation red: downforce-ray-gap), and by the TEST export too ("this track is closed"), so no export exists to compare
      against.
  - The summary line of `row4his.out` says `notEqual 1`. That is my script counting the refusal as unequal: correction, there is no unequal track.

  checked: `G:/consonance-scratch/o-d680/row4his.out` summary + per-track lines; `C:/…/scratchpad/d680/row4test.out` (t14 by the TEST export) → as above.
- **P2:** E's, after (frame timing is E's). Row 2 shows the cut holds: nothing beyond 800 m is drawn.
- **P3, MISSED.**
  - In node, `edgejob.runJob`: t02 16,818 ms against the registered "under 15 s"; the slowest is t05 at 18,596 ms. Heap max 1,698 MB (t17). U5 did not occur.
  - In the real page (headless Chrome, software GL), ELYSIUM's worker job took 33,795 ms in run 1 and 33,913 ms in run 2.
  - All of it measured at BelowNormal, 8 of 16 CPUs, with another seat's heavy run in the other slot.
  - So on his biggest laps the changed stretch is hidden for roughly 17-34 s after an edit. The 100 km fixture's edge was not run (correction: registered in P3,
    not done).

### 2.5 The outcomes I would not want

- **U1:** did not happen (P1).
- **U2:** the drag and stale rows hold 0.04 m. Two mutants that widen what is drawn are caught (E8, E12).
- **U3:** the whole-track blink does not happen on a local edit (row 3, the banked case: the rest stays drawn). The part-miss is as registered.
- **U4:** E's to measure.
- **U5:** did not happen on 25 tracks in node; ELYSIUM ran in the worker.
- **Degenerating:**
  - every row was red first;
  - the cut was not widened (800 m, LOD_FAR, as registered);
  - the composition is still left twice until the merge (§2.7). That is the one registered falsifier still open.

### 2.6 Mutation

- **`app/test/edge-preview_mutation.test.js`** (new, 21 mutants):
  - run 2: **applied 21 / caught 21 / NOT APPLIED 0**, with CONTROL and the crash stand-in ok (`C:/…/scratchpad/d680/mut-edge-preview_mutation-2.tap`, tests 23,
    pass 23).
  - Run 1 was applied 19 / caught 17 / NOT APPLIED 0, with two misses, both mine:
    - **E1** (the path at step 4) was **EQUIVALENT**: 0 m over F1, level-end and three of his tracks (`stepcmp.js`). The mesh takes each piece's exact start
      frame from the path. Replaced by "a closed lap's path built open", shown red alone.
    - **E8 named the wrong row:** a bank change moves only road inside the window, so it was repointed to the drag row, which catches it.
- **The harnesses naming touched files, whole:**

  | harness | tests | pass | fail | file |
  |---|---|---|---|---|
  | `mutation.test.js` | 114 | 114 | 0 | `G:/…/o-d680/mut-mutation.tap` |
  | `theme-mutation.test.js` | 51 | 51 | 0 | `C:/…/d680/mut2-theme-mutation.tap` |
  | `core_cup_mutation.test.js` | 50 | 50 | 0 | `G:/…/mut-core_cup_mutation.tap` |
  | `core-mutation.test.js` | 70 | 70 | 0 | `C:/…/d680/mut2-core-mutation.tap` |
  | `core-xsec-mutation.test.js` | 35 | 35 | 0 | `C:/…/d680/mut2-core-xsec-mutation.tap` |

  - theme-mutation's run 1 was 51 / 50 / 1: S12 NOT APPLIED, because my edit moved its anchor. Fixed by putting the edge before `time`.
  - My first harness list missed core-mutation and core-xsec-mutation (correction).
- **Static anchor sweep**, all 6 harnesses: 82 anchors, 1 whose count is not 1. `mutation.test.js` `"if (e.gen !== gen) {"` occurs twice in `renderer.js`, at 0ba1da9
  too: pre-existing, not mine.

### 2.7 For the merge with A (all at the merge, none in A's files)

1. `fromwords.js:317` becomes one `layEdge(boxed, mesh, segs, o, laneSpan)` call. Then the composition exists once, and row 1 still holds. Re-check E2 then:
   once both sides share `edgelay.js`, an edit there moves both, and row 1 cannot and should not see it.
2. `coreshell.js:1691`: `opts = { ...edgeOptsOf(doc()), ...opts }`.
3. `layEdge` calls `apronSettingsOf(o)`, and passes `{ depthM }` to `withUnderskin` and `{ widthM, slopeDeg, depthM, lane }` to `withApron`.
4. Row 1 gains a case with a slope and a depth set.

### 2.8 The pictures, for his page

- **On Z:** `Z:/consonance-archive/2026-11-29-d680-apron-preview-O/apron-in-the-preview.html` (12.56 MB, self-contained, 27 PNGs at 1600×900 embedded), with
  `pics/`, `pictures.js`, `pictures.html`, `mkpage.js` and `pictures2.out` beside it.
  - **The pane has no Artifact tool** (`154f9310`), so the librarian publishes it.
  - It is ELYSIUM, his own committed fixture, so it may go on his page.
- **What it shows:** his three 10-31 spots, from above, from the side and from below. Each view has 3 shots:
  - the preview as at 0ba1da9 (the same frame with `extras.edge` withheld; `report.json` shows `beforeEdgeDrawn: null` for all 9);
  - the preview now;
  - the exported kn5, read back from its bytes (224,614,155 bytes) and drawn by the same renderer from the same camera. Only the kn5's nodes within 300 m of
    the spot are drawn.
  - Every image is brightened ×2.2 in the page's CSS, the same on all.
- **The real page and worker:**
  - `app/preview/index.js` mount, with `edgeworker.js` through `edgerunner.js`, in headless Chrome (`--mute-audio`, title zz-headless-test);
  - the edge was current after 33,913 ms: 144 chunks; every shot handed the renderer 144 batches and 1,218,795 vertices, with the export's material.
  - Tab proxies: "UNCALIBRATED (read 0, and the control made none (0 → 0 → 0))". Orphan browsers: 0.
- **Looked at:** 12 of the 27, all 6 cup shots from run 1, then from run 2 bank side (before, now, export) and bank below (before, now, export). In each the
  preview's apron band and skin outline sit where the kn5's do.
  - Differences: the preview's own road lines and grid lattice, and the export side's 300 m cut.
  - Not looked at: the other 15 (`inferred:` same, from the equal vertices).

### 2.9 Corrections (mine)

- §1's heading says "07:4xZ"; it was committed at 07:28Z.
- **Row 1 lacks ELYSIUM**, though I registered it as a case. Built in the row, its export alone took 72 s, so it was run on its own instead (P1 above).
- I wrote "t01 biggest"; t02 and t03 are 25.05 km.
- My first picture run was queued with output on G: after his 01:25 word, before the relay reached me. I stopped it by task id before it started, and redid it
  on C:.
- Other errors along the way:
  - a sed lost the backslash in `GRIP\d{3}`;
  - comparing by material index was changed to comparing by name;
  - the length × 1.05 edit broke the joints;
  - hiding whole chunks drew only 2-3 of 8, so runs are now drawn partially;
  - the failed-document re-run was found by reading, and its guard shown red without it;
  - the edge-options test's first red was my syntax error (an apostrophe in a single-quoted name).
- The draft of this section said I had looked at all 18 run-1 pictures; I had looked at 6.
- The 100 km fixture was registered in P3 and not run.
- My first ELYSIUM equality run used `row4test.js`, the variant I had made to force t14 through the TEST export, so the export refused the closed lap ("this track is closed"). That measured nothing. It was re-run with `row4his.js`, which takes the real export for a closed lap.

BASE: C:\Users\nname\Downloads\t180-fresh 0ba1da9

SOURCES: exo_memory/loop/packet_t180_apron_in_preview_and_tunable_2026-11-29.md:1-72; exo_memory/handback/p-d680-apron-tunable-A_2026-11-29.md §1;
S/measure.js, S/classes.js, S/leancheck.js, S/args.js outputs (t02, t11); wt: src/export/fromwords.js:300-340, src/export/apron.js:35-68, 584-591,
src/export/acready.js:285, app/core/coreshell.js:1686-1697, app/preview/renderer.js:257-300, 562, app/preview/preview.js:55-66, 132-140, 405-432,
app/test/preview-lod-frame.test.js:1-40, app/test/drag-frame.test.js:31, app/core/overlapjob.js:52-64

Seat: pane O (sibling-36313935)
