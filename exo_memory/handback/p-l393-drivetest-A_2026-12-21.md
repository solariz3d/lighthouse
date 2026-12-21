# L393 drivetest: A's hand-back (2026-12-21)

VERDICT: GREEN
The builder's geometry lays the piece inside the parking rule, and neither falsifier fired: 0 folds (least margin 0.620), and 12% with half-grade transitions is laid and read back. My 36 rows ran on it with the checker and its limits unchanged: 35 pass as written, and 1 needed a different triangle taken away (§3, row 26). **Two conditions C's blockout must carry, both in §4: the builder's default mesh settings fail the rule on this helix, and the grade must be read on a vertex row or over a chord.**

READ FIRST opened: in this session, 2 (the map :20-305, with the 01:36 section and the 02:5x section whole) and 3 (:138-165, "What it asks of a track"). Not re-opened in this session: 1, 4, 5, 6, 7; I opened them for the testpiece node earlier tonight (`p-l393-testpiece-A_2026-12-21.md`:7) and this node has no taste, scale, light or texture in it. From `research/INDEX.md` (scanned by grep for road, mesh, crack, seam, weld, deck, ramp, helix): `t180_why_a_car_goes_through_a_road_2026-11-27.md` by grep only (:14, :34, the open-edge class). Also O's `p-l393-driveread-O_2026-12-21.md`:30-74, by the chair's mid-lap order.

BASE: C:/consonance-scratch/a-l393-drivetest b7b840924b9f7909c135e9616292243ca826befe

TIER: prove it. Node `drivetest` of graph L393, a root. Packet `exo_memory/loop/packet_l393_drivetest_2026-12-21.md`, plus the chair's mid-lap order of 08:54:06Z (the grade read both ways), which added to the packet and replaced nothing. Landing packet: `exo_memory/loop/packet_l393_land_2026-12-21.md`.
Worktree `C:/consonance-scratch/a-l393-drivetest/`, branch `a-l393-drivetest`, made from `a-l393-testpiece` at 111c3a8 (which is b7b8409 plus my testpiece files).

**Pushed: `origin/a-l393-drivetest` = 8e1a1987b56b32dd6dbbdcce099347fa72968b20**, one commit on 111c3a8. The worktree is clean.
- checked: `git fetch origin a-l393-drivetest; git rev-parse HEAD origin/a-l393-drivetest` → both 8e1a198…; `git status --short | wc -l` → 0.
- checked: `C:/Consonance/data/push-gate.jsonl`, last line → 09:12:46Z, this session (6fe15f0a), decision "allow", scanned `C:\consonance-scratch\a-l393-drivetest` src `a-l393-drivetest`.
- checked: `git diff --name-status b7b840924 HEAD` → 14 files, all `A`: my 7 new ones and the testpiece's 7. No existing builder file is touched; the testpiece files are as they were.
- checked at 8e1a198: `node --test test/blender_drivetest_geometry.test.js` → tests 49, pass 49, fail 0. With the old file beside it: tests 83, pass 83.
- checked before the push: a count of credential-like lines in the staged diff (`git diff --cached … | grep -c -i -E "password|secret|api key|token|…"`) → 0.

Every command below runs in the worktree unless it says otherwise. Evidence is in `C:/consonance-scratch/a-l393-drivetest-evidence/` (called E).

## 1. What was built, and how

**The form is the geometry's own segments, not the spline document he draws in.** A segment is a length, a yaw curvature and a pitch curvature (each constant or ramped), and one cross-section. That is the input of `buildPath` / `buildMesh` and of the export's own `exportSegments` (`src/export/fromwords.js`:458). The spline document (`src/core/document.js`) fits a curve to a stated grade and can only come near it; a piece that must read 12.00% has to be laid one level down. This choice is mine; say if the lap wants a document he can open in the builder instead.

