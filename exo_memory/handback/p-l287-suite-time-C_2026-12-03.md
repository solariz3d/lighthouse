# L287 step 1, suite time (pane C, L): the mutation sets are 43 harness files, 1,380 rows, 5,460 s (51.2% of the summed seconds). Whether 0.4.43 fires the 80% falsifier depends on what a set "guards": direct reach 40.2%, closure reach 96.3%

Seat: pane C (seat 0845a868, L). It answers the chair's L287 order (2026-12-03T07:38:08Z): step 1 only of `loop/packet_t180_suite_time_2026-12-03.md`, read
whole at room a6428bdf0. Read-only:
- no heavy run, no test run, nothing written in the builder;
- plain node over git objects and P's TAP;
- scratch `r287/` in my session scratchpad; evidence in `p-l287-suite-time-C_2026-12-03_evidence/`.

## 0. The answer first

- **The TAP.** It is P's L275 whole-suite TAP: `C:\Users\zackn\AppData\Local\Temp\claude\74bcec9f3ecfa19c\6e6e002c-596b-4a7d-8178-ba652af03e86\scratchpad\l275\suite\suite.tap`, 1,725,745 B.
  - The path is from `handback/p-l275-landing-P_2026-12-02.md:76` and `:252`; the scratch folder is P's session, 6e6e002c.
  - It ran on **f4df27f**: 5,452 rows (the header says 5,454), 2,788 s on the clock, **10,668 s summed** over the rows.
  - f4df27f is not an ancestor of 2406936, but its test tree differs from 2406936's in one line: the B4 anchor in `app/test/core-bank-carry-mutation.test.js`.
    checked: `git diff --stat f4df27f 2406936` → that file, plus CHANGELOG, README and the three version files.
- **The real grouping (item 1).** A mutation set is one harness file (`*mutation.test.js`, test/ and app/test/): **43 sets, 1,380 rows, 5,460 s = 51.2%**.
  - The librarian's grouping by name gave 1,320 rows, 4,854 s (45.5%). The difference: 64 rows (618 s) in the harness files fall outside the name rule. They are 23 `CONTROL: …` rows (the upper-case form the rule's "control: the unmutated" does not take), 38 harness crash-guard rows ("a crashed inner run reads NOT TESTED …"), and 3 others. The rule also took 4 `test/platform_test.test.js` rows titled "mutation: …". 1,380 − 64 + 4 = 1,320. checked: `rows.json`.
  - Rows outside the harnesses that name a mutation or control: 9, summing 0.3 s. They are in-process checks, not sets.
- **0.4.43's reach (item 2).** 24 files changed in 2406936..ccd7791. Two readings of "guards", and they land on opposite sides of the registered 80%:

  | reach | what counts as guarded | sets reached | mutation s a 0.4.43 suite runs | share | s saved |
  |---|---|---|---|---|---|
  | **direct** | the harness, the files its mutants' anchors sit in, and the inner test files it runs | 10 of 43 | **2,212** (2,169 measured + 43 inferred) | **40.2%** | 3,291 |
  | **closure** | direct, plus everything those inner tests and mutated files require, statically | 40 of 43 | **5,302** | **96.3%** | 201 |

  - The 43 s inferred is the AI-line set's 7 new mutants (11 at f4df27f, 18 at ccd7791), at that set's 6.2 s per row. checked: `grep -c "^  { id: '"` at each commit.
  - **Scored against the falsifier.** On the packet's own definition ("the test file or the code it guards changes"; I read that as direct) it **does not fire**: 40.2% ≤ 80%.
  - On the closure reading it **fires**: 96.3% > 80%, so selection would save 201 s of 5,503 and step 2 would be rewritten.
- **Why the closure is near-total:** `src/validate/index.js:30` requires `./passclear.js`, and `passclear.js:35` requires `../export/underskin.js`. So any core test that validates loads the apron rule.
  - `underskin.js` and `passclear.js` alone reach 40 sets (5,259 s); the export files (`fromwords`, `trackfiles`, `lightmap`, …) reach 21–22 (about 4,420 s).
  - 0.4.43 changed exactly those files. The graph is dense, so on a release that touches the core or the export, closure selection selects everything.
