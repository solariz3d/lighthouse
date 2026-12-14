# L364 packet: build and install the newest T-180 hub on L (librarian, 2026-12-14 ~00:25 L)

LAP: L364 — the car park test build, built and installed on L

His word, 00:17: "pull all handoffs, and then build the newest t-180 hub on build here".

TIER: check it — seen at once: yes (he opens the hub); cheap to undo: yes (backup beside the exe).

## Amended
TOUCHES: install — seen at once: he opens the hub and sees the car park or not; cheap to undo: the previous exe is copied beside it before the install, and one copy puts it back.
TOUCHES: release — seen at once: the build script makes a local exe and installer only, nothing is published; cheap to undo: no tag, no upload, and builder main does not move.

## What "newest" is
- Builder branch **`origin/p-l362-carpark-test` f20467359**: the open car park (c-l362-carpark d24df3464) merged onto main 865d658fa (train 45), plus the one-line mapping that shows it in the Showroom's place. He tested it on D at 23:0x and said "i love it" (23:11).
- Checked on L, 00:2x: `git merge-base --is-ancestor origin/main origin/p-l362-carpark-test` → 0, so every train through 45 is in it.
- D's build of the same sha installed as sha256 BB694172A1B03E574321D1296E9BFE2767025AB0391425E523679F74E6EE8A57 (`handback/p-l362-carparkTest-P_2026-12-13.md` §4). Read L's own hash back.

## The order (pane P)
1. Builder checkout on L: `C:\Users\zackn\Downloads\t180-track-builder`, at 4da9526 and 81 behind origin/main. Build f20467359 in your own worktree, not that checkout.
2. Run only the two world tests P ran on D (`home-world-connect`, `home-world-pick`). Expected: 9 pass and 1 known fail (pick row 6, `['og','reflection']` vs `solar_carpark`, C's concept line). No other suites.
3. Build the way the D hand-back §4 did (the same script, a heavy-run hold, BelowNormal).
4. Install only when no t180 process runs. Back up L's current exe (train 4, B76C7794…) beside it first. Read the installed sha256 back.
5. Main stays at 865d658fa. This is the test branch, not a landing.

## Hand-back
- `handback/p-l364-carpark-P_2026-12-14.md`: the installed sha256, the backup name, the test counts.
- Then ring the librarian.
