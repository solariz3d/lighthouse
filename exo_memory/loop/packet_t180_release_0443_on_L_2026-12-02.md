# Packet (on L; the landing role P, the reviewer B): release 0.4.43, the mirrored apron

TIER: prove it — seen at once: no (an export change, read in AC); cheap to undo: no (a public release and a push to builder main)
REVIEW: handback/p-release-0443-review-B_2026-12-03.md — the just-do-it and check-it diffs since v0.4.42 (2406936)

**Amended 2026-12-03 00:3x: read "Ruled 2026-12-03 00:3x" at the end first. It changes what goes in.**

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

## Ruled 2026-12-03 00:3x, at his word: three things in 0.4.43, not one

His answer at 00:3x (to "should 0.4.43 carry D's two fixes with the apron?"): **"All three"**. To "turn on CSP's safer AI spline
preparation on L?": **"Yes, set it"** (done by the librarian; see `loop/handoff_lighthouse_2026-12-02-L.md`, D must apply: nothing, D has it).
The handoff this follows is `loop/handoff_t180_2026-12-02-D.md`.

- **In, in this order, on `main` 2406936:**
  1. the apron: `landing-0443` **d560451** on L, the same tree as 1293bee (ed542dfd, checked by the librarian) with no Seat line. Push it to
     origin as `l279-apron-low-side` first. It exists only on L until then, and D cannot build 0.4.43 without it.
  2. the AI line: `d685-ai-line-guard-a` **da00342**, read GREEN by B (`handback/p-d685-read-B_2026-12-02.md`). An open line's first and
     last points sit 1.5 m into the road; closed lines are byte-equal.
  3. the Light thumbnail: `d687-light-thumbnail-a` **b8bf5a2**, design read by C and build by A (`handback/p-d687-*`). Every export
     draws `ui/outline.png` at 730 × 384.
  - Both D685 and D687 change `app/test/export-isolated*.test.js`'s open pin, so expect a conflict there. Keep both changes.
  - Each comes in as ONE commit with a plain message: no Seat line, no lap id, no room path. Check the trees as in step 2.
- **Step 5's known issue is replaced.** With da00342 in, the CHANGELOG says what B's note asked for: the export now keeps an open line's
  ends inside the road, where the game's loader was crashing. It does not claim the crash is proven gone. If a track still crashes at
  load, delete `ai/fast_lane.ai`, or turn on Custom Shaders Patch's safer AI spline setting (`[AI_SPLINES] SAFE_NORMALS_RAYCASTING=1`
  in `cfg/extension/new_behaviour.ini`, CSP's own option). Plain words, nothing about the game's code.
- **B's review (step 6)** is written to the REVIEW path above and covers all three diffs since 2406936.
- **Everything else stands:** the whole suite once on the combined tip, his app and game not running, no push to main until B is CLEAN,
  install on L with `.before-0443` and read back, never launch his app.
- **Last night's L suite (07:40, on d560451 alone) does not count.** The tip changes, so the suite runs again.

## Ruled 2026-12-03 00:3x, after P's stop at step 3 (`handback/p-release-0443-P_2026-12-02.md` §3, git-blob 00f56d27; read)

- **The 15 lap ids come out before 0.4.43, and P does it now, on L.** The precedent is 0.4.42's "Ruled 01:3x" (F1): nothing new reaches a
  release behind the sweep.
- One comment-and-title commit on d6664bf, plain words in place of each id. Proof:
  - O's strip proof on the 8 `.js` files (each byte-equal with comments stripped, apart from the four renamed titles);
  - `ailine_vertical.test.js` keeps its test count, and that file passes run alone;
  - the grep re-run on the new tip finds 0 hits.
- Then the version commit, and ring before the suite. The suite still waits for the chair's word that AC is closed.
- **The lesson is for D's packets, not P:** D's D685 and D687 builds wrote lap ids into the builder. Every builder packet from now says "no lap
  id, date-stamped room tag or room path in code, comments or test titles". Written into `loop/handoff_t180_2026-12-02-L.md` for D.

## Ruled 2026-12-03 00:4x, after P's clean tip (`handback/p-release-0443-P_2026-12-02.md` §00 and §6, git-blob d7fdd686)

- landing-0443 ccd7791 on cd630a5 is the tip. AC was not running (tasklist, 00:4x), so the suite starts now.
- **Reviewer C, not B** (B is rebuilding the AI driver). The REVIEW path is kept as named.

## Ruled 2026-12-03 00:5x, after C's review (`handback/p-release-0443-review-B_2026-12-03.md` §0 and §1, git-blob c740cafd; read)

- **C's NOT CLEAN stands, and its one edit is taken.** The Fixed line says the open line's ends sit "1.5 m" in. The code puts them at
  least 1.5 m in, and C measured 2.000 m on four fixtures. The line becomes "now starts at least 1.5 m into the road and ends at least
  1.5 m before its end", in `CHANGELOG.md`'s `[0.4.43]` section and so in the notes.
- **P makes it only after the suite on ccd7791 has ended.** The suite reads the worktree, so nothing is edited under it.
- **The edit is folded into the release commit** (nothing is pushed yet, so "Release 0.4.43" stays the tip). P shows:
  - `git diff ccd7791 <new tip> --stat` names `CHANGELOG.md` alone, and the diff is that one phrase;
  - the notes file is re-cut and equals the new section (C's R7 comparison).
- **The suite's result on ccd7791 stands for the new tip.** The trees differ by one phrase in a file no export reads. P re-runs only the
  tests that read the CHANGELOG (`git grep -l CHANGELOG -- test app/test`, named) on the new tip. This is the librarian's deviation
  from "the whole suite on the tip", for that reason, as at 0.4.42's 03:2x.
- **With those shown, the release is CLEAN by C's own §0, with no further read.** P goes on: push main, tag v0.4.43, release, install on L
  with `.before-0443`, read back, ring.

## 02:0x, RELEASED; the librarian's all-clear (`handback/p-release-0443-P_2026-12-02.md` §0000 and §9, git-blob 1bb7fd65; read)

Checked by the librarian, one run each, with its own commands:
- `git ls-remote origin`: `refs/heads/main` and `refs/tags/v0.4.43` are both 14eef4aa44aed3f701a04f42a86f54ae152b6696.
- `gh release view v0.4.43`: "T-180 Track Builder 0.4.43", not a draft or prerelease, published 2026-12-03T07:59:01Z, one asset
  `T-180.Track.Builder_0.4.43_x64-setup.exe` of 8,364,838 B. `releases/latest` is v0.4.43.
- The published notes (3,068 B): 0 lap ids, room words or Seat lines by grep; "at least 1.5 m" twice; the CSP setting named once.
- At the tag: `CHANGELOG.md` holds "at least 1.5 m" twice; `tauri.conf.json` reads 0.4.43.
- Installed on L: `%LOCALAPPDATA%\T-180 Track Builder\t180-track-builder.exe` sha256 `ac97d389c9b690e…`, 16,153,600 B, ProductVersion
  and FileVersion 0.4.43; the backup `.before-0443` is `8881b3e906c5f92…`. Nothing of his was running; both heavy-run slots are free.
- P's timing read: 0 merge reds. Row 8 and release-frame row 1 were red on the base too. This is the second release in a row where the
  hold read found only that (`loop/packet_t180_suite_time_2026-12-03.md`, item 6).
