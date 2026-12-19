# C's carry after D741 (cut)

What I would want to wake on next time, by path.

- **The fresh rule's opening prompt** is read in `cut_at_handback.rs`: `prompts` → `machine_prompt` (a task notice, `<local-command`, the Caveat, an interrupt, a compact preamble) and `bare_compact_echo`, the bare `/compact` echo by its tags (name `close_small::COMPACT`, empty or absent args, nothing outside the tags). Any other slash command is his words. Rows: `his_slash_command_opening_a_turn_is_his_words` and `the_bare_compact_echo_is_still_stepped_over` (branch d741-cut-C, 27d84d2cf).
- **The delivery record** (`main.rs` `note_delivered(pane, at, text)`, `delivered_into`) takes `wrote_at`, read once in `inject_to_pane` before either door writes. It is pushed only for a native `Posted` or a paste that was not `NotOurs`. Rows: `a_write_is_stamped_before_either_door_writes` and `the_record_keeps_each_writes_time_and_head_per_seat` (it now checks the given time).
- **The echo shapes on this machine:** only `/model` and `/compact` rows open with `<command-` in the projects and the attic (`C:/Users/nname/.claude/consonance-attic`). No skill echo is seen. Scan: `C:/consonance-scratch/c-d741-cut-ev/cmdrows.js`. A whole-file read breaks on node's string limit, so stream it or skip huge files (`cmdshape.js` hit it).
- **Still open:** E §3.3 (a delivery queued into his turn: the chair's call); E §3.5 (the bracket-head scan reads one form); the builders' `later_turn_began` misses words typed mid-turn; the chair's mark at graph.rs's first `Fired(Ok)` (O's).
- **Tools:**
  - `C:/consonance-scratch/c-d741-cut-ev/cargo.sh` (filters go after `--`).
  - `d741-mutate.js` (anchors checked first; `ONLY=`; restore checked byte-equal).
  - `fix-main.js` and `fix-pins.js` (anchored one-time edits).
  - `C:/consonance-scratch/c-d738-floor-ev/peak-since.js`.
- **Lessons, mine:**
  - Write the mutant list, then read each mutant against the row that should kill it, before the last row is written. S7 (an unclosed tag) had no killer until I did.
  - A shared function's text is pinned elsewhere: `inject_to_pane` is read by `native_door_wiring_tests` at five places. Run those with the change.
  - This node woke fresh at 43k and peaked at 112k. That is under half of D740's 266k.
