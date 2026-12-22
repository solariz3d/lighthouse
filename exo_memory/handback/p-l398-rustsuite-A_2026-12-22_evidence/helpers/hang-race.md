# Hang and race: which tests can wait forever, which share state unguarded

Tree read: `C:/consonance-scratch/a-l398-rustsuite` at bb6badbb8, clean. Paths are under `consonance/src-tauri/`. Read-only: nothing was built or run, so no draft below has been compiled. "read" = I read the lines; "inferred" = I did not.

## First: both incidents are already fixed at this HEAD

1. **The hang.** Only one test hung; the other was queued behind it. (read)
   - The one that hung was `the_librarian_s_mount_reaches_the_actuator`. Its stand-in actuator awaited `rx.recv()` with no bound. Under the mutant "the row out of the table" the gate refused, so nothing was ever sent.
   - It held `BoardRoom` (so `DIRS_SERIAL`). `refused_and_posted_from_every_other_mount` was blocked in `BoardRoom::take()`, on that lock.
   - Source: B's hand-back `exo_memory/handback/p-l397-paneverb-B_2026-12-21.md:28` and `:72`.
   - The 5 s bound is in the tree: `src/mcp.rs:6752`. It came in with the test itself (5dd473f92), so the hang was in B's uncommitted draft.
   - `refused_and_posted...` waits on no channel of its own. If a mutant lets the call through, `send_chair` gives up after 15 s (`src/mcp.rs:720`) and the assert at :6734 fails with "did not reply within 15s".
2. **The shelf race.** `the_librarian_shelf_carries_the_newest_third_place_entry` takes `DirsGuard` at `src/main.rs:32595` (3fa54a453, an ancestor of HEAD). (read)

What is left is below. None of it is a repeat of either incident that I could prove.

## A. Tests that can wait without a limit

| # | Test | Wait (file:line) | Waits on | Can it really hang? | Fix |
|---|---|---|---|---|---|
| A1 | `graph::tests::two_sinks_green_in_the_same_second_ring_harmonia_exactly_once` | `src/graph.rs:2249` `br.wait()` | the other thread reaching a 2-party `Barrier` | **Yes, under a mutant.** `edge_row(...)` (product code) runs before the wait at :2248. If it panics in one thread, the other waits forever. (read) | draft 1 |
| A2 | `graph::tests::two_in_edges_green_in_the_same_second_deliver_the_join_exactly_once` | `src/graph.rs:2286` | same | No: `wait()` is the first statement in both threads. (read) | none |
| A3 | `graph::tests::a_red_and_the_last_green_in_the_same_second_ring_harmonia_exactly_once` | `src/graph.rs:2876-2877` | same | No, same reason. (read) | none |
| A4 | `mcp::send_to_pane_tests::the_librarian_s_mount_reaches_the_actuator` | `src/mcp.rs:6752` | the verb's command | Bounded at 5 s, but the failure does not say what it waited for: it prints `None != Some(..)`. (read) | draft 2 |
| A5 | `mcp::send_to_pane_tests::refused_and_posted_from_every_other_mount` | `src/mcp.rs:6733` | the verb's reply | Bounded at 15 s by the product. Slow to fail, not a hang. (read) | draft 3, optional |
| A6 | Every test that takes `DirsGuard`, `BoardRoom` or `DIRS_SERIAL` | `src/main.rs:377` and 39 direct `DIRS_SERIAL.lock()` sites | the current holder | Only if a holder hangs. This is how one hang looked like two. (read) | bound the holders, not the lock; see below |
| A7 | Tests that run a real child with `.output()`, `.status()` or `wait_with_output()` | list below | the child, and its pipes closing | Unbounded, but I found no path that blocks: local git, `node` on our own scripts, `cmd`. (sites read; "no path blocks" inferred) | draft 4, low priority |
| A8 | `pane_exit::tests::a_real_process_that_exits_reads_exited_with_its_code` | `src/pane_exit.rs:391` | `cmd /C exit 3` | Unbounded, trivial child. | none |
| A9 | `mcp::board_room_tests::rooms_taken_back_to_back_on_two_threads_...` | `src/mcp.rs:6858` `join()` | two threads that take the room 40 times each | Only through A6. | none |

Already bounded (read): `run_bounded` (`mcp.rs:3238`), `git_out` (`main.rs:11502`, 5 s), `native_door.rs:646,650` (`recv_timeout` 20 s with named messages). `priority.rs:357,406` and `native_door.rs:635` wait only after `kill()`. `sync_launch.rs:868` joins a thread that panics at once. `raise_pull` and the other `block_on` tests drop the chair receiver, so `send_chair` returns immediately.

