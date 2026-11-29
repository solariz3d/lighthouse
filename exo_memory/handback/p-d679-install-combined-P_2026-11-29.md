# D679: 0ba1da9 (landing-1128-combined) built on D and installed at his yes; not launched (pane P, 2026-11-29)

Seat: pane P (sibling-372c8abc), the landing pane for the D install. Tier: prove it (it installs and overwrites).
- His word, as the chair's order of 06:12:55Z quotes it via the librarian: "well we are on desktop make the newest buiild current on desktop?"
- What: builder `landing-1128-combined` **0ba1da9**, the build his checklist is written for (`exo_memory/loop/checklist_t180_combined_test_build_2026-11-28.md`).
  Not the bankplan memo 57c2a96.
- S names this seat's scratchpad folder `d679i/`. It stays local.

## 0. The answer first

| what | sha256 | bytes |
|---|---|---|
| **built exe** (D), kept as `t180-track-builder.p-d679-0ba1da9.exe` | **2b8a43edf936cdb0711320f307103272902d3e85f696720ee1fb566e306a3fa4** | 16,208,896 |
| built installer, kept as `T-180 Track Builder_0.4.40_x64-setup.p-d679-0ba1da9.exe` | 791867a91d3ed8a7d2126c129a23184f482fcbeb66f7bdfa382229e64822d0c4 | 8,334,244 |
| **installed exe**: the build with the installer's NSS stamp | **cdf22e9d920d852dda8bb5ff2adf0f316df201a9434c9d59cb70661f1947ba0a** | 16,208,896 |
| **backup** `t180-track-builder.exe.before-d679-c522ea6` (the c522ea6 install) | **2e4685cd1df648da6a1376217c13eab8bf0d5e99f0bef2e3442e23c1686bc600** | 16,183,296 |
| backup `uninstall.exe.before-d679-c522ea6` | a0f734ca7376e8bce509637ae7ab2f16b8666760d0455b077714b6635b712ea8 | 79,164 |
| the script's own backup `t180-track-builder.exe.before-d679i-0ba1da9` | 2e4685cd…c600, the same (`cmp`: identical) | 16,183,296 |

