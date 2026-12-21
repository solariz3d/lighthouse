# L393 driveread: O's hand-back (2026-12-21)

VERDICT: GREEN

Every figure the packet names was measured from the exported glb, with my own reader, and each agrees with A's within the packet's 1 cm / 0.1%. The kn5 written through A's chain carries the same triangles and the same winding as the glb, and A's test goes red on a mutation A did not use. Nothing here should stop the piece going to him. Before he drives it, three things for the librarian's announcement (§2, §3): the drawn belly on the crests (A's §5, which I confirm); a nose-in drift puts the drawn body 88 mm into the dip; and the pad runs on under the whole ramp and helix.

READ FIRST opened: 2 (the map's :36-85 whole, and :212-260 by grep for Must 9-12, the test piece and the falsifier); 3 ("Answer first" :12-25, "Numbers" and "What it asks of a track" :102-165); 6 (§2 only, :67-91, for the export answer). **Not opened:** 1, 4, 5, 7 (the taste, the scale sheet, the showroom concepts and his showroom words judge the stills and the world, not a parking ramp's geometry), 6's §3. From `research/INDEX.md`: I did not scan the index itself. I opened `t180_why_a_car_goes_through_a_road_2026-11-27.md` (by grep for stacked or overlapping surfaces, then :190-209), because A's hand-back named it.

BASE: C:/consonance-scratch/o-l393-driveread-lh def871239ca8488ddd0fc33c809b24273aa2879e