**Self-deadlock on the guard:** checked by script, none. The only test that takes a guard twice is `mcp.rs:6873`, and its first guard is dropped in an inner block at :6877.

**A6, why no limit on the lock.** Honest queueing can be long: the librarian's journal records `cargo test intake` at 494 s (`exo_memory/librarian/2026-12-21.laptop.md:89`). A limit of a few seconds would turn waiting into false reds. `std::sync::Mutex` has no timed lock, and a polling loop would slow passing tests. If every holder is bounded, the queue is bounded.

A7 sites:
- `graph.rs:3047, 3356, 3565`
- `graph_gates.rs:823, 1220`
- `graph_register.rs:933, 944, 1018`
- `main.rs:4884, 11653, 11750, 12422 (#[ignore]), 33003`
- `mcp.rs:3324, 3572, 4676, 4688, 4698, 4986, 5434, 6926`
- `tests/arch_test.rs:734`

The two that run our own scripts, so could hang on a broken script, are `main.rs:33003` and `mcp.rs:6926`. Do those first if you do any.

### Drafts for A

**Draft 1** `src/graph.rs:2248-2249`: swap two lines, so both threads always reach the barrier. No limit needed. The row is still written before the `JOIN` lock.
```rust
// before
let own = edge_row("D901", me, Some(END_ROW_TO), &["scope".into()], true, 1, "d1");
br.wait();
// after
br.wait();   // first: a panic before it would leave the other thread waiting for good
let own = edge_row("D901", me, Some(END_ROW_TO), &["scope".into()], true, 1, "d1");
```

**Draft 2** `src/mcp.rs:6763`: name the wait. The verb's own answer is the useful part of the message. The 5 s stays: the send is in-process and takes milliseconds.
```rust
// before
assert_eq!(got, Some(("B".to_string(), "exo_memory/research/zz_probe.md".to_string())));
// after
assert_eq!(got, Some(("B".to_string(), "exo_memory/research/zz_probe.md".to_string())),
    "waited up to 5 s for send_to_pane's command at the actuator; the verb answered: {out}");
```

**Draft 3 (optional)** `src/mcp.rs:6733`: fail in 5 s instead of 15 s, by name. A passing run returns at once.
```rust
// before
let out = text_of(rt.block_on(s.send_to_pane(args("B", "exo_memory/research/zz_probe.md"))).unwrap());
// after
let r = rt.block_on(async { tokio::time::timeout(std::time::Duration::from_secs(5), s.send_to_pane(args("B", "exo_memory/research/zz_probe.md"))).await });
let out = text_of(r.unwrap_or_else(|_| panic!("{id:?}: waited 5 s for send_to_pane to refuse; it went on to the actuator instead")).unwrap());
```

**Draft 4 (low priority)** one helper in `src/test_scratch.rs`, then swap the call sites. 60 s because these are child processes on a shared machine, not in-process work.
```rust
/// `cmd.output()` with a limit: past it the child's tree is killed and the test fails by name.
#[cfg(test)]
pub(crate) fn output_within(cmd: &mut std::process::Command, limit: std::time::Duration, what: &str) -> std::process::Output {
    use std::process::{Command, Stdio};
    let child = cmd.stdin(Stdio::null()).stdout(Stdio::piped()).stderr(Stdio::piped()).spawn().unwrap_or_else(|e| panic!("{what}: could not start ({e})"));
    let pid = child.id().to_string();
    let (tx, rx) = std::sync::mpsc::channel();
    std::thread::spawn(move || { let _ = tx.send(child.wait_with_output()); });
    match rx.recv_timeout(limit) {
        Ok(o) => o.unwrap_or_else(|e| panic!("{what}: {e}")),
        Err(_) => {
            let _ = Command::new("taskkill").args(["/PID", pid.as_str(), "/T", "/F"]).stdout(Stdio::null()).stderr(Stdio::null()).status();
            panic!("{what}: waited {} s for the child to finish", limit.as_secs());
        }
    }
}
```

## B. Shared state

### B1. `DIRS`

A static call graph over `src/*.rs` found 176 tests that can reach a `DIRS` read. 85 take a guard in their own body, and in all 85 no `DIRS`-reaching call comes before the guard line. 29 get it from a helper. The other 62 are:

