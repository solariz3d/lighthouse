# Where the wall time goes, from the code alone

Read-only. Nothing was built or run in Rust. Paths are relative to `consonance/src-tauri/src/` in the worktree unless said.
"Read" = seen in the code. "Measured" = counted or timed by a Node script. "Inferred" = my estimate. No Rust time here is measured.

## Headline

The largest cost I found is not a sleep. It is `unmapped_handbacks` (main.rs:10714-10737), called once by every strict corpus walk
(`corpus_shelf_at_with_index`, main.rs:10824, call at :11100). For each top-level hand-back it does
`map_text.contains(name) || map_text.contains(stem)` (:10732) over all of `exo_memory/map/*.md` joined together.

Measured on this worktree's own files (Node, same rule):

| what | figure |
|---|---|
| files in `exo_memory/handback/*.md` | 3,031 |
| joined map text | 4,311,821 bytes |
| hand-backs no map names (each scans the whole text twice) | 288 |
| **text scanned per walk** | **8.3 GB** |
| the same searches in Node (optimised native search) | 1.8 s per walk |
| one-pass version (below), same 288 names in the same order | 0.2 s per walk |

Tests run this walk on the REAL `exo_memory` (under `cargo test`, `default_room` resolves to the checkout via `CARGO_MANIFEST_DIR`, main.rs:498).
By hand count: **about 60 real-corpus walks in 29 tests, about 54 of them while holding `DIRS_SERIAL`**, so those run one after another
whatever the thread count. 868.88 s / 54 = 16 s per walk would explain the whole known figure; 8.3 GB in 16 s is 0.5 GB/s, plausible for
unoptimised code (inferred). The cost is hand-backs x map bytes, so it grows with the record, not with the code.

## 1. Table, costliest first

W = one real-corpus walk. W is unknown in seconds; my guess is 5 to 20 s in the test build (inferred).
All rows below run every time (none are `#[ignore]`). Fix for every W row: see "Cuts".

| test (main.rs; module omitted where I did not record it) | line | walks | holds DIRS_SERIAL |
|---|---|---|---|
| no_core_and_the_kill_switch_are_byte_identical_to_today (4 x `seats()`) | 5230 | 8 | yes |
| intake_light_tests::key_absent_the_librarian_intake_is_todays | 12089 | 4 | yes |
| every_seat_intake_opens_with_the_stamp | 12448 | 4 | yes |
| the_librarian_intake_fits_under_the_limit_it_must_obey | 25265 | 3 | yes |
| the_librarian_and_the_third_place_still_carry_the_room_and_nothing_of_l294 | 9927 | 2 | yes |
| intake_light_tests::light_the_librarian_intake_is_under_target_with_the_cards_and_the_room | 12109 | 2 | yes |
| no_seat_that_pastes_the_master_whole_wakes_carrying_the_dated_tail | 23920 | 2 | yes |
| the_index_window_is_newest_first_by_date_not_by_path (plus 3 on a tiny fixture) | 24794 | 2 | yes |
| the_header_counts_the_index_window_drop_from_what_was_delivered | 24846 | 2 | yes |
| the_index_window_is_a_prefix_so_its_date_range_is_not_a_lie | 24899 | 2 | yes |
| undated_loop_entries_are_spent_last_and_never_outrank_a_dated_one | 24940 | 2 | yes |
| the_window_never_drops_map_or_journal_which_are_out_of_scope | 25008 | 2 | yes |
| the_librarian_intake_carries_boot_exactly_once | 25237 | 2 | yes |
| the_cards_are_reached_before_the_root_tier | 25647 | 2 | yes |
| the_librarian_intake_names_its_own_map_by_path | 25689 | 2 | yes |
| the_librarian_intake_size_is_recorded_and_not_silently_doubling | 25861 | 2 | yes |
| the_shelf_reaches_the_intake | 25874 | 2 | yes |
| the_intake_carries_the_citation_rule | 24118 | 2 | **no** |
| the_brief_precedes_the_room | 24127 | 2 | **no** |
| the_intake_states_what_the_seat_must_not_do | 24145 | 2 | **no** |
| 24972, 25025, 25053, 25071, 25440, 25552, 25585, 25762, 32591 | as listed | 1 each | yes |

