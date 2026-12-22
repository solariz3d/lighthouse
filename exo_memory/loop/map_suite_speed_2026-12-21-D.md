# Map: the test-suite job, for L to pick up (written on D, 2026-12-21 23:1x, by the librarian)

Not opened as a lap. L opens it in LAP.md when it starts.

## READ FIRST
His words, verbatim, 2026-12-21 on D:
- 22:59: "WHY why something so simple to just remove from the code, takes 8 hours? I think discplinary is in order over this ngl"
- 23:01: "i had an even better idea, FUCK the test suites, until WE find our own bugs to fix then we test how to fix it, not always testing everything assuming every single thing we make is going to be broken"
- 23:03: "yes that makes sense, for landing the releases. but damn cant we make our test suite as well not last as long? Like what the fuck, being wrong isnt the end of the world, u made the test suite like your very being depends on it"
- 23:11: "leave this test suite job for L to pick up"
- His 12-02, standing beside it: "it isnt dont do tests, its not take up 2-4 hours doing one damn thing that could be done in 5 mins"; "we cant let it erode our build quality over time".

Research and record:
- `exo_memory/librarian/2026-12-21.md`, the 23:0x entries: why the USB removal took 7 passes (D757 x4, D758 x3, 13:08 to 23:11), about 3h45 of it in full landings and about 2h30 in adversarial reads.
- `exo_memory/handback/p-d758-land-R_2026-12-21_evidence/cargo-test-summary.txt`: `src\main.rs` 1941 passed, 8 ignored, **finished in 868.88s**. Every other test binary in the same file finishes in seconds.
- `exo_memory/handback/p-d758-land-R_2026-12-21_evidence/full-run.txt`: `WALL 1337s` for the whole landing run.
- `exo_memory/handback/p-d758-land2-R_2026-12-21.md:41-42`: the current counts. Cargo has 2169 passed, 0 failed and 14 ignored, with main.rs at 1936/0/8. The js-suite has 226 green, 2 failed and 1 not-run, of 229.

## The ruling (his, 23:01 and 23:03)
- There is no full suite per landing, and no adversarial read or red-first rows by default.
- When we find a bug: write the test that shows it, fix it, and watch the test pass.
- The full suite runs once per release batch.
- Librarian's proposal, which he heard and has not vetoed or ruled on: the invisible-and-costly class keeps its tests. That class is stored data, deletes of data, pushes, credentials and the room's own gates.

## Pieces (the chair splits)
1. **Rules rewrite.** The suite-per-landing rule lives in `consonance/src-tauri/brief/BUILDING.md`, at :57, :139, :692 ("the full suite plus TAP green on what the landing pane landed") and :722-725. Rewrite those to the ruling. The global `~/.claude/CLAUDE.md` tier text says the same and needs the same edit on each machine.
2. **Time every Rust test in main.rs.** 869 s over 1941 tests averages 0.45 s per test, where a unit test should take milliseconds. Inferred cause, not yet measured: real waits. There are 29 `thread::sleep` calls in `src/main.rs`, and 77 `Duration::from_secs(N)` with N >= 3 across `src/*.rs`. Measure each test's time first, then cut the slow ones: use a fake clock or short bounds, or delete the test.
3. **Prune.** Delete tests that only pin wording, such as log lines and screen text (D758's B8 "the shutdown screen's reason is the close's own words" is one), and tests for things he has dropped. A deleted test is listed in the hand-back by name, with the reason in one clause.
4. **The JS side.** Measure the js-suite wall time on its own (`consonance/tools/js-suite.js`). The number above is the whole landing, not the JS run.

5. **The gate, not another note** (the librarian's proposal at 22:59, which he heard and did not veto). The "do simple things simply" rule has been written in memory five times (10-27, 10-28, 11-15, 12-12, 12-21), and the text has not held. Two refusals:
   (a) A packet's `TIER: prove it` must name what it touches from the costly list: geometry, export, stored data, deletes of data, pushes, credentials, concurrency, the room's gates. Otherwise the packet gate sends it back as "check it". Removing code is not on that list.
   (b) One landing per lap. Green passes wait on their branches and Harmonia lands once, at the lap's end. A mid-lap landing names who needs it on main.

Target: the whole suite in under 5 minutes.

## Live falsifiers
- Piece 2 is wrong if the per-test times show the 869 s spread evenly rather than sitting in a few dozen tests. In that case the cost is the binary's setup, not sleeps.
- Piece 3 is wrong if a test it marks "wording only" fails on a behaviour change once its pin is mutated.

## Absent
- No per-test timings exist anywhere yet. `cargo test` on stable does not report them. Choose the instrument and say which.