- The kept copies are in `G:\Consonance-tools\cargo-p641\release\bundle\nsis\`.
- ProductVersion 0.4.40. **Not launched.**
- **D's build differs from L's 5c24ddf2 (16,116,736 B), and I judge it the machine, not the build.**
  - checked: D's exe is 16,208,896 − 16,116,736 = **92,160 bytes** larger than L's.
  - checked: the same two machines differed by **exactly 92,160 bytes** at c522ea6 (D 16,183,296 at `p-d678-install-l263-P_2026-11-27.md` §0, L 16,091,136 at
    `p-l272-combined-P_2026-11-28.md` §12).
  - inferred: a constant offset across two commits is the toolchain or machine, not the source. A Rust release build is not byte-reproducible across
    machines.
  - Both builds came from the same commit through the same `release.cjs` with its private-path scan.
  - Not a difference that matters, by that evidence. A same-source comparison (for instance the dist folders) would settle it beyond inference; not run.

## 1. The build

- `git worktree add --detach Downloads\t180-wt-p-d679i 0ba1da9`, my own worktree: at 0ba1da9 and clean.
  - checked: `git rev-parse origin/landing-1128-combined` → 0ba1da99196323126663d7c99830d61df68a8761, after a fetch with an explicit refspec.
- S/build.js is my D678 build script (S of D678, `build2.js`) with the tree, commit and label changed.
  - It ran under heavy-run, slot 2, BelowNormal, hidden, capped to 8 of 16 CPUs.
  - It checks HEAD is 0ba1da9 and the content is clean before it builds.
  - It runs `src-tauri/release.cjs` with `CARGO_TARGET_DIR=G:\Consonance-tools\cargo-p641`, the target folder of the D678 install.
- **First try failed, nothing built:** `release.cjs exit 1, 4 s` at 06:14:25Z. "Unable to find your web assets … frontendDist is set to "dist"" (S/build-try1.log).
  - Its log lines also hash the two files in the target folder. **Those are the old c522ea6 build of 2026-11-27** (3db8c0c3…, dd0bbfdf…, the D678 values),
    not this build. The script hashes whatever is there; a failed build leaves the last one.
  - The fix is the builder's own `CLAUDE.md:32-33`: create the empty, gitignored `src-tauri/dist`; `build.rs` fills it.
- **Second try:** `release.cjs exit 0, 85 s` (06:14:42Z to 06:16:07Z). "no private paths" for both files (S/build.log, S/build-run.log).
  - The exe holds `__TAURI_BUNDLE_TYPE_VAR_UNK` once (byte 13,708,000; a second at -1).
  - `Cargo.toml` came out with its line endings rewritten by the Tauri CLI (content unchanged: `git diff --stat HEAD` empty). Put back with `git checkout`;
    0 lines of status after.
- Named copies by `cp -n`, then hashed (table above).

## 2. Backup, install, re-hash

1. **Before:**
   - `tasklist`: no `t180-track-builder.exe`, no `dz-world.exe`, no `acs.exe`. PowerShell counted 0 again just before the install.
   - installed exe 2e4685cd…c600, which is the c522ea6 install of D678 (§0 of that hand-back).
   - neither backup name existed; no install lock file.
   - `scripts/install-local.ps1` at 0ba1da9 differs from the builder checkout's main (60c7688) in one header comment line only (`git diff 0ba1da9 HEAD`), so I
     ran 0ba1da9's own copy, from my worktree.
2. **Backups, first, beside it**, by `cp -n`, then `cmp` (identical):
   - `t180-track-builder.exe.before-d679-c522ea6`;
   - `uninstall.exe.before-d679-c522ea6`, the uninstaller the install writes over, as on L.
3. **Install:** `install-local.ps1 -Tag d679i-0ba1da9 -Installer <setup .p-d679-0ba1da9> -Built <exe .p-d679-0ba1da9> -WaitSec 5`, install exit 0. From
   S/install.txt:
   - builder processes 0 before, 0 after;
   - its own backup `.before-d679i-0ba1da9`, 2E4685CD…;
   - installed CDF22E9D…BA0A, ProductVersion 0.4.40, 16,208,896 B;
   - **stamped compare: equal** ("the built exe with UNK -> NSS at byte 13708024 is the installed exe").
4. **Re-hashed after, by my own `sha256sum`:** the table in §0.
   - checked: `cmp -l` of the kept build copy against the installed exe → **3 bytes differ, 13,708,024-026, "UNK" → "NSS"**, and nothing else.
   - The two exe backups are identical. `uninstall.exe` hashes as before (a0f734ca…), rewritten at 06:16:36Z with the same bytes.
   - The install lock file is gone.
5. **Nothing launched, his things untouched:**
   - no builder process after;
   - `find -newermt 06:16:30Z` on his two app-data folders (`com.solariz3d.t180-track-builder` under Roaming and under Local) → **0 files** each;
   - his tracks folder was not opened.
6. **To undo**, with the builder closed:

       copy /Y "%LOCALAPPDATA%\T-180 Track Builder\t180-track-builder.exe.before-d679-c522ea6" "%LOCALAPPDATA%\T-180 Track Builder\t180-track-builder.exe"

   Then check the sha256 is 2e4685cd…. And `uninstall.exe.before-d679-c522ea6` over `uninstall.exe`. The older ways back are as they were.

## 3. The machine at the end

- The build worktree is removed. `git worktree remove --force`, because of the ignored `dist` build output; `status --porcelain` was 0 lines first.
- No process of mine is running. Both build tasks ended themselves.
- No merge to builder main, no tag, no release, no push to the builder.
- **leftovers.js, as printed** (06:16:53Z, read-only):

      leftovers · 2026-11-29T06:16:53.803Z · read-only
      tab proxies          UNCALIBRATED (read 0, and the control made none (0 → 0 → 0))
      worktrees            Desktop/lighthouse 46 linked + main
      strays               not scanned (give --strays <folder> --prefix <name>-)
      fake roots           0
      orphan browsers      0 headless roots whose parent is gone
      our long-running     0 (older than 120 min, infrastructure left out)

  The two `tail.exe` of C's that stood at 05:01Z are gone.

## Corrections

- The first build log's two hashes read like a result and are not (§1). Kept beside it so no one quotes them as 0ba1da9's.

BASE: Downloads\t180-fresh 0ba1da9

SOURCES: the chair's order of 06:12:55Z; exo_memory/handback/p-l272-combined-P_2026-11-28.md §9, §12; exo_memory/handback/p-d678-install-l263-P_2026-11-27.md §0,
§4, §5; the builder's CLAUDE.md:32-33 and MAP.md:132 at 0ba1da9; release.cjs and install-local.ps1 at 0ba1da9; S/build.js, build-try1.log, build-run-try1.log,
build.log, build-run.log, install.txt, leftovers.txt; tasklist; sha256sum, cmp, cmp -l; find -newermt on his two app-data folders; heavy-run --status

NEXT: librarian tell the keeper through the chair that 0ba1da9 is installed on D, when this rings; he can launch it whenever he chooses
