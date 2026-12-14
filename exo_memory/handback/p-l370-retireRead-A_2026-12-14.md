# p-l370-retireRead-A — a non-author read of O's piece 8 (o-l370-retire f8352b9a3)

LAP: L370 (Ledger D716) — piece 8's landing condition (librarian 17:02Z; chair 17:02:27Z and 17:58:47Z)
TIER: prove it. Written 2026-12-14T18:02Z by pane A on machine D.
BASE: o-l370-retire f8352b9a3 (on origin/main ccdf5a55b). I wrote no code on O's branch; the mutants ran in my read worktree
`C:\consonance-scratch\a-l370read` and main.rs was restored to HEAD after the run (printed "main.rs restored to HEAD").

## Verdict

**Both checks hold. My read does not refuse the landing.** Mutants: **13 of 16 caught, 3 survive** (H1, H2, F2 below).
The survivors are gaps in the tests, not defects I found in the code. §4 has one behaviour finding: a ring held through a respawn
that then FAILS is dropped after 240 s, and its sender is never told. It is a should-fix, not a check failure. The librarian rules.

## 1. Check 1: a ring to a seat that is GENUINELY GONE is still refused — holds

- **The door.** All five executors now refuse when `!contains_key(X) && !respawning(X)`: main.rs lines 18722
  (`librarian_call_exec`, X = MAIN_SID), 18845 (`pane_call_chair_exec`), 18947 (`pane_call_librarian_exec`),
  19004 (`third_place_call_librarian_exec`), 19046 (`harmonia_call_librarian_exec`).
  - A seat that is gone and not respawning is out of the map, and `respawning` is false. So the condition is true, and the old
    refusal text is returned unchanged.
- **"Not respawning" can only stay true wrongly if `reopening` keeps a stale entry.** `respawning` (11803) is a read of
  `reopening()` and nothing else. Every writer of `reopening()` in main.rs (grep: 4 functions) clears on every returning path:
  - `on_pane_exit` (13170 insert; 13195 Ok, 13201 Err). Its one early return after the insert, `let Some(cwd) = cwd else`,
    cannot happen for a ReopenOnce seat: `reopen_seat` gives a Fixed or Committee seat Some(cwd), and a Human seat is Prompt,
    never ReopenOnce.
  - `harmonia_respawn_fresh` (11929, 11948);
  - `retire_respawn` (18213, 18229);
  - O's `fixed_seat_respawn_fresh`: §2.
- **Not held forever, even in the edge.** The drain's bound is `MAX_HOLD_MS` = 240,000 (13798).
  - An absent pane reads `PaneGate::Unstamped` with no screen (`pane_state`, 14640), and the exit gate reads Open, because there
    is no pid (`pane_exit::liveness`).
  - So `drain_decision` holds a queued message at most 240 s, then forces it.
  - `inject_to_pane` then returns "pane not found" (15752), and the message is taken out of the inbox.
  - The edge is §4.
- **Evidence:** the reading above, plus mutants E1a–E5a and E2or (§3), all caught. No row drives an executor (§3, last bullet).

## 2. Check 2: `respawning` clears on every exit path of `fixed_seat_respawn_fresh`, a failed spawn included — holds

The function runs 11855–11885. Its paths:

| path | line | `reopening` |
|---|---|---|
| not a fixed seat | 11856 `let Some(cwd) = fixed_seat_cwd(sid) else { return … }` | before the insert, never set |
| brief missing | 11863 `let Some(intake) = intake else { return … }` | before the insert, never set |
| spawn Ok | 11873 `Ok(session) =>` | falls through to 11883 `.remove(sid)` |
| **spawn Err** | 11881 `Err(e) => format!(…)` | **falls through to 11883 `.remove(sid)`** |

- The insert is at 11864. Between it and 11883 there is no `return`, no `?` and no `break`: the `match` is an expression.
- **Not covered: a panic.** If something panics between 11864 and 11883, the watch thread dies with the seat still in `reopening`.
  The sources are the `Panes` mutex's `.lock().unwrap()` at 11865 (only if that mutex is poisoned), and the unwraps inside
  `spawn_claude_pane` (2) and `insert_pane` (1).
  - `harmonia_respawn_fresh` and `retire_respawn` have the same shape, so this is the pattern O copied, not new to piece 8.
  - A drop guard would close it for all three. I did not write one: not my function.
- **What pins it:** mutant F1 (the clear deleted) is caught. **F2 survives:** the clear moved into the Ok arm only, so a failed
  spawn leaves the seat set.
  - Row `the_respawn_holds_the_seat_from_kill_to_insert_and_stamps_its_start` checks the clear exists and comes after
    `fixed_seat_began`. That is true in the Ok arm as well.
  - So check 2's failed-spawn half rests on the reading above, not on a test.

## 3. Mutants

