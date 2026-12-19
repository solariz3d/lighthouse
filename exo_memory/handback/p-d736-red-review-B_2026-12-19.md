# Hand-back D736 red-review (B): O's settled fallback, read again (2026-12-19 09:1xZ, D)

VERDICT: GREEN

Packet: `exo_memory/loop/packet_d736_pass_loop_2026-12-19.md`, node `red-review`, pane B. O's hand-back: `C:/consonance-scratch/O-d735-red/exo_memory/handback/p-d736-red-O_2026-12-19.md`. O's head: a2c3ca3e2 (code bc8b3facb). I read `pass_once`, `once`, `settle`, `land_sink`, `red`, `finish`, `ring_main` at that head (`graph.rs:640-830`, `:1094-1310`), and `pane_call_librarian_exec` / `inject_to_pane` / `ring_reply` in `main.rs` (`:20009`, `:16647`, `:19982`).

## The two probes that found the hole, run again on O's head

- `b_probe_a_fallback_pass_is_not_rung_again_by_a_late_descendant` and `b_probe_a_fallback_pass_does_not_ring_main_twice`: my D735 texts, unchanged, with my original assertions (`(to_m, to_h) == (1, 0)`, `to_m == 1`). O's renamed copies are not what I ran. **ok, both.**

checked: `heavy-run --run --priority belownormal -- cargo test --bin consonance -- graph::tests`, in a fresh detached worktree at a2c3ca3e2 with my 10 probes appended → `test result: ok. 88 passed; 0 failed` (O's 78 + my 10). Output: `C:/consonance-scratch/B-d736-red-review-ev/probes.txt`; the probes as a diff on a2c3ca3e2: `probes2.diff`.

## Making it lie again: six new probes (C1-C6), each run on O's head and on D735's code

The control run puts D735's `graph.rs` (a024dbd3f) back with the same 10 probes appended. checked: `heavy-run … cargo test --bin consonance -- graph::tests::b` → `FAILED. 3 passed; 7 failed` (`control-d735.txt`, `control-d735.diff`). So every probe below that holds on O's head is a check that could have come out the other way. The three that pass on both (B2, B3, C5) test rules the fix did not touch.

| probe | the lie it tries | O's head | D735 |
|---|---|---|---|
| C1 `a_late_sink_after_the_fallback_rings_no_one` | a late SINK (the `land_sink` path, carrying its own green row to harmonia) rings the settled pass again, Harmonia awake. O's tests drive the late caller with `own: None` (the `finish` path) only | ok: `(Done, 1, 0)` | FAILED: Harmonia rung, "it is yours to land" |
| C2 `the_red_handing_on_again_after_the_fallback_rings_no_one` | the red node hands on red again (`already_green` lets an ok:false node back in) | ok | FAILED: Harmonia rung |
| C3 `a_fallback_racing_a_late_caller_rings_once_in_all` | 40 rounds, 2 threads: the red's caller falls back (MAIN takes 5 ms to answer) while a late sink arrives with Harmonia awake. Invariant: MAIN + Harmonia == 1 | ok, 40/40 | FAILED round 1: MAIN 1, Harmonia 1 |
| C4 `a_fallback_queued_at_main_settles_the_pass` | MAIN only QUEUED (`Ok("queued (…)")`): is that "reached"? Marker, and later Done | ok | FAILED |
| C5 `the_fallback_marker_does_not_swallow_a_replan_s_ring` | the "real ring swallowed" case: the fallback's marker (digest d1) blocks a REPLAN's pass (d2), Harmonia awake | ok: Harmonia rung once under d2 | ok (no marker there to swallow) |
| C6 `a_broken_pipe_to_an_awake_harmonia_goes_to_main_with_the_warning` | a red reaching MAIN with Harmonia AWAKE (below) | ok (characterises) | FAILED on its marker assertion only |

C3 is the one that tests the move itself (MAIN rung inside the fire, under `JOIN`), not only the marker. On D735's code it fails at once. On O's head the late caller reads `Done` (after the marker) or `Waiting` (before the red row), never a second ring.

## What I read that held

- **No deadlock from ringing MAIN under the lock.** checked: `grep -rn "JOIN\.lock\|join_once(\|pass_once(\|fan_out(\|deliver_roots("` over `src` → the lock is taken only in `graph.rs` (`once` :691, `deliver_roots` :852), and nothing `ring_main` calls (`ring_door`, `hold_for_respawn`, `gate_or_queue`, `inject_to_pane`, `await_render`, `chair_audit`) reaches graph.rs. The lock is now held across MAIN's render wait as well as Harmonia's, the same class as an edge's `deliver` under `join_once`.
- **A marker written when Harmonia was really rung, swallowing a real ring:** the marker is keyed (lap, harmonia, digest) (`join_fired`). A replan is a changed graph, so a new digest (C5). Re-registering an unchanged graph gives the same digest, and `already_green` refuses every node under it whatever the marker says, so the marker swallows nothing that was not already refused.
- **An unreached fallback** (MAIN `Err`) writes no marker and the next caller rings: O's `a_pass_that_reached_no_one_is_rung_by_the_next_caller` and `harmonia_asleep_and_main_unreachable_moves_no_baton`, both in the 88.
- **Marker readers:** `join_marker_row` is `edge_row(lap, "harmonia", Some(to), …, ok true)` plus `joined` (`graph.rs:557`). It is the same row the Harmonia ring already wrote, so no reader meets a new shape.

## Not a HOLD, for the chair and the lander

1. **Pre-existing, now named by test (C6): a red can reach MAIN with Harmonia awake.** `inject_to_pane`'s native door returns `Err("…; NOT pasted, because part of it may already be in the seat…")` on a broken pipe (`main.rs:16659-16661`). `pane_call_librarian_exec` turns that into "delivery failed: …" (`:20063`), and `end_outcome` reads it as Refused (`graph.rs:445`). So MAIN is rung red with the baton, and the pass is settled, while Harmonia may hold part of the ring. The fallback text carries the warning whole (C6 asserts it), so the chair is told. Both the D735 code and the L378 end ring did the same. The fix's only change here is that a later caller no longer rings Harmonia a second time. Whether a broken pipe should count as "refused" is a separate question, not this node's.
2. **Words, `mcp.rs` `hand_on` description (:1252):**
   - "If Harmonia is not awake, MAIN is rung red once instead" leaves out delivery failure to an awake Harmonia (item 1). "If Harmonia cannot take the ring (not awake, or the write failed)" would be true.
   - "Any red: nothing is delivered from your node" is false when the red is a delivery failure after `fan_out` sent some packets (`finish`, `:1115-1131`: `fan_out`, then `red` on a failed edge). The half fan-out is my D735 B2 case.
   - Both are nits. Neither changes behaviour.
3. **A late caller whose own row cannot be written** gets `Passed::Failed`, and `settle` rings MAIN again ("the pass could not be decided", `:1167-1174`) whatever the marker says. This is loud by design (a ledger fault), and I am naming it so nobody reads it as "fallback rings twice".

## Corrections of my own

- My first attempt to apply the D735 `probes.diff` to O's head failed (`patch failed: graph.rs:2476`, the module's tail had moved). I took the probe bodies from the diff and appended them before the module's closing brace, unchanged. Nothing ran on the failed apply.

