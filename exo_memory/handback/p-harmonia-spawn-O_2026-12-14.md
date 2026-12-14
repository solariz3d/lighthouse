# p-harmonia-spawn-O: Harmonia's spawn and retire (2026-12-14, O). UNFINISHED: D finishes it

**Seat name: `"harmonia"`** (`HARMONIA_SEAT`, main.rs:11381). **SID: `4a000000-0000-4000-8000-0000004a4a01`** (`HARMONIA_SID`, main.rs:8605). B's address row and tab use exactly these.

Pane O (seat 8bcb0f46, machine L). Orders: [chair:MAIN] 13:22:17Z (the build), 13:24:04Z (the deadline: commit by 7:45, finished or not; P pushes the branch). TIER: check it.

## Branch
- `o-harmonia` at 4ff5b9f1d, on o-l368-fresh 42fa114a5. Not pushed by me. Rebase onto main after L368 lands.
- Worktree `C:\consonance-scratch\o-harmonia\wt`. Files: `consonance/src-tauri/src/main.rs`, `retire.rs`, `MAP.md`.

## What's done
- **The seat:**
  - `HARMONIA_SID` and `HARMONIA_SEAT`.
  - `harmonia_cwd()` (main.rs:11384): `<instances root>/harmonia`, beside the librarian's.
  - `spawn_harmonia` (main.rs:11403) in the `spawn_librarian` shape: intake, `retire_on_spawn`, resume-or-fresh, tailer, insert, role `"harmonia"`.
  - Registered in `generate_handler!` (main.rs:21036).
- **The fixed-seat lists she is now in:**
  - `fixed_seat_cwd` (main.rs:12663): crash recovery reopens her with `--resume`, through `on_pane_exit`, which is unchanged;
  - `fixed_id_seats`: the migrate retire, and `is_kept_or_fixed`, which keeps her capture;
  - `cut_listing` housed: the L218 cut refuses her letter;
  - `seat_model_named`: the `seat_models` key `"harmonia"`.
- **Intake** is `harmonia_intake()` (main.rs:11394): `room_brief_at("core/harmonia.md")`. A missing or blank core refuses the spawn, as a missing LIBRARIAN.md does. Tested with fixtures only (`harmonia_intake_from`), nothing written under `~/.consonance`.
- **Retire at LAP CLOSE, by the ledger only.**
  - `start_harmonia_lap_close_watch` (main.rs:11443) is one thread per app run, started by her spawn. Every 5 s, while she is live, it reads `lap.jsonl`.
  - On a `chain: filed` row stamped after her session began (`retire::filed_after`, retire.rs:80), it writes the marker. When she is idle by her own Stop stamp, it starts her fresh (`harmonia_respawn_fresh`, main.rs:11467): her transcript goes to the attic, she comes back on the same id, and a board row records it.
  - It does NOT depend on any ring path. The test pins that neither `pane_call_chair_exec`, `pane_call_librarian_exec` nor `retire_after_ring` names her.
- **Fresh at her next spawn:** the marker is read before her resume decision, so a closed app still wakes her fresh.

## On the premise "P never retires" (the librarian's inference)
- **Half wrong.** checked: o-l368-fresh main.rs `pane_call_librarian_exec` → `if !retire_after_ring(app, letter, text) { cut_at_handback_after_ring(..) }`. A delivered `call_librarian` hand-back does retire a kept builder pane.
- **What really skips it is a HELD ring:** `gate_or_queue` returns before the `Ok` arm in both executors. P's landing lists "(a) retire on Held arm" (lap.jsonl L368 dispatched row) for that.

## What isn't done
1. **Intake through C's `seat_core`.** C's branch is not on main, so she reads `core/harmonia.md` straight from the room. TODO at main.rs:11390-11393:
   - switch to `seat_core("harmonia")`;
   - add the arm `"harmonia" => "core/harmonia.md"` to C's `seat_core_name`;
   - add the `tauri.conf.json` resource line once A's file exists (a resource line for a missing file fails the build).
   - Until then `"intake": "full"` does not apply to her, and she gets no by-path block.
2. **Not compiled against L368's landing.** Rebase conflicts are expected where P's "retire on Held arm" fix and C's intake changes meet `spawn_*`.
3. **No live run.** `spawn_harmonia` and the lap-close respawn have never opened a real pane. inferred: the respawn works as `retire_respawn` and `on_pane_exit` do, whose sequence it copies.
4. **Keep-warm skips her.** `keep_warm_decision` knows only `main | librarian | third_place | committee | human` (main.rs:16068 at base), so an unknown role is skipped. Not changed; it's D's call or the librarian's.
5. **`seat_role_from` (board attribution by letter) still answers "committee" for her letter.** Not changed, since it touches B's read path. Name it at the merge.
6. **The leave/close flow** (`leave_run`, closing fixed seats) was not checked for her.

## Tests
- Command: `cargo test --bin consonance -- retire harmonia where_a_seat_lives_tests cut_at_handback_wiring_tests sync_launch fixed seat_model`, with CARGO_TARGET_DIR `C:\consonance-scratch\o-l368\target`, under `heavy-run --run`.
  - checked: `C:/consonance-scratch/o-harmonia/test2.out` → `test result: ok. 190 passed; 0 failed; 0 ignored; 0 measured; 1300 filtered out`.
  - The first run (`test1.out`) had 189 passed, 1 failed: my own test's race, see Corrections.
- **New tests: 5.**
  - `harmonia_tests` (4): the name and the id; every fixed-seat list; the intake fixture; retire by ledger, not by ring.
  - `retire::tests::lap_close_is_a_filed_row_after_the_session_began` (1).
- **Not run:** a red check of the new tests (no time before 7:45), the full sets, and any live run.

## Where I stopped
- **Committed:** `o-harmonia` at 4ff5b9f1d, at 07:26-07:27.
- **The next step:**
  - main.rs:11390-11393, the `harmonia_intake` TODO (C's `seat_core`);
  - then items 4-6 of "What isn't done";
  - then a live open of her tab with B's branch.

## Corrections
- My first test called `harmonia_cwd()` directly. That created an empty folder `harmonia` under the live instances root and raced the tests that swap that root (1 failed: left the live path, right a temp path).
  - checked: `ls -A` showed it empty (0 entries), and I removed it with `rmdir`.
  - The test now reads the source instead.
- My first intake test wrote a fixture into `~/.consonance/core/`, the live data dir. It was replaced before any run with a pure function test (`harmonia_intake_from`). checked: `grep -c 'default_data()).join("core")' main.rs` → 0.