- **49 that never read `DIRS` in fact** (read on the shared path, not each body):
  - 45 in `graph_gates.rs`: their `Env` overrides `lap_ledger`.
  - 2 in `graph.rs` (:2101, :3638): they never reach the `lap` gate.
  - 2 in `mcp.rs` (:6066, :6206): `seat()` returns before the letters file is read.
- **2 in `main.rs` that return before the read:** `r1_a_housed_seat_and_the_switch_off_...` (:6021) and `a_missing_empty_or_blank_core_refuses_harmonia_...` (:33445).
- **11 that do reach it unguarded**, in the table below.

**I found no unguarded test whose assertions flip when `DIRS` changes.** These 11 break the rule written at `main.rs:328` ("any test that RESOLVES a directory"), but by reading, their asserts hold for any room:

| Test | Reaches `DIRS` via | Why the result holds | Guard? |
|---|---|---|---|
| `repo_map_tests::the_intake_carries_the_map_section_ahead_of_the_deck` main.rs:4101 | `assemble_intake_for` | asserts only on the map it passes in; the rest is `if let Some` | yes |
| `l368_core_intake_tests::a_missing_empty_or_blank_core_is_none_...` main.rs:5192 | `seat_core` > `plog` | only side effect: appends a line to a neighbour's `persist.log`; the one test asserting an absence there (:8989) looks for "CREATED", which this line lacks | yes |
| `builder_floor_tests::r1_with_the_switch_on_...` main.rs:6029 | `builder_floor_for` | asserts one heading is gone | yes |
| `librarian_tests::the_librarian_does_not_share_a_session_with_main` main.rs:24109 | `librarian_cwd`, `main_cwd` | two reads, but `.../librarian` never equals `.../main` | yes |
| `librarian_tests::the_intake_carries_the_citation_rule` main.rs:24118 | `librarian_intake` | the asserted phrases come from `LIBRARIAN.md`, which resolves without `DIRS` (:4616) | see note |
| `librarian_tests::the_brief_precedes_the_room` main.rs:24127 | same | same, and the header is a literal (:12601) | see note |
| `librarian_tests::the_intake_states_what_the_seat_must_not_do` main.rs:24145 | same | same | see note |
| `composer_tristate_tests::pane_state_hands_the_gate_...` main.rs:28371 | `read_stamp` | reads a stamp for a pane id no test writes | yes |
| `composer_tristate_tests::a_pane_with_no_screen_...` main.rs:28389 | same | same | yes |
| `third_place_mount_tests::the_third_place_has_its_own_config` mcp.rs:6179 | `config_path_third_place` | asserts the file name only | optional |
| `harmonia_mount_tests::harmonia_has_its_own_config` mcp.rs:6213 | three config paths | the names differ whatever the folder | optional |

Fix for the "yes" rows, first line of the body: `let _dirs = DirsGuard::take();` (in mcp.rs, `crate::DirsGuard::take()`).

**Note on the three `librarian_intake` rows.** Each builds the full strict shelf (the test default, `main.rs:3591`). E measured a real shelf build at about 25 s (`p-l397-read-E_2026-12-21.md:13`). Holding the guard that long queues every other guarded test. They only assert on the head, so `librarian_intake_head()` (:12596) would answer the same questions without the shelf walk. That is faster and needs no shared folder beyond the room file. It does narrow what the tests cover, so it is your call. The time saved is inferred.

### B2. Other shared things

| # | Test | Shared thing | Who else touches it | Status | Fix |
|---|---|---|---|---|---|
| B2a | `priority::tests::the_sweep_sets_a_child_and_reads_it_back_and_a_set_child_is_left_alone` (priority.rs:337, assert at :355) | the process tree: it sweeps EVERY `cmd.exe` and `ping.exe` under the test process and asserts the second sweep sets 0 | `mcp.rs:3725` (`ping -n 30`, alive 1 s); `cmd` children at `main.rs:11750`, `pane_exit.rs:389`, `graph.rs:3356, 3563`, `mcp.rs:4986`. `REAL_SWEEP` covers only the two priority rows | **Certain by reading both sides; never seen.** A neighbour's child born between the two sweeps makes the count 1: red in a batch, green alone | draft 5 |
| B2b | `night_table` tests (main.rs:23044, 23083); `tmp("read-tail")` and others (main.rs:2680); `seed_upgrade_tests` `scratch(tag)` (main.rs:7640) | fixed temp names with no process id | the same tests in ANOTHER suite process | **Certain between two processes, not within one** (tags are unique inside a run). Matters because several seats run suites at once | draft 6 |
| B2c | `key_absent_the_librarian_intake_is_todays` (main.rs:12089), `no_core_and_the_kill_switch_are_byte_identical_to_today` (main.rs:5230) | the LIVE room's files, read twice and compared byte for byte | any seat that saves a room file between the two builds | **Suspected.** The guard does not help: the writer is another process | build on a scratch room, or accept and say so |
| B2d | `the_librarian_shelf_carries_the_newest_third_place_entry` (main.rs:32591) | the live `third_place/` folder, listed and then built | the Third Place filing an entry in between | **Suspected**, same kind as B2c; the guard only fixed the `DIRS` half | same |
| B2e | tests through `git_out` with a 5 s limit (main.rs:11564), e.g. main.rs:4933, 11684, 11700 | CPU and disk | the rest of the batch | **Suspected.** A slow git prints "did not answer within 5 s", and the test goes red only under load | none until seen |

