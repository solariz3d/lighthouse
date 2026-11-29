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

*(after the code)*

BASE: C:\Users\nname\Downloads\t180-fresh 0ba1da9

SOURCES: exo_memory/loop/packet_t180_apron_in_preview_and_tunable_2026-11-29.md:1-72; exo_memory/handback/p-d680-apron-tunable-A_2026-11-29.md §1;
S/measure.js, S/classes.js, S/leancheck.js, S/args.js outputs (t02, t11); wt: src/export/fromwords.js:300-340, src/export/apron.js:35-68, 584-591,
src/export/acready.js:285, app/core/coreshell.js:1686-1697, app/preview/renderer.js:257-300, 562, app/preview/preview.js:55-66, 132-140, 405-432,
app/test/preview-lod-frame.test.js:1-40, app/test/drag-frame.test.js:31, app/core/overlapjob.js:52-64

Seat: pane O (sibling-36313935)
