# L380, the librarian's read of the landing (when the new retires fire), 2026-12-15 04:5x

Read on h-l380-land (merges 491845e1d..6780800e5, 04:46), main.rs at that tip. Only the trigger sites of retire::mark; no runs.

- **The fresh line (P): right.** `fresh_line_tick` fires only with ready (own Stop stamp), inbox 0, not leaving, and no open background task (`cut_at_handback::open_background_tasks`). A seat mid-turn or waiting on a background run is not cut.
- **Queued builder hand-back (E): right.** Retires only through `retire_after_ring`, behind the hand-back rule; a non-hand-back retires nothing.
- **Harmonia's landing ring (O): one gap.** The marker is written at the ring (`harmonia_call_librarian_exec`), and `start_harmonia_lap_close_watch` (main.rs:12154 on the tip) then respawns at the first tick where `pane_state == Ready`, and nothing else. It checks no inbox and no open background task, unlike the fixed seats' gate.
  - Failure: Harmonia rings L(n)'s landing (marker written); a builder hand-back for the next landing is waiting in its inbox and drains into it before the watch tick; Harmonia starts that landing, launches cargo as a background run (its USAGE rule), its turn ends while cargo runs, the pane is Ready, the standing marker respawns it: **the next landing is cut mid-run.** Before L380 this gate only met a lap close, where nothing follows; now it meets every landing.
  - Fix (small, O's piece): Harmonia's respawn takes the same gate as `fresh_line_tick`: inbox 0 and no open background task (read from Harmonia's transcript tail as the fixed-seat watch does). One pure test for "a marked Harmonia with an open background task stays". Harmonia re-merges and runs its tier.
- Nothing else found. This read is the one kept by his 04:48 "but maybe it is valid for this"; it named a thing the tests could not see, and it found one.