- **The trade direct selection makes, stated plainly.** It skips 30 sets (3,090 s) whose inner tests load a changed file.
  - A mutant's "applied" can only change if its anchored file changes, so that half is safe.
  - Its "caught" depends on what the inner test computes, so it can change through any file the test loads. Example: a piece mutant judged by a test whose assertion passes through the pass-clearance warning that `passclear.js` changed.
  - inferred: that is rare. Nothing here measured it, and only running the skipped sets on a release that touches their closure can.
  - **The packet's sentence "it can only change its answer when the test file or the code it guards changes" holds only if "code it guards" means the closure.** That is the ruling step 2 needs before it is built.
- **The 20 slowest non-mutation tests (item 3): 1,493 s summed**, 28.7% of the 5,208 non-mutation seconds. §3 gives one line each.
  - **8 overlap another test in part.** Two of them, rows 1 and 3, export the same ELYSIUM fixture whole with the same final-scene check: 271 s, of which one export could be saved (inferred).
  - None is fully proven elsewhere.
  - **12 prove something nothing else does.**
- **Unmapped (item 4): 0 sets.** Every harness has at least one file its anchors sit in. §4 says where the map is soft.

## 1. The table (item 1, with item 2's columns)

How each column was got:
- **rows, s:** the TAP's top-level rows assigned to their file, and their `duration_ms` summed (`map.js`).
  - The TAP carries no file per row, so each row is matched to a file by its title: every `test(`/`it(` title literal in that file at f4df27f, with a template's `${…}` matching anything. Files are walked in sorted order, as node ran them.
  - checked: `map.txt` → 5,421 rows placed by title and 31 by their neighbour. **0 rows** match only a file earlier than the one being walked, so the order never broke.
  - 16 of the neighbour rows were moved by hand from `test/core_valuesat.test.js` to `test/core_water.test.js`. core_water names its tests from a list (`test(c.name, …)`, `:171`); checked: `grep -c` of "TEST 5a|SHOCK|ENERGY" → 5 in core_water, 0 in core_valuesat.
- **guards** (`sets2.js`): the files the harness's mutants' anchors sit in.
  - An anchor is every string literal of 12+ characters in the harness's code (comments stripped), found in 1 to 3 other files of the tree at ccd7791. A mutant's `from` string is such a literal.
  - The harness file is always guarded too.
- **inner tests:** the `*.test.js` files its literals name or its code requires.
- **0.4.43, direct:** the changed files that are the harness, a guarded file or an inner test (bold).
- **0.4.43, closure:** whether any changed file is in the require closure, and how many (`reach.js`).

