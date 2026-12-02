# Packet (on L; the landing role P, the reviewer B): release 0.4.43, the mirrored apron

The lap id is lap-row.js's, given when the chair opens the lap. The librarian does not coin it.

**His word, 07:38** (verbatim in `briefs/t180_sculpt_even.md`): "yes release it". It answered: the apron is ready by the drive's
evidence, and both the release and whether it waits for the AI-line fix are his call.
- **Read as: release the apron now. It does not wait for L283.** L283's fix is built on D (`loop/handoff_t180_2026-12-02-L.md`,
  "07:34").
- **The evidence:**
  - C's read of his drive, ruled CLEAN (`handback/p-l279-replay-C_2026-12-02.md`, git-blob 8c7db224);
  - C's CLEAN on the build (`handback/p-l279-control-C_2026-12-02.md`, "Read of A's build");
  - his words, 07:13 and 07:23, in the brief.
- **No quote of him, no paraphrase of him as him, no lap id, no room path and no "Seat:" line** goes into any builder file,
  commit message or release note (memory no-quotes-in-changelogs; the 04:1x ruling in
  `loop/packet_t180_release_0442_on_L_2026-12-02.md`).
- **Nothing from the acs.exe disassembly goes in.** The known issue below describes the behaviour in plain words only.

## What is in it

- Builder origin `main` = **2406936** (Release 0.4.42). `1293bee` is one commit on top of it (checked: origin/main is an
  ancestor; `git log origin/main..1293bee` lists only 1293bee).
- **1293bee's message ends "Seat: pane A on L."** It comes in as ONE commit with the same tree and that line dropped.
  Check it: `git rev-parse 1293bee^{tree} <new>^{tree}` must be equal.

## The landing (P)

1. **Check that his app and game are not running:** no acs.exe, AssettoCorsa.exe, Content Manager, dz-world.exe or
   t180-track-builder.exe. Then run `heavy-run --status`. If either check fails, stop and ring.
2. **Worktree** `C:\Consonance\t180-wt-release-0443` from 1293bee, on a branch `landing-0443`. Re-commit 1293bee's tree
   with its message minus the Seat line, and check that the trees are equal.
3. **Grep the added lines** of 2406936..tip for lap ids, room paths and quotes of him. A hit is a stop.
4. **The whole suite once on the tip,** read by verdict.
   - A functional red is a stop.
   - A timing red is read against 2406936 under one exclusive hold, interleaved, by the L270 rule.
   - D642 (the rolling drag) is known at its bar on L. Name it; it does not stop the release.
5. **Version 0.4.43,** with a CHANGELOG section in plain product voice. Keep 1293bee's Changed line and its Known issue
   (banks over 30°). **Add one Known issue:** on an OPEN track (one that is not a closed loop), Assetto Corsa can crash at
   load because of the exported AI line. Until a fix ships, delete the track's `ai/fast_lane.ai` before loading. Say what
   happens and the workaround, and nothing about the game's code.
6. **B reviews the release commit** and the notes:
   - every notes line against the code or the evidence it claims;
   - no quote of him, no lap id, no room path, no Seat line;
   - the tree equality from step 2.
   
   CLEAN or NOT CLEAN, in a hand-back.
7. **On CLEAN, P goes on without another ruling:**
   - fast-forward push of `main` (no force);
   - tag `v0.4.43`;
   - `gh release create` with the installer and the plain notes;
   - read each back (tag sha, asset name, size and sha256).
8. **Install on L,** as at L273:
   - check again that nothing of his is running;
   - back up as `.before-0443` (the current exe is B's l279-test build of 1293bee, sha256 8881b3e9…) and `cmp` it;
   - run the release installer alone (`/S`);
   - read back the installed exe's sha256, size and ProductVersion (0.4.43).
   
   Do not launch his app.
9. **Write it up** in `handback/p-release-0443-P_2026-12-02.md`, commit it by path and ring the librarian. Do not push room
   main.

## Not in it

- L283 (the AI-line fix and guard): D, red first.
- The ci-reds-l278 branch: its merge is his word, separate from this.
- L280 and L282: held as ruled.

## Leftover on L, noted

- `C:\Consonance\t180-wt-l283`, branch `l283-ai-rays` at 1293bee, with an untracked `src/export/acrays.js`. A started it before
  the 07:34 stop. It is left untouched. An untracked file does not travel to D, so A's filing says what is in it.

## Amended 07:4x, after A's §7 (`handback/p-l283-ai-line-A_2026-12-02.md`, git-blob 6b4e0379; §7 read): the known issue's wording

- A found a second way the AI line can crash the game (inferred from geometry, and replayed by the draft guard). On a road
  tilted past about 73°, open or closed, one of the game's side rays starts under the road. So "on an OPEN track" is too
  narrow.
- **Step 5's known issue reads instead, in plain words:** Assetto Corsa can crash while loading an exported track because of
  its AI line. This is seen on tracks that are not closed loops, and is expected on very steep banking. If it happens, delete
  the track's `ai/fast_lane.ai` and load again. AI cars will not drive that track until a fix ships.
- Nothing else in the packet changes.
