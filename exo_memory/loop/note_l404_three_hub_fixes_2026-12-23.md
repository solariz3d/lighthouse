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