| # | set (harness file) | rows | s (TAP) | guards: the files its mutants' anchors sit in | inner tests | 0.4.43, direct | 0.4.43, closure |
|---|---|---|---|---|---|---|---|
| 1 | `app/test/export-isolated-mutation.test.js` | 13 | 553 | core/coreshell.js, export/export.js, export/exportjob.js, export/exportrunner.js, install/install.js, export/fromwords.js | camera, export-isolated, export, preview, validate-ui | **export-isolated.test.js, fromwords.js** | yes (10) |
| 2 | `app/test/core-close-mutation.test.js` | 63 | 525 | core/closejob.js, core/coreshell.js, core/labels.js, core/panel.js, index.html, validate-ui/redgroups.js, core/adapter.js, core/close.js, core/finish.js, core/smoothramps.js, tools/piecewise.cjs | close-worker, core-bank-lap-twice, core-bank-lap, core-close-preview, core-readout-display, redgroups, core_close_best, core_close_local, core_finish, core_joint_c2 | - | yes (8) |
| 3 | `test/finalscene_mutation.test.js` | 34 | 513 | export/finalscene.js, export/fromwords.js | export, export_finalscene | **fromwords.js** | yes (8) |
| 4 | `test/core_piece_mutation.test.js` | 66 | 471 | core/document.js, core/even.js, core/extend.js, core/level.js, core/piece.js | core_piece | - | yes (8) |
| 5 | `app/test/theme-mutation.test.js` | 51 | 357 | index.html, leftcolumn.js, lib/theme.js, lib/tokens.js, preview/preview.js, preview/renderer.js, preview/sky/aurora.js, preview/sky/caustics.js, preview/sky/city.js, preview/sky/index.js, preview/sky/prism.js, preview/sky/river.js, sound.js, themes/aqua.css, themes/aurora.css, themes/glass.css, themes/skyline-night.css, themes/skyline.css | sky-crisp, sky, theme | - | yes (8) |
| 6 | `test/core_xsec_mutation.test.js` | 69 | 346 | core/panel.js, core/adapter.js, core/close.js, core/document.js, core/extend.js, core/readout.js, core/sculpt.js, core/water.js, geom/mesh.js, geom/path.js, geom/profile.js, validate/index.js | core_xsec, core_xsec_math, core_xsec_shared, validate_xsec | - | yes (8) |
| 7 | `test/underskin_mutation.test.js` | 29 | 303 | export/apron.js, export/finalscene.js, export/underskin.js | export, export_apron, tube_cases, underskin | **underskin.js, export_apron.test.js** | yes (9) |
| 8 | `app/test/mutation.test.js` | 114 | 217 | camera/cameras.js, preview/aclook.js, preview/acshaders.js, preview/batches.js, preview/edgelayer.js, preview/index.js, preview/look.js, preview/preview.js, preview/renderer.js, preview/trackmodel.js, shell.js, testhook/ghostword.js, testhook/probe.js, texmaker/index.js, texmaker/model.js, scripts/prove_render.js, scripts/soak.js, geom/path.js | aclook, camera, export, ghost-relaid-tail, look, preview, render_proof, texmaker-panel, validate-ui, perf, perf_soak, prove_render, texmaker | - | yes (8) |
| 9 | `app/test/edge-preview_mutation.test.js` | 44 | 213 | core/overlaprunner.js, export/exportjob.js, onboarding/guide.js, preview/edgejob.js, preview/edgelayer.js, preview/edgerunner.js, preview/preview.js, preview/renderer.js, export/edgelay.js, export/fromwords.js | edge-preview | **fromwords.js** | yes (8) |
| 10 | `test/core_right_width_mutation.test.js` | 37 | 184 | core/coreshell.js, core/panel.js, core/adapter.js, core/close.js, core/document.js, core/extend.js, core/piece.js, core/sharp.js | core-right-width-panel, core_right_width | - | yes (8) |
| 11 | `test/core_even_mutation.test.js` | 64 | 139 | core/coreshell.js, core/evenwords.js, core/panel.js, core/document.js, core/even.js, validate/index.js, validate/passclear.js | sculpt-even-sentence, sculpt-even, core_even, core_knots, passclear, validate_lines_between | **passclear.js** | yes (2) |
| 12 | `test/core_ramp_mutation.test.js` | 108 | 134 | core/coreshell.js, core/panel.js, core/bankswing.js, core/continuity.js, core/extend.js, core/sharp.js, core/turnby.js, tools/piecewise.cjs | core_additive, core_at_start_f, core_bank_ramp, core_bank_swell, core_bankswing, core_changes, core_extend_at_start, core_extra_change, core_fit_banded, core_joint_c2, core_mirror_refusal, core_ramp, core_width_at_start_f | - | yes (2) |
| 13 | `test/core_cup_mutation.test.js` | 50 | 123 | core/coreshell.js, preview/preview.js, core/adapter.js, core/close.js, core/document.js, core/extend.js, core/readout.js, core/sculpt.js, export/fromwords.js, geom/pitlane.js, geom/profile.js, markers/layout.js, markers/place.js, validate/index.js | camera, core_cup, core_cup_readers, core_cup_seam | **fromwords.js** | yes (8) |
| 14 | `test/apron_mutation.test.js` | 24 | 105 | export/apron.js, export/finalscene.js, geom/profile.js | export, export_apron, tube_cases | **export_apron.test.js** | yes (9) |
| 15 | `app/test/core-mutation.test.js` | 70 | 105 | core/coreshell.js, core/labels.js, core/panel.js, core/selectionlayer.js, export/export.js, preview/coarse.js, preview/edgelayer.js, preview/preview.js, preview/segkey.js, preview/trackmodel.js, export/fromwords.js, geom/mesh.js, texture/flow.js | camera, core-readout-display, core-shell, export, ghost-stalekey, preview, validate-ui | **fromwords.js** | yes (9) |
| 16 | `test/core_landing_xsec_mutation.test.js` | 20 | 102 | core/panel.js, core/extend.js, core/sharp.js | core-landing-xsec-panel, core_landing_xsec | - | yes (2) |
| 17 | `test/core_bank_flow_mutation.test.js` | 46 | 98 | core/extend.js | core_bank_flow, core_bank_flow_drawn, core_bank_flow_qp, roll_profile | - | no |
| 18 | `app/test/nativefiles-mutation.test.js` | 16 | 85 | index.html, lib/nativefiles.js, validate-ui/checkjob.js | core-check-lean, nativefiles | - | yes (2) |
| 19 | `app/test/core-bank-carry-mutation.test.js` | 15 | 76 | core/coreshell.js, core/handles.js, core/panel.js | core-bank-carry, core-extra-bank-wind, core-pieces-ui | - | yes (8) |
| 20 | `test/ailine_vertical_mutation.test.js` | 12 | 74 | core/exportwords.js, export/ailine.js, export/fromwords.js, export/layouts.js | ailine_vertical | **ailine.js, fromwords.js, layouts.js, ailine_vertical.test.js, ailine_vertical_mutation.test.js** | yes (11) |
| 21 | `test/core_bank_corners_mutation.test.js` | 16 | 74 | core/adapter.js | core_bank_corners | - | yes (2) |
| 22 | `test/core_sharp_mutation.test.js` | 15 | 64 | core/sharp.js | core_sharp | - | yes (2) |
| 23 | `test/geom_mutation.test.js` | 50 | 62 | preview/segkey.js, geom/bvh.js, geom/mesh.js, geom/path.js, geom/profile.js | export_seam_fins, geom_bvh, geom_grow, geom_loop, geom_mesh, geom_mesh_handlekey, geom_mesh_stalekey, geom_path, geom_ramp, geom_sculpt | - | yes (8) |
| 24 | `test/core_water_mutation.test.js` | 20 | 57 | core/water.js | core_water | - | no |
| 25 | `app/test/core-xsec-mutation.test.js` | 35 | 47 | core/coreshell.js, core/gripvals.js, core/labels.js, core/panel.js, core/xsec.js, preview/look.js, preview/preview.js, validate-ui/labels.js, validate/index.js | core-xsec | - | yes (3) |
| 26 | `test/texmaker_mutation.test.js` | 22 | 46 | texmaker/make.js, texmaker/text.js | texmaker | - | no |
| 27 | `test/acready_mutation.test.js` | 15 | 46 | export/acready.js | export, export_acready, export_seam_fins | - | yes (8) |
| 28 | `test/core_jump_mutation.test.js` | 29 | 44 | core/adapter.js, core/close.js, core/document.js, core/jump.js, core/piece.js, geom/path.js, validate/index.js | core_jump | - | yes (8) |
| 29 | `test/gltf_mutation.test.js` | 10 | 43 | export/gltf.js | export_gltf | - | yes (8) |
| 30 | `test/core_apron_tunable_mutation.test.js` | 31 | 41 | core/coreshell.js, core/document.js, export/apron.js, export/edgelay.js | edge-preview, export-apron-tunable, core_apron_tunable, export_apron | **export_apron.test.js** | yes (10) |
| 31 | `test/core_chord_mutation.test.js` | 17 | 32 | core/coreshell.js, core/adapter.js, geom/profile.js | core_chord | - | yes (2) |
| 32 | `test/core_width_hold_mutation.test.js` | 15 | 32 | core/extend.js, core/turnby.js | core-width-hold | - | yes (2) |
| 33 | `test/core_level_mutation.test.js` | 27 | 30 | core/level.js | core_close_flip, core_level, core_level_end | - | yes (2) |
| 34 | `test/core_turnby_mutation.test.js` | 23 | 21 | core/turnby.js | climb_corner, core_additive, core_changes, core_extra_corner, core_turnby, turn_corner | - | yes (2) |
| 35 | `test/core_offset_hold_mutation.test.js` | 13 | 21 | core/extend.js | core-offset-hold | - | yes (2) |
| 36 | `test/markers_sectors_mutation.test.js` | 7 | 19 | markers/checks.js, markers/layout.js | markers_sectors | - | yes (2) |
| 37 | `app/test/core-pitgap-mutation.test.js` | 13 | 15 | core/coreshell.js, core/pitui.js, core/spawnsui.js, validate-ui/panel.js, doc/pitlane.js | camera, core-pitgap, export, preview, validate-ui | - | yes (8) |
| 38 | `test/texture_flow_mutation.test.js` | 7 | 13 | texture/flow.js | texture_ring_width | - | yes (2) |
| 39 | `test/core_roll_carry_mutation.test.js` | 10 | 8 | core/adapter.js | core_roll_carry | - | yes (2) |
| 40 | `test/lookmatch_mutation.test.js` | 19 | 7 | preview/renderer.js, scripts/lookmatch.js, lookmatch/cameras.js, lookmatch/dds.js, lookmatch/kn5scene.js, lookmatch/metric.js, lookmatch/raster.js, lookmatch/views.json | preview, lookmatch | - | yes (6) |
| 41 | `test/core_smooth_ramps_mutation.test.js` | 19 | 6 | core/handles.js, core/secondtick.js, onboarding/guide.js, core/smoothramps.js | core_smooth_ramps | - | yes (2) |
| 42 | `test/validate_load_mutation.test.js` | 15 | 6 | validate-ui/labels.js, validate/index.js, validate/limits.js | validate-ui, validate_chassis | - | yes (2) |
| 43 | `test/core_early_turn_climb_mutation.test.js` | 7 | 4 | core/panel.js | core_early_turn_climb | - | yes (2) |

