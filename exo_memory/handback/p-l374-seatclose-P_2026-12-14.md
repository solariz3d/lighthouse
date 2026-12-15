# L374 (Ledger D720), P: the lap-close retire, the reopen gap, the dimmed pane. Built, not landed.

Branch `p-l374-seatclose` in `C:/consonance-scratch/p-l374`, tip **4eae2ca3c**, off 4eb1052af. Not pushed, not merged.
Under the chair's 00:23:54Z order: nothing from L374 lands, rebuilds or installs until after 23:00.

## The one thing to know first

**No L374 cargo test has run yet.** The test binary didn't compile at the red commit or at the green tip.
- checked: `C:/consonance-scratch/p-l374-out/red-cargo.out:2` and `green-cargo.out:2` → `error: cannot find macro __tauri_command_name_pty_reopen` (and `__cmd__pty_reopen`), "could not compile `consonance` (bin "consonance" test) due to 2 previous errors"; `times.txt` → red cargo exit 101, green cargo exit 101 (run 00:09:45Z–00:19:36Z).
- The cause was ours: the red commit 1e5e639d1 put `reopen_resumes` and `seat_awake` between `#[tauri::command]` and `fn pty_reopen`, so the attribute sat on `reopen_resumes`.
- The fix is 4eae2ca3c: the attribute and its comment go back above `pty_reopen`. checked: an awk pass over main.rs and retire.rs found every `#[tauri::command]` followed by a fn line; `git diff 4eb1052af -- src/main.rs | grep -c '^[-+]#\[tauri::command\]'` → 0.
- inferred: those two were the only errors, but rustc can stop before type-checking when name resolution fails. So the new tests' own code may still not compile. That is unknown until a build runs.

## The pieces (commits 1e5e639d1 red, 5a4a1d646 fixes, 49c15e807 plog pin, 4eae2ca3c this waking)

| piece | what the branch does | seen red → green? |
|---|---|---|
| (1) lap-close retire | `retire::filed_after(rows, since, now)`: a filed lap only closes once it has settled (60 s), and only when no later lap is open | **not run** (cargo) |
| (2) reopen gap | `reopen_resumes`: `--resume` only when the transcript exists; the four fixed-seat spawns check `seat_awake(in_map, exit_gate_for(..))` | **not run** (cargo). The JS side is below |
| (3) resume window | `RESUME_CONFIRM` 1000 → 3000 ms, pinned against `SLOWEST_RESUME_REFUSAL_MS` 1285 (from persist.log and the board's EXITED row, per 5a4a1d646's body) | **not run** (cargo) |
| (4) CORE INTAKE FALLBACK 23:24:35Z | 5a4a1d646 says those rows came from a cargo test, not the live seats; `plog_skips` stops test rows landing in the live persist.log | inferred (the earlier waking's reading; I didn't re-open persist.log this waking). The test is **not run** |
| (6) dimmed pane | `take_emu_if_current` on the exit waiter; `ui/term.js onPaneReopened` undims and drops the ↻ | **JS: yes.** checked: `p-l374-out/red-ui.out` at 1e5e639d1 → "6 passed, 1 failed", FAIL "a landed reopen undims the pane the replaced child's exit dimmed"; `node pane-reopen.test.js` at 4eae2ca3c → "7 passed, 0 failed". Rust side **not run** |

## JS for the files that read main.rs / term.js (base 4eb1052af against tip)

- checked: `p-l374-out/js-base.tsv` vs `js-tip.tsv` (26 files, the 49c15e807 tip). The only difference was `ui/wake-at-launch.test.js`, 0 → 1: "spawn_main: no refusal of a second seat found in main.rs".
- The cause: the test pinned the refusal's old source shape (`contains_key(SID) { return Err(..) }`), and piece (2) changed all four seats to `seat_awake(in_map, exit_gate_for(&app, SID))`.
- **One test amended, by name** (`refusalOf`, in 4eae2ca3c). The rule it checks still holds: a second seat is refused, on its own SID, worded "already awake/open". The new pattern also requires the same SID in the map check and in the gate. I changed this file although the packet doesn't list it, because it pins the shape piece (2) had to change.
  - checked: at 4eae2ca3c `node wake-at-launch.test.js` → "9 passed, 0 failed".
  - checked by varying: with `spawn_main`'s gate pointed at `LIBRARIAN_SID` → AssertionError; restored to the same sha256 → 9/0.
- The 5 other non-zero files are the same on base and tip (gen-consumer ×2, portable-paths, targetless-pull, chain-indicator). That match is by exit code only. I haven't compared them by test name.

## Corrections (mine)

- The earlier waking of P committed red and green at 17:42–17:45 local and started the run at 00:09:45Z without reading `green-cargo.out`. It also wrote no hand-back. A "red then green" claim from that state would have been false.
- `times.txt` "red cargo exit 101" looks like a red test, but it was a compile failure. A non-zero exit isn't a red test. Read the output.

