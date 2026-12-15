MAP LINE: Harmonia now goes fresh after each landing ring: its own executor marks it (retire on, ring is a hand-back) after the refusal and before the queue return, and its watch takes the marker as a second trigger beside the filed lap, still behind the Ready wait — evidence: red 27/5 (the five new rule tests), green harmonia 32/0 and retire 48/0, o-l380-landing-fresh a29ec499c on 57cb82309 — handback/p-l380-landing-fresh-O_2026-12-15.md

# L380, O: Harmonia goes fresh after each landing ring

Packet: `exo_memory/loop/packet_l380_build_O_2026-12-15.md` (b25e9d3f7). Tier: prove it. Base: `C:/Consonance/lighthouse` 57cb82309.
Branch **o-l380-landing-fresh**, commit **a29ec499c**, pushed.
- checked: `git ls-remote origin o-l380-landing-fresh` → `a29ec499cc0a3d601a0e292ea0dfdb8e20c75f6b`.
- Worktree: `C:\Users\zackn\AppData\Local\Temp\o-l380\wt`. Cargo target: `C:\build\o-l300d-target` (an older O target dir, reused so the build was incremental).

## The permission to refuse: not used
Question: can marking before the queue return retire Harmonia while its landing is unfinished?
- checked: `brief/core/harmonia.md:14` "You ring `call_librarian` only: once per landing, with the pointer to your hand-back file." The ring is the landing's last step.
- checked: every Harmonia ring on the board today (`grep -a 'harmonia\]' C:/Consonance/data/board.jsonl`) → 3 rows, `call_librarian [harmonia] -> LIB [Received]`, one per landing for L377, L378 and L379, each a landing hand-back pointer. None was rung mid-landing.
- The marker only arms the watch. The respawn still waits for `PaneGate::Ready`. The ring is a tool call inside Harmonia's turn, so Ready comes only after that turn ends (main.rs:18486's comment, same reasoning).
- **Residual risk:** if Harmonia ever rang the librarian mid-landing with a text that names a `handback/….md` word (a question citing a builder's hand-back, say), that would mark it, and the next Ready would retire it mid-landing. Its core forbids that ring, and the board shows none. I did not guard against it, because the packet fixes the shape.

## The change (main.rs, at a29ec499c)
1. `harmonia_call_librarian_exec` (:19508). After the `RingDoor::Refuse` return and before `hold_for_respawn`/`gate_or_queue`, at :19521-19526:
   `if retire::enabled(<config>) && retire::is_handback_ring(text) { retire::mark(&data_dir(), HARMONIA_SID, "landing ring") }`. A failed write is audited on the board ("…Harmonia goes fresh at lap close instead"), so it is never silent.
2. `start_harmonia_lap_close_watch` (:12107). The trigger is `filed_after(...)` (which still writes the marker), **or**, at :12131, `retire::marker_path(&data_dir(), HARMONIA_SID).exists()`. The Ready wait and `harmonia_respawn_fresh` are unchanged.
   - An unreadable `lap.jsonl` now counts as no filed lap, so the marker still counts. Before, it was `continue`.
   - The board row says which trigger fired: "Harmonia retired at lap close (<lap> filed): …" or "Harmonia retired after its landing ring: …".
3. Outside the two bodies: the watch's doc comment (5 lines above :12107) said "by the ledger and by nothing else". That stopped being true, so I rewrote it. That is the only line outside my named bodies.

## Tests (`mod harmonia_tests`)
- **Amended by name:** `harmonia_retires_at_lap_close_by_the_ledger_and_not_by_a_ring` → `harmonia_retires_at_lap_close_and_at_its_own_landing_ring_never_by_a_builder_ring_path` (:32412). Its assertions are unchanged: the spawn reads the marker before resuming, the watch still uses `filed_after`, `pane_call_chair_exec`/`pane_call_librarian_exec`/`retire_after_ring` never name HARMONIA, and `on_pane_exit` has no retire. The comment states the rule change, with no lap id.
- **New, all source-order pins as in the rest of this module** (the exec and the watch need a live AppHandle):
  - `a_landing_ring_marks_harmonia_when_the_retire_is_on_and_it_is_a_hand_back`
  - `a_refused_landing_ring_marks_nothing` (the Refuse block's `return out;` comes before the mark)
  - `a_queued_landing_ring_still_marks` (the mark comes before `hold_for_respawn(`)
  - `the_watch_starts_harmonia_fresh_on_its_marker`
  - `the_watch_waits_for_ready_before_it_starts_harmonia_fresh` (marker check < Ready check < respawn)
  - `a_landing_ring_is_a_hand_back_and_a_bare_note_is_not` (behaviour, on `retire::is_handback_ring`; green before and after, so it is a premise pin, not a red-first test)

## Runs (from `consonance/src-tauri`, `CARGO_TARGET_DIR=C:\build\o-l300d-target`, each under `heavy-run.js --run --priority belownormal`, in the background)
- RED, tests only, before the change: `cargo test --bin consonance --no-fail-fast -- harmonia` → `27 passed; 5 failed`. The 5 are the five new rule tests. The renamed test and the detector test passed.
- GREEN, after: `cargo test --bin consonance --no-fail-fast -- harmonia` → `32 passed; 0 failed`.
- GREEN: `cargo test --bin consonance --no-fail-fast -- retire` → `48 passed; 0 failed`.
- checked: compiler warnings were 8 before and 8 after (`grep -c ^warning red.log green_harmonia.log`). None of them are in the lines I touched.
- Logs: `C:\Users\zackn\AppData\Local\Temp\o-l380\{red,green_harmonia,green_retire}.log`.
- The full Rust set was not run. That is the lander's job, per the packet.

## Code-map line (main.rs; for MAP.md:39, the Harmonia row, which the lander applies)
`start_harmonia_lap_close_watch` (lap close = a filed row in `lap.jsonl` after Harmonia's session, `retire::filed_after`; **or Harmonia's own marker, written by `harmonia_call_librarian_exec` at a hand-back ring before its queue return**; either waits for Ready; no builder ring path), `harmonia_respawn_fresh`

## Corrections
- None to my own work this turn.

## Left out, and why
- No guard against a later turn starting between the ring and Ready. `retire_after_ring` withdraws its marker when a later turn begins first; Harmonia's watch never did, at lap close either. The packet keeps the Ready wait as it is.
- No CHANGELOG and no MAP.md edit, per the packet. The code-map line is above.
- E's finding 3 (a 150k size line for Harmonia) is not built. The packet's DECIDED line rules it out for this lap.

## Left running or on disk
- Nothing running.
- On disk: the worktree `C:\Users\zackn\AppData\Local\Temp\o-l380\wt` (branch o-l380-landing-fresh) and the logs beside it. Both stay until the landing, then they can be removed.
- `C:\build\o-l300d-target` is rebuilt at this tree.
