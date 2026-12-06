# OWED — what is approved or owed between the machines, one row each

Read by `consonance/tools/handoff-check.js` (check 5) from **origin/main**, never from the working tree: a row that is only local is not yet
owed to the other machine, it is owed to the push. Every row not `done` is listed at the librarian's wake and at launch. A `done` row's sha must be
on origin/main, or the row reads STALE. `declined` rows are listed as declined and stay his to overrule. A row whose id is `branch <name>` with status
`declined`, `done` or `held` rules that origin branch for check 2 (it then reads OK with the ruling).

- **status** is the first word of its cell: `owed`, `building`, `done`, `declined` or `held`. Anything after the word is free text.
- **sha** is the commit that did it, or for machine state the commit of the record that checked it. A dash when there is none.
- **Seeded** 2026-12-06 by pane C (L305) from `loop/handoff_lighthouse_2026-12-02-L.md`:47-59, L303/L304
  (`librarian/2026-12-06.laptop.md` 02:2x-02:3x), `loop/handoff_lighthouse_2026-12-05-D.md` and `loop/handoff_lighthouse_2026-12-06-L.md`.
  The librarian owns it from here: a row changes in the same turn as the thing it records.

| id | his word (date, path) | machine | status | sha |
|---|---|---|---|---|
| 12-02 item 1, native switches | "yes sounds good. do it all after." (12-02 01:40, loop/handoff_lighthouse_2026-12-02-L.md:51) | both | done as A's L277 read ruled: inbound refused, delivery and worktrees not switched (inferred from the hand-back; the librarian to confirm) | 1b0c8dd08 |
| 12-02 item 2, pinned carry | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:52) | both | done (D689, sessionstart-pinned.js) | 30a57ac20 |
| 12-02 item 3, fixed-form hand-backs | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:53) | both | building, L304 A, ruled as the small form: a STATUS line and the named hand-back must exist (p-l304-scope-A 790e15062) | - |
| 12-02 item 4, a changed or unregistered hook waits | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:54-55) | both | building, L304 A: 4a L matches D's registration; 4b a launch check (p-l304-scope-A 790e15062) | - |
| 12-02 item 5, refusal brake | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:56) | both | declined by measure: 0 runs of 3 refusals in a row in 8,414 tool results on L since 12-04, longest run 2, 25 refusals (p-l304-scope-C §2, b6067d7e4; ruled cef4867a3). His to overrule | - |
| 12-02 item 6, goal budget that pauses | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:57) | both | declined by measure: the breaker already pauses rather than kills, counts output tokens only (about a tenth of weighted spend), and its cap is unset at every start; no measured overspend (p-l304-scope-C §3, b6067d7e4; ruled cef4867a3). His to overrule | - |
| 12-02 item 7, gate rules with block and allow examples tested at load | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:58) | both | declined by measure: our gate rules are code with test files, and drift is item 4's (p-l304-scope-E, 79a120e71; ruled cef4867a3). His to overrule | - |
| 12-02 item 8, an "interrupted" status distinct from "stale" | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:59) | both | building, L304 E (PaneGate::Interrupted) beside B's newest-order-wins, landing after B (librarian 02:3x) | - |
| L303, his newest-order-wins and the open-dialog residuals | "do all, then restart after" (12-06 02:29, librarian/2026-12-06.laptop.md 02:3x) | L then D | building: B newest-order-wins; O o-l303-dialog (residual 2 kept, residual 1 reverted) | - |
| L305, this handoff check and this file | "i dont know why, but i am losing in faith in your competency making handoffs between devices" (12-06 02:31, loop/packet_room_handoff_check_2026-12-06.md) | both | building, pane C, c-l305-handoff | - |
| L304/L303 batch: one landing (P) and one restart | "do all, then restart after" (12-06 02:29, librarian/2026-12-06.laptop.md 02:3x) | L | owed: after L303, L304 and L305 land | - |
| D: pull, rebuild and restart (D694, L300 guard, L301 holds) | (loop/handoff_lighthouse_2026-12-06-L.md "D must apply" 1) | D | owed | - |
| D: check the car15-17 line files from l302-lines-2026-12-06 | (loop/handoff_lighthouse_2026-12-06-L.md "D must apply", L302) | D | owed: sha256 against p-d697-handoff-L-A §2 item 4 | - |
| L: install send-gate, inbox-token, session-start, session-end | (loop/handoff_lighthouse_2026-12-05-D.md "L must apply" 1) | L | done at P's L300 sync (handback/p-l300-sync-P_2026-12-06.md:113) | c4dad3120 |
| L: rebuild the app from current main | (loop/handoff_lighthouse_2026-12-05-D.md "L must apply" 2) | L | done: exe 02:21 from d2bc5ea83, process up 02:21:45, checked (librarian 02:2x) | 1aebca3dd |
| L: watch B's first native rings and first cut | (loop/handoff_lighthouse_2026-12-05-D.md "L must apply" 3; handoff_lighthouse_2026-12-06-L.md "Open on L") | L | owed | - |
| L: the full Rust set on the landed code | (loop/handoff_lighthouse_2026-12-06-L.md "Open on L") | L | owed (the librarian to mark done from P's L302 close, fd97ea77c, when checked) | - |
| L: P's second-vantage re-run | (loop/handoff_lighthouse_2026-12-06-L.md "Open on L") | L | owed | - |
| his: the difficulty slider's two choices | (loop/handoff_lighthouse_2026-12-05-D.md "Open, his"; handback/p-d697-slider-P_2026-12-05.md §3-4) | his | owed: his decision; track builder paused until the room is caught up (his 02:3x) | - |
| his: the launcher plan's six questions | (loop/handoff_lighthouse_2026-12-05-D.md "Open, his"; loop/plan_t180_launcher_2026-12-05.md §5) | his | owed: his decision | - |
| R3, STOP over his draft (D694 stage 0) | (loop/handoff_lighthouse_2026-12-05-D.md "Open, his") | either | owed: needs a hand named | - |
| branch l299-close | (loop/handoff_lighthouse_2026-12-06-L.md item 2: "NOT to be merged: D694 covers them") | - | declined: not to be merged (handback/p-l300-native-diff-B_2026-12-06.md) | - |