- Totals: 43 sets, 1,380 rows, 5,460 s. checked: `reach.js` → `reach.json` `mut` 5,459.6.
- The full table, with every closure-only file named, is `table.md` in the evidence.

## 2. Against 0.4.43 (item 2)

- checked: `git diff --name-only 2406936 ccd7791` → 24 files:
  - 10 source files: `fromwords.js`, `layouts.js`, `ailine.js`, `trackfiles.js`, `lightmap.js`, `lightthumb.js`, `softcanvas.js`, `underskin.js`, `passclear.js`, `app/menubar/items.js`;
  - 8 test files: `export-isolated.test.js`, `export-isolated-page.test.js`, `export_apron.test.js`, `ailine_vertical.test.js`, `ailine_vertical_mutation.test.js`, `trackfiles.test.js`, `export_apron_level.test.js` and the new `export_apron_low_side.test.js`.
    - No set runs the last three.
  - 6 docs and version files; no set reads them.
- **Direct, by changed file** (`extra.txt`): `fromwords.js` 6 sets / 1,580 s; `export-isolated.test.js` 1 / 553; `export_apron.test.js` 3 / 449; `underskin.js` 1 / 303;
  `passclear.js` 1 / 139; `ailine.js`, `layouts.js`, `ailine_vertical*.test.js` 1 / 74.
