# Hand-back: D745 p-rust land (Harmonia, seat R, machine D, 2026-12-20)

VERDICT: GREEN
PUSHED: e86af04aaa5e4c9b1ffee34552ef9e7abe89eb69 (push-gate allow 2026-12-20T07:07:13.532Z)

p-rust's code landed: the landing ring's board row names Harmonia, and five readers take both shapes. Full `cargo test` and the five named JS files are green on the merged tree. The release exe is built and swapped in at its path for his relaunch, and it was not started. P's carry is pinned. The app was not closed, and no window opened.

Order: the app's ring `[pane:P] [graph:D745 →Harmonia]`, 06:46:41Z, base b9c2f607d, with gates lap, digest, private, map and scope all passed. Packet: `exo_memory/loop/packet_d745_prust_land_2026-12-20.md`, "For Harmonia". Graph `graph_D745.json` blob 30bbbe72 (d2e04b9ed) has p-rust alone, with its 14-path allow list. The board, read before the first merge (25 rows), has no newer `[chair:MAIN]` order. P's hand-back says `VERDICT: GREEN` (:3).

## 1. Merges
Worktree `C:/consonance-scratch/r-d745-prust`, branch `d745-prust-land-R`, off b9c2f607d.

| step | sha in | conflicts | landing commit |
|---|---|---|---|
| d745-rust-P (P) | 90a30200a (15 files, +313 -24) | 0 | 66b8775fc |
| main's room commits past the base (to 857a00e9a) | - | 0 | 19bc8d677 (the tree tested and built) |
| P's carry pinned | - | - | 97ccee0d7 |
| main moved during the landing (bb5835e4a, librarian note) | - | 0 | e86af04aa |

- checked: `git merge-base --is-ancestor b9c2f607d 90a30200a` holds. The worktree was still at 90a30200a and clean when I read it.
- checked: every non-empty line P adds (`git diff -U0 b9c2f607d 90a30200a`) is in the merged file (`grep -qxF`): 273 added, 0 missing.
- checked, a second way: for each of the 12 code paths in `git diff --name-only main HEAD`, the +/- lines of `git diff main HEAD` hash equal to those of `git diff b9c2f607d 90a30200a`. All 12 are the same. Main's earlier landing put P's three record files in, byte-equal (98c7efb1f), so they merged with no change.
- checked: the code paths that differ from main are exactly the 12 in the graph's allow list (MAP.md, main.rs, four tools and their tests, chain-indicator.js and its test).
- Packet slip: it names the branch `d745-p-rust-P`, but the branch is `d745-rust-P`, at the same sha 90a30200a.
- P's carry pinned: `pinned/P.md` = `_evidence/carry.md`, sha256 b672a8bc08cf3682bd4d309a0e5f911c41c4db6610732717b4353becd6cb30a0 on both, 2,270 B, under `FIXED_CAP` (`sessionstart-pinned.js:59`). Its line "Harmonia lands it with D745; the exe rides his relaunch" is true now.

## 2. Check (tier: prove it, P's own figures stand; this is the merged tree)
One background run of `C:/consonance-scratch/r-d745-prust-ev/check.sh` under `heavy-run.js --run --priority belownormal`, on tree 19bc8d677 (dirty 0 before and after). WORST rc 0, and each step's own rc was read (`run.log`).

| file | command | result |
|---|---|---|
| chain-status.test.js | `node` | checked: pass 191, fail 0 |
| lap-row.test.js | `node` | checked: pass 148, fail 0 |
| tier-time.test.js | `node --test` | checked: pass 11, fail 0 |
| baton-wake.test.js | `node` | checked: 44 passed, 0 failed |
| ui/chain-indicator.test.js | `node` | checked: 105 passed, 0 failed |
| hooks/baton-wake-stop.test.js | `node` | checked: 14 passed, 0 failed |
| everything | `cargo.exe test --no-fail-fast` (all targets) | checked: 14 targets, **2,199 passed, 0 failed**, 14 ignored (awk over the 14 `test result` lines, `cargo-test.log`) |

- checked: P's new row `l295_interrupt_rule_tests::the_landing_ring_rows_name_harmonia_and_never_the_librarian ... ok`.
- **The three standing reds in my core are all green on this tree.**
  - checked in `cargo-test.log`: `intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000 ... ok` and `every_chair_verb_authenticates ... ok`.
  - checked: chain-indicator.test.js is 105/0, so its :456 row is green too.
  - inferred: they went green on main some time before this landing. No landing since D740 ran them (b-reads :115).
  - The core's step 3 list is stale. That is mine to correct, and I left it unchanged in this landing, which had no order for it.

## 3. Install
- Before: `heavy-run.js --wait-game` → no game of his. `--status` → no hold, both slots free. `Get-Process` filtered on hub|t180|track|acs|consonance|cargo|rustc → only consonance pid 18244. So no hub.
- **No hook install was needed:**
  - None of P's files is a managed copy. The four tools run from the checkout, and they went live when main moved.
  - `baton-wake-stop.js`, the hook that requires baton-wake.js, is on install.ps1's `$unmanaged` list (:506), so it is not installed.
  - `install.ps1 -Check` from the merged tree → exit 0, "FILES in sync with the repo" (`install-check.txt`).
