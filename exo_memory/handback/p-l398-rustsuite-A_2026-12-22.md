VERDICT: GREEN

# L398 rustsuite (A): the Rust tests run in about a minute and a half, from twenty

`cargo test --no-fail-fast` in `consonance/src-tauri`, on L, binaries built: **1,178.9 s before, 83.2 s after** (60.6 s in my quietest run). 2,171 passed, 0 failed, 15 ignored. The bar was 4 minutes.

One cause held nearly all of it. `unmapped_handbacks` (main.rs) searched the joined text of every `map/*.md` once for each top-level hand-back: 3,031 hand-backs against 4.3 MB. That ran once per strict corpus walk, about sixty walks run on the real record, and they queue on the tests' directory lock. The search now reads the map text once and gives the same list.

Branch `a-l398-rustsuite`, four code commits on bb6badbb: 4189c83c3, 18bc15552, 5ea0a7b77, 10c5a0db1. The long form of this file, with every check beside its command, is `p-l398-rustsuite-A_2026-12-22_evidence/notes.md`; "notes" below means that file, and bare file names are in that folder.

## What I opened
- The packet, `exo_memory/loop/map_swarm_laps_2026-12-22-L.md` and `exo_memory/loop/map_suite_speed_2026-12-21-D.md`, each whole; `exo_memory/loop/graph_L398.json`.
- `exo_memory/research/INDEX.md`, scanned by grep for test, suite, cargo, timing, speed, slow: two near entries, neither about per-test times, neither opened.
- All six helper reports in full (`helpers/`), the code named below, and `graph_gates.rs` for what the land gates read.

## The score: the same command, before and after
Both sides: `cargo test --no-fail-fast --config "<runner>" -- -Z unstable-options --report-time` (`timed-run.sh`), own target folder, under `heavy-run.js --run --priority belownormal`. The runner and the two flags only switch on libtest's per-test clock. All eight runs are in notes, "The score".

| tree | wall | main binary | passed / failed / ignored | compile, apart |
|---|---|---|---|---|
| base bb6badbb (`base`) | **1178.9 s** | 1165.77 s | 2169 / 0 / 14 | 71.9 s |
| the search fix alone (`after1`) | 60.6 s | 51.93 s | 2175 / 0 / 15 | built |
| final 10c5a0db1 (`after4`) | 86.6 s | 75.32 s | 2171 / 0 / 15 | 6.9 s |
| **final, the packet's plain command** (`final-plain`) | **83.2 s** | 75.14 s | 2171 / 0 / 15 | built |
| final, one test thread (`final-serial`) | 147.9 s | 147.88 s | 1938 / 0 / 9, main binary only | built |

- checked: each run's `*-wall.txt` and `*-results.txt` → the figures above.
- **60.6 s became 83 s by the machine, not by the later commits.** On one thread the walk modules (71 tests) sum to 49.1 s on the final tree and 49.2 s on the first (`awk` over `after1-serial-times.tsv` and `final-serial-times.tsv`). inferred: other seats' suites, mutant runs and a swarm were on the machine by then; the load was not measured apart.
- Compile: an incremental build after an edit to main.rs took 6.9 to 43.0 s. inferred: a cold build is about two minutes. `Cargo.toml` is untouched.
- D was not run.

## Times first
- **Instrument:** libtest's `--report-time`. On stable it wants `RUSTC_BOOTSTRAP` in the test binary's environment only, so a cargo runner sets it there. Nothing installed.
- **Tables, slowest first:** `base-times.tsv`, `after1-times.tsv`, `after4-times.tsv`, and the one-thread `after1-serial-times.tsv` and `final-serial-times.tsv`, which show each test's own time.
- **The map's falsifier:** not spread evenly. At base 100 tests hold 97.9% of the summed time and 1,662 of 2,169 take under 10 ms.
- A time in the base table includes the test's wait for the lock, so a 10 ms test shows 660 s. Own cost is in the one-thread tables: no test over 6 s.
- The "real waits" lead did not hold: the sleeps are in product code, and the longest fixed wait a test pays is 1.8 s.