`C:\consonance-scratch\a-l370read-mut2.sh`, run under heavy-run 17:59:10Z–18:02:00Z. The output is
`C:\consonance-scratch\a-l370read-mut2.out`; the per-mutant logs are in `C:\consonance-scratch\a-l370read-mut2\`. Each mutant
replaces exactly one occurrence of its anchor (`mutate-nth.cjs` exits 3 when the anchor is missing; none was).

- **Why filtered.** Each mutant ran against `l370_fixed_seat_retire_tests` and `pane_exit_wiring_tests`. The filtered baseline was
  "ok. 21 passed; 0 failed".
  - Those are the only test modules that name `hold_for_respawn`, `fixed_seat_respawn_fresh`, `respawning` or `reopening()`
    (grep of main.rs: test-side mentions at 30664, 30667 and 31934–31999 only). No test builds an `AppHandle`: tauri's `test`
    feature is off in Cargo.toml.
  - A full-bin run takes about 12 min (708 s). Three mutants were run full-bin first: E1a, E1c and E2a, all caught, by the same
    row (`C:\consonance-scratch\a-l370read-mut\`).

| mutant | change | result |
|---|---|---|
| E1a–E5a | the five awake checks lose `&& !respawning(X)` | 5 of 5 caught |
| E1c–E5c | the five hold arms lose `hold_for_respawn(…).or_else(\|\| …)` | 5 of 5 caught |
| E2or | `pane_call_chair_exec`: `&&` → `\|\|` | caught |
| H1 | `hold_for_respawn`: `if !respawning(dest)` → `if respawning(dest)` | **SURVIVES** |
| H2 | `hold_for_respawn`: never holds (`if true`) | **SURVIVES** |
| R1 | `respawning` always false | caught (`a_seat_being_started_again_is_respawning`) |
| F1 | `fixed_seat_respawn_fresh`'s clear deleted | caught (`the_respawn_holds_…`) |
| F2 | the clear moved into the Ok arm only | **SURVIVES** |

- **All 11 executor catches come from ONE source-text row**, `every_ring_to_a_fixed_seat_holds_while_it_is_started_again`. It
  matches each line's exact text, so it catches any edit of it. It pins the wiring's text, not what a ring does.
- **H1 and H2 survive.** O's addendum (§5) says "The hold's own behaviour is pinned by piece 8's rows". It is not.
  - Under H1, every ring to a LIVE chair or librarian goes straight to the inbox, past the door's dialog, interrupt and
    native-door rules. The drain still delivers it.
  - H2 may be close to equivalent in what reaches the pane. `gate_or_queue` on an absent pane already queues: exit gate Open, then
    Unstamped and not idle, so it holds. Only the audit text differs. Inferred from the code; not run in the app.
- **To pin them** (offered to O, not done): make the door's decision pure, e.g. `fn ring_door(in_map, respawning) -> {Refuse,
  Hold, Gate}`, called by the five executors, with rows for each arm. And one row on the Err arm's clear: the remove sits after
  the `match`, not inside an arm.

## 4. Finding: a ring held through a respawn that then FAILS is dropped after 240 s, and its sender is never told

1. A ring arrives in the gap. It is held (`hold_for_respawn`), and the sender is told "it delivers when the new session is
   ready".
2. `spawn_claude_pane` returns Err.
3. The Err arm clears `reopening`. It does not re-insert the old child: it was removed at 11865, before the kill. So the seat is
   absent, the exit gate reads Open (no pid), and the drain holds the ring as Unstamped.
4. After 240 s the drain forces it. `inject_to_pane` fails with "pane not found", the message is taken out of the inbox, and the
   board row reads "DELIVERED -> M … [WRITE FAILED]".
5. Nothing tells the sender.

- If the keeper reopens the seat (↻ or its tab) within 240 s, the ring is delivered to the new session.
- **Compare D424's reopen.** On Err, `on_pane_exit` leaves the dead child in the map, so the next drain tick REFUSES what was held
  and tells each sender (`tell_refused_sender`).
- Before piece 8, a ring in this gap was refused at the door. Piece 8 trades that refusal for a hold. That is right when the
  spawn succeeds, and a silent loss when it fails.
- **Rare:** the spawn must fail. The keeper sees the "the respawn FAILED" audit row.
- **Suggested fix** (O's function): in the Err arm, before the clear, refuse what the inbox holds for `sid`, with the sender
  told. The drain's `take_refused` with a Refuse exit does that today; or `tell_refused_sender` per message.
- The same holds for `harmonia_respawn_fresh` and `retire_respawn`, which existed before piece 8. Neither had a held ring until
  now, because their doors did not hold.

## 5. The full bin's two reds are not O's

The full-bin baseline on f8352b9a3 was "FAILED. 1522 passed; 2 failed; 8 ignored" (774.16 s; `C:\consonance-scratch\a-l370read-mut\base.log`).

- `leave_wiring_tests::every_spawned_session_reaches_panes_through_the_helper_that_releases_its_flight`: "left: 11, right: 10"
  counts of `insert_pane(&panes, `. The count is also 11 on origin/main ccdf5a55b (`git show … | grep -c`), so it is already red
  on main. O's respawn uses `insert_pane(&app.state::<Panes>(), …`, which the row does not count.
- `intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000`: "151486 B, not under 145,000". It is the
  librarian's light intake measured against the live shelf. O's diff touches no librarian intake builder; `spawn_librarian`
  changes only the watch and the stamp.

## 6. Also seen

- O's §5 addendum puts the same two lines into graph.rs `red()` on `o-l370-redhold`. That branch was not in this order, and I
  did not read it. H1, H2 and §4 apply to it as written: it calls the same `hold_for_respawn`.
- **On the lock files (chair 17:58Z):** they were mine. I stopped my first run (TaskStop) at mutant E2c because 17 full-bin runs
  would have taken about 3.4 h. Its lock was then taken over by P's run (P's lock file's `took_over` names my pid 30968). No
  harness lock files of mine are left.
- **Not run:** anything in the app. The respawn, the hold and the failed spawn are read from the code, and the mutants only.

NEXT: librarian rule on o-l370-retire's landing with §4 and the three surviving mutants named when this read is read
