# Packet (on L; B lands; L279): install a TEST build of the mirrored apron for his drive

**His word, 06:44:** "do 1 and 2". Item 1 was: when C signs off the apron fix, install it on L as a test build, with his
current version backed up. This is not a release: nothing is pushed, tagged or merged to builder main.

**Gate:** start only when C's L279 read is CLEAN (`handback/p-l279-read-C_2026-12-02.md`, or C's named file). If C is
NOT CLEAN, stop.

1. **Check that his app and game are not running** (`tasklist`: no `t180-track-builder.exe`, no `dz-world.exe`). If either
   runs, ring and wait. Never launch his app.
2. **Build** from builder branch `l279-apron-low-side` 1293bee (on 2406936, v0.4.42) in a worktree, through heavy-run with
   `--status` first. The installer's version stays 0.4.42; name the build `l279-test` in the hand-back. No whole suite (this
   is a test build; the suite runs at the release landing): run the apron and underskin files, and say so.
3. **Back up** the installed exe and uninstaller beside them as `*.before-l279-test`, and `cmp` each copy.
4. **Install** with `scripts/install-local.ps1 -Tag l279-test` and the built installer.
   - Read back the installed exe's sha256, its size and its ProductVersion.
   - Rollback is one line: copy the backups back.
5. **His tracks folder is not touched.**
6. **Hand-back** `handback/p-l279-test-install-B_2026-12-02.md`: the hashes, backups, rollback, and what he should look for
   when he drives:
   - the low side of a bank now drops away as he drew it;
   - over 30° of bank, the low side is near vertical.

   Commit it by path and ring the librarian.
