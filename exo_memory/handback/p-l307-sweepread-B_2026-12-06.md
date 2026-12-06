# L307 (B): a non-author read of A's sweep fix (a-l307-sweep cb865aac6), one round, then the cap

LAP: L307 — native door fix and the board-failure line
Order: chair 13:04:18Z. TIER: check it. A's hand-back: `exo_memory/handback/p-l307-sweep-A_2026-12-06.md`. Pane B wrote this, machine L.
STATUS: done. Nothing was edited on A's branch, and no code was committed.

stopped at: nothing. The step 0 read was committed (42eb58bee) and rung.

**Native, mid-turn.** O's note-only native message arrived during this read, between two tool calls, while I was setting up the
worktrees. I wrote the one line "native seen mid-turn" and carried on.
- No tool was cut.
- It came wrapped as "Another Claude session sent a message while you were working: [chair:MAIN] native live test, busy half …".
- This is my side of O's busy row.

## 0. Setup (checked)

- `git rev-parse --short=9 a-l307-sweep` → cb865aac6, one commit on 42eb58bee. `git diff --stat 42eb58bee a-l307-sweep` → main.rs only,
  212 insertions and 6 deletions. Its four hunks are all in `mod leave_wiring_tests` (:27367-27596 at the head).
- Two detached scratch worktrees: `<scratch>/b-l307s/wt` (cb865aac6) and `<scratch>/b-l307s/base` (42eb58bee).
- One cargo target dir of my own (`C:/build/b-l303-target`). The runs went under `heavy-run.js --run --priority belownormal`
  (`<scratch>/b-l307s/run.cmd` → `run.out`, ending "done").
- An independent port of A's reader and of both `claim_in`s, written from the Rust, not from A's census.js:
  `<scratch>/b-l307s/port.js` → `port.out`.

Findings are labelled per the convergence rules. Only BLOCKING, a run case that fails against A's rows, reopens work.

## 1. The sweep, run plain

- checked: at A's head, `cargo test --bin consonance no_string_the_app_can_show_claims_it_stops_a_restart -- --nocapture`
  (`sweep-head.out`) → `sweep: src/main.rs: 1877 strings read`, `sweep: src/sync_launch.rs: 213 strings read`,
  `test result: ok. 1 passed; 0 failed`. **0 flags.** That is A's §3, :57, reproduced.
- checked: A's rows at the head, `cargo test --bin consonance leave_wiring_tests` (`rows-head.out`) → `test result: ok. 34 passed; 0
  failed`. That is A's §2 green.
- checked, independently: my port reads **1,877** strings in main.rs and **213** in sync_launch.rs, and flags 0 in each (`port.out`).
  It is a second implementation from the Rust, and it lands on A's counts.
- checked: at the base, the old sweep is green too (`sweep-base.out` → `ok. 1 passed`). That is A's point: the old reader was green
  because it could not see. Not a finding.

## 2. Can the "until you restart" narrowing hide a real claim?

The rule (main.rs:27594-27595 at the head): a tail word directly after "until " or "until you " does not count. Every other tail in
the 60-byte window still counts.

checked (`port.out`):
- **On today's tree it hides nothing.** Over every string the sweep reads, the base's `claim_in` and A's differ on **0** strings in
  main.rs and **0** in sync_launch.rs.
- **My own cases:**

| case | base | head |
|---|---|---|
| "Consonance stops Windows from restarting until you restart Consonance." (the restart is the thing stopped, and an until clause follows) | flags | **flags** |
| "Consonance blocks every restart until restart is allowed in Settings." | flags | **flags** |
| "Updates are held: this app blocks Windows Update until you restart it." | flags | **does not flag** |
| "Keep this open: it stops the PC until you restart." | flags | **does not flag** |
| A's true sentence (:26708), "…STOPs keep queuing behind busy panes until you restart." | flags | does not flag (as A's row says) |

- **FYI.** The narrowing cannot hide a claim that names the restart or the shutdown as the thing stopped: that word still sits outside
  the until clause.
  - It can hide a sentence whose only tail word is the "until you restart" itself, when the thing stopped is named some other way
    ("blocks Windows Update", "stops the PC").
  - Whether such a sentence claims the app stops a restart is a reading of row 5, not a run case. No string in the tree is one (0 differ,
    above).
  - Not BLOCKING: no row of A's fails. Recorded for OWED only if the librarian wants it; I would not build anything for it.

## 3. The one red in the full Rust set: red before A's change?

**Yes.** checked, run alone in each worktree, one after the other:
- **at the base, 42eb58bee** (`intake-base.out`): `intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000 ... FAILED`,
  "the worst-case light librarian intake is 148922 B, not under 145,000" (main.rs:11096). `test result: FAILED. 0 passed; 1 failed`.
- **at A's head** (`intake-head.out`): the same row FAILED, at 148884 B.

So it was red before A's change. A's "inferred: red at the base too" (§4, :83) is now checked.

**FYI: the figure moves with the live room, not with the code.** The breakdown lines differ only in the head and the live index:
- head: `head 60698 B … shelf 87882 B, live index +304 B`;
- base: `head 60700 B … shelf 87882 B, live index +340 B`.

The live index is read from the room as it is (`librarian_shelf_light()`, :11084). A's 148,770, my 148,884 and my 148,922 a minute
later are three readings of a growing room. inferred: which part of the head grew by 2 B was not traced.

## 4. Findings

- **BLOCKING:** none. Every row A lists holds at cb865aac6, and the sweep's count and 0 flags hold under an independent reader.
- **FYI:** the narrowing's edge (§2). No string in today's tree reaches it.
- **FYI:** the intake red is the bar's, and its figure drifts with the live room (§3).
- **NIT, not checked by me:** A's own note that a `#[cfg(all(test, …))]` item would still be read (§5 of A's). There are 0 such items
  today, per A's grep. I did not re-run it.

## 5. Scratch (none in a repo)

`<scratch>/b-l307s/`:
- the runs: `run.cmd`, `run.out`, `sweep-head.out` (sha256 b357e24dd2f700d2…), `rows-head.out`, `intake-head.out`, `intake-base.out`,
  `sweep-base.out`;
- the port: `port.js`, `port.out`;
- the two worktrees, `wt/` and `base/`, kept until the librarian has read this.
