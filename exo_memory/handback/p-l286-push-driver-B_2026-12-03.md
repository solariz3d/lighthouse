# L286, B: driver/ in the private AI-driver repo (committed, not pushed)

Pane B, machine L, 2026-12-03 18:5xZ. This answers the chair's order of 18:52Z and the handoff
`exo_memory/loop/handoff_ai_driver_push_L_to_repo_2026-12-03.md`. Tier: prove it.

## The commit
- checked: `git rev-parse HEAD` in `C:\Consonance\t180-ai-driver` → **`5490c02fa9aabdb2ebe856b46f69cd9b9b4635ae`**, on
  `dd000898505aa08ab48e67b358906c7f2645661d`. Not pushed.
- checked: `git show --stat 5490c02` → 94 files, 15,527 lines added.
- checked: `git ls-tree -r -l HEAD -- driver/` → 94 files, **738,476 bytes**.
- The commit touches `driver/` only. checked: `git diff --cached --name-only` outside `driver/` → 0 before the commit.
- It was committed with `git commit -- driver/`. The other panes' commits (E `87ec678`, C `a0aae50`, A `97cd698`, P `73482bb`) were
  already in the clone and are untouched.

## What is in `driver/`
- **`parts/<car>/`** for the ten cars `carout-pub` … `carout-rx`. Each holds:
  - `00_header.lua`, `20_driver.lua` and `t180_profile.lua`, all ours;
  - `expect.sha256`, the full sha256 of the built script and reader.
- **`parts/40_update.lua.diff`:** the update part, an edited copy of the author's update function. It is kept only as a unified diff
  against the original script's lines 317–349.
  - It is identical for all ten cars. checked: every `src.*/parts/40_update.lua` has sha `37facbfa…`.
- **`build/build_script.js`** (new) rebuilds a car's `script_opponent.lua` and `t180_profile.lua` from your copy of the original.
  - It checks the original's sha256, `68e7aaff623a3b516bf041dc0f9ef9513b4540c91be2044277a5c60b2e52b5bc` (the author's
    `Source/base/data/script_opponent.lua` at `e20c2488`).
  - It applies the diff strictly, and refuses on any mismatch.
- **`CARS.md`:** each car, what it adds, and its hashes. **`carout-rx` (script `072b953f21717f42`) is marked CURRENT.** `carout-damp`
  and `carout-merge` are marked set aside. The four cars with the misplaced put-back block are named.
- **`README.md`:** what is here, what is not, and the rebuild:
  1. `builder.py --only` at `e20c2488`;
  2. `build_script.js`;
  3. `assemble.js` and `assemble_split.js` from the installed car, read only;
  4. `placecheck.js`.
- **`tools/`:** 33 of our tools (all of scratch `tools/` except `lib.lua`), plus `tools/steer/` with 14 read tools.
- **`fixtures/`:** three synthetic CSVs from `gencsv.js`.

## The proof (all on L, every run gated on tasklist)
- checked: `build_script.js` on the author's original → **all ten scripts and readers byte-equal** to the scratch cars (`cmp`).
  - Run twice: before and after the line-ending change below.
- checked: **from LF copies of every input** (the original, the parts, the diff, the expected shas) → `carout-rx` byte-equal.
  - Why it matters: git warned it stores these files with LF, so a machine with a different `core.autocrlf` would otherwise have hashed
    other bytes.
  - The build now normalises the original and the reader to CRLF before their sha checks. Both are pure CRLF files, so any real content
    change still fails.
- checked: refusals, each exit 1:
  - a changed original;
  - a diff whose context does not match the original (at its line 2);
  - a changed `20_driver.lua`.
  - Each tampered file was restored and compared with `cmp` before going on.
- checked: **a whole `carout-rx` rebuilt from the clone's own `assemble.js` and `assemble_split.js`.** Inputs: the author's head build
  in scratch, the installed car (v0.12.0, read only) and the rebuilt script. Result: **all 141 files equal** to scratch `carout-rx`.
  - The installed car's 39 files hash the same before and after.
- checked: the clone's copied tests on that rebuilt script, all green:
  - `placecheck.js`, `linetest.js`, `fxtest.js`, `driftgains.js`, `runprofile_takeoff.js`;
  - `sweeptest.js` 52/52, `selfcalls.js` 35/0, `profcalls.js` 27/0;
  - `seeds_rx.js`: applied 9 / caught 9 / NOT APPLIED 0;
  - `damptest.js` fails on it, as it should, because the car has no damping.
- checked: `placecheck.js` on all ten rebuilt scripts → it passes from `carout-rate` on.
  - It fails on `putback`, `pbrunup`, `drift` and `fx` (functions nested in `runTow`).
  - It also fails on `pub` and `runup`, which have no put-back at all. **My first draft of `CARS.md` said "fails on those four" and was
    corrected before the commit.**

## The grep of the staged files, before the commit
Run on the staged diff of `driver/` with `git diff --cached -- driver/ | grep …`. Each found 0:
- the track names in the local key (six patterns, case-insensitive);
- key shapes (`vck_`, `sk-ant-`, `ghp_`, `github_pat_`, `gho_`, AWS, PEM, Slack, Google);
- personal paths and addresses;
- by file name: `lib.lua`, any car folder, `.kn5`, `.dds`, `.bank`, `data.acd`, `pid_v2`, a whole `script_opponent.lua`, tunes, `.ini`.

The largest file is 57,598 bytes, a synthetic fixture.

## Left out, and why
- **CSP's `lib.lua`:** a third party's SDK file. The README says to take it from the CSP install.
- **The car's `pid_v2.lua`, and every `carout-*` and `car/` folder:** the author's.
- **Run outputs** (`steer/w6_*.json` and the `.out` files): not tools.
- **The cars before `carout-pub`** (`steer`, `tow`, `sweep`, `run3`, `split`): outside the order's range.
- **The clone's root `CHANGELOG.md`:** untouched (`driver/` only), so it has no entry for this folder.

## For the librarian's scan
- `20_driver.lua` is ours, but 11 of its code lines also appear in the author's script: the aim-point sum and angle, the steering PID's
  kP clamp, and the gas filter, adapted. It is committed whole and named in `driver/README.md` under Attribution. If that is judged too
  close to "an edited copy", the alternative is a diff for the whole script, which carries the same lines.
  - checked: a line-set compare against the original. `40_update.lua` shares 21 of 31 code lines, which is why it is a diff;
    `00_header.lua` and `t180_profile.lua` share 0.
- **All five pane commits in the clone carry the machine's placeholder author identity** (an `@localhost` address from the global git
  config), not `solariz3d`. No personal address is in them.

## Correction made in this work
- I typed the original's full sha256 into `build_script.js` from memory first. Its first 16 characters were right and the rest wrong.
  It was replaced with the value from `sha256sum` before any run.
