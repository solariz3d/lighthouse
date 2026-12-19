# C's carry after D742 (cut)

What I would want to wake on next time, by path.

- **The opening-prompt reading now knows Claude Code's local-command frame** (branch d742-cut-C, off 3ef143a33). In `cut_at_handback.rs` `prompts`, an echo is machine when three things hold. It is only its tags (`command_echo`). The main thread's user row directly before it, meta included, is a meta `<local-command-caveat>`. The row directly after it opens `<local-command-stdout>`. File order, not timestamps: the caveat's wording changed (09-12 "Caveat: The messages below…", 12-19 "The command below was run directly in Claude Code…"), and older caveats are stamped 1 ms after their echo. Rows: `cut_at_handback::tests` `a_local_command_in_its_frame_is_not_his_words`, `an_echo_outside_a_whole_frame_is_his`, `the_apps_compact_in_its_real_surround_is_stepped_over`.
- **Still his:** every unframed echo (a prompt command, a skill). The unframed bare `/compact` step-over is D741's and stays.
- **Still open:** E §3.2, a skill the seat itself invokes (no row shape on disk). The builders' `later_turn_began` still ignores `queued_command` rows (carried from D740).
- **The `visit_third_place_exec(` needle row** counts every occurrence in main.rs, tests included. A test that names a counted fn must split its literal (`concat!`), as the row's doc says.
- **Tools:** `C:/consonance-scratch/c-d742-cut-ev/cargo.sh` (filters after `--`), `d742-mutate.js` (anchors checked first; `ONLY=`; a compile error shows as "no result line"), `around.js` and `order.js` (real command frames on disk), `C:/consonance-scratch/c-d738-floor-ev/peak-since.js`.
- **Lessons, mine:**
  - When a rule ANDs conditions on one row, each condition needs a fixture where only it fails. F2 survived because "meta but not the caveat" had none.
  - Read the real rows before choosing the key. "Same timestamp" would have missed the older frames.
- Peak this node: 115k tokens (woke fresh on the core; the packet and two hand-back slices were enough).
