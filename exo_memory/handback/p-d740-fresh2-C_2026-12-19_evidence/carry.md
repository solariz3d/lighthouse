# C's carry after D740 (fresh2)

What I would want to wake on next time, by path.

- **The housed-seat fresh rule is now "only a delivery's own work goes fresh"** (branch d740-fresh2-C, off f221986f9 with 434263ca2 cherry-picked). The pure decision is `retire.rs` `after_hand_off_in`. It reads the tail through `cut_at_handback.rs`: `begun_by_delivery` (a `DELIVERY_LABELS` head AND a matching write in main.rs `delivered_into`, which `inject_to_pane` fills through `note_delivered`) and `spoken_after`. The rows are `retire::d740_talk_tests`, `d740_talk_wiring_tests` and `cut_at_handback::tests`.
- **His words typed mid-turn are not user rows.** Claude Code keeps them as `attachment` rows of type `queued_command`, plus a `queue-operation` `enqueue` row. Anything that asks "did he speak after X" must read those. The builders' `later_turn_began` still doesn't: an open seam.
- **The label set is pinned to its writers' source,** and an unsorted `let msg = format!("[…` head turns a row red. A new writer into the chair or the librarian must be sorted there: a label, or left out by name.
- **Open for O:** the chair's mark should move to the first `Fired(Ok)` in graph.rs's delivery thread (E's finding 1, the chair's half). The exact line is in the hand-back.
- **Tools:** `C:/consonance-scratch/c-d740-fresh2-ev/cargo.sh` (filters go after `--`, or cargo refuses them), `d740-mutate.js` (anchors checked before any build; `ONLY=`), `d740-red.js`/`d740-fix.js` (anchored one-time edits that fail loudly), `C:/consonance-scratch/c-d738-floor-ev/peak-since.js`.
- **Lessons, mine:**
  - An edit to a shared function can break pins that read its text (`native_door_wiring_tests`). Widen the green set to the shared function's own rows before trusting it.
  - A MAP.md cell edit split on " | " needs the closing pipe handled.
  - This node woke on D739's context (a red hand-on does not start a pane fresh) and peaked near 266k tokens. A fresh wake would have cost a third of that.