## What changed
**The search (4189c83c3).** `unmapped_handbacks` calls a new `found_in`: one pass over the map text. Product code, same list, sooner.
- checked: three rows compare it with `str::contains` and with the old function, kept under `#[cfg(test)]` → green; both search rows seen red under two deliberate breaks (`mut1-rows.txt`, `mut2-rows.txt`).
- checked: on the live record, by name (`--ignored on_the_live_record`) → ok, 18.2 s. It is `#[ignore]`d because it runs the old search.
- checked by critic 1, on the other model, in its own port: 1,560,000 fuzzed checks and the 3,031 live hand-backs, 0 differences.

**No test can hang the run.** Both 12-21 incidents were already fixed at the base (checked at bb6badbb: mcp.rs:6752, main.rs:32595). What I added is for the class.
- **The lock watch:** every taker of the tests' directory lock marks itself as its holder; a watch thread ends the run and names the holder after one hold has lasted 300 s. checked, fired for real (`mut4-rows.txt`): limit at 2 s, a test holding the lock with a child → the run ended in 6.1 s, the terminal named the test, no child was left.
- **Child processes:** `cmd.limited().output()` and `wait_within` in `test_scratch.rs`. Past 60 s the child's tree is told to end and the test fails naming the command. Twenty-one waits in eleven test modules. checked: its row ends a 30 s `ping` at 400 ms; seen red twice (`mut3-rows.txt`, `mut5-rows.txt`).
- One graph row takes its barrier first; ending a process tree has its own 5 s limit.

**Rows that race.** Four fixed temp names carry the process id. The priority sweep row no longer goes red when a neighbour's `cmd` or `ping` is born between its sweeps. No test was found whose result flips when another swaps the room's folders.

## The prune
Nine deleted, one of them replaced. This suite has little pure wording in it (`helpers/prune-code.md`).

| deleted test | reason |
|---|---|
| `second_instance_tests::no_sentence_asserts_that_a_window_exists` | pins the already-running dialog's sentences |
| `second_instance_tests::the_windowless_case_names_task_manager_and_the_process` | pins that dialog's words |
| `second_instance_tests::ending_the_process_comes_after_a_wait` | pins the order of two phrases in it |
| `second_instance_tests::the_two_mcp_servers_reason_is_kept` | pins that dialog's words |
| `second_instance_tests::the_dialog_text_is_ascii` | pins its characters and exact title |
| `leave_wiring_tests::the_shutdown_block_reason_says_the_app_is_closing_its_seats` | pinned the shutdown screen's sentence; **replaced** by `the_shutdown_block_reason_is_handed_to_windows_ending_in_a_zero` |
| `stick_wiring_tests::the_launch_starts_no_carry_and_no_applier` | the removed stick's scripts, absent from a function another row pins whole |
| `d739_hand_off_tests::the_fresh_line_figure_is_gone` | three identifiers of the dropped fresh line, absent |
| `jev_shadow_start_tests::the_runner_is_told_the_app_pid_and_nothing_else` | the arguments of the retired runner nothing starts |

- checked (`mut1-rows.txt`): with the dialog's call removed from `main`, the five dialog rows stayed green; with the shutdown block's call removed, its row stayed green and `the_os_end_of_session_is_handled_on_the_apps_own_visible_window` went red.
- **Two of my ten deletions were wrong; critic 1 caught both.** My check removed the call and never touched what each row's text guarded. The shutdown row held the `\0` that ends the wide string Windows reads: the reason is now built by `shutdown_block_reason()` and the new row checks the string (one zero, at the end; seen red, `mut5-rows.txt`). `the_dialog_shows_the_pinned_message` is wiring: restored (seen red, `mut3-rows.txt`).

## The helpers
Six `swarm-worker` runs (Opus, medium; I am on Fable). None built, committed or rang. Reports in `helpers/`.
1. Code reader, the packet's leads given: where tests wait. 2. History reader, none of the leads: how the suite got slow, from the record. 3. Prune, from the code. 4. Hang and race. 5. Critic 1, the first two commits. 6. Critic 2, the third.
- I did not spawn the planned helper that only runs things: I ran the measurement and the table answered it.
- **From one helper only, and held:** times in the table include lock waits (1); the jump on the commit that added the search, 9.06 s to 83.79 s, and a tree without the record at 10.42 s against 111.52 s, four lines I opened (2); the barrier, and both incidents already fixed (4); the terminator, the wiring row, the unbounded child waits, the weaker priority row, a false alarm when the machine sleeps (5); a tree kill waited on with no limit, a row named "is ended" that did not check the ending, one missed git wait (6). **Did not hold:** three `workchain_row_tests` called leftovers (2): they pin a pane's refusal, a gate, and stay.
- Two helpers by two roads found the search (1, 2), and the measurement confirmed it. The swarm map's falsifier is met: single-helper findings held.