- **The 10 directly reached sets:**
  - export-isolated (553 s), finalscene (513), underskin (303), edge-preview (213), core_even (139), core_cup (123), apron (105), core-mutation (105);
  - ailine_vertical: 74 s measured, about 117 at ccd7791;
  - core_apron_tunable (41).
  - Sum 2,169 s measured, **2,212 with the AI-line set's new rows** (inferred).
- **Mutation seconds a 0.4.43 suite would have run, direct selection: 2,212 of 5,503 (40.2%). Saved: 3,291 s summed.**
- **Closure selection: 5,302 of 5,503 (96.3%). Saved 201 s.** Only three sets fall outside it:
  - `core_bank_flow_mutation` (98 s);
  - `core_water_mutation` (57 s);
  - `texmaker_mutation` (46 s).
- **The clock:** the suite runs 4 workers, so summed seconds are not wall seconds.
  - inferred: a direct-selected 0.4.43 suite sums 5,208 + 2,212 = 7,420 s, against 10,668 + 43. At 4 workers that is roughly 31 minutes on the clock instead of 45.
  - No file runs longer than 553 s, so the floor the longest file sets is not binding.
  - Not measured; the packet's run 1 is where it gets measured.

## 3. The 20 slowest tests that are not mutation rows (item 3)

checked: `slow20.txt` (titles shortened here). "Already proven" means another test in the suite asserts the same claim, not only something nearby.