`blender/drivetest/drivepiece.js` lays three paths and joins them into one scene:
- **The ramp:** 8 segments. A 1 m curve from the flat to 6%, 3.00 m at 6%, a 1 m curve to 12%, 19.01 m at 12%, and the same coming down, then a 12 m level landing.
- **The helix:** 8 segments. The same transition on a straight, then a quarter turn at a constant 12% (one segment: yaw curvature cos(pitch) / 8.9515 m, no pitch curvature), the same transition down, a landing.
- **The pad:** one straight level segment 70 m wide and 110 m long.
- **Walls** are raised in node from the road's open edges, on the edge's own vertices, from the ground to 1 m above. The builder's cross-section is one drivable surface, so a wall there would be road to the game.

**How the form my rows read was made** (the packet's question). `buildMesh` → `flattenForAc` → the cells of each part joined into one mesh named `1ROAD_<part>` (vertices kept as they are) → walls added → `toGlb` (`src/export/gltf.js`, the builder's own writer) → `test/fixtures/blender_drivetest/drivetest.glb`. The test reads that file exactly as the old test reads the Blender one: `sceneFromGlb` → `flattenForAc` → `checkTestpiece`.
- One thing in that step moves vertices: **the turn's two end rows are snapped onto their axes.** `measure.js` finds a turn's ends from its outermost vertex and wants the end row radial to a nanometre; the builder's rows are radial to float32's last place. The snap refuses past 5 µm; it moved 0.061 µm at most (checked: `node blender/drivetest/report.js` → "snapped by at most 0.061 µm").

**The export, by the packet's path.** `node blender/drivetest/build_drivetest.js --out <glb> --ac <folder>` runs `ensureDiffuse` → `validateScene` → `writeKn5` → `writeTrackFiles`.
- checked: run with `--ac E/t180b_drivetest` → `t180b_drivetest.kn5` (211,298 bytes by `ls -la`), `data/surfaces.ini`, `models.ini`, `ui/ui_track.json`, `ui/preview.png`, `ui/outline.png`, `map.png`, `data/map.ini`.
- checked by a test row: the kn5 reads back through `tools/kn5.cjs` with the piece's 12 mesh names.
- **The folder is in scratch only and cannot start a session:** it has no `AC_START`, `AC_PIT` or `AC_TIME` marker. I did not add them; the packet did not ask, and no pane starts the game in this lap.

Figures of the file (checked: `node E/beside.js` → `E/beside.txt`): 167,476 bytes, 12 meshes (7 road, 5 wall), 4,296 vertices, 3,378 triangles. Bounds x −80.30…30.30, y 0…3.880, z −30.30…40.30. The Blender piece: 161,864 bytes, 4,231 vertices, 2,862 triangles.

## 2. What the packet asked me to report

Commands: `node blender/drivetest/report.js` → `E/report_12.txt`; `node E/second_read.js` → `E/second_read.txt` (a second read that does not go through `measure.js`: the strict glb reader and the helix's own vertices).

| Asked | Value | Read from |
|---|---|---|
| Fold margin at the 5.5 m inside radius | **0.6200** at the helix's inside edge (u +3.4505 m); 1.0000 on every straight part; folds reported: **0** | the build (`buildMesh`'s own rule, 1 − curvature · offset, at every sample and vertex); by hand from the file's radii, 1 − (lane/2)·cos²(pitch)/centre radius → 0.6200 |
| Max grade along the centre line, ramp | 12.0000% over short steps; 12.0000% over 1 m chords | the export |
| Max grade along the centre line, helix | 12.0015% over short steps; 12.0002% over 1 m chords; 11.9999% to 12.0001% vertex to vertex along the centre row; 12.0000% over the whole arc | the export, three ways |
| Each transition, ramp | a 1.00 m curve, then **6.00% held for 3.00 m**, then a 1.00 m curve into 12%; 4.00 m from where one curve starts to where the next does. 12% is held 19.00 m | the export (`held grades`, and the four grade changes at 5.50, 9.50, 29.50, 33.50 m of the walked line) |
| Each transition, helix | the same: 6.00% held 3.00 m between two 1.00 m curves, on a straight; 12% held 14.06 m, the whole quarter | the export |
| Most the grade changes within one 3.43 m wheelbase | ramp 6.0000%, helix 6.0014% | the export |