## My corrections
- The first base run set `RUSTC_BOOTSTRAP` for cargo itself and recompiled everything; stopped after a minute.
- One run was started without reading `heavy-run.js --status` first.
- A run queued for a slot started on a half-edited tree, because a queued run reads the tree when it starts. Discarded; later checks ran as chained scripts with the tree left alone. One chain was launched on a tree I had not compiled and was lost.
- The two wrong deletions above, and a first fix to the priority row that was weaker than the base.
- I wrote a draft of this file into the worktree's record while a run was queued; the tests read that record as the live room. Nothing went red.
- My first hand-on was refused: this file was 21,713 bytes against the 16,000 bar. The long form moved to notes.

## Left out, and why
- `Cargo.toml`'s test profile: not needed for the bar.
- The walk is still about 0.7 s in a test build and about sixty queue: the serial chain that remains.
- Eight of the code reader's fifteen strongest prune candidates are kept (four pin text a model acts on; two pin the no-verdicts rule; one I did not examine), and the eleven rows of the restart-claim sweep. `publish_at_close_tests` waits on his open question. Named in notes, "Left out".
- Six tests read the room's folders unguarded; by reading none can flip. Not guarded.
- Unbounded still: `git ls-files` in `tests/arch_test.rs` (another binary; it cannot prompt) and four waits on a child already killed.
- `intake_light_tests::key_absent_the_librarian_intake_is_todays` and `l368_core_intake_tests::no_core_and_the_kill_switch_are_byte_identical_to_today` build the live intake twice and compare; a file saved in between turns them red. Not changed.
- The seat's carry (`exo_memory/pinned/A.md`) and a CHANGELOG are outside this node's write set.

## What I could not check
- D. Two suite runs at once. A release build's walk time. The 60 s child limit under heavy load (no fixture wait came near it).
- When the watch ends a run the exit code is 1, not 124; cargo reports the binary failed either way.

## Left running or on disk
- Nothing running (checked: no cargo, rustc, test or child process of mine).
- `C:/consonance-scratch/a-l398-rustsuite` and `C:/consonance-scratch/a-l398-target` stay until the land. `C:/consonance-scratch/a-l398-evidence` and `C:/consonance-scratch/a-l398-critic2` hold the raw logs.
- Pushed: `git push origin a-l398-rustsuite`, code head 10c5a0db1, then this file. checked before each: credential-like lines in what the branch adds → 0 in the code; 2 in the record, both words and no value. checked after: `C:/Consonance/data/push-gate.jsonl` → 08:16:53Z and 08:18:22Z, this session, decision "allow"; the push of this cut follows the same way.

## MAP.md lines for Harmonia
None: no source file was added or deleted. `test_scratch.rs` gained the child limit (`Limited`, `output_within`, `wait_within`, `end_tree`).

## Work noticed outside my piece
- No Rust test goes red when `main` stops calling the already-running dialog; a JS build test measures that dialog.
- 70 JS files read the Rust sources as text. None names a line I changed (grep, one hit: a file list).
- `git_out` (main.rs) and `run_bounded` (mcp.rs) bound the child, then join its pipe readers with no limit (critic 2). App code, unchanged.
- `librarian_tests`' three rows took 4.6 s in one batch, 21 s in another, 2.0 s alone; I did not find what they wait on.
- A red run leaves its pid-named temp file in three tests. When the watch ends a run, libtest's `failures:` section is lost.

BASE: C:/consonance-scratch/a-l398-rustsuite bb6badbb880053c2ba0ca093f06e677485c6103e
NEXT: Harmonia land a-l398-rustsuite (10c5a0db1 plus the hand-back's commits), with nothing writing to the tree's record while its suite runs, when the graph rings it after the lap's last sink