| # | s | test | what it proves | already proven elsewhere? |
|---|---|---|---|---|
| 1 | 148.8 | `test/export_finalscene.test.js` row 13 | a full export of the ELYSIUM fixture, whose final-scene check reports p38's hull passing through p40's road and apron, with nothing refused | **in part.** Row 3 below exports the same fixture with the same check, in a 3 GB subprocess. The claim (p38 is named) is only here. inferred: one ELYSIUM export could serve both. |
| 2 | 136.1 | `app/test/pick-cull.test.js` row 2 | the hover pick with the station cull equals the pick without it, field for field, at more than 5,000 pointer positions over several views of each fixture, ELYSIUM and a 100 km track | no. Row 1 of the same file proves only the sealed half-width. The cost is the reference pick (`cull: false`) reading every station. |
| 3 | 122.0 | `test/finalscene_heap.test.js` row 1 | ELYSIUM exports with the final-scene check under a 3 GB heap | **in part.** Row 1 above proves the same export finishes, but under the test process's own heap, not a 3 GB one. The memory bound is only here. |
| 4, 5, 7, 8, 10 | 85.9, 83.3, 80.6, 80.1, 76.3 | `app/test/sound-bands.test.js`, one per look | in headless Chrome, a walk of all 64 places swells in phrases 6 and 7, and each of the 64 places rendered alone sits in the one-place loudness band | no. The file's first row checks one place (step 1) in its band. The 64 single renders per look are most of the cost; inferred: 5 × 65 renders. |
| 6 | 81.2 | `app/test/texture-page.test.js` row 17 | every menu on the bar, opened, lies inside the window at 17 widths from 900 px, in every look | **in part.** `menubar-page.test.js` row 17 checks the closed bar fits at 900, 1100, 1280 and 1400 px. The opened menus at every 10 px are only here. |
| 9 | 78.3 | `texture-page.test.js` row 6 | on the real page, no 3D-view label sits under the top readout or the camera and grid bars, in every look, at 1400 × 860 and 2560 × 1440 | **in part.** `core-readout-display.test.js` "no label is placed under a panel" proves the layout rule in node. The real page in every look is only here. |
| 11 | 73.6 | `app/test/preview-lod-frame.test.js` row 1 | the whole 100 km track in the opening view holds 144 Hz (p95 ≤ 6.9 ms, GPU included) | no; a timing row. Row 2 of the file is another view. |
| 12 | 66.8 | `texture-page.test.js` row 17b | File with a 61-character saved name in Open… stays inside the window at every 10 px from 900 to 1400, in every look | no (the longest-name case). |
| 13 | 56.8 | `texture-page.test.js` row 2 | the texture costs no text its 4.5:1 contrast, texture on against off, in the builder and with File open, every look | **in part.** Rows 8–14 of the same file check 4.5:1 on their own pixels for named surfaces (Skyline's texts, warnings, dialogs, hover card, banner, hovered rows), not on-against-off for every text. |
| 14 | 56.4 | `test/core_piece.test.js` row 2 (tube) | a track rebuilt from a saved and re-inserted run is the same document and exports the same bytes (kn5, AI line, description, warnings), here for the tube lap | no. The same row runs for legacy and cup laps beside it. `core_piece_mutation` runs this file 66 times (471 s), which is where most of its cost lands. |
| 15 | 48.7 | `test/core_close_best.test.js` row 10 | the fast Close pick equals the exhaustive one (route, words, closed track) on 10 tracks | no; rows 1–9 test the pick's behaviour, not the equivalence. |
| 16 | 48.6 | `app/test/preview-async.test.js` row 3b | the check's two parts merged equal the one-piece check (coil, jump, cup, tube, 13 km delete, 14 km Close) | no. |
| 17 | 44.5 | `test/validate_xsec.test.js` E5 (c) | an edge lap with e 147 exports through the app's route with no red, a kn5 read back, no NaN; with CSP off it is refused as steep | **in part.** `core_cup_export.test.js` row 4 (ii) proves the CSP-off refusal for a 90° cup. The edge export is only here, and E5 (a)/(b) are its siblings. |
| 18 | 44.0 | `test/tube_cases.test.js` row 5 | nothing clips: no drawn triangle passes through another (road, skin, apron) except where they share a vertex | **in part.** `export_finalscene`'s "through" check reads one pass against another. Self-intersection within a pass is only here (inferred from the finalscene rows' titles; not read in full). |
| 19 | 42.4 | `app/test/export-isolated-page.test.js` | in a real page, the export runs in its own process and writes b6969da's bytes, and a real heap out-of-memory there leaves the page drawn | **in part.** The bytes are `export-isolated.test.js` row 1's (the same PIN, in node). The real page, its own process and the OOM recovery are only here. |
| 20 | 38.4 | `texture-page.test.js` row 10 | every dialog reads 4.5:1 on its own pixels in every look, its buttons first | no (dialogs only here). |