## Left out, and why

- **Cargo red/green and the mutation runs** (the packet's prove-it). The chair's order gives the machine to R's full set, and nothing lands before 23:00. These are owed before any landing.
  - To run them later through `heavy-run.js --run --priority belownormal`: `C:/consonance-scratch/p-l374-out/run.sh`.
  - **But** the red step there builds 1e5e639d1, which still has the misplaced attribute. Cherry-pick the attribute hunk of 4eae2ca3c onto the red worktree first, or that red is a compile error again.
  - Mutant scripts are ready but have never run: `p-l374-out/mut/l374-main.mutants.js`, `l374-retire.mutants.js`.
- The slot 2 hold (order item 2) needed nothing from me. checked: `heavy-run.js --status` at about 00:24Z and again at 00:26:08Z → "slot 2: free". It was the 00:09Z run.sh, which had finished at 00:19:36Z.
- main.rs is untouched outside my branch. Nothing in R's landing area was touched.

## On disk

Worktrees `C:/consonance-scratch/p-l374` (the branch), `p-l374-red` (1e5e639d1), `p-l374-base` (4eb1052af); outputs `C:/consonance-scratch/p-l374-out/`; `C:/consonance-scratch/p-l374-edit*.js`. Shared target dir `C:/consonance-scratch/p-l369/target`. Nothing is running.

BASE: C:/consonance-scratch/p-l374 4eae2ca3c (off 4eb1052af)

---

## L378, 2026-12-15 (pane P, machine L): rebased, compiled, red then green

Under the chair's L378 order (07:46:31Z) and the packet's piece 5, `exo_memory/loop/packet_l378_before_the_restart_2026-12-15.md:21`.

**Branch `p-l378-seatclose`, tip 9fb3d9a0a, off aef1e5b52.** Local to L's lighthouse repo, not pushed (I'm not the lander). Worktree `C:/consonance-scratch/p-l378/wt`. 4eae2ca3c is unchanged on origin (`git ls-remote origin p-l374-seatclose` → 4eae2ca3c).

| sha | what |
|---|---|
| 4e8693aec | red, rebased from 1e5e639d1: tests and stubs |
| 3eae948a1 | fixes, rebased from 5a4a1d646 |
| 746b9e483 | plog pin (49c15e807, applied clean) |
| 3128604f8 | wake-at-launch.test.js `refusalOf` amendment (the test half of 4eae2ca3c) |
| c6a0600d6 | B's c8790b790, cherry-picked clean (landed-live.test.js +13) |
| 8561923e2 | the two mutant scripts re-pointed |
| 9fb3d9a0a | the plog test's paths built under the temp dir (portable-paths) |

checked: `git diff --stat aef1e5b52 9fb3d9a0a` → 7 files, +291 −30. Scan of the added lines: names 0, creds 0, email 0, binaries 0.

### Where main's 72ee3427e overlapped, main's is kept
- **Piece (2), the reopen's resume.** Main's `reopen_resumes(pane, cwd)` and its pins in `retire_wiring_tests` are kept. Dropped: my `reopen_resumes(transcript)` and its two tests, `a_reopen_resumes_only_a_transcript_that_is_on_disk` and `both_reopen_paths_ask_the_transcript_before_they_resume`.
  - Kept, because main has nothing for it: `seat_awake` at the four fixed-seat spawns, with its two tests.
- **Piece (6), the dimmed pane.** Main's `exit_of_replaced_child` in the waiter, its `onPaneReopened`/`resetForReopen` in term.js and its pane-reopen.test.js row are kept. Dropped: my `take_emu_if_current`, my term.js undim, my JS test and three Rust tests. Those tests: `an_old_childs_exit_leaves_the_new_childs_emulator_and_is_not_reported`, `the_current_childs_exit_takes_its_emulator_and_is_reported`, `the_waiter_reports_an_exit_only_for_the_current_child`.
- **Kept whole:** (1) `retire::filed_after(rows, since, now)`, (3) `RESUME_CONFIRM` 1000 → 3000 ms against `SLOWEST_RESUME_REFUSAL_MS` 1285, (4) `plog_skips`.
- **The compile fault is gone.** `seat_awake` now sits above `#[tauri::command]`, which sits on `pty_reopen`. checked: `grep -n "^fn seat_awake\|^#\[tauri::command\]\|^fn pty_reopen"` at 4e8693aec → 13259 / 13266 / 13267.
- The MAP.md row names what is now main's.