TIER: prove it (the packet's). Node `driveread` of graph L393, delivered on A's testpiece green. Packet `exo_memory/loop/packet_l393_driveread_2026-12-21.md`. A's hand-back `exo_memory/handback/p-l393-testpiece-A_2026-12-21.md`. Landing packet: `exo_memory/loop/packet_l393_land_2026-12-21.md`.

What I read from: branch `a-l393-testpiece` fetched from origin into my own clone `C:/consonance-scratch/o-l393-driveread/t180` (`git fetch origin a-l393-testpiece` → FETCH_HEAD 111c3a8, the sha A names), read-only. checked: `sha256sum test/fixtures/blender_testpiece/testpiece.glb` → `0a2cfef47545cc7a…`, the hash A gives. A built no kn5 to keep, so I wrote one (§4).

**Evidence folder:** `exo_memory/handback/p-l393-driveread-O_2026-12-21_evidence/` (on this branch). Every command below was run from inside it, and `<glb>` is the fixture path above.
- `glbread.js`: my glb reader, written from the glTF 2.0 spec. It does not use A's `glbscene.js` or `test/glb_read.js`. It applies node transforms (there are none: `node glbread.js <glb>` → "nodes with a transform: 0"; 12 meshes, 4,231 verts, 2,862 tris, 161,864 bytes, generator "Khronos glTF Blender I/O v5.3.43"; all agree with A).
- `measure_o.js` → `measure_fixture.txt`: items 1-3.
- `facet_grade.js` → `facet_grade.txt`: grade read off the vertex rows.
- `kn5_against_glb.js` → `kn5_against_glb.txt`, `kn5_mutant_against_orig.txt`: item 4.
- `mutate_radius.js`, `a_test_baseline.txt`, `a_test_mutant_r540.txt`, `measure_mutant_r540.txt`: item 5.
- `measure_a13.txt`: my measure on A's 13% build.

## How my vantage differs from A's

- **The helix axis is fitted, not assumed.** It is a least-squares circle through the inside-edge vertices, and separately through the outside edge. checked: both give (0.00000, 0.00000), r 5.50100 and 12.40200. So A's "origin on the helix's axis" holds.
- **Grade is sampled every 1 cm** by a vertical ray into the road triangles along the centre line. The seams are found from the samples, not from where the script put them.
- **Lane width is measured twice:** a line cast across the road to the road's edges, and the clear width between the wall faces 0.3 m above the road.
- **Clearance is exact over the footprint, not sampled.** The road is piecewise flat and the wheel plane is flat, so the most the road rises above the plane is at one of three places: a road vertex inside the footprint, a road edge crossing the footprint's edge, or a footprint corner. I evaluate every one. The wheel plane is the least-squares plane through the four contact points (3.43 m wheelbase, 1.8 m track). The box is 3.0 × 2.0 m and the body 5.60 × 2.36 m, both centred mid-wheelbase.
- **Both drift signs.** A gave 30° and 60° without a sign (§2).
- **Can it see a failure?** Yes. On A's 13% build (`node measure_o.js …/a-l393-testpiece-evidence/testpiece_13.glb measure_a13.txt`) it reads ramp 13.0000%, helix 13.0015%, every seam 6.500%. On my radius mutant it reads 5.39954 m.

## 1. Grade, transitions, radius, lane: all agree

Command: `node measure_o.js <glb> measure_fixture.txt`.

| Figure | O (from the export) | A | Agrees |
|---|---|---|---|
| Ramp, centre-line grade at most | 12.0000% | 12.0000% | yes |
| Helix route, centre-line grade at most | 12.0014% | 12.0014% | yes |
| Ramp seams (s from 5 m before the foot) | 5.00, 9.00, 30.01, 34.01 m: 0→6, 6→12, 12→6, 6→0%, each change 6.000% | 5.00, 9.00, 30.00, 34.00 | yes (1 cm sample step) |
| Helix seams | 5.00, 9.00, 23.07, 27.07 m: the same four, each 6.000% | 5.00, 8.99, 23.07, 27.06 | yes |
| Most change between one wheelbase's mean grade and the next | ramp 6.0000%, helix 6.0000% | 6.0000%, 6.0014% | yes |
| Rise | ramp 3.0000 m, helix route 2.1673 m | 3.000, 2.167 | yes |
| Helix inside radius, chord middles included | 5.50053 m | 5.5005 | yes |
| Lane, road edge to road edge | ramp 6.9010, entry 6.9010, helix 6.9004, exit 6.9010 m | the same four | yes |
| Lane, wall face to wall face 0.3 m over the road | ramp 6.9010, helix route 6.9004 m | (A's `walls_clear` is a points check, not a width) | the walls stand at the road's edges |
| Helix inside-edge grade | 19.529% | 19.53% | yes |
| Helix outside-edge grade | 8.670% over a 1 m chord (`facet_grade.txt`, r 12.392) | 8.66% | yes; see the next bullet |

- **One difference over 0.1%, and why it is not a disagreement.** My first outside-edge read was 9.026% (`measure_fixture.txt`), sampled every 6 mm, 1 cm inside the edge. That is one flat triangle's own slope. Read over a 1 m chord at the same radius it is 8.670%; the true helicoid's k/r there is 8.668%. checked: `node facet_grade.js <glb>` → `facet_grade.txt`.
- **A finding about the test's grade row, for the blockout.** Off the vertex rows, a 1 cm read finds facets up to 12.825%, while a 1 m chord stays within 0.04% of the helicoid. checked, `facet_grade.txt`: at r 8.9415 (1 cm inside the centre row) 12.314% over 1 cm, 12.016% over 1 m; at r 8.90, 12.825% against 12.081%.
  - The reason: a triangle with an edge on the inner row carries that row's grade tangentially (calc: 12% × 8.9515 / 8.3764 = 12.824%).
  - **The piece's 12.0014% is honest only because its centre line lies on a vertex row:** 12 quads across, so row 6 is the centre (checked: 61 vertices at r 8.951/8.952 in the helix mesh).
  - The mutant shows what happens otherwise. Moving the inside edge moves A's centre line off the row, and A's checker reads the helix at 12.32% (`a_test_mutant_r540.txt`), with no vertex near the centre moved.
  - For C's blockout: cut the helix an even number of quads across, or measure grade over a chord, not over a facet.

## 2. Clearance at every seam, beside A's

Same command. Rise of the road above the wheel plane, the most within 2.5 m of each seam, in mm. A's figures are from A's hand-back §5.

| Route | Seam | Drift | Box, O | Box, A | Body, O | Body, A |
|---|---|---|---|---|---|---|
| ramp | 5.0, 0→6 dip | 0° | 0.0 | 0 | 65.1 | 65 |
| ramp | 9.0, 6→12 dip | 0° | 0.0 | 0 | 65.1 | 65 |
| ramp | 30.0, 12→6 crest | 0° | 51.4 | 51 | 51.4 | 51 |
| ramp | 34.0, 6→0 crest | 0° | 51.4 | 51 | 51.4 | 51 |
| helix | 5.0 dip | +0/30/60° | 0.7 / 13.3 / 23.0 | 3 / 13 / 23 | 83.8 / 65.5 / 48.4 | 83 / 66 / 48 |
| helix | 9.0 dip | +0/30/60° | 21.0 / 29.3 / 24.3 | 21 / 29 / 24 | 83.8 / 72.9 / 47.2 | 83 / 72 / 48 |
| helix | 23.07 crest | +0/30/60° | 63.3 / 64.3 / 41.2 | 62 / 63 / 41 | 65.7 / 67.7 / 43.7 | 64 / 67 / 43 |
| helix | 27.07 crest | +0/30/60° | 51.4 / 45.8 / 29.1 | 51 / 46 / 33 | 51.4 / 46.3 / 29.5 | 51 / 46 / 33 |

- **The largest difference is 3.9 mm** (helix 27.07, 60°: 29.1 against 33), under the packet's 1 cm. Whole routes: helix box 63.3 / 64.3 / 41.2 mm against A's 62.2 / 63.1 / 40.3. Mine is about 1 mm higher on the crests, as an exact maximum over the footprint should be against a sampled one.
- **A's 51.4 mm by hand holds** (half the wheelbase × half the grade change, 1.715 × 0.03). So does the 65.1 mm dip (the 1.085 m overhang × 6%).
- **New: the sign of the drift.** My + is nose away from the helix axis. My − is nose toward it, into the turn, the ordinary way to drift a corner. calc: at the arc's start the heading is (0, −1); turned −30° it is (−0.5, −0.87), toward the axis at −x. A's figures match my +.
  - **Nose in (−30° / −60°), helix:** box at most 45.8 / 32.0 mm, lower than nose-out. **Body at the 6→12 dip: 76.4 / 87.7 mm, higher than any figure A gave (83).** Rows: 5.0 dip 13.3 / 23.0 box, 70.7 / 72.9 body; 9.0 dip 13.4 / 28.3, 76.4 / 87.7; 23.07 crest 45.1 / 32.0, 56.9 / 51.6; 27.07 crest 45.8 / 29.1, 46.3 / 29.5.
  - **Ramp, ±30° / ±60°:** the same both ways (a straight is symmetric). Box at most 45.8 / 29.1 at the crests, 13.3 / 23.0 at the dips.
- **So the worst figures are:**
  - under the box, 64.3 mm, nose out at 30°, where the helix ends;
  - under the drawn body, 87.7 mm, nose in at 60°, at the dip where the helix's 12% begins.
- **My judgement:** I agree with A's prediction that the box does not touch at ramp speed. It rests on A's inferred 285 to 350 mm of room on the level, which I did not re-derive. The body figure strengthens A's §5 warning: at a dip the overhangs sweep the road, and a 6.671 m car (A's note) sweeps more, about 99 mm (calc, A's). A belly or a nose seen in the road is the drawn body, not the falsifier.

## 3. Gaps, overlaps, normals

Same command, `[surface]` section.
- **No gap.** 230 road boundary edges (welded at 1 mm across meshes), 558.72 m in all. Of that, 544.91 m is met by a wall face within 2 mm and 13.80 m by another road mesh at the same height; 0.00 m is open. 0 edges are shared by more than two triangles. The 13.80 m is the two 6.9 m foot edges where the ramp and the helix entry start on the pad. The centre-line sampling found road under every 1 cm sample on both routes.
- **No normal faces down.** 0 of 1,806 road triangles face down by winding, and 0 are degenerate. The least normal-y is 0.98146 (helix: a 19.5% slope at the inside edge, which agrees with §1). The kn5 keeps the winding (§4).
- **Overlap, a finding: the pad runs on under the ramp, the helix and both decks.** On a 0.25 m grid, 10,163 of 123,200 points meet two road surfaces at different heights. That is about 635 m², the whole footprint of the raised road. At 1,357 points the two are under 0.5 m apart: the low end of the ramp and of the helix entry. The least is 8.2 mm, at (−45.86, 18.34), 14 cm up the ramp's foot.
  - My first pass picked "the road surface nearest the last height" and read the ramp as flat 0%, because it stayed on the pad. Fixed to "the topmost road surface no more than 0.1 m up" (§6).
  - inferred, not tested: it should not hurt the drive. The tyre and the downforce ray meet the upper surface first. The builder already lays a road sheet 0.3 m under its own road as a catch (`research/t180_why_a_car_goes_through_a_road_2026-11-27.md`:194). The breaks that research records came at 55-90 g, not at ramp speed.
  - Two things it could do: z-fighting where the ramp's first metres sit millimetres over the pad, a look and not physics; and, under CSP's soft road (`MAX_DEPTH=4`, same file :194), a second `1ROAD` sheet within reach of a sinking box. For the blockout, decks over decks are the building itself, so this is the shape of every level. The pad needs no hole for this drive; the choice is the blockout's.

## 4. A's export-path answer: I agree

- **The lines A cites read as A says**, checked by `git show b7b840924:<file> | sed -n`:
  - `src/export/gltf.js`:54 is `toGlb(scene, …)`, scene to glb; :134 writes the JSON chunk header.
  - `src/export/blender.js`:26-29 sends the way back to the game through FBX and ksEditor, by hand; :39 calls `toGlb`.
  - `src/export/acready.js`:32 is `flattenForAc(scene)`; :258 is `ensureDiffuse(scene)`.
  - `src/export/kn5write.js`:104 is `writeKn5(scene)`.
  - `src/export/trackfiles.js`:31 is `MESHES=1ROAD?`; :226 is `writeTrackFiles(dir, scene, { …, kn5Files, desc, road })`; :196 makes `road` optional.
  - `src/export/markers.js`:8: a marker's forward axis is the third row.
  - `test/glb_read.js`:82 returns raw accessors; `app/test/blenderexport.test.js`:19 requires it.
- **A different search, the whole tree and not four folders:** `git grep -n -i -E "GLTFLoader|loadGlb|importGlb|fromGltf|parseGltf|gltf::|readGlb|\.glb['\"]\s*\)" b7b840924`. It finds only test readers, the vendored three.js comments, and `src-tauri/src/lib.rs`:923.
  - lib.rs:923 is glb **to FBX**: it hands the written glb to Blender (`blender::run_fbx`). That is the outbound direction.
  - No gltf crate in `src-tauri/Cargo.toml` and none in `package.json` (both grep empty).
  - So nothing takes a glb into a scene, and `sceneFromGlb` is the missing piece, as A says.
- **The kn5 from A's chain carries what I measured.** `node kn5_against_glb.js <t180 clone> <glb>` → `kn5_against_glb.txt`:
  - glb → `sceneFromGlb` → `flattenForAc` → `ensureDiffuse` → `writeKn5` gives 205,340 bytes (A's figure), written to a temp folder and removed;
  - read back by `tools/kn5.cjs`, 12 of 12 meshes have every triangle of my glb reading, at 0.1 mm, with the same winding; 0 differ;
  - 0 road triangles face down in the kn5;
  - 0 dummies: no `AC_` markers, so the folder is not drivable yet (A's §1 list stands).
- **The comparison can fail:** fed the mutant's kn5 against the original glb (`kn5_mutant_against_orig.txt`), 4 meshes differ (helix 240 triangles, entry 8, exit 8, helix walls 388).
- Names: 12 unique names with no `.001` suffix (glbread output), so the duplicate-name breakage in READ FIRST 6 §2:78-79 does not arise.

## 5. A's test on a mutation A did not use: red

A's own rows change a copy in memory, and its radius row moves the edge 2 cm. **Mine is a 5.4 m inside radius, made in the glb's own bytes.**
- `node mutate_radius.js <orig> <out>` moves 1,298 vertices of the helix road and its walls, within 0.6 m of the inside line, 0.101 m toward the axis. That is radial on the arc and perpendicular on the entry and exit. It rewrites the accessors' min and max and writes a valid glb (161,864 bytes, sha256 `82c32d2a9dbe7b48…`).
- checked by my reader: inside edge 5.39954 m (`measure_mutant_r540.txt`); 0.00 m of open edge.
- In my clone: baseline `node --test test/blender_testpiece_geometry.test.js` → **tests 36, pass 36, fail 0** (`a_test_baseline.txt`). Then the mutant copied over the fixture, the same command → **tests 36, pass 24, fail 12, exit 1** (`a_test_mutant_r540.txt`). Then the original copied back: `cmp` → identical, and `git status --short | wc -l` → 0.
- **It goes red on the claim:** "the helix's inside radius is at least 5.5 m, at the middles of its edges too" fails with "1ROAD_helix's inside edge comes within 5.400 m of the axis, under 5.5 m".
- The other 11 failures follow from the change: the "fixture breaks no rule" row; grade and transition (12.32%, the off-row facets of §1); and the in-memory rows that expect exactly one rule and now see `radius` beside theirs.

## 6. What "What it asks of a track" (READ FIRST 3, :140-164) asks, and what the piece does

| It asks | The piece |
|---|---|
| A physics surface under the car, along its down axis (:142-144) | **Meets.** There is road under every 1 cm of both centre lines and 0 m of open edge. The pad under everything is a second surface below. The installed car's 0.9 m sensor (:19) always finds road. |
| Surface names: none needed (:145-147) | Meets. `1ROAD_` and `1WALL_` only; the kn5 keeps them, and `surfaces.ini`'s soft block takes `1ROAD?` (`trackfiles.js`:31). |
| Width: nothing stated; a 30-60° drift sweeps wider than 1.8 m (:148-150) | **Meets for one car.** 6.9004 m between the wall faces, against the map's 6.0 m swept at 60° (map :80). Not for two cars drifting side by side (map :81). |
| Flight: the stabiliser is the pitch trim in the air (:151-152) | **Not modelled.** At T-180 speed a 6% crest is a launch (A's §2). The clearance model is static. |
| AI: a spline to follow, head only (:153-159) | **Misses, and does not need it for this drive.** There is no AI line and no `AC_` markers (0 dummies in the kn5, §4). He drives the installed v0.12.0 car, which has no opponent script (:158). |
| Collider at 0.2 m for custom tracks (:160-161) | The box sits as A's §5 places it; I did not re-derive the room under it. |

## 7. Corrections of mine

- **The first height pick read both routes as flat.** "Nearest to the last height" stayed on the pad under the ramp, and every grade read 0.0000%. Caught on the first run, because a flat ramp cannot be right. Fixed to the topmost surface no more than 0.1 m up.
- **Then the same cap clipped the wheels.** Every clearance read about 100 mm, the cap itself, even on the uniform 12% stretch, which must read 0. The uphill wheels sit 0.21 m over the centre, so they fell through to the pad. One pose debugged (`POSE=ramp,18.56,0 node measure_o.js …`, kept in the script) showed the uphill wheels landing on the pad. The wheels and the footprint now take 0.5 m, the box's height. After the fix the uniform stretch reads 0.00005 mm.
- **I took the 9.026% outside-edge grade as a disagreement** before measuring it over a chord. It was one facet (§1).
- **My mutation moved two rows, not one.** The 0.6 m window caught the 6.076 m row as well, so it went to 5.975. That doesn't change what the test is asked (the inside edge is at 5.400), but it is not the minimal mutation I meant.

## 8. Left out, and why

- **The room under the box on the level** (A's 285-350 mm, inferred): not re-derived. It is a reading of the car's files, not of the export, and A's §5 already cites it.
- **Jump jacks, floor-to-floor, and a landing after a crest:** not this node's.
- **The full suite:** the lander's. Only A's one test file ran, twice.
- **A 7% transition mutant:** the packet asked for one of the two. The radius mutant is the one A's in-memory rows came nearest to skipping, at 2 cm against 10.

## 9. Left on disk, left running

- My clone `C:/consonance-scratch/o-l393-driveread/t180`, branch `o-read` at 111c3a8, clean. It was cloned with `--reference C:/Users/zackn/Downloads/t180-track-builder`, so it borrows that repo's objects. Keep it until the land (the kn5 script needs a t180 checkout at 111c3a8; A's worktree would do too), then remove it.
- Also in `C:/consonance-scratch/o-l393-driveread/`: `fixture_orig.glb` (a copy of the fixture) and `testpiece_r540.glb` (the mutant). Both can be remade.
- My lighthouse worktree `C:/consonance-scratch/o-l393-driveread-lh` on `o-l393-driveread`, pushed. Remove it once landed.
- Nothing running. No Blender batch and no heavy run: every command was a single node process of 10 s or less. checked: `heavy-run.js --wait-game` → no game; `--status` → no hold, both slots free, at the start and before the mutant run. No AC folder was written and acs.exe was not started.

BASE: C:/consonance-scratch/o-l393-driveread-lh def871239ca8488ddd0fc33c809b24273aa2879e
NEXT: Harmonia land-L393 exo_memory/loop/packet_l393_land_2026-12-21.md when the graph rings it; the librarian carries §2's two worst figures and §3's overlap note with A's §5 into the drive's announcement
