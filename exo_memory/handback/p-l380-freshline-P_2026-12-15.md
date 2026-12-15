# L380, P: the fresh line for the chair and the librarian (Rust): BUILT, PUSHED, GREEN

Packet: `exo_memory/loop/packet_l380_build_P_2026-12-15.md` (committed b25e9d3f7). TIER: prove it.

- **Branch:** `p-l380-freshline`, one commit **fabb9b67f** off BASE 57cb82309, pushed to origin.
  - checked: `git ls-remote origin p-l380-freshline` → `fabb9b67f7e9def4d7b994f40e27d5f40f557c44`.
  - checked: `C:/Consonance/data/push-gate.jsonl` → `"t":"2026-12-15T10:35:15.360Z"`, this seat, `"decision":"allow"`, src `p-l380-freshline`.
  - checked, before the push: `git diff 57cb82309..fabb9b67f | grep '^+' | grep -c -i -E '<key, password, token, address and email shapes>'` → **0**.
- **Worktree:** `C:/consonance-scratch/p-l380/wt` (clean at fabb9b67f). Target dir reused: `C:/build/p-l315-target` (my seat's own old one).

## What changed (2 files, +164 −20)

1. `consonance/src-tauri/src/retire.rs`
   - `pub const FRESH_LINE: u64 = 150_000` (:142).
   - `pub fn fresh_line_due(context: Option<u64>, line: u64) -> bool` (:145): `context.is_some_and(|n| n >= line)`. None is never over.
   - Four rows in `retire::tests` (:321-339): over, at, under, None.
2. `consonance/src-tauri/src/main.rs`
   - **New, beside `lap_close_tick`: the pure `fresh_line_tick(enabled, awake, context, ready, inbox, leaving, open_tasks) -> Option<u64>` (:11926).** It returns the context it went fresh at, or None. Over and idle (Ready, inbox 0, not leaving, 0 open background tasks) → Some. Over and busy, under, None, off or asleep → None, so no marker is written.
   - **`start_fixed_seat_lap_close_watch` (:12034), body only.** The lap close runs first and is unchanged. Only on `LapCloseTick::Wait` does the tick read the fresh line, and only when the gate already holds (:12072). It reads the transcript from `PaneTranscripts`, then `read_tail(…, KEEP_WARM_TAIL_BYTES)`, then `last_request`, then context, plus `cut_at_handback::open_background_tasks`. Then `fresh_line_tick`. When that returns Some, it marks (`"fresh line: context {n}"`), calls `fixed_seat_respawn_fresh`, and writes the board row `"{seat} went fresh at the fresh line ({n/1000}k): {outcome}"`.
   - Ten rows at the end of `mod l370_fixed_seat_retire_tests` (:32674-32739): over+idle → fresh; at → fresh; mid-turn → wait; background task open → wait; inbox 1 → wait; leaving → wait; under → stay; None → stay; off/asleep → stay; plus one pin on the watch's wiring.

## Three things the packet did not spell out, decided here (say if any is wrong)

- **A new function outside the two named bodies.** I added `fresh_line_tick` as its own pure fn. The other way was to widen `lap_close_tick`'s signature, which would have meant amending all seven existing call sites in the lap-close rows when their rule had not changed. `lap_close_tick` itself is untouched, and so is `LapCloseTick`.
- **Only a request from this session counts:** `last_request(&tail).filter(|l| l.started_ms >= since)`, with `since = fixed_seat_since(sid)`.
  - Why: the respawn keeps the same id, so the transcript path is the same file name. inferred: without the filter, a tick between the respawn and the new session's first request could read a stale or attic-bound tail at 150k+ and retire the fresh seat again, in a loop.
  - The cost: a seat resumed at app launch above 150k goes fresh only after its first request in this app run, never on the old figure. That matches "never a guess".
- **The cost the watch carries (the packet's permission to refuse): not refused.**
  - A busy seat's tail is never read.
  - An idle seat's tail is read once, then cached by (transcript path, length, session start). Each later idle tick is one `fs::metadata`, until the transcript grows.
  - The full read is the same 4 MiB tail and `last_request` parse that keep-warm already runs for every pane every 60 s (`KEEP_WARM_TICK`, main.rs:16893).
  - inferred, not timed: I did not measure the parse in ms. The cache makes the per-5 s cost a stat, so the figure that matters is ~1 read per turn end per seat.
- **The lap ledger missing no longer skips the tick.** `lap.jsonl` unreadable used to `continue`. It is now read as empty rows, so `filed_after` gives None, which is Wait (the same lap-close result), and the fresh line is still checked.

E's line numbers at BASE were **exact**: `lap_close_tick` 11909, the watch 12018, the test module 32407, `last_request` 16998, `close_small_tail` 18342 (checked: `grep -n` in the worktree at 57cb82309). One deviation from the packet's wording: I call `read_tail` on the `PaneTranscripts` path directly, not `close_small_tail`. That function's body is exactly those two calls, and the watch needs the path itself for the length key.

## The runs (from `consonance/src-tauri`, `CARGO_TARGET_DIR=C:/build/p-l315-target`, each under `heavy-run.js --run --priority belownormal`, background)

| run | command | result |
|---|---|---|
| **red** (stub bodies: `fresh_line_due` → false, `fresh_line_tick` → None) | `cargo test --bin consonance --no-fail-fast -- retire` | **57 passed; 4 failed**. The four red are exactly the positive rows: `retire::tests::a_context_over_the_fresh_line_is_due`, `…exactly_at…_is_due`, `l370…::a_seat_over_the_fresh_line_and_idle_goes_fresh`, `…exactly_at…_goes_fresh` (log `C:/consonance-scratch/p-l380/red.log`) |
| **green** (fabb9b67f) | same | **61 passed; 0 failed**; 1649 filtered out; compile 12.92 s (`green.log`) |
| **mutant** (gate with `ready` and `open_tasks == 0` dropped, then restored by `git checkout`) | `cargo test --bin consonance --no-fail-fast -- l370_fixed_seat_retire_tests` | **26 passed; 2 failed**: `a_seat_over_the_line_mid_turn_waits`, `a_seat_over_the_line_with_a_background_task_open_waits` (`mutant.log`) |

- Why the mutant: the "waits" rows were green at red only because the stub returned None. The mutant shows they can go red, so they do test the gate.
- checked: all 20 names on E's must-stay-green list (section f) ran and passed (`grep "^test .*::<name> ... "` over red.log, 20/20 ok). They are among the 47 existing rows the `retire` filter matches (61 − my 14).
- checked: the green run's 7 compiler warnings are all outside my hunks (main.rs:552, 6203, 9219, 22195, 22453; cochlea.rs ×2).

## Corrections (mine)

- My first mutant run used the filter `fresh_line`. That filter misses the two rows the mutant should kill, whose names say "over_the_line". I stopped it with TaskStop before it reported. heavy-run then showed slot 1 as "a stale lock, dead: … pid 30568", which the next runner takes over. Then I reran on the module name. checked: no cargo/rustc of mine left (`Win32_Process`: only his `consonance.exe` 3484).

## Left out, and why

- The full Rust set: the lander's, at the landing (packet).
- No release build, no install, no restart (packet).
- No live check that the watch fires: that needs the app restarted on this build. The pure tick and the pin carry it until then.
- Harmonia's size line is O's (packet ownership). The JS carry-at-startup is C's.
- No MAP.md edit (packet). The code-map lines are below.

## Code-map lines (for `consonance/src-tauri/src/MAP.md`, to apply at the landing)

- Row "the chair and the librarian retired at lap close, live" (MAP.md:37): after "…and respawns it only when Ready, its inbox empty and the app not leaving)", add: "; and at THE FRESH LINE (L380): on a Wait tick, a seat whose last request THIS session (`started_ms >= fixed_seat_since`) is at or over `retire::FRESH_LINE` goes fresh through the pure `fresh_line_tick`, only at a safe turn end (the same gate plus no open background task, `cut_at_handback::open_background_tasks`); over and busy writes no marker; the size is read only under the gate and cached by (transcript, length, session start)".
- Row `retire.rs` (MAP.md:61): append "Also `FRESH_LINE` (150,000) and `fresh_line_due` (None is never over), the size trigger the fixed-seat watch reads."

## Left running or on disk

- Nothing running.
- On disk: worktree `C:/consonance-scratch/p-l380/wt` (branch pushed; remove after the landing); logs `C:/consonance-scratch/p-l380/{red,green,mutant}.log`; target `C:/build/p-l315-target` (pre-existing, reused).

Seat: pane P (L).