### Red → green (cargo `--bin consonance --no-fail-fast -- l374_seat_close_tests retire harmonia a_crash_still_resumes the_existing_waiter_reports_the_exit plog`, CARGO_TARGET_DIR `C:/consonance-scratch/p-l368/target`, under heavy-run BelowNormal)
checked: `C:/consonance-scratch/p-l378/out/times.txt` and `cargo-{wt,red,base}.out`. Each built "Compiling consonance" once.

| tree | result |
|---|---|
| red 4e8693aec | **64 passed, 8 failed** (exit 101) |
| green 8561923e2 | **72 passed, 0 failed** (exit 0) |
| base aef1e5b52 | 63 passed, 0 failed |

The 8 red names, all green at the tip:
- `l374_seat_close_tests::a_dead_child_does_not_answer_already_awake`
- `l374_seat_close_tests::every_fixed_seat_spawn_asks_whether_its_child_is_alive`
- `l374_seat_close_tests::the_resume_window_covers_the_slowest_refusal_seen_twice_over`
- `l374_seat_close_tests::a_test_never_logs_into_the_live_data_dir`
- `l374_seat_close_tests::plog_checks_the_live_dir_under_test_only`
- `retire::tests::a_filed_row_is_not_read_until_it_has_settled`
- `retire::tests::a_lap_filed_while_a_later_lap_is_open_closes_nothing`
- `retire::tests::an_earlier_lap_still_open_holds_the_seat_and_a_closed_one_does_not`

The tip also adds a ninth test, `retire::tests::an_abandoned_lap_from_before_the_filed_one_does_not_hold_the_seat`. It is green at both red and tip, so it is a guard, not a red. checked: `comm` of the ok-names → base names missing at the tip: 0; new at the tip: 9.

**After 9fb3d9a0a** (a test-only change): `cargo test --bin consonance -- l374_seat_close_tests plog` → 5 passed, 0 failed.
- Varied: with `plog_skips`'s `.to_lowercase()` mutated to `.to_string()`, the same run gave 4 passed, 1 failed (`a_test_never_logs_into_the_live_data_dir`). The file was restored to the same sha256.
- checked: `out/plog.txt`.
- The other 67 tests of the 72 were not re-run after this commit, because it touches only that one test's body.

### JS (`out/js-{wt,base}.tsv`, 16 files: the ones that name main.rs or retire.rs, plus wake-at-launch, pane-reopen and landed-live)
- The same 4 non-zero files on base and tip, by exit code: gen-consumer.fixture-scope, gen-consumer, portable-paths, targetless-pull. Every other file exits 0 on both.
- wake-at-launch 9 passed, 0 failed. pane-reopen 8 passed, 0 failed.
- **B's landed-live.test.js on this branch: 18 tests, 18 pass, 0 fail**, including "a library installed from consonance/tools at an OLDER commit's bytes is OWED…". Base: 17/17.
- portable-paths: 79 sites at the tip and 79 on base (`out/pp-wt2.txt`, `out/pp-base.txt`). Before 9fb3d9a0a the branch had 83: my plog test's four drive literals.

### The mutant scripts
- `handback/p-l374-seatclose-P_2026-12-14_evidence/l374-{main,retire}.mutants.js` now have `repo` = the checkout they sit in and `cmd` = `cargo` on PATH. That leaves 0 lines with a scratch path or a user folder.
- Rows 1, 4 and 7 of the main.rs script now mutate main's code, the code that replaced mine: `reopen_resumes(pane, cwd)`, `replaced_child_from`, and the waiter's `exit_of_replaced_child` guard. Their score adds `retire_wiring_tests`.
- checked: `node consonance/tools/mutant-harness.js <script> --audit` → "7 rows pass the gates", "6 rows pass the gates".
- **Not run:** the 13 mutants themselves, because each one is a build. They are owed if Harmonia wants them before the landing. The one mutant I did run by hand is the case one above.
- `run.sh` in the same folder is unchanged. It is the D-side record of the 12-14 run and still names D's paths.

### Corrections (mine)
- My first rebased green carried four new machine paths in a test I wrote (portable-paths 83 against 79). I caught it by running portable-paths on both trees, not by a rule. 9fb3d9a0a fixes it.

### On disk (L)
- Worktrees `C:/consonance-scratch/p-l378/{wt,red,base}`, outputs `C:/consonance-scratch/p-l378/out/`, scripts `p-l378/run.sh`, `run2.sh` and `tools/edit-red.js`. The target dir is `C:/consonance-scratch/p-l368/target`.
- Nothing is running. `red` and `base` can go once Harmonia has merged.

Wrong if: Harmonia's merge of `p-l378-seatclose` into the L378 train shows a red among the 72 names above that is green on aef1e5b52; or `git grep -n "C:/Users/\|consonance-scratch" -- 'exo_memory/handback/p-l374-seatclose-P_2026-12-14_evidence/*.mutants.js'` at 9fb3d9a0a returns a line.

BASE: C:\Consonance\lighthouse aef1e5b52