Checked and clear (read):
- **Environment:** both `set_var` tests (main.rs:11747, 11769) use a name of their own plus the process id. No test sets the current directory.
- **`REFUSALS`** (mcp.rs:86): the throttle tests use their own verb names, and `BoardRoom::take()` reopens the real verbs' windows.
- **`IN_FLIGHT`** (graph.rs:1248): each test claims its own key.
- **`LS_REMOTE_LAST`**: keyed by repo path, and the tests pass `use_cache` false.
- **`TEST_*` switches**: thread-local.
- **`BLIND_LAST`, `SEEN`** (main.rs:2526, 2253): every caller holds the guard. If the blind-window test fails half way, the next room's board gets one extra "blind window CLOSED" line; I saw no test that this would break (inferred).

### Drafts for B

**Draft 5** `src/priority.rs:355`. A sweep that re-sets our own live child would never return 0, so the rule is still tested. A passing run stops at the first try.
```rust
// before
assert_eq!(sweep_once(root, &ours, &mut failed), 0, "a second sweep finds nothing to set: it only sets where a process differs");
// after
// another test's cmd or ping may start between two sweeps; our own child is there in every one of them
assert!((0..10).any(|_| sweep_once(root, &ours, &mut failed) == 0), "ten more sweeps each set something: a sweep must only set where a process differs");
```

**Draft 6** add the process id to three names:
- main.rs:2680 `format!("consonance-test-{name}-{}.txt", std::process::id())`
- main.rs:7640 `format!("consonance_seed_test_{tag}-{}", std::process::id())` (the leak test at :7647 takes the path from the helper, so it still holds)
- main.rs:23044 `format!("night_table_test_{tag}-{}", std::process::id())`, and main.rs:23083 `format!("night_table_test_aggregate-{}", std::process::id())`

**One more, for whoever pipes the output:** the two priority rows kill `cmd` but not its `ping -n 20`, which keeps the inherited stderr. A run piped through `tee` may therefore stay open up to 20 s after the suite ends (inferred). `native_door.rs`'s comment above `struct Server` records the same effect.

## What I searched

Matching lines over `src/*.rs src/bin/*.rs tests/*.rs` (`grep -cE`, comments and product code included):

| Pattern | Count | Pattern | Count |
|---|---|---|---|
| `\.recv\(\)` | 2 | `recv_timeout` | 3 |
| `\.join\(\)` | 11 | `set_var\|remove_var` | 3 |
| `\.wait\(\)` | 19 | `set_current_dir` | 0 |
| `wait_with_output\(` | 2 | `DirsGuard::take\(\)` | 34 |
| `\.output\(\)` | 23 | `DIRS_SERIAL\.lock\(\)` | 39 |
| `\.status\(\)` | 5 | `BoardRoom::take\(\)` | 21 |
| `Barrier::new` | 3 | `static .*Mutex` | 39 |
| `block_on\(` | 19 | | |

The call graph is a name-based script of mine (`cg.js`, `dirs.js`, `order.js`, `waits.js`, `statics.js` in `C:/Users/zackn/AppData/Local/Temp/claude/4589df4838997b56/6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f/scratchpad/`). It parsed 3516 functions and 1944 tests.

## Limits, and what I did not get to

- The call graph skips method calls with common names (`write`, `append`, `take`...), so a test that reaches `DIRS` only through one of those would be missed.
- I did not read all 1944 tests. I read the ones the script and the greps pointed at.
- `src/bin/*.rs` and `tests/arch_test.rs` got the greps only. `arch_test.rs` has one hit, `:734` (git), in A7.
- Tests with tight timing under load got one grep (`elapsed()`): the only test assert is `mcp.rs:3727`, 10 s for a 1 s limit.
- No race here was reproduced. "Certain" means I read both sides.
