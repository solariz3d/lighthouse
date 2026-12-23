# L404: three small hub fixes to land after free (librarian, L, 2026-12-23 05:5x)

**HIS:** 05:38 "ahhh the confusion is the stupidity of not having the themed option both in builder settings, and hub settings". 05:40 "also, some of the car camera shots come way too close up. also weird bug", with a picture named "when the camera gets close to the exit road the texture disapears relative to the angle of the camera straight on u can see the line where it starts".

**Branch:** `lib-hub-theme` in `C:/Users/zackn/Downloads/t180-track-builder` (worktree `C:/consonance-scratch/lib-hub-theme`), three commits on 935f8ec, so one can be left out:

| commit | what | files |
|---|---|---|
| e84b6d3 | The gate's road lay 2.5 mm under the sand (made at -50 mm, the land stores -47.5); only a depth offset showed it, and that fades close to. Now 2 cm over | `hub/roads_shape.js`, `hub-roads.test.js` |
| 456ec56 | Seven car shots moved back: half the car's length in the picture, 1.2 m or more from it, and a test for both | `idleshots.js`, `world-idleshots.test.js` |
| d06c88f | The theme on the hub's own Settings page; one setting with the builder's | `home/boot.js`, `home/settings/page.js`, `settings.css`, two tests |

- **Seams:** none with A's `landdraw.js` or O's `desert.js`; neither is touched. `CHANGELOG.md`: three entries of mine, keep both sides.
- **It changes the picture** (the road and the shots), so it goes in after P's comparison, never into a compared branch.
- **Checked:** each new test red before its fix; 118 of 118 over the nine test files that read these; the theme row looked at in the real page in three themes, and the builder opens in the theme chosen in the hub.
- **No new files,** so no MAP.md lines.
- **Not checked:** the shots with his real cars (the made-up car only); that is his to see.

**05:53, ready.** The road seen from his angle at 2560x1440, before and after: the straight cut across it is there on 935f8ec and gone on the branch (`C:/consonance-scratch/lib-hub-look-{old,new}-road2.jpg`). The three changed test files run again on the last commit: 30 of 30. Tip: `d06c88f`.

**06:2x, a fourth, on its own branch:** `lib-sheets-lie`, on top of `d06c88f`. His question was whether the road's fault was anywhere else; it was, in patches: the places' shade and lamplight and the desert's roads. Files: `kit/shadow.js` (landPatch), `outside/landdraw.js` (`drawRoads` only, not lines 45 or 70), one line each in `areas/{dam,farms,nuclear,base,grandstand}/index.js`, `world-lie.test.js` (new, its MAP line in). 8 of 8, red 7 of 8 before; 124 of 124 beside it. Merges clean with the A, B, C and O branches. It draws finer sheets: farms 79k to 285k triangles, plant 54k to 213k, dam 52k to 162k, airfield and grandstand fewer than before; its cost on the card is not measured. It can be left out alone: land `d06c88f` instead. Ready when its pictures are looked at.

**06:36, the fourth is ready.** Tip: `lib-sheets-lie` 469ed3e, which holds d06c88f, so landing it lands all four. Seen old against new at 2560x1440 in 19 places with the close versions in (`C:/consonance-scratch/lib-lie-sheet.jpg`, `lib-lie-sheet2.jpg`): the track by the plant had a straight cut and now runs on; the dam's shade had a wedge missing and has it; the ground by the plant's wall is shaded where the wall shades it. Nothing worse in the pairs that differ. The grandstand's four show no difference; the airfield gave no spot by a building to look at; the dam's lamplight at night was not pictured, only measured. Not measured: what the finer sheets cost a frame.
