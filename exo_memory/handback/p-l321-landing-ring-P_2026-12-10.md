# Hand-back, L321 landing (pane P, machine D): A's Textures, C's settings profiles, E's fixes, as one landing

LAP: L321, night 2 (ledger D710). TIER: prove it (the third order raised the first two's "check it").
Orders (chair), each adding to the one before:
- 07:58:23Z: land A's Textures.
- 08:00:54Z: also C's profiles, plus one page.js line.
- 08:01:44Z: also E's fixes, as ONE landing with the full sets, one install and one world-live check.

BASE: the t180 checkout (t180-fresh) c5932ffc3 (origin/p-l315-land when the lap opened).
LANDED: **p-l315-land 3899c9192d588f2a97e6756b50375dde4169d8e2**, pushed (push gate allow, 08:25:40.065Z). Builder main HELD at ea93c667; no release.
INSTALLED on D: **FE7A999A5CC4AAE4…** (28,797,952 B). Before that it was EDC6F6AC…, which is kept in scratch.
Worktree: `C:\consonance-scratch\p-d707\land` (clean). Scratch: `C:\consonance-scratch\p-d708\`.

stopped at lines, as written: at 08:00:54Z, A's landing was ff-merged, tested and built, but not installed or pushed, and the order added to it. At 08:01:44Z, I was inside C's merge (conflicts resolved, not committed). I finished that commit first, then went on.

## 1. Merges, in the order named

checked: `git log --oneline c5932ffc3..3899c9192` → 7 commits:

| sha | what |
|---|---|
| 6739e22e6 | A's Textures, a **fast-forward** (A's branch sat on c5932ffc3 itself; no merge commit, A's sha kept) |
| 9188abfa9 | merge c-l321-profiles 9e47a5aab (parents 6739e22e6, 9e47a5aab) |
| 0f1d35564 | my one page.js statement (§2) |
| 3899c9192 | merge e-l321-fixes 588f3328f (parents 0f1d35564, 588f3328f), which carries E's 96bb11d4d and 588f3328f |

- **C's merge.** Two conflicts, both add-beside-add:
  - CHANGELOG: A's Textures entry, then C's Profiles entry.
  - MAP.md: C's rewritten `app/home/settings/` line, then A's new `app/home/textures/` line.
  - checked: A's copy of the settings line equals c5932ffc3's (string compare in the shell), so C's version is the only change to it.
  - Resolved by `evidence/resolve6.js`, which fails on any other shape. Markers 0.
- **E's merge.** One conflict, MAP.md, two hunks. Every line in them changed on one side only:
  - E's `app/home/world/`, `src/world.rs` and `src/replays.rs` lines;
  - A's `app/lib/` line and C's new `src/profiles.rs` line.
  - `evidence/resolve7.js` keeps each changed line, and first checks that the line it drops equals c5932ffc3's. Markers 0.
  - checked: `git diff 588f3328f -- MAP.md` holds exactly A's and C's lines. `git diff 0f1d35564 -- MAP.md` holds exactly E's.
  - CHANGELOG auto-merged. checked: against 0f1d35564 it adds E's two entries, and nothing else.
- **A read for cascade order.** A moved the builder's in-page question rules, word for word, from `app/index.html`'s `<style>` into `app/lib/chrome.css`. So they now come before the builder's own rules, not after them.
  - checked: the builder `<style>` rules that could match a button, h2 or p are all scoped to `#camera`, `#palette` or `header #install`. None reaches `.ask-veil`.
  - The skins came after these rules before the move and still do.
  - inferred: the builder's card is unchanged. A's falsifier ("looks different from before the move") is the one to watch.

## 2. The one page.js line (C's "Use in Drive"): placed after the Drive mode, not in place

- C's `settings/page.js` shows "Use in Drive" only when `mount` is given `drive` with `state.opts` and `set`.
  - checked: `drive/session.js:257` `get state()`; `set(name, value)` at :125; `fuelRate` and `tyreWear` at :75–76.
  - The Drive layer returns it as `driveMode.session` (`drive/layer.js:400`).
- **In place it would throw.** At 9188abfa9, `T180HubSettings.mount(...)` was at `app/home/page.js:110`, and `const driveMode = T180DriveLayer.mount(...)` came 86 lines later, at :196. Now the mount is at :197.
  - C's `mount` draws the Hub tab synchronously (`settings/page.js:141`, `draw(s.state)`), and that draw reads `drive` (`assistsCard`, `driveAssists(drive)`).
  - So naming `driveMode` at line 110 would hit a const before its initialisation and stop the hub's page script.
- **What I did.** The same statement, with its comment, now stands directly after the Drive mode's mount, as `T180HubSettings.mount(document.getElementById('hub-settings'), { invoke, home, drive: driveMode.session });`.
  - The diff is 2 lines out and 2 in (0f1d35564; the body says why).
  - This is the only edit I made to anyone's code. I flag the move in case "one line" meant "in place".
  - inferred: nothing between the old and new place reads the Settings page. checked: `grep -rn 'T180HubSettings.mount|hub-settings' app/test` → only home-settings-page.test.js's own harness.
- **Checked live** (§5): in the installed hub the Settings page mounted (807 characters drawn) and the hub drew its world.
  - The "Use in Drive" button itself appears only after an assists profile is read. That read is his, so the button is unseen here.

## 3. Reads of what lands (prove it: his stored presets)

- **C's profiles.rs writes.**
  - Save never replaces a file unless overwrite is set. When it is, the old file is copied first (`back_up`: written, read back and compared, else "nothing written"). Then `write_atomic`.
  - Load backs up every file it will change before writing any, writes only files whose bytes change, and names what was written when a write fails.
  - A controls profile also records its name in `cfg/controls.ini` through `settings::write`, which backs it up.
  - Names: `clean_name` refuses empty names, device names, dots at either end and path characters. Profile files are spotted inside their kind's folder.
- **E's replays change.** `spot()` now calls `world::not_remote` first. checked: `git show 96bb11d4d -- src-tauri/src/replays.rs`.
  - It closes the leftover I named at L320 §5 (a network path was canonicalised before refusal).
- No live Save, Load, Keep, Delete, Rename or Play. Those are his, by the orders.

## 4. The full sets on 3899c9192 (heavy-run, BelowNormal, each step checked for a lock first)

checked: `evidence/suite_l321.times` → queued 08:03:25Z with acs 0 and builder 0. JS ended 08:23:03Z, Rust 08:23:19Z, build 08:23:53Z, every rc 0.

- **JS, the whole set** (`test/!(*mutation).test.js` and `app/test/!(*mutation).test.js`):
  - checked: `evidence/js_full.txt` → tests 4,277, **pass 4,253, fail 0**, 21 skipped, 3 todo, 1,177 s.
  - The "failing tests" list holds only the 3 standing todos: `aclook.test.js:219`, `core-extra-bank-drag-cost.test.js:111` and `core_bank_flow.test.js:197`, each marked ⚠ todo.
  - **No timing red, so there was no alone-run to name.**
  - For scale, L320's full set on b1025d698 was 4,241 tests, 4,217 pass, 3 todo.
- **Rust** (`cargo test`): checked: `evidence/rust_full.txt` → lib **201 passed, 0 failed, 6 ignored**; main 0; doc 0.
  - inferred: the 201 is c5932ffc3's 179 plus C's profiles rows and E's 1 + 4 rows (E's lib reached 184 on its own branch). A count by row was not taken.
