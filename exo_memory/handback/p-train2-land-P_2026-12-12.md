# Train 2 (ledger L347): five hub branches on builder main, built and installed on L (pane P, machine L, 2026-12-12)

The orders:
- the chair's TRAIN 2 (09:16:50Z, TIER: prove it);
- correction 1 (09:16:55Z): say only what C's L338 hand-back says about the tiers;
- note 2 (09:58:33Z): o-l346-wayback rides train 3, not this one.

| what | value |
|---|---|
| **Pushed** | builder `main` f771313 → **`63535fb6e73ab30a1eb979415cd14d43162ba836`** (fast-forward: five merges plus the branches' own commits). Push gate **`allow`** at 2026-12-12T09:57:47.810Z, src 63535fb. `git ls-remote origin main` → 63535fb6e73a… |
| **Full JS set + TAP at 63535fb** | **4,343 tests, 4,309 pass, 3 fail, 28 skipped, 3 todo**, 1,418.2 s (heavy-run, BelowNormal, 09:24:34Z-09:48:12Z). The 3 fails are timing rows, and **each file passes alone** (§2) |
| **Rust** | not touched: `git diff --name-only f77131301 63535fb -- '*.rs' src-tauri/` → 0 files |
| **Installed on L** | sha256 **29239706A167F1633D442EE006A434FD551E0606AEDD56C917C01964CD0C822D**, 28,725,248 B, ProductVersion 0.5.0; the stamped compare is equal (§install) |
| **No release, no tag** | the version stays 0.5.0 |
| **Not in it** | o-l346-wayback a66ea29b0 (O's way-back cover), read clean by E's L348 after this build had started: train 3 (note 2) |

The landing worktree is `C:\consonance-scratch\p-land2\wt` (branch p-land2, at 63535fb, clean). The local main checkout was fast-forwarded to 63535fb and is clean.

## 1. The merges, in order, and how each conflict was resolved

Every head was checked by `git ls-remote` against the order before merging: 0e3e5d640, 58ea3458e, 43f0d89d5, eb5a86bab, c002629d1.

1. **`7985c84`**: b-l326-ringlight 0e3e5d640. Conflicts in **CHANGELOG.md** and **MAP.md**; world.js merged by git.
   - CHANGELOG: B's `### Fixed` after the Added and Changed sections already on main.
   - MAP: **the world line had been changed on both sides.** Main had A's L325 clause; B added a reference to its L326 test.
     - `line3.cjs` applied both edits to the base (bb49977) line. They do not overlap: A's at characters 946-1983, B's an insertion at 2048.
     - Checked that both edits are present: true.
2. **`c0f3ae4`**: o-l335-stall 58ea3458e. Conflicts in **CHANGELOG.md** and **MAP.md**; world.js merged by git.
   - CHANGELOG: O's Fixed entry after B's.
   - MAP: the world line again. O inserted its L335 clause at character 946, the same point where A's L325 clause begins. Both are kept, inside one bracket, so the line reads "L335 …; L325 …".
3. **`0c95272`**: o-l329-loading 43f0d89d5. Conflicts in **CHANGELOG.md** and **MAP.md**; page.js, controller.js, demo.js, home.css, index.html and loading.js merged by git.
   - CHANGELOG: O's two Added entries after C's arrows. This block opened *inside* the Added section, with its heading above it in the common text. `resolve.cjs` refused that with "text before a heading", and wrote nothing. **I patched it** to carry the heading in effect above the block (sha256 7af2c5e40b413bcf…), then re-ran it.
   - MAP: O's new `app/home/loading/` line after the intro line. O's copy of the intro line equals base (sha256 b732abb34a58 both, against my L330 line at 6f928f180c83), so main's line is kept.
4. **`bb4747d`**: c-l338-light eb5a86bab, with **`LIT_FLOOR = true` as C shipped it** (`world.js:82`). Conflicts in **world.js**, CHANGELOG.md and MAP.md.
   - **world.js, one block at :81.**
     - Base had `PIXEL_RATIO` and `SSR_HALF_ABOVE`. Main deleted both in L325, when they moved to `pixels.js`.
     - C's side carried them unchanged beside its two new lines, `LIT_KINDS` and `LIT_FLOOR`.
     - Kept: L325's deletion and C's two lines. Nothing else in the merged world.js names the two deleted constants (`grep`: 0).
   - MAP: C's new L338 line. C's copy of the world line equals base (sha256 bae1f38358b9 both), so main's is kept.
5. **`63535fb`**: c-l342-arrows c002629d1, which branched from f771313. Conflicts in **CHANGELOG.md** and **MAP.md**; world.js, controller.js and layer.js merged by git.
   - CHANGELOG: C's Fixed entry last. The block opened inside Changed.
   - MAP: **C changed its own L328 line.** Main's copy equalled f771313's (line3: ours span empty), so C's line is taken. C's copy of the world line equals f771313's (sha256 7c2697f8af40 both), so main's line, with B's and O's edits, is kept.

**Every side's lines were kept** (`keepcheck.sh`, output in `C:\consonance-scratch\p-land2\keep.txt`). Every line each branch added against its base, in CHANGELOG, MAP, world.js, controller.js, page.js, layer.js, demo.js, home.css and index.html, is present, with two named exceptions, each shown:
- **The MAP world line.** It now joins A's, B's and O's edits. `line3.cjs` against the merged line: B's edit present, O's present, train 1's present.
- **Seven layer.js lines and the L328 MAP line from train 1.** These are lines **C's own L342 removed**: 0 of them are on c-l342-arrows. C moved the arrows' step into the controller.

Conflict markers in the merged files: 0. Syntax was checked after each merge (`node --check`; world.js as a module).

**The CHANGELOG [Unreleased] now reads:**
- Added: arrows, the loading screen, race mode.
- Changed: resolution, a slower glide, the intro covering the load, the lighter world.
- Fixed: the ring light (2 entries), the first-glide freeze, the reversed arrows.
- There are no lap ids in it (`grep -cE '\b[LD][0-9]{3}\b'` on the added lines → 0).

## 2. The test sets

Each merge's set ran AT THAT MERGE (detached checkout), under heavy-run at BelowNormal (`runsets.sh`). Every set exited 0:

| at | the set | result |
|---|---|---|
| 7985c84 (+B) | home-world-ringlight, home-world-pause, world-pixels, home-drive-page, home-intro | 46 / 46 / 0 |
| c0f3ae4 (+O stall) | home-world-ringlight, home-world-pause, world-pixels, home-drive-page | 27 / 27 / 0 |
| 0c95272 (+O loading) | home-loading, home-controller, home-drive-page, home-drive, home-windows, home-drive-arrows, home-world-pause, home-world-ringlight, home-settings-page, home-textures, design-tokens, home-intro | 145 / 145 / 0 |
| bb4747d (+C light) | home-world-light, home-world-ringlight, home-world-pause, world-pixels, home-drive-page | 31 / 31 / 0 |
| 63535fb (+C arrows) | home-controller, home-drive-arrows, home-drive-page, home-drive, home-windows, home-world-light, home-loading, home-world-ringlight | 103 / 103 / 0 |

**The full set** (`node --test --test-concurrency=4 "test/!(*mutation).test.js" "app/test/!(*mutation).test.js"`; TAP `C:\consonance-scratch\p-land2\full.tap`, sha256 4b74ffbe190ed456…). Its 3 fails, each named and each run alone once at 63535fb:
- `app/test/drag-frame.test.js` **row 3** (1,000 m and 2,000 m pieces stretched, p95 within 6.0 ms): a timing row.
- `app/test/drag-frame.test.js` **row 8** (a 1,000 m piece with a left edge, p95 within 6.9 ms): **a known timing red**; it was red in train 1 too.
- `app/test/release-frame.test.js` **row 1** (letting go of a 1,000 m handle, nothing over 6.0 ms): **a known timing red**; it was red in train 1 too.
- **Alone, under heavy-run so that no hold was crossed:** drag-frame **9/9** (09:54:18Z), release-frame **4/4** (09:57:40Z).
- The train touches neither file nor the builder code they drive. inferred: load from other seats' runs during the 24-minute full set.

The 3 todo rows are the standing TODOs: the preview's paint list, D642's hold cost, and the straight road's bank.

## 3. The push

- **Scans over the range f771313..63535fb:** 979 added lines; names 0; credential shapes 0; lap ids in the CHANGELOG 0. `git diff --stat` → 15 files, +979 -56.
- **Fast-forward:** `git merge-base --is-ancestor origin/main 63535fb` → true. `git push origin 63535fb…:refs/heads/main` → `f771313..63535fb`, gate allow.

## §install: built from 63535fb and installed on L

**The build.** `src-tauri/release.cjs` at 63535fb, through the train 2 wrapper `C:\consonance-scratch\p-land2\build.js` (pinned to that sha), under heavy-run at BelowNormal, 91 s:
- exe `t180-track-builder.exe`: 28,725,248 B, sha256 `ec2f139cfc8ee097fc0df47a61801f7a1e974b551013c196e5b67a2d22a4cf8e`, "no private paths";
- installer `T-180 Track Builder_0.5.0_x64-setup.exe`: 20,452,392 B, sha256 `6b1d625754d70ebddef5e7d65e9fa00cb01e8827a70610bb9c7bc6c59b447e09`, "no private paths";
- the LF Cargo.toml rewrite was restored; the tree is clean.

**The install.** It went as train 1's did (`handback/p-l330-land1-P_2026-12-12.md` §install):
1. Announced on the board first.
2. His hub, AC and CM counted closed in a separate step: 09:59:34.797Z, t180 0, acs 0, acs_x86 0, Content Manager 0, Content Manager Safe 0.
3. Counted again inside `install.ps1`, which refuses with nothing closed if any is open, and runs `scripts/install-local.ps1 -WaitSec 5`.

The run, from `C:\consonance-scratch\p-land2\install.txt` (sha256 1c33f163c2e7f483…; not committed, because it names his home folder):

```
checked: install.txt → 09:59:39.478Z open: t180 0, acs 0, CM 0
         before: sha256 59FB1E89201FF42C… (train 1's install), 28,715,008 B, ProductVersion 0.5.0
         backup t180-track-builder.exe.before-land2-63535fb-p, byte-equal; install-local.ps1 kept its own .before-land2-63535fb
         install-local.ps1 exit 0 in 3,066 ms (silent setup)
         after: sha256 29239706A167F1633D442EE006A434FD551E0606AEDD56C917C01964CD0C822D, 28,725,248 B, ProductVersion 0.5.0
         stamped compare: equal (the built exe with UNK -> NSS at byte 26,094,218 is the installed exe)
         cmp installed vs built: lengths 28,725,248 / 28,725,248, differing bytes 3, first at 26,094,218 ('NSS' installed, 'UNK' built)
```

- **The window and the about.** The window's title is "T-180 Track Builder". The app shows no version or build id on screen, and the exe's ProductVersion is 0.5.0. **This build is 63535fb.**
- **Nothing was launched.** I did not open the hub.
- **To go back:** train 1's build sits beside the exe as `t180-track-builder.exe.before-land2-63535fb-p`.

### What is in it, for him

- **The arrows go the way they point.** The right arrow, and →, bring the car standing on the right, and the view swings right; the left arrow the other way. The car order and the Change car list are unchanged. (C, L342; your 02:38.)
- **The old car's ring stays dark.** After a second car change, the car you left kept its turntable's glowing rim lit in the background. Now every light of the car you leave fades out over a tenth of a second, on every change. (B, L326.)
- **No half-second freeze on the first glide.** The first move to a car could hold one frame for about half a second. The world now prepares every car when it opens. (O, L335.)
- **A loading screen after DRIVE.** After the start lights and the wipe, the screen shows the track's own picture and its layout's outline while the race loads. While you race, the hub lets go of the 3D world and gives its graphics memory back to Assetto Corsa. (O, L329.)
- **The world takes less of the graphics card.** What C's L338 hand-back says (`handback/p-l338-light-C_2026-12-12.md`), and only that:
  - its title: "High keeps its look at a lighter load";
  - at your window size, sustained at 240 Hz on L, the GPU went from **100 % / 99.4 % to 59.7 % / 59.4 %** while the car turns (:9-12);
  - "**The look is kept**": the frame differs from before by a mean of 0.18 of 255 (:14-15);
  - "**Not met: the librarian's ~50 % bar.** What ships sits at about 60 % turning", because the floor's sheen is kept. `LIT_FLOOR = false` is the one-line way to the leaner set if your eye prefers the load to the sheen (:20, :30-31).
  - The hand-back says nothing about the other settings. (C's CHANGELOG entry reads "about half the graphics card"; the hand-back's own figure is about 60 %.)
- **Not in it yet:** O's way-back cover, the empty stage on the way back from a race. It is read clean and rides train 3.

## leftovers.js (`C:\consonance-scratch\p-land2\leftovers.txt`, sha256 716c7e0721e820ab…)

- worktrees: lighthouse 52 linked + main.
- fake roots 0; orphan browsers 0.
- our long-running 1: head-watch.js, not mine.
- No builder process is running.

## Corrections

- **resolve.cjs.** As train 1 left it, it could not take a CHANGELOG conflict that opens inside a section. It refused and wrote nothing. Patched in scratch, as above. Its MAP rule "ours kept for a same-start line" is right only when theirs' copy equals the base, so at every use I checked that by sha against the base (merges 3, 4 and 5). At merge 5 theirs' L328 line was the changed one, so I took it by hand.
- **The merge commits** were made with `git commit` and not by path, because git refuses a partial commit during a merge. The landing worktree held nothing but each merge.
- **No hold was crossed.** Unlike train 1, the alone runs went through heavy-run, so they waited on holds themselves.

## Falsifier

Wrong if:
- `git ls-remote origin main` reads anything but 63535fb before train 3;
- the installed exe's sha256 is not 29239706A167F163…;
- drag-frame or release-frame fails when run alone on a quiet L;
- or any line any of the five branches added is missing from builder main, beyond the merged world line and the lines C's L342 removed.

Pane P, machine L.
