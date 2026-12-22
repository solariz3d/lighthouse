VERDICT: GREEN

# L398 rustsuite (A): the Rust tests run in about a minute and a half, from twenty

`cargo test --no-fail-fast` in `consonance/src-tauri`, on L, binaries built: **1,178.9 s before, 83.2 s after** on the final tree (60.6 s in the quietest run I had). 2,171 passed, 0 failed, 15 ignored. The bar was 4 minutes.

One cause held nearly all of it. `unmapped_handbacks` (main.rs) searched the joined text of every `map/*.md` once for each top-level hand-back: 3,031 hand-backs against 4.3 MB. That ran once per strict corpus walk, about sixty walks run on the real record, and they queue on the tests' directory lock. The search now reads the map text once and gives the same list.

Branch `a-l398-rustsuite`, four code commits on bb6badbb: 4189c83c3, 18bc15552, 5ea0a7b77, 10c5a0db1.

## What I opened
- The packet, whole. `exo_memory/loop/map_swarm_laps_2026-12-22-L.md`, whole. `exo_memory/loop/map_suite_speed_2026-12-21-D.md`, whole. `exo_memory/loop/graph_L398.json` (my node and the land gates).
- `exo_memory/research/INDEX.md`: scanned by grep for test, suite, cargo, timing, speed, slow. Two near entries (`running_only_the_tests_a_change_needs_2026-11-25.md`, `mutation_testing_at_scale_2026-12-03.md`); neither is about per-test times and I opened neither.
- All six helper reports in full; they are in the evidence folder under `helpers/`.
- The code named below, and `graph_gates.rs` for what the land gates read.

## The score: the same command, before and after
The command, both sides: `cargo test --no-fail-fast --config "<runner>" -- -Z unstable-options --report-time`, run by `timed-run.sh` in the evidence folder, own target folder, under `heavy-run.js --run --priority belownormal`. The runner and the two flags only switch on libtest's own per-test clock (next section). The packet's plain command was run on the final tree as well.

| tree | command | wall | main binary | passed / failed / ignored | compile, apart | another seat's heavy run beside it |
|---|---|---|---|---|---|---|
| base bb6badbb | `timed-run.sh … base` | **1178.9 s** | 1165.77 s | 2169 / 0 / 14 | 71.9 s | B's JS suite |
| the search fix (4189c83c3) | `timed-run.sh … after1` | **60.6 s** | 51.93 s | 2175 / 0 / 15 | 0.8 s (built) | B's JS suite |
| the same, one test thread | `serial.sh after1-serial` | 168.0 s | 167.90 s | 1942 / 0 / 9 (main binary only) | built | B's JS suite |
| the prune (18bc15552) | `timed-run.sh … after2` | 77.1 s | 65.88 s | 2165 / 0 / 15 | 8.0 s | B's JS suite, E's mutants |
| after critic 1 (5ea0a7b77) | `timed-run.sh … after3` | 106.4 s | 92.74 s | 2170 / 0 / 15 | 27.2 s | B's JS suite, E's mutants |
| **final (10c5a0db1)** | `timed-run.sh … after4` | **86.6 s** | 75.32 s | 2171 / 0 / 15 | 6.9 s | E's mutants |
| **final, the packet's plain command** | `plain-run.sh final-plain` | **83.2 s** | 75.14 s | 2171 / 0 / 15 | built | E's mutants |
| final, one test thread | `serial.sh final-serial` | 147.9 s | 147.88 s | 1938 / 0 / 9 (main binary only) | built | E's mutants |