Two walks per `librarian_intake()` is by design: `librarian_shelf` (main.rs:11285) measures the floor, then walks again.
Tests on small scratch rooms (24262-24280, 24370-24452, 24514-24548) call the same walk on a handful of files: cheap.

Everything else, much smaller:

| test | file:line | mechanism | time (inferred unless a constant) | cut |
|---|---|---|---|---|
| ~27 seal-gate tests | mcp.rs:3338 `Fx::new`, 3407 `sealed` | 9 git processes per fixture, 14 for a sealed one, plus the gate's own | 1-3 s each, every run, parallel | one template repo built once, copied per test |
| 18 digest_committed tests | mcp.rs:4719 `Fx::new` | 17 git processes (2 clones, 1 push) | 1-3 s each, parallel | same |
| ~43 graph tests | graph.rs:3054 `Ext::new` | 4 git processes, plus the call under test | under 1 s each, parallel | same |
| 12 l391_core_source tests | main.rs:4890 `fixture` | 8 git processes, plus `git_out` calls | about 1 s each, parallel | same |
| 2 shelf_stamp tests | main.rs:11659 `two_clones` | 14 git processes | 1-2 s | leave |
| only_bytes_after_the_write_count_as_evidence | main.rs, `await_render` call at :23583 | waits out `RECEIPT_WAIT_MS` = 1,800 ms | 1.8 s, every run | pass the wait as a parameter |
| a_subprocess_past_its_limit_is_killed... | mcp.rs:3723 | `run_bounded("ping", ..., 1 s)` | 1 s, every run | limit of 200 ms |
| three graph race tests | graph.rs:2235, 2270, 2863 | up to 30 rounds, each with a 5-15 ms sleep | under 1 s each | leave |
| two priority sweep tests | priority.rs:337, 392 | `sleep(300 ms)` each, behind `REAL_SWEEP` | 0.6 s together | leave |
| the_live_opener_writes_both_lines... | native_door.rs:622 | starts node; `recv_timeout(20 s)` | under 1 s; 20-40 s only if node hangs | leave |

### Cuts, in the order I would try them

1. **Test-only memo of `unmapped_handbacks`** (shipped app untouched). A `#[cfg(test)]` static keyed by the root and by name, size and
   modified time of every `map/*.md` and `handback/*.md`. The first call computes, the rest reuse; scratch rooms have their own keys and
   still compute. Run-time behaviour cannot change because the code is absent from a non-test build. About 60 scans become 1.
   Hold the memo's lock while computing, or the three unlocked tests will each compute it at the same moment.
2. **One pass over the map text** (changes product source, not its result). Index the stems by their first 8 bytes, walk the text once,
   and `starts_with` the candidates; stems under 8 bytes keep `contains`. The `contains(name)` test is redundant: `stem` is a prefix of
   `name`, so a text holding the name holds the stem. Checked on the real corpus: identical list. This also speeds up the app's own
   strict librarian wake. If "no change to what the app does" means "no product edits", use cut 1.
3. **Memo the whole walk under `#[cfg(test)]`**, keyed by (root, budget, index_budget, date, handback_index). Only if 1 is not enough:
   each walk also opens about 2,200 `.md` files (roughly 37 MB) and counts lines in them, which I guess at 0.5-2 s. It weakens the
   byte-identity test at 5230 and 12089, which would then compare a cached string with itself.
4. **`[profile.test] opt-level = 1`**. `Cargo.toml` has only `[profile.dev] incremental = true`, so tests build at opt-level 0 (read).
   It does not touch `cargo build` or release. It is weaker than it looks: at Node's optimised 1.8 s a walk, 54 serial walks are still
   about 97 s. It also forces a rebuild and slows later ones by an amount I cannot estimate.

I would not drop or merge any of these tests: they check the live corpus on purpose.

## 2. Locks

