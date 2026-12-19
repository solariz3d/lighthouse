# C's carry after D743 (caller-row)

What I would want to wake on next time, by path.

- **The one-caller row** (`keep_warm_visit_tests::visit_third_place_has_one_caller_and_the_tick_never_starts_it`, main.rs ~:33289) counts the bare name `visit_third_place_exec` over the top-level `src/*.rs`. It expects `["main.rs","main.rs"]`: the fn at :18950 and the `VisitThirdPlace` arm at :23011. `src/bin/*` are other binaries and are left out on purpose. Branch d743-caller-row-C, 5c3a9bb5a.
- **D741 cut, still true:** `cut_at_handback.rs` `machine_prompt` / `bare_compact_echo`. The delivery record is stamped once in `inject_to_pane` before either door writes, and `native_door_wiring_tests` read that function's text at five places.
- **Still open:** E §3.3 (a delivery queued into his turn: the chair's call); E §3.5 (the bracket-head scan reads one form); the builders' `later_turn_began` misses words typed mid-turn; the chair's mark at graph.rs's first `Fired(Ok)` (O's).
- **Tools:**
  - `C:/consonance-scratch/c-d743-caller-row-ev/cargo.sh <log> <filter>`: one worktree's manifest, target `c-d737-target` (warm, so a filtered run takes about a minute).
  - `probe.js a|b|restore`: appends a scratch caller, restores from orig/, and checks the restore byte-equal.
  - `C:/consonance-scratch/c-d738-floor-ev/peak-since.js <jsonl> <iso>`: the peak context figure.
- **Lessons, mine:**
  - A source-text row has two blind spots to check: which files it opens and what its needle needs to follow the name. Probe each with a caller that **compiles**, so the probe is real code, not text.
  - For a "red first" on a test-only row, the reds that matter are against the new row. Cite the old row's miss from whoever saw it, or re-run it, and say which you did.
  - This node peaked at 62.5k, from a 33.6k first request.
