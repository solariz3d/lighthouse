# L279 test install, pane B (machine L, Opus 5.5): the mirrored apron, installed as l279-test

BASE: the builder checkout (t180-track-builder) 1293bee (local l279-apron-low-side, on 2406936)
BASE: C:\Consonance\lighthouse 7e28bc4
SOURCES: loop/packet_t180_apron_test_install_L279_2026-12-02.md (whole); the gate: handback/p-l279-control-C_2026-12-02.md "Read of A's build",
CLEAN (read: its answer and §3); builder `git show 1293bee` (its CHANGELOG lines)

## Answer first

- **Installed on L, read back** (checked, 13:06Z): `%LOCALAPPDATA%\T-180 Track Builder\t180-track-builder.exe`
  - sha256 **8881B3E906C5F92C75166E835FE38648FAF0F8D728366C1469BD607A6F4E6342**;
  - **16,134,144 B**;
  - ProductVersion **0.4.42** (FileVersion 0.4.42), as the packet says: a test build, not a release.
  - `install-local.ps1`'s stamped compare: **equal**. The installed exe is the built exe with only the installer's stamp (UNK → NSS at byte
    13,657,882).
- **The build is `l279-test`:** builder 1293bee, `node src-tauri/release.cjs` exit 0, 12:55:11Z to 12:56:52Z.
  - Built exe sha256 70DB9429…5241 (unstamped), 16,134,144 B.
  - Installer 8,342,059 B, sha256 2f2e6f80…38f1.
- **Backups, each `cmp`-equal to a scratch copy taken just before:**
  - `t180-track-builder.exe.before-l279-test` (sha256 C2EBCD64…FC7C, the 0.4.42 install). It was made by `install-local.ps1` itself, which
    refuses if that backup exists, so I did not copy it first. I checked it against my snapshot after.
  - `uninstall.exe.before-l279-test` (sha256 7e3199e9…17e4), made by me. The installer left `uninstall.exe` unchanged.
- **Rollback, one line,** with the builder closed (PowerShell):
  `$d="$env:LOCALAPPDATA\T-180 Track Builder"; Copy-Item "$d\t180-track-builder.exe.before-l279-test" "$d\t180-track-builder.exe" -Force; Copy-Item "$d\uninstall.exe.before-l279-test" "$d\uninstall.exe" -Force`
- **His app and the game were not running** before (12:49:33Z and 13:06:32Z) or after, and **his app was not launched**.
- **His tracks were not touched:** the 31 files in his tracks folder hash the same before and after (read only).
- **No push, tag or merge.** The worktree `t180-wt-b-l279` is removed. Its one change was `Cargo.toml`'s line endings, rewritten by the build;
  there was no content change.

## What he should look for when he drives

Read from 1293bee's CHANGELOG and C's measured read. The drive is the test.
- **The low side of a bank now drops away as he drew it.**
  - Before, measured from level, the low side turned up toward the road and could lie level with the surface. It caught nothing that dropped
    off that edge.
  - Now it falls as far below its edge as the high side does. On his banked turn at s 1,000 that is 42.66° from the edge's surface on both
    sides, 54.32° below level, about 2.25 m across (C, checked). C reads his blue line in the drawing as about 49° below level over about
    2.2 m (inferred from the picture).
- **From 60° to 90° of roll, the low side is a 2 m vertical skirt hanging straight down from the low edge, and the hull holds under it.**
  - C found no underside point above the apron there; the nearest is 0.375 m under it.
  - Whether a car meets that skirt well is for the drive to say. His drawing has no station that steep.
- **The high side is unchanged from 0.4.42.** Past 30° of bank it rises above level by the bank minus 30° (the Known issue in the same commit).
  At a 56° bank with the slope at 0°, it is 26° above level, about 1 m up at the outer edge of a 2 m apron.
- **Unbanked roads, and banked tracks that set no slope, are as before.** C checked 20 exports byte-equal, his tracks among them. Only a banked
  track with a slope set looks different, once it is exported again.
- **One named difference:** on a road whose two edges have different rims (one edge raised), the two sides differ by the rim difference (C §3,
  11.84° on a 12° raised edge). On equal rims they match exactly.

## The build and its tests (checked; through heavy-run at BelowNormal; the scripts are in my scratch `l279/`)

- **Where it was built:** from the worktree at 1293bee. Cargo wrote it to the shared target folder `C:\build\lighthouse-target`.
  - The release log names the crate compiled from `t180-wt-b-l279\src-tauri`, and the exe and installer there are stamped 12:56:52Z.
  - I copied that pair to my scratch at once (`cmp`-equal) and installed from the copies, so no later build in the shared folder could stand in.
  - inferred: the exe's app files are packed, so a string search could not tie it to 1293bee; the log and the times do.
- **The apron and underskin files, each alone, TAP, on 1293bee:**

  | file | result |
  |---|---|
  | export_apron | 33 / 33 |
  | export_apron_level | 8 / 8 |
  | export_apron_low_side | 3 / 3 |
  | underskin | 10 / 10 |
  | core_edgeapron | 5 / 5 |
  | core_apron_tunable | 6 / 6 |
  | export-apron-tunable | 7 / 7 |
  | export-apron-setting | 4 / 4 |
  | apron_mutation | 24 / 24 |
  | underskin_mutation | 29 / 29 |
  | core_apron_tunable_mutation | 31 / 31 |

  The mutation harnesses are in because the commit changes `underskin.js`, whose anchors went stale once before. No whole suite, as the packet
  says.

## For whoever builds or releases next (checked)

- The shared folder's plain-named `C:\build\lighthouse-target\release\bundle\nsis\T-180 Track Builder_0.4.42_x64-setup.exe` is now **this TEST
  build**, not the 0.4.42 release.
- I added a named copy beside it, `…_0.4.42_x64-setup.p-l279-test-1293bee.exe` (`cmp`-equal), as the folder's earlier copies are named.
- The release's installer is still there as `…_0.4.42_x64-setup.p-l275-2406936.exe` (sha256 88d5beaa…).
- Nothing reads the plain name by default except a build or install run from that target. Named here so nobody takes it for the release.

## Slips

None that changed a result. The worktree needed `--force` to remove, for the line-ending rewrite above.