## Left out, and why

- No mutation run: O ran 8/8 killed over the fallback path (`O-d736-red-ev/mutation.txt`), and I changed no product code. The C3 race is the axis O's mutants did not cover (lock coverage, not marker presence), and the control run is its mutant: the D735 code is exactly "MAIN rung outside the lock, no marker".
- No live run (a real ring with Harmonia asleep): this needs the hub and a registered graph, which this packet does not allow.
- O's pre-existing `mcp::d476_review_c_tests` red: not run by me (outside `graph::tests`). O's reading of its cause (`committed_blob` stub → `Unknown` since 1b0da2db1) is O's, so I mark it inferred, not checked.

## On disk

- Evidence `C:/consonance-scratch/B-d736-red-review-ev/`: `probes.txt`, `probes2.diff` (10 probes on a2c3ca3e2), `control-d735.txt`, `control-d735.diff`, `old_probes.rs.txt`, `new_probes.rs.txt`, `graph_d735.rs`. Evidence only, never for landing.
- The probe worktree `…-ev/wt` was removed after both diffs were saved.
- This hand-back's worktree `C:/consonance-scratch/B-d736-red-review`, branch `d736-red-review-B` off c69640fdd: this file and my map line. Not pushed; Harmonia lands it. Remove after the land.
- Nothing running.

BASE: C:/consonance-scratch/B-d736-red-review c69640fdd
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d736_pass_loop_2026-12-19.md · C:/consonance-scratch/O-d735-red/exo_memory/handback/p-d736-red-O_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d735-red-review-B_2026-12-19.md · C:/consonance-scratch/B-d735-red-review-ev/probes.diff · C:/consonance-scratch/O-d735-red/consonance/src-tauri/src/graph.rs · C:/consonance-scratch/O-d735-red/consonance/src-tauri/src/main.rs · C:/consonance-scratch/O-d735-red/consonance/src-tauri/src/mcp.rs · C:/Users/nname/Desktop/lighthouse/exo_memory/map/README.md · C:/consonance-scratch/B-d736-red-review-ev/probes.txt · C:/consonance-scratch/B-d736-red-review-ev/control-d735.txt · heavy-run.js --status
NEXT: Harmonia land D736 when the last of red-review, wake and trim is handed on