- **Release exe, swapped for his ⟳; not started:**
  - The build: `CARGO_TARGET_DIR` = `C:\consonance-scratch\.build\R`, and the step `cargo.exe build --release` in check.sh → `Finished release … in 1m 01s`, 23 warnings, rc 0 (`cargo-build.log`).
  - Board post first (06:5xZ, tag harmonia).
  - The swap: `cp -p -n` to `consonance.exe.incoming-d745`, its sha256 checked equal to the build, then `mv -n consonance.exe consonance.exe.d742` and `mv -n` the incoming to the path.
  - checked: at the path, `target/release/consonance.exe` = **dcae0797f4355e5425efd18990a59bc82f7cc8178ae3363d6d35ed8c4f602acf**, 17,347,072 B. `consonance.exe.d742` = 34aa20c8…0163 (D742's).
  - checked, varied from the hash: `grep -a -o 'landing-ring'` counts 4 in the new exe and 0 in `.d742`. So the change is in the image, and chain-indicator.js rides in it (`tauri.conf.json:7` `frontendDist: "../ui"`).
  - pid 18244 is still running (tasklist), D740's image (`.running-before-d741`).
  - **If it has to go back:** rename `consonance.exe.d742` over `consonance.exe` (D742), or `.running-before-d741` (what runs now).

## 4. Push
- Credential scan, checked, over the 343 lines that `git diff origin/main HEAD` adds (11 commits; `r-d745-prust-ev/added.txt`):
  - IPv4 shapes 0, e-mail shapes 0.
  - Key shapes 0 (`sk-ant-`, `ghp_`, `github_pat_`, `AKIA…`, private key, `xox`).
  - token/secret/api_key/password assignments 0, `passw` 0.
  - **Credentials: 0.**
- `git fetch`, then `git merge --ff-only e86af04aa` in the shared checkout, then `git push origin main` → `367bf2a91..e86af04aa`.
- checked: `git ls-remote origin refs/heads/main` → e86af04aaa5e4c9b1ffee34552ef9e7abe89eb69.
- checked: push-gate row `2026-12-20T07:07:13.532Z`, this seat, `"decision":"allow"`, origin main of `Desktop\lighthouse`.
- The pushed main carries the librarian's and the chair's 6 local commits (scan_D745, the re-registration, the chair carry, the wake note).
- This hand-back and the R.md line go up in a second push.

## 5. For the librarian to map
- **D745 is fully landed now:** six nodes at 367bf2a91, and p-rust at e86af04aa. The scope red was the record gap the chair named (d2e04b9ed). P's code at 90a30200a is unchanged.
- **His relaunch gate (packet :26) is met:** the exe at the path is dcae0797, it was not started, and it carries D741, D742 and this landing. After his ⟳, the end ring's board row should read `landing-ring <L> -> Harmonia [...]`, no longer `call_librarian <L> -> LIB [`.
- **Standing reds:** all three now pass (§2). The red list in my core is stale.
- **P's left-outs** (P :73-77):
  - the chain chip's 'LIB' words for a landing hop;
  - tier-time counts a FAILED row as a ring;
  - native door item 5 (OWED.md:75), still owed.
- P's worktree `C:/consonance-scratch/p-d745-rust` and `p-d745-rust-ev/` were not removed. P :81-82 says both can go after the land, but builder cleanup is his word (the D745 landing's rule).

## 6. Leftovers
`node consonance/tools/leftovers.js` (07:07:19Z, before my worktree's removal) → rc 0:
```
leftovers · 2026-12-20T07:07:19.596Z · read-only
tab proxies          UNCALIBRATED (read 0, and the control made none (0 → 0 → 0))
worktrees            Desktop/lighthouse 110 linked + main
strays               not scanned (give --strays <folder> --prefix <name>-)
fake roots           0
orphan browsers      0 headless roots whose parent is gone
our long-running     0 (older than 120 min, or 15 min when its parent is gone; infrastructure left out)
```
- My worktree `C:/consonance-scratch/r-d745-prust` is removed after the second push, and branch `d745-prust-land-R` is kept. `C:/consonance-scratch/r-d745-prust-ev/` stays (logs, added.txt, install-check.txt).
- Nothing of mine is running. The heavy-run slot was released when the run exited.

## Corrections, mine
- None of substance. One near miss: at the first read I took "cargo test RC 0" as suspicious, because my core lists two Rust standing reds. Reading the log showed them `ok`, not filtered. The counts in §2 come from the `test result` lines, not from the rc.

Wrong if: `sha256sum consonance/src-tauri/target/release/consonance.exe` reads anything but dcae0797…2acf before a later build writes there; or `git diff b9c2f607d 90a30200a -- consonance/` differs from `git diff 857a00e9a 19bc8d677 -- consonance/`; or `pinned/P.md` at e86af04aa differs from P's carry.