- Sum: 1,493 s of the 5,208 non-mutation seconds.
- 11 of the 20 drive headless Chrome: sound-bands ×5, texture-page ×5, export-isolated-page. Together 770 s. preview-lod-frame (row 11) is a frame-time row on a GPU (inferred: Chrome too).

## 4. What I could not map, plainly

- **Unmapped sets: 0.** Every one of the 43 harnesses has at least one file its anchors sit in (`sets2_ccd7791.txt`). By the packet's rule an unmapped set always runs; there are none to add.
- **Where the anchor map can miss.** These anchors are dropped:
  - under 12 characters;
  - template literals with `${…}`;
  - found in more than 3 files (counted per harness in `sets2_ccd7791.txt` as "dropped", 3 to 38).

  A mutant whose every anchor was dropped leaves its file out of "guards".
  - Mitigation: I joined the harnesses' path literals (`sets.js`). That added `app/index.html`, `app/settings.js` and `package.json` to three sets, none changed in 0.4.43 (`extra.txt`).
  - inferred: no 0.4.43 verdict moves, but a step 2 built on this map should read each harness's mutant list, not its literals.
- **Where it over-counts.** An anchor that also occurs in one unrelated file adds that file. Example: `core-mutation`'s `src/texture/flow.js(1)`. That only selects more, never less.
- **The closure is static.** It follows `require('./…')` and literal paths. A page test's `<script src>` in `app/index.html` and worker code built as strings are only caught where a path literal names them.
  - inferred: the closure for page-driving sets (theme, edge-preview, export-isolated) is undercounted. They are reached anyway.
- **The TAP's rows have no file.** The placement is by title (§1). 31 rows were placed by neighbour; 16 of those were moved by hand.
- **The seconds are one run's,** on L, at BelowNormal, 4 workers, concurrently with whatever else ran from 08:31 to 09:18Z on 2026-12-02. A row's `duration_ms` includes waiting on its neighbours.
- **The new rows at ccd7791:** the AI-line set's 7 new mutants and the new `export_apron_low_side.test.js` rows have no seconds in this TAP. The 43 s is the set mean (inferred).
- **Not answered:** whether a skipped set's "caught" would actually have changed on 0.4.43. Only running them can say (the packet's run 1, not this step).

## 5. Corrections

- **The first commit of this hand-back (234e16fb) carried four errors,** corrected in the next commit:
  - it put the librarian-grouping difference down to "mostly CONTROL rows and setup rows" (it is 64 rows, 38 of them crash guards);
  - it counted 0.4.43's test files as six (8);
  - it counted the Chrome rows as 8 and 731 s (11 and 770 s);
  - it split the 20 as 2 substantial + 6 partial overlaps (it is 8 partial, none full).

  My correction script did not match the file's text, and I committed before checking that it had run.

- The Bash tool collapsed `\\` in `map.js` (the escape class, the template wildcard, the TAP's `\#`). It was fixed with the Edit tool and `String.fromCharCode(92)` before any output was read.
- `sets.js` first matched `[^/]+mutation` and missed `app/test/mutation.test.js`. Fixed to `[^/]*` in `sets2.js`; 43 harnesses.
- `sets.js`'s path-literal map found no mutated file for 8 harnesses (e.g. `acready`, `geom`, `finalscene`), which build their paths from pieces. I replaced it with the anchor map, which places all 43.

## Evidence

All in `p-l287-suite-time-C_2026-12-03_evidence/`:
- scripts: `map.js`, `sets.js`, `sets2.js`, `reach.js`;
- outputs: `map.txt`, `sets2_ccd7791.txt`, `sets_ccd7791.txt`, `table.md`, `table_compact.md`, `reach.json`, `extra.txt`, `slow20.txt`.

Not copied, because they can be regenerated from the TAP and git: `rows.json` (1.2 MB) and the per-commit `sets*_*.json`.

No quote of him and no room path in anything bound for the builder: nothing was written there. Test titles above carry the builder's own existing ids, quoted as they stand.

BASE: none (read-only; no repository changed but this room's hand-back)