| lock | tests that take it | held across a wait? |
|---|---|---|
| `DIRS_SERIAL` (main.rs:336), directly, by `DirsGuard`, by the `room()` helpers, or by `BoardRoom::take` (mcp.rs:6806) | **111** (85 main, 26 mcp), by call-graph script | **Yes: about 54 real walks.** This is the multiplier. I saw no git fixture under it, but did not check all 111 |
| `REAL_SWEEP` (priority.rs:274) | 2 | yes, 0.3 s each |
| `JOIN` (graph.rs:691), taken inside product code | not counted | yes, 5-15 ms sleeps in the race tests |
| `WRITER_LOCK`, `PANICKER_LOCK` (main.rs:7500, 7502) | 1 each | no evidence of it |

**Warning for reading per-test times:** a test's reported time includes its wait for `DIRS_SERIAL`. Cheap tests in the 111 will look as slow
as the walks they queue behind. The clean probe is a test that takes no lock: `the_brief_precedes_the_room` is two walks and nothing else heavy.

## 3. Product waits that tests pay for

- `await_render` (main.rs:17853; 1,800 ms, 150 ms poll): 2 tests; only the one calling it at :23583 waits.
- `run_bounded` (mcp.rs:3238) and `git_out` (main.rs:11502) poll every 25 ms, so each product git call in a test can lose up to 25 ms.
- `send_chair` (mcp.rs:716; 15 s timeout): 20 tests reach a caller of it. In the harnesses I read (mcp.rs:2196, 6843 area) the receiver is
  bound to `_`, so it is dropped and the send fails at once. I found no test paying the 15 s, but did not read all 20.
- By call graph, no test reaches the other long product waits (`leave_run`, `run_publish`, `shutdown_leave`, `close_small_wait`,
  `spawn_claude_pane`, the keep-warm and backfill threads). The graph matches names, so it can miss a call made through a value.

**The leads.** The 29 `thread::sleep` in main.rs are in product code; tests reach only the polls named above. The `from_secs(N)` values I saw in tests
are mostly arguments to pure functions with made-up instants, or timeouts that do not fire.

## 4. What could spread the cost evenly

- Unoptimised build: slows everything, matters only where there is volume.
- 58 tests mention a source file directly and up to 36 more go through a helper (script, includes some false hits). main.rs is 2.0 MB; I guess
  tens of milliseconds each, in parallel. A few seconds of CPU in total.
- cochlea.rs: the largest loops are about 1,200-1,500 frames over a 60 s window. Milliseconds to low seconds; not serial.
- I found no global initialiser or per-test setup that all 1,941 tests share.

## 5. Answer

The time is concentrated: about 29 tests, most of them queued on one lock, repeating one 8.3 GB text scan about 54 times in series. I am
confident in the mechanism, the counts and the serialisation (read and measured), and fairly confident that it dominates, because nothing else
I found is both large and serial. I have not measured W, which is the figure everything rests on. **To prove me wrong:** run
`the_brief_precedes_the_room` alone. If it takes 10 s or more, the walk accounts for most of the run; if it takes under 2 s, W is under 1 s,
the walks total under a minute, and the time is elsewhere, with the git fixtures the next place to look.

## Counts and what produced them

- 1,957 tests, 8 ignored, over `src/*.rs` and `tests/*.rs`; walk, lock and wait reachability: my Node scripts (`scan3.js`, `reach3.js`, `lk.js`) in
  `C:/Users/zackn/AppData/Local/Temp/claude/4589df4838997b56/6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f/scratchpad`. They match by name and scope, not by compiler.
- Walks per test: `walks.js` gave a first count (65); I corrected it to about 60 by reading intake modes and fixture roots.
- 8.3 GB, 288, 1.8 s: `vol.js`. One-pass equality and 0.2 s: `fast.js`. Both in the same folder.
- 32 logical processors: `nproc`. Corpus size: `git ls-files exo_memory | wc -l` = 23,365 files.

## Not checked

- Any Rust timing. Whether `str::contains` is compiled inside this crate at opt-level 0 (the std source is not installed here); if it runs
  optimised, W is nearer 2-4 s.
- Whether the machine that took 868.88 s had the same corpus size or core count.
- Git process counts are read from the fixtures; their times are guesses.