- **The fold falsifier cannot fire at any inside radius above zero.** calc: the margin is (inside radius + (lane/2)·sin²(pitch)) / centre radius, which is positive whenever the inside radius is. 5.5 m under a 6.9 m lane is 0.62. A fold needs the inside edge to reach the axis.
- **A crease cannot be laid.** `path.js` carries the pitch from one segment into the next, so a grade can only change through a curve. That is why each of the four changes is a 1 m curve here. Going up, a curve starts where the Blender piece folds; coming down it ends there.
- **The curves cost height:** each gives up 3 cm against a fold, so the ramp rises 2.8801 m where the Blender piece rises 3.0000 m.
- **The helix is a pure 12% for its whole quarter, and its straights are 5 m, not 4 m.** My first layout put the curve to 12% inside the turn; see §6.

## 3. The 36 rows, beside the Blender piece

`test/blender_drivetest_geometry.test.js` starts as a copy of the old test file: the same 36 rows, the same `measure.js`, the same `RULE` and `GRADE_SLACK`. Only the fixture path, the temp-file name and row 26 differ.

| Run | Fixture | Result |
|---|---|---|
| the 36 rows as copied | the 13% build (`--grade 0.13`) | **tests 36, pass 25, fail 11** (`E/test_rows36_red_13.log`) |
| the 36 rows as copied | the 12% build | **tests 36, pass 35, fail 1** (`E/test_rows36_first_12.log`): row 26 |
| the finished file, 49 rows | the 13% build | **tests 49, pass 37, fail 12**, exit 1 (`E/test_red_13.log`) |
| the finished file, 49 rows | the 12% build (committed) | **tests 49, pass 49, fail 0**, exit 0 (`E/test_green_12.log`) |

- The red's own words: "the ramp's centre line reaches 13.00%, over 12.00%"; "the ramp's grade changes by 6.50% within one wheelbase (3.43 m), between 28.8 and 32.2 m along it"; the same two for the helix.
- checked: after the red run the 12% fixture was rebuilt; `cmp` with the first 12% build → identical; sha256 of the file and of `git show HEAD:test/fixtures/blender_drivetest/drivetest.glb` → both `ced117e4b6f92442…`.

Figures: `E/beside.txt` (both fixtures through the same functions) and `E/report_12.txt`.

| # | Row | Blender piece | Builder piece |
|---|---|---|---|
| 1 | the strict reader accepts the file | pass | pass |
| 2 | under 256 KB | 161,864 bytes | 167,476 bytes |
| 3 | the kn5 writer takes the scene | pass | pass |
| 4 | the two readers agree on every mesh | pass | pass |
| 5 | every mesh is road or wall by prefix | pass | pass |
| 6 | the seven road parts by name | pass | pass, the same seven names |
| 7 | the kn5 reads back the same names and vertices | pass | pass |
| 8 | the fixture breaks no rule | 0 findings | 0 findings |
| 9 | ramp at most 12% | 12.0000% | 12.0000% |
| 10 | ramp does reach 12% | pass | pass |
| 11 | helix at most 12% | 12.0014% | 12.0015% |
| 12 | helix does reach 12% | pass | pass |
| 13 | no grade change over 6% in a wheelbase | 6.0000%, 6.0014% | 6.0000%, 6.0014% |
| 14 | four seams a route | 4 and 4 (folds) | 4 and 4 (1 m curves) |
| 15 | inside radius at least 5.5 m, chord middles too | 5.50053 m | 5.50047 m |
| 16 | a quarter turn | 90.00000° | 90.00000° |
| 17 | every lane at least 6.9 m | 6.9010, 6.9010, 6.9004, 6.9010 | 6.9010, 6.9010, 6.9003, 6.9010 |
| 18 | no gap | 0.00 m of 558.7 m | 0.00 m of 542.3 m |
| 19 | nothing below the ground | 0.0000 m | 0.0000 m |
| 20 | a 13% ramp fails on grade | pass | pass |
| 21 | a 7% transition fails as a transition only | pass | pass |
| 22 | no transition fails as a transition | pass | pass |
| 23 | a 6% transition shorter than the wheelbase fails | pass | pass |
| 24 | inside edge 2 cm in fails on radius | pass | pass |
| 25 | outside edge 1 cm in fails on lane | pass | pass |
| 26 | **one triangle missing fails as a gap** | pass (the ramp's first triangle) | **fails as copied; passes with a triangle half way up** |
| 27 | a deck 5 mm off its ramp fails as a gap only | pass | pass |
| 28 | a deck 2 cm high fails as a gap | pass | pass |
| 29 | a wall removed fails as a gap only | pass | pass |
| 30 | a lost prefix fails on names | pass | pass |
| 31 | the helix missing fails on names | pass | pass |
| 32 | sunk 10 cm fails on frame | pass | pass |
| 33 | a road wound face down fails on frame only | pass | pass |
| 34-36 | the reader's three refusals | pass | pass |

- **Row 26, the one I changed.** The Blender ramp's first triangle stood 4 m up its ramp. This ramp's first triangles are 0.25 m long and rise 0.9 mm off the pad they lie on. A hole there still has road under it within the rule's 2 mm, so it is no gap; that copy fails on its lane only (the assertion's message was `lane`). The row now takes a triangle half way up. The checker did not change. The test's comment says this.
- **Row 14 passes for a different reason.** The seam counter groups grade changes less than 0.3 m apart. A 1 m curve with rows every 0.25 m reads as one seam. A longer curve reads as many (22 on the 8 m version in §5). The row counts folds; on a curved piece it counts whatever the row spacing makes of a curve.