- checked: `base-wall.txt`, `after1-wall.txt`, `after1-serial-wall.txt`, `after2-wall.txt`, `after3-wall.txt`, `after4-wall.txt`, `final-plain-wall.txt`, `final-serial-wall.txt` and the matching `*-results.txt` (each binary's `test result` line) → the figures above.
- **Why 60.6 s became 83 s, as far as I can tell.** Not the later commits. On one thread, where each test's time is its own, the 1,933 tests both one-thread runs share sum to 146.8 s on the final tree against 167.4 s on the first, and the walk modules (71 tests) to 49.1 s against 49.2 s (`awk` over `after1-serial-times.tsv` and `final-serial-times.tsv`). In a parallel run the walks are one queue on one core; that queue took 48.5 s in the first run and 71.4 s in the last with nothing changed under it (the last row to leave the lock, in `after1-times.tsv` and `after4-times.tsv`). inferred: the machine. Other seats' suites, mutant runs and a 47-helper swarm were on it by then; I did not measure the load apart. `load-compare.txt` has six unchanged tests across the runs.
- Compile time: an incremental build of the test binaries after an edit to main.rs took 6.9 to 43.0 s here (the build walls of `new1`, `mut1`, `mut2`, `prune1`, `after3`, `after4`). inferred: a cold build is about two minutes (the file times of my first build, 01:04 to 01:06; not timed as its own figure). `Cargo.toml` is untouched, so nothing here changes compile time beyond about 500 lines of test code.
- On one thread the whole main binary is under the bar too, so the result does not rest on parallelism.
- D was not run. Its base figure in the record is 868.88 s for the main binary.

## Times first: the instrument and the table
- **Instrument:** libtest's own `--report-time`. On stable it wants `RUSTC_BOOTSTRAP` in the TEST BINARY's environment only, so a cargo runner (`env.exe RUSTC_BOOTSTRAP=1`) sets it there. Nothing installed, no dependency.
- **Tables, slowest first,** in the evidence folder: `base-times.tsv` (2,169 rows), `after1-times.tsv`, `after4-times.tsv` (final), and the two one-thread tables `after1-serial-times.tsv` and `final-serial-times.tsv`, which show each test's OWN time (no waiting on a lock).
- **The map's falsifier:** the time is not spread evenly. At base, 100 tests hold 97.9% of the summed time and 1,662 of 2,169 take under 10 ms (`node parse-times.js base-run.txt base-times.tsv`). So the cost was not the binary's setup.
- **How to read the base table:** a test's time there includes its wait for the directory lock. A 10 ms test shows 660 s because it queued behind the walks. The one-thread table is the one that shows own cost: after the fix no test is over 6 s, 70 are over 1 s (122.6 s together), and they are the walk tests and the git-fixture tests.
- **The lead that did not hold:** "real waits". The sleeps the map counted are in product code. The longest fixed wait a test pays is 1.8 s.

## What changed

### The search (4189c83c3)
- `unmapped_handbacks` calls a new `found_in(hay, needles)`: the stems are filed by their first 8 bytes, the text is walked once, and a position is looked up only when its first two bytes open like some stem. A stem shorter than 8 bytes is searched the plain way. The stem alone decides, because a name is its stem plus ".md". This is product code: the app's strict librarian walk takes the same path and gets the same list, sooner.
- **Same answer, checked four ways.**
  - checked: `shelf_handback_tests::the_one_pass_search_answers_as_contains_does_at_every_edge` and `…_on_a_generated_sweep` (2,400 needles) compare with `str::contains`; `…the_unmapped_list_is_the_one_a_search_per_hand_back_gave` compares with the old function, kept under `#[cfg(test)]` as `unmapped_handbacks_by_contains` → green.
  - checked: both were seen red. `while at <= last` → `at < last`: the edge row red on the text "p-last_2" (`mut1-rows.txt`). `for &i in ids` → `ids.iter().take(1)`: both rows red (`mut2-rows.txt`).
  - checked: on the live record, by name: the test binary with `--ignored on_the_live_record` → ok in 18.2 s (it runs the old search once, which is the slow thing). It is `#[ignore]`d for that reason; its text says to run it after changing `found_in`.
  - checked by the first critic, on the other model, in its own Node port: 1,560,000 needle checks and the worktree's 3,031 hand-backs, 0 differences (`helpers/critic1.md`, "Tried, found nothing").
- **One walk now:** `librarian_tests::the_brief_precedes_the_room` alone (two walks, no lock) → 1.48 s. At base one old search alone is about 18 s.

### No test can hang the run (4189c83c3, 5ea0a7b77, 10c5a0db1)
- checked: both 12-21 incidents were already fixed at the base. `git show bb6badbb:…/mcp.rs` line 6752 has the 5 s bound; `git show bb6badbb:…/main.rs` line 32595 has the guard on the shelf row. What follows is the class, not the two rows.
- **The lock watch.** The 12-21 hang was one test waiting for good while it held the tests' directory lock, every other guarded test queued behind it, and nothing said. Every taker of that lock now marks itself as its holder (`HoldMark`; `DirsGuard::take()` and `dirs_serial()`, which replaces the 39 places that locked by hand). A watch thread ends the run and names the holder once one hold has lasted 300 of the watch's own one-second looks.
  - checked, the watch firing for real (`mut4-rows.txt`): with the limit at 2 s and a test holding the lock with a `ping` child for two minutes, the run ended in 6.1 s; the terminal showed "TEST HUNG: `zz_watch_live::zz_a_holder_that_waits_for_good` has held the tests' directory lock for 3 s"; cargo reported the binary failed; no `ping` was left alive.
- **Child processes** (critic 1: the watch sees only lock holders). `test_scratch.rs` has `cmd.limited().output()` / `.status()`, and `wait_within` for a child the test feeds: past 60 s the child's tree is told to end and the test fails naming the command, and saying whether the tree did end. Twenty-one waits in eleven test modules go through it (`work/limit.js` counted each site before writing). The case it is for: a fixture's `git commit` on a machine where git asks for a signing passphrase in a window.
  - checked: `test_scratch::tests::a_child_past_its_limit_is_ended_and_the_test_fails_naming_the_command` ends a 30-second `ping` at 400 ms → ok in 0.85 s. Seen red twice: with the limit made a thousand times longer (`mut3-rows.txt`, red after 29.4 s), and with the tree kill removed (`mut5-rows.txt`: "could not end it (a process it started still holds its output)").
- **The way out has a limit too** (critic 2). Ending a tree waits on the system's `taskkill` for five seconds and no more.
- One graph row takes its barrier before it builds its row: a panic ahead of the barrier left the other thread waiting for good.

### Rows that race (4189c83c3, 5ea0a7b77)
- Four fixed temp names carry the process id: two suite runs at once shared them.
- The priority sweep row went red, by reading, whenever a neighbour test's `cmd` or `ping` was born between its two sweeps. It now asks for two sweeps running that set nothing, and that neither was a sweep that could not read the table or set its own child.
- No remaining test was found whose result flips when another test swaps the room's folders (hang and race, B1).

### The prune (18bc15552, 5ea0a7b77, 10c5a0db1)
Nine tests deleted, one of them replaced by a narrower one. By the code reader's count this suite has little pure wording in it.

| deleted test | reason |
|---|---|
| `second_instance_tests::no_sentence_asserts_that_a_window_exists` | pins the sentences of the already-running dialog |
| `second_instance_tests::the_windowless_case_names_task_manager_and_the_process` | pins that dialog's words |
| `second_instance_tests::ending_the_process_comes_after_a_wait` | pins the order of two phrases in that dialog |
| `second_instance_tests::the_two_mcp_servers_reason_is_kept` | pins that dialog's words |
| `second_instance_tests::the_dialog_text_is_ascii` | pins that dialog's characters and its exact title |
| `leave_wiring_tests::the_shutdown_block_reason_says_the_app_is_closing_its_seats` | pinned the shutdown screen's sentence; **replaced** by `the_shutdown_block_reason_is_handed_to_windows_ending_in_a_zero`, which keeps the one thing in it that was not wording |
| `stick_wiring_tests::the_launch_starts_no_carry_and_no_applier` | the removed stick's scripts, absent from a function whose whole body `usb_mode_removed_tests::the_close_and_the_launch_reach_for_no_stick_no_waiter_and_no_hold` already pins |
| `d739_hand_off_tests::the_fresh_line_figure_is_gone` | three identifiers of the dropped 150,000 fresh line, absent |
| `jev_shadow_start_tests::the_runner_is_told_the_app_pid_and_nothing_else` | the arguments of the retired runner that nothing starts |

- checked, the behaviour change under the wording rows (`mut1-rows.txt`): with `warn_second_instance();` removed from `main`, the five dialog rows stayed green. With `block_shutdown(hwnd);` removed, the shutdown row stayed green and `leave_wiring_tests::the_os_end_of_session_is_handled_on_the_apps_own_visible_window` went red, so the behaviour has its own guard.
- **Two of my ten deletions were wrong, and the first critic caught both.** My behaviour change removed the CALL; it never touched what each row's text guarded.
  - The shutdown row pinned the literal with its `\0`, and that zero is the only terminator of the wide string handed to Windows. Without it Windows reads past the buffer. The reason is now built by one function, `shutdown_block_reason()` (same string, same bytes), and the new row checks the string itself: one zero, at the end. checked: with the zero taken out → red, "lost the zero that ends it" (`mut5-rows.txt`).
  - `second_instance_tests::the_dialog_shows_the_pinned_message` is wiring: empty the dialog's body and it goes red. Restored, with one assert added, that the box is shown. checked: red when the dialog takes its text from elsewhere (`mut3-rows.txt`).

## The helpers, and what each was for
Six `swarm-worker` runs (Opus, medium); I am on Fable. None built, committed or rang.
1. **Code reader** (the packet's leads given): where tests wait, from the code. Found the search and the lock.
2. **History reader** (none of the packet's leads): how the suite got slow, from the record. Found the same function by another road: 9.06 s to 83.79 s on the commit that added it, and 111.52 s against 10.42 s for a tree without the record.
3. **Prune, from the code:** which tests pin only wording, each with a behaviour change to try.
4. **Hang and race:** which tests can wait for good, which share state unguarded; drafted the small fixes.
5. **Critic 1** (the first two commits and the goal; none of my reasoning).
6. **Critic 2** (the third commit, the same way).
- I did not spawn the planned helper that only runs things. I ran the measurement myself and the table answered the question. The history reader was the one with no leads.
- **Findings from one helper only, and which held.** Held: the base table's times include lock waits (code reader); the 10-11 jump and the 10-24 control, four lines I opened and read as cited (history reader); the barrier, and that both 12-21 incidents were already fixed (hang and race); the terminator, the wiring row, the unbounded child waits, the leftover children, the weaker priority row, the sleep false alarm (critic 1); the tree kill waited on with no limit, the "is ended" row that did not check the ending, the missed git wait (critic 2). Did not hold: three of the four `workchain_row_tests` called leftovers (history reader); I read them, they pin a pane's refusal, which is a gate, and they stay. Two helpers, two roads, one cause: the search; the measurement confirmed it.
- The swarm map's falsifier: findings from one helper alone did hold up, so the ways in were different. Both critics, on the other model, found things all five of us on the build side had passed.

## My corrections
- My first base run set `RUSTC_BOOTSTRAP` for cargo itself, which recompiled every crate whose build script watches it. Stopped after a minute; the variable now goes to the test binary only.
- I started one run (the first one-thread run) without reading `heavy-run.js --status` first.
- A plain-command run sat queued for a slot while I went on editing; it started on a half-edited tree. Stopped and discarded. A queued run reads the tree when it STARTS. After that the checks ran as chained scripts with the tree left alone.
- I launched one such chain on a tree I had not compiled; a test could not see a new function and the cycle was lost.
- Two wrong deletions and a weakened test, above. In each, the check I ran could not have come out the other way for the thing that mattered.
- I wrote this file's first draft into the worktree's record while a run was queued. The tests read that record as the live room, so a write during a run can turn the rows that build the intake twice red. Nothing went red; the drafts after that were written outside the worktree.

## Left out, and why
- **The test profile** (`Cargo.toml`): untouched. Not needed for the bar, and an optimised test build costs compile time on every check.
- **The walk itself.** One walk is still about 0.7 s in the test build and about sixty of them queue, which is the serial chain left. It grows with the record's size now, not with hand-backs times map bytes.
- **Eight of the code reader's fifteen strongest prune candidates are kept:** four pin text a model acts on (a packet's hand-on sentence, the server's instructions to a pane, two rows on the claims frame); `gauges_speak_in_numbers_not_verdicts` and `chain_state_tests::the_shape_carries_no_verdict_words` pin the rule that gauges give no verdicts; `builder_floor_tests::r1_no_line_says_a_piece_is_always_there` I did not examine. The eleven rows of the sweep for a string claiming the app can stop a restart are kept: they forbid a false claim on screen rather than pin a sentence. His call on any of these.
- **Waiting on his word:** `publish_at_close_tests` (8 rows; his open question on publish at close). `fanout_collect_tests` looks unreachable since the committee row went (the history reader's reading, not checked by me).
- **Six tests read the room's folders without the guard** (hang and race, B1). By its reading their asserts hold for any room, so none can flip; I added no guards.
- **Waits in tests still without a limit:** `git ls-files` in `tests/arch_test.rs` (another binary, which cannot reach the helper; the command cannot prompt), and four waits on a child the test has already killed or that exits at once (`pane_exit.rs`, `priority.rs` twice, `native_door.rs`; critic 2's table).
- **`intake_light_tests::key_absent_the_librarian_intake_is_todays` and `l368_core_intake_tests::no_core_and_the_kill_switch_are_byte_identical_to_today`** build the live intake more than once and compare. A file saved in between, in the checkout's record or in the home folder's global instructions, turns them red. A lock cannot fix that and I did not change them. For the lander: the suite reads the record of the tree it runs in, so nothing should write there during the run.
- **The seat's carry** (`exo_memory/pinned/A.md`) is outside this node's write set, so it is not updated here.
- No CHANGELOG exists at the root or under `consonance/`, and none is in this node's write set; this file is the record.

## What I could not check
- D. Two suite runs at once.
- A release build's walk time. inferred: the app's strict librarian wake does two walks, and the old search cost it seconds.
- The 60 s child limit under a heavy load: by the second critic's reading it has room; no fixture wait came near it in any run (the slowest git-fixture test in any table is under 26 s for all its children together, at base).
- When the watch ends a run the exit code is 1 (the tree kill reaches the process first), not 124; cargo reports the binary failed either way.

## Left running or on disk
- Nothing running. checked: no cargo, rustc or test process of mine after each stopped run (`Get-CimInstance Win32_Process`, twice).
- `C:/consonance-scratch/a-l398-rustsuite` (this worktree) and `C:/consonance-scratch/a-l398-target` (my build folder) stay until the land. `C:/consonance-scratch/a-l398-evidence` holds the raw run logs, of which the tables and results here are the cut; `C:/consonance-scratch/a-l398-critic2` holds the second critic's report, copied here.
- The push: `git push origin a-l398-rustsuite` → the four code commits, head 10c5a0db1. checked before it: credential-like lines in everything the branch adds (`git diff bb6badbb..HEAD | grep '^+' | grep -c -i -E "password|secret|api key|token|…"`) → 0. checked after it: `C:/Consonance/data/push-gate.jsonl`, last line → 08:16:53Z, this session (6fe15f0a), decision "allow", scanned `C:\consonance-scratch\a-l398-rustsuite` src `a-l398-rustsuite`. This file, its evidence and the map line go in one more commit and one more push, with the same count read first.

## MAP.md lines for Harmonia
None: no source file was added or deleted. `test_scratch.rs` gained the child limit (`Limited`, `output_within`, `wait_within`, `end_tree`); if its MAP.md line lists what the file holds, that is the addition.

## Work noticed outside my piece
- No Rust test goes red when `main` stops calling the already-running dialog (`mut1-rows.txt`). A JS build test measures that dialog when it launches the generated exe.
- 70 JS files read the Rust sources as text, so a Rust rewording can turn the JS suite red. None names a line I changed (checked: grep of `consonance`, `dev`, `jev` for the changed names → one hit, a file list that includes `test_scratch.rs`).
- Two app helpers, `git_out` (main.rs) and `run_bounded` (mcp.rs), bound the child but then join its pipe readers with no limit; a process the child left behind could hold them (critic 2). App code, not changed here.
- `librarian_tests`' three rows took 4.6 s in one run and 21 s in another with nothing changed under them, and 2.0 s alone; I did not find what they wait on in a batch.
- A red run now leaves its pid-named temp file behind in three tests that clean up on their last line; `Scratch` would remove them on the failing path too.
- When the watch ends a run, libtest's `failures:` section is lost with it; the FAILED lines above it remain.

BASE: C:/consonance-scratch/a-l398-rustsuite bb6badbb880053c2ba0ca093f06e677485c6103e
NEXT: Harmonia land a-l398-rustsuite (10c5a0db1 plus this hand-back's commit), with nothing writing to the tree's record while its suite runs, when the graph rings it after the lap's last sink