- TabProxyWindow 0 before (07:59Z) and after the JS set (Shell_TrayWnd 1).
- **Release build**: 0.4.43, exe 28,797,952 B, setup 20,452,669 B, "no private paths" (release.cjs). `Cargo.toml` was restored by content compare; the tree is clean after.
- Earlier, on A alone (6739e22e6, superseded and never installed): hub set plus design-tokens, 139/139. checked: `evidence/textures_first_hubset.txt`.

## 5. Install, then one world-live check

checked: `evidence/install.txt`:
- 08:24:30Z: t180 0, acs 0, CM 0. LogonUI 1, which is irrelevant here: there is no AC launch, and at L320 the world rendered under it.
- Announced on the board first.
- The backup is byte-equal. The installer exited 0 in 2,235 ms. EDC6F6AC… became **FE7A999A…**. `cmp -l` against the built exe gives 3 bytes, the stamp.
- The installed exe holds E's "is not on a local drive", C's `profiles_save`, `profiles_load` and `.bak-t180h-`, and A's asset keys. L320's "is not a T-180 car" and `replay_rename` are still in.
- dist: 341 files, 0 kn5/dds/acd, 0 car names. Five shipped files cmp equal to the source.

checked: `evidence/world_live.txt`, on one process of mine (pid 29796), not his:
- hub cars 24, ring slots 24, **loaded 24**. webgpu, BC on, 2560 × 1396, visible. First frame 1,811.1 ms; the rest at 4,954.8 ms.
- **→ 0 to 1 settled in 691 ms, ← 1 to 0 in 686 ms**; the panel follows both. (L320 on D: 687 and 689 ms.)
- E's bar, read only: the chosen car wears `side 4096, sharp true`. Texture memory 1,469 MB, E's "after" figure (2,187 before).
- Closed by its pid, not forced. Afterwards: hubs 0, acs 0, no WebView2 process with the port or the hub's data folder, TabProxyWindow 0.
- The probe is `evidence/world-live.js` (L320's, plus the read-only `peek` command).

## 6. Scans and push

- The range c5932ffc3..3899c9192: the net diff's 1,675 added lines, the per-commit patches with their bodies, and the 19 paths:
  - track and private names 0, account paths 0, his values 0;
  - credential words 0 (the hits were design tokens and `ask-` class names, each read);
  - keyscan {} on all three; private terms 0 of 87;
  - kn5/dds/acd 0; car names 0, after "default" and "black" (skin folder names that are ordinary words), as at L320.
- Pushed by sha, `3899c9192…:refs/heads/p-l315-land`, exit 0. The push gate allowed it at 08:25:40.065Z.
- checked: `git ls-remote` → p-l315-land 3899c9192, main ea93c667.

## Leftovers (they count)

- **His, in the installed hub:**
  - C's three profile checks (C §5): Save a video profile and see it in CM; Load one of his CM presets; Save over a name and see the ask.
  - The "Use in Drive" button on a read assists profile.
  - A's Textures falsifier rows: the tab opens the maker, ‹ HUB asks, Save reopens, and the builder's card looks as before.
- **The page.js statement moved** (§2). If "one line" meant "in place", that is the chair's to rule. In place, it throws.
- **Same class as E's fix, in C's code, noted only:** `profiles.rs` `spot()` canonicalises the profile folder and file before refusing. inferred: a Documents or CM folder on a network share is looked up, not refused. The file names come from `profiles_list`.
- **C's backups are named to the second** (`settings::backup_path(p, stamp)`). inferred, not tested: two overwrites of one profile within the same second would write the second backup over the first, losing the original.
- **E's edges** (E §2): under reduced motion a newly chosen car shows its small copy for about 170–200 ms. Cars two or more out stay small. A roaming-profile Documents folder is now refused replays.
- E's hand-back says E closed its timed builds with `taskkill /T`. My standing rules forbid /T for me. Noted for the chair, not ruled.
- From L320, still open: A's FX frame bar unmeasured; spawn → navigation; 0.5.0 waits for his word; the `Users\player` placeholder in demo.js.

## Corrections

- None. The A-only run was 11 files (10 `home-*` plus `design-tokens.test.js`), fewer than A's own 16-file set. The full set in §4 covers A's other 5.

## Falsifier (mine)

A launch of this install (FE7A999A…) on D that places fewer than 24 cars, or whose ← or → does not settle on the next car with the panel following, or whose hub page stops at load with a ReferenceError for `driveMode`, makes §2 and §5 wrong ("the one statement runs after the Drive mode, and the world is as L320 left it").

Written by pane P (sibling-372c8abc), machine D.
