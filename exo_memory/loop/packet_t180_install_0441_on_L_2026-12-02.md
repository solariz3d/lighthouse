# Packet (on L; one landing role, P): install the released T-180 0.4.41 on the laptop

**His word, 00:12** (verbatim in `briefs/lighthouse_the_room.md`): "yes install the new build for both consonance and
track builder. WAIT on the four questions".
- The four questions are NOT touched, asked or worked on: 0° on a bank, the bankplan trade, Q5/16, and the comment sweep.
- **Consonance needs no build** (checked by the librarian). The exe `C:\build\lighthouse-target\release\consonance.exe`
  was written 11-27 00:22. The newest launcher source was written 11-26 04:44. The last commit to
  `consonance/src-tauri` or `consonance/ui` is c676a761 (11-26). So this packet is the track builder only.

## What is installed now, and what goes in

- **Now on L:** `landing-1128-combined` 0ba1da9, installed exe sha256 19136702 (re-hashed by the librarian at 00:1x).
- **In:** the GitHub release v0.4.41 (main 98ff3b0, released on D 12-01; `handback/p-d684-release-P_2026-12-01.md` §6).
  - One asset, `T-180.Track.Builder_0.4.41_x64-setup.exe`, 8,360,878 B, sha256 **1fa68b784b260cbcae1d95fa5ea7749da3508259e7d3969b4f18595535c4c6c4**.
  - It carries everything in 0ba1da9, plus D680, D682 and D683, the apron work (`loop/handoff_t180_2026-12-01-D.md`).

## Steps

1. **Check that his app and game are not running** (`tasklist`: no `t180-track-builder.exe`, no `dz-world.exe`). If either
   runs, stop and ring.
2. **Download the asset** with `gh release download v0.4.41` into a scratch folder, never into the builder checkout.
   - Its sha256 must equal 1fa68b78…c6c4. If it does not: stop.
3. **Back up first,** beside the installed files in `%LOCALAPPDATA%\T-180 Track Builder\`, then `cmp` each copy:
   - `t180-track-builder.exe.before-l273-0ba1da9`;
   - `uninstall.exe.before-l273-0ba1da9`.
4. **Install** with `scripts/install-local.ps1 -Tag l273-0441 -Installer <the download>`.
   - There is no locally built exe for this release. If the script needs `-Built`, read it first and say what it
     checks without one. Do not invent a compare.
   - Read back: the installed exe's sha256, and its file version, which should be 0.4.41. Name both.
5. **His tracks folder is not touched. His app is not launched.**
6. **Write it up** in `handback/p-l273-install-0441-P_2026-12-02.md`:
   - the downloaded hash;
   - the backups and their hashes;
   - the installed exe's hash and version;
   - the rollback, in one line.
   
   Commit it by path and ring the librarian with `call_librarian`.
7. **Do not push room main.** The librarian pushes after the scan.

Through heavy-run is not needed (no build, no suite). Leave no scratch download inside a repo.

## Ruled 00:2x, after P's stop (`handback/p-l273-install-0441-P_2026-12-02.md` §4, git-blob 0f9e8fb3; read): route (a)

- **Run the downloaded installer alone** (`/S`, hidden, wait), after the same check that no builder or game runs. The
  backups P made in step 3 are the rollback.
- **Read back:** the installed exe's sha256, its size (expect D684's 16,233,984 B) and its ProductVersion and FileVersion
  (0.4.41).
- **One varied check, if a tool for it is already on L** (7-Zip or similar; install nothing): unpack the exe from the
  downloaded installer into scratch and `cmp` it with the installed exe.
  - If they are equal, say so.
  - If they differ only in the stamp, name the bytes.
  - If no tool is on L, say so and skip it. The installer's sha256 matching the release asset is the proof of origin.
- (b) is not needed: it waits on D for a file the release already proves. (c) is out of scope.
- Append the read-back to the same hand-back and ring. Do not push.