The 13 rows added after the 36 (what only a piece laid in node can be asked):
- the committed fixture is a fresh build, byte for byte;
- the mesher reports no fold; the least margin is the helix's, at its inside edge, between 0.5 and 0.7;
- the helix's centre line is a vertex row; read over 1 m chords it is at most 12% and reaches it;
- at the builder's default mesh settings the centre line is inside a quad, the short-step read breaks the grade rule and the chord read stays within 0.1% (§4);
- no wall stands in a lane; a wall moved 0.4 m in is seen;
- the track folder is written and its kn5 reads back; a folder that exists is never written over;
- a grade outside 0 to 0.5, a curve too long for its transition, a curve of no length and a chord longer than the line are each refused.

## 4. The centre line against the mesh's rows (the chair's mid-lap order)

**In the committed fixture the centre line is a vertex row:** 9 vertices across (8 quads), the middle one at 8.9515 m; 58 rows round the quarter, 1.59° apart. That is not what `buildMesh` does by itself.

| | The fixture (chord error 1 mm, a vertex every 0.9 m across) | The builder's defaults (chord error 2 cm, every 1 m across) |
|---|---|---|
| Vertices across the 6.9 m lane | 9 (8 quads) | 8 (7 quads) |
| The centre line | **a vertex row** | **inside a quad, 0.493 m from the nearest row** |
| Rows round the quarter | 58, at most 1.59° apart | 16, at most 6.36° apart |
| Grade over short steps (my rows' read) | 12.0015% | **12.7253%** |
| Grade over 1 m chords | 12.0002% | 12.0614% |
| Grade change in a wheelbase | 6.0014% | **6.7250%** |
| Inside radius at chord middles | 5.5005 m | **5.4925 m** |
| Lane at its narrowest | 6.9003 m | **6.8904 m** |
| Findings | none | lane, radius, grade, transition |

Command for both columns: `node blender/drivetest/report.js` (sections "THE FILE" and "AT THE BUILDER'S DEFAULT MESH SETTINGS"). Both are the same segments, a helix laid at exactly 12%.

- **Why the default read is 12.73%.** O's reason holds here: a triangle carries the grade of the row its long edge lies on. With the centre line between rows at 8.459 and 9.444 m, the short-step read alternates between 11.4% and 12.7% (the report lists 31 "grade changes" round the turn). calc: 12% × 8.9515 / 8.459 = 12.70%.
- **A 1 m chord is not long enough on the default mesh:** its facets are about 1 m long (6.36° at 8.95 m), so the chord read is still 0.06% over.
- **The radius and the lane fail for the plain reason:** a 6.36° chord's middle is 8 mm inside its ends.
- **For C's blockout, what to carry:**
  1. Mesh a drive lane with `buildMesh(path, segments, { chordErr: 0.001, maxAcross: 0.9 })` and offer stations every 0.25 m (`buildPath`'s `step`). `maxAcross` must give an even number of quads for the lane's width: 0.9 does for 6.9 m.
  2. Lay the lane 1 mm over the rule (inside edge 5.501 m, lane 6.901 m), as the Blender piece does, so a 1.6° chord's middle still meets it.
  3. Read the grade on a vertex row, or over a chord several facets long. `blender/drivetest/reads.js` has both reads (`rowsAcross`, `chordGrade`).
- The defaults are sized from race tracks, by `mesh.js`'s own comment (:27-31). Nothing is wrong with them there. inferred: I did not test them on a turn of race-track radius.

## 5. Clearance beside the Blender piece, and what a longer curve buys

Rise of the surface toward the car, mm, the same model as the testpiece's §5 (`clearance` in `measure.js`). Blender figures: `node blender/testpiece/clearance.js` → `E/blender_piece_clearance.txt`. Builder figures: `E/report_12.txt`.

| Seam | Drift | Box, Blender | Box, builder | Body, Blender | Body, builder |
|---|---|---|---|---|---|
| ramp, 0→6% dip | 0° | 0 | 0 | 65 | 58 |
| ramp, 6→12% dip | 0° | 0 | 0 | 65 | 58 |
| ramp, 12→6% crest | 0° | 51 | 43 | 51 | 44 |
| ramp, 6→0% crest | 0° | 51 | 44 | 51 | 44 |
| helix, 0→6% dip | 0 / 30 / 60° | 3 / 13 / 23 | 0 / 12 / 20 | 83 / 66 / 48 | 74 / 65 / 48 |
| helix, 6→12% dip | 0 / 30 / 60° | 21 / 29 / 24 | 21 / 25 / 21 | 83 / 72 / 48 | 74 / 69 / 48 |
| helix, 12→6% crest | 0 / 30 / 60° | 62 / 63 / 41 | 52 / 53 / 29 | 64 / 67 / 43 | 54 / 55 / 32 |
| helix, 6→0% crest | 0 / 30 / 60° | 51 / 46 / 33 | 44 / 38 / 24 | 51 / 46 / 33 | 44 / 39 / 24 |

- **The most rise under the box falls from 63 mm to 53 mm**, and on the ramp's crests from 51 to 44. That is the 1 m curve in place of a fold.
- The two pieces differ at the helix's ends: the Blender piece folds from 6% to 12% on the turn's first row, this one finishes its curve on the straight before it. So the helix rows compare a fold in a turn with a curve on a straight.
- **A longer curve buys more, and it is a call, not something I built in.** The same piece with each transition as one curve from the flat to 12% (two 4 m curves end to end, 8 m, no half-grade stretch; `report.js`, last section): no finding, the grade change within a wheelbase 5.9982%, **most rise under the box 23 mm on the ramp and 29 mm on the helix; under the body 38 and 51 mm.**
  - inferred, from these and the testpiece's §5 (the drawn bellies stand 60 to 198 mm off the ground at rest, nine of them under 80 mm): under the middle of the car a crest asks 51 to 63 mm at a fold, 44 to 53 mm with the 1 m curves as built, and 23 to 29 mm with the one curve. The lowest belly (60 mm) clears the built piece by 7 mm and the one curve by 31 mm. The three cars drawn a further 0.10 m lower by their own offset clear neither.
  - The "under the body" figures (38 and 51 mm) are at the dips, where the nose reaches ahead; they are not the belly.
  - It is not the parking rule's wording: there is no stretch held at half grade. It keeps the rule as my rows read it (at most 6% within a wheelbase).
  - It is longer: the helix's straights become 8 m, and the ramp rises 2.52 m over the same 29 m.
  - **His call, or the map's:** a held half-grade stretch (as built), or one curve.

## 6. Decks (the packet's question for C)

What I saw, from building the pad and the landings:
- **A rectangle with no hole can be a profile.** My pad is one straight level segment, 70 m wide, swept 110 m. checked: `report.js` → the pad reads flat at 0.0000 m, every pad row of the test passes. With `maxAcross` and `maxStep` at 10 m it is 12 × 8 vertices, 154 triangles (checked: a `node -e` count over the fixture's meshes).
- **A landing in line with its ramp needs no weld at all.** Each landing here is the lane's own path carried on level, so it starts on the ramp's last station row. checked: 0.00 m unguarded, and the rows that move a deck 5 mm or 2 cm still go red, so the checker can see a crack there.
- **What a profile cannot be** (by reading `mesh.js` and `profile.js`, not by a failed build): a deck with a hole in it (the helix well), an outline that is not a rectangle, or a deck that a ramp joins part way along a side with shared vertices. A ribbon's rows run across its own width only. A ramp leaving a deck's side meets it as a T: its first row lies on the deck's edge but shares no vertex with it.
- **Where two lanes cross or merge, they cannot be two ribbons.** inferred: each would lay its own surface over the same floor.
- **So the map's lean holds for a parkade deck, with one change.** The deck's drive lane, where it runs in line from one ramp to the next, should be the same builder path (no weld). The rest of the floor is one flat mesh whose boundary takes its vertices from the builder's rows: the lane's edge vertices and each ramp mouth's end row. `drivepiece.js`'s `wallsOf` already finds those vertices (the open edges of the drive mesh, welded at 0.1 mm); a deck mesh would start from the same list.
- **Not built, not tested:** a flat deck mesh welded to builder rows. My pad is not welded to the routes: each route's foot lies on it (the old piece's way), and the rule takes that as held. Whether a T with no shared vertex matters to the game's physics is not in the research index; inferred: the gap is float rounding, about a micron.

## 7. Corrections of mine

- **My first layout put the curve from 6% to 12% inside the turn.** The yaw curvature has to follow cos(pitch) to keep a circle in plan, and it can only run straight between a segment's ends. A probe showed the turn's top row 19 µm off its axis. I moved both curves onto the straights, which is also the testpiece's own design (12% for the whole quarter). Found before any test ran on that layout.
- **My first read of the helix was wrong by construction:** the checker lost the turn's top end (a 12.66 m "break", grades with the wrong sign). The cause was the end row's float32 scatter, not the geometry. The snap in §1 is the fix; I did not touch `measure.js`.
- **An edit that did not apply.** One of my edit scripts failed on the copied test file's line endings. The chain stopped there and nothing ran on a half-edited file; I saw the error and redid it.
- **`rowsAcross` first reported 11 rows across where there are 9** (rounding split two rows). Fixed before the commit. The test row that uses it read only the distance to the nearest row, which was right both times.
- **I chained work behind the gate read.** Several commands ran `heavy-run --status` and then a build or a test in the same line, so the status was printed, not read, before the work started. Every read printed "EXCLUSIVE HOLD: none". Had a hold been up, the work would have run under it. This is the same slip as the testpiece's, in a new form.
- **I did not run `--wait-game` before my runs**; I read `--status` only. checked at the end: `heavy-run.js --wait-game` → "no game of his running". Every run of mine was a node script under a second; I took no timing.
- **The wall code's first weld was by rounding,** which can split one place into two and raise a wall across a lane. I replaced it with a weld by distance before the first test run, and added the row that no wall stands in a lane.
- I did not re-open READ FIRST 1, 4, 5, 6 and 7 in this session (said at the top).

## 8. Left out, and why

- **Spawn, pit and timing markers:** not asked; no drive in this lap. The builder's own `src/markers` places them on a path, so on this piece they would come from tested code and not from a Blender empty (the testpiece's worry).
- **The spline document form:** §1.
- **A flat deck welded to builder rows:** not mine to build; §6 says what I saw.
- **The builder's own `weldSeams` and `mergeForAc`:** not run. They act on seam meshes and on meshes named by piece number; this piece has no seam mesh (every row is shared) and its parts are named for the rule.
- **The full suite:** the lander's. No existing file changed.
- **A drive:** his, later.

## 9. For Harmonia: the code-map and changelog lines (neither file is mine here)

MAP.md:
- `blender/drivetest/drivepiece.js`: `buildDrivepiece()`, the drivable test piece laid as `src/geom` segments through `buildPath` and `buildMesh` (pad, 12% ramp, a quarter of the helix, landings), named for the game's physics, with walls raised on the road's open edges; `toGlbBytes(scene)`.
- `blender/drivetest/build_drivetest.js`: the command that writes the piece's `.glb` and, with `--ac`, its track folder (`writeAcFolder`).
- `blender/drivetest/reads.js`: `chordGrade`, `rowsAcross`, `stretches`: a grade over a chord, a turn's rows against its centre line, the stretches that hold a grade, each read from the exported mesh.
- `blender/drivetest/report.js`: prints the piece as measured, and the same piece at the builder's default mesh settings and with one-curve transitions.
- `test/blender_drivetest_geometry.test.js`: the hand-made piece's 36 rows on the builder-laid fixture, then 13 rows only a piece laid in node can be asked. No Blender.
- `test/fixtures/blender_drivetest/drivetest.glb`: the committed export (167,476 bytes).

CHANGELOG (Added): The drivable test piece laid a second way, by the builder's own road geometry in node: the same ramp and quarter helix as the Blender piece, held to the same parking-ramp rule by the same checker, with the mesh settings a tight turn needs and a report that reads the grade both on a vertex row and over a chord.

Run at the landing: `node --test test/blender_drivetest_geometry.test.js test/blender_testpiece_geometry.test.js` (83 rows, about 2 s).

## 10. Left on disk, left running

- Worktree `C:/consonance-scratch/a-l393-drivetest/` on `a-l393-drivetest`, clean. It stays for the gates and stage 2; remove it once landed. The testpiece worktree is as it was.
- Evidence `C:/consonance-scratch/a-l393-drivetest-evidence/`: the red and green logs, `report_12.txt`, `beside.txt`, `second_read.txt`, `blender_piece_clearance.txt`, the track folder `t180b_drivetest/`, three builds of the glb, and my one-off scripts (`probe1.js`, `edit1.js`, `mktest*.js`, `beside.js`, `second_read.js`).
- Nothing of mine is running. No Blender ran, no game, no window.
- This file, one line in `exo_memory/map/A.md` and my carry `exo_memory/pinned/A.md`, committed by path in the room's checkout, not pushed.

BASE: C:/consonance-scratch/a-l393-drivetest b7b840924b9f7909c135e9616292243ca826befe
SOURCES: exo_memory/loop/packet_l393_drivetest_2026-12-21.md · exo_memory/loop/map_blender_world_2026-12-21-L.md:285-304 · C:/consonance-scratch/o-l393-driveread-lh/exo_memory/handback/p-l393-driveread-O_2026-12-21.md:50-55 · exo_memory/handback/p-l393-testpiece-A_2026-12-21.md · C:/consonance-scratch/a-l393-drivetest/src/geom/path.js:8-17 · C:/consonance-scratch/a-l393-drivetest/src/geom/mesh.js:22-36,212-247 · C:/consonance-scratch/a-l393-drivetest/src/geom/profile.js:112-120 · C:/consonance-scratch/a-l393-drivetest/src/export/fromwords.js:215-232,458 · C:/consonance-scratch/a-l393-drivetest-evidence/report_12.txt · C:/consonance-scratch/a-l393-drivetest-evidence/beside.txt · C:/consonance-scratch/a-l393-drivetest-evidence/second_read.txt
NEXT: C blockout2 reads this file (§4's three settings and §6) before it lays any drive surface when the graph delivers its packet; Harmonia lands a-l393-drivetest 8e1a198 as kept and runs both test files when the app rings [graph:L393 →Harmonia]
