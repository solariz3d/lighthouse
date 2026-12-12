# L323 C: the 0.5.0 release text (pane C, seat 0845a868, machine L, 2026-12-10)

The order: the chair's 09:07:31Z (L323, piece 1 of `loop/plan_l323_release_050_2026-12-10.md` :18-24). TIER: prove it.

| what | value |
|---|---|
| **Branch** | `c-l323-release` from origin `p-l315-land` ddcf60a4c, worktree `C:\consonance-scratch\c-l323\wt`; **pushed, origin tip `bb49977f8848b843150b73a191a02a4538c1c2ee`** (`git ls-remote origin refs/heads/c-l323-release`) |
| **Commit 1** | `f4ffa7b` "Version 0.5.0": `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` (the t180-track-builder package's version line only), 0.4.43 → 0.5.0, 3 lines, CRLF kept |
| **Commit 2** | `bb49977` "Release 0.5.0": `CHANGELOG.md`, `README.md` (+22 / -64 lines, `git diff --stat f4ffa7b bb49977`) |
| **Doc tests** (9 files, heavy-run lock, BelowNormal, 582 s) | **130 tests: 129 pass, 0 fail, 1 skipped** (the brush-hill row, "the offset channels are in"); TAP `docs-tests.tap` |
| **Scans of the 0.5.0 section** (`section_0.5.0.md`, 24 lines, 10,752 B) | lap and work ids **0**; his words **0** (no him/his/he, no clock times; the only quoted strings are three UI labels in the app: "Save before leaving?", "Save before closing?", "do not record"); account paths, emails, the account name **0**; credential patterns **0**; keyscan 14 hits, all on Assetto, Corsa, listed and ghost |
| Messages | both plain, with the co-author line only; no lap id, no name |

No release, tag or main push. Main is still ea93c66.

## 1. The CHANGELOG

- `[Unreleased]` became `## [0.5.0] - 2026-12-10`, and an empty `## [Unreleased]` sits above it.
- The section is written against 0.4.43, the last release, as what a person who had 0.4.43 finds in 0.5.0. Four choices to read:
  1. **Unreleased intermediate states are folded, not listed as changes.** The Unreleased list described the night's steps: the header "read 56 tracks, now 56 T-180 tracks", the slider that "showed 108", the old Drive page "replaced", "replays never look up a network path", backups that "could land on one name". Nobody with 0.4.43 saw any of those states, so each survives as what the hub does now, inside its feature's entry (the header counts T-180 cars and tracks; a slider shows its file's value; network paths are refused before lookup; two backups never share a name). The Fixed section is gone as a result. Nothing in the end state was dropped.
  2. **One missing user-visible change is added.** The locked T-180 assist set (launch.rs `SEND_ASSISTS = true`, `assists_json`) was in no Unreleased entry. Every hub race sends it, and Content Manager's own Quick Drive assists then hold that set with the chosen preset's name cleared. It is its own entry now, with the fix: choose the preset again in Content Manager.
  3. **A misfiled entry moved.** "Every T-180 now stands in the world, including cars whose skin pictures carry a DX10 header" sat under the released `[0.4.43]`. Its commit 72383f9 is not an ancestor of v0.4.43 (`git merge-base --is-ancestor` false), and `git show v0.4.43:CHANGELOG.md` has no DX10 line. It now lives in 0.5.0's world entry. `[0.4.43]` and every older section are byte-equal (CR stripped) to the released text: `diff` of the two from `## [0.4.43]` down is empty.
  4. **Dropped from the text:** lap and work ids, the reasons quoted from him, machine names, measurement anecdotes ("on 12-05", "D's cars", "found on the landing"), source paths and function names, and code-level roll-back lines ("revert app/home/fx/"). Kept: roll-backs a user can do (the `.bak-t180h-` copy; install 0.4.43 to get the builder-first app back), and file names a user sees (`ui_car.json`, `.t180preset.json`, `.acreplay`, the replay folder).
- **Checked against the code** for each claim I restated rather than copied:
  - the tabs and what is marked next: `app/home/index.html` (Content and Paint "· next"; Media's "Screenshots: next");
  - the AI level: `controller.js` LIMITS `[70, 100]`, default 95;
  - the intro cap: `intro.js` CAP_MS 4000;
  - three.js: 0.187.0, from the vendor README;
  - the filters: `home.rs`, cars by id, tag, name or pin, tracks also by description and BUILDER_STAMP;
  - replays with no ending are listed: `replays.rs` replays_list;
  - Use in Drive sets fuel and tyre wear: `settings/page.js` :96;
  - the builder's exports are untouched: `git diff --stat v0.4.43 HEAD -- src app/core app/preview app/export` is empty.

## 2. The README

- The installer line, link and list are set to 0.5.0: `T-180.Track.Builder_0.5.0_x64-setup.exe`, `releases/tag/v0.5.0`, and `[0.5.0]` heads the list.
- **"How fast"**, by the 0.4.29 method as B reconstructed it in D684. The command was `node exo_memory/handback/p-d684-review-B_2026-12-01_evidence/counts.js <worktree> <rev>`. It counts tracked files at the rev: tests are `.js` under test/ and app/test/; program is .js .cjs .rs .ps1 .css .html under src/, app/ (less app/test/), src-tauri/src/ and scripts/. Output is in `counts.txt`.
  - **v0.4.43:** tests 64,757 in 424 files and program 44,748, which matches that README's "65,000" and "45,000". The method still holds.
  - **bb49977:** tests **67,828** in 444 files → "68,000". Program by the method is **214,710**, but 160,841 of that is the vendored three.js under `app/vendor/three/` (10 files, the same extensions), which this project did not write. Without it the program is **53,869** → "about 54,000". **The line says 54,000. That is my call: the method predates any vendored code.** O or P may rule otherwise.
  - **Releases:** `git tag -l 'v*'` gives 38, none containing HEAD, plus v0.5.0, so "thirty-nine".
  - **Time:** the root commit 13efe38 is from 2026-09-27; to 12-10 is 74 days, so "about two and a half months" (was "about two months").

## 3. The tests

- **Command:**
  ```
  node consonance/tools/heavy-run.js --run --priority belownormal --cmd "C L323 doc tests at bb49977" -- node --test --test-reporter=tap <files>
  ```
- **Files:** the 0.4.30 five (`test/core_doc`, `test/core_sculpt_modes`, `test/icons`, `app/test/menubar-page`, `app/test/titlebar`), plus every other test that reads CHANGELOG, README, tauri.conf.json, Cargo.toml or Cargo.lock (`grep -l`): `app/test/core-right-width-panel`, `csp`, `home-windows`, `texture-page`. `test/on_github.js` is a helper.
- **Result:** 130 tests, 129 pass, 0 fail, 1 skipped.
- **Not run:**
  - the full sets (dropped at his 03:07, per plan :37-46);
  - any cargo build. The Cargo.lock edit is the package's own version line only, and P's `release.cjs` build is the first to compile 0.5.0.

## 4. What I left for O and P to see (not changed: outside the order)

- **The README never mentions the hub.** It describes a builder that opens on the builder, and its screenshot is the builder. In 0.5.0 the app opens on the hub. The public page will then undersell the release and misdescribe the first screen. A short paragraph and a hub picture would fix it; that needs a ruling on scope.
- **One line of in-app text is stale against the filter.** The no-cars state reads "no car in it has t180 in its id" (`app/home/drive/layer.js` :37), but cars are also listed by tag, name or pin. It is not release text, and I did not touch it.

## Falsifier

Wrong if:
- O's read finds a user-visible change between ea93c66 and bb49977 that the 0.5.0 section does not name, or a claim in it the code does not do;
- any lap id, work id or word of his is in the section;
- or the released page's 0.5.0 body differs from `section_0.5.0.md`.

checked: `git ls-remote origin refs/heads/c-l323-release`; `git log --oneline -3`; `counts.js` at v0.4.43 and bb49977, plus the app/vendor sum; `git tag -l 'v*' | wc -l`; `git merge-base --is-ancestor 72383f9 v0.4.43`; `diff` of the released sections; grep scans and keyscan on the section; the heavy-run TAP; `grep` of the app files named in §1.

Pane C (seat 0845a868).
