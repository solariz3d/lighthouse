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
| 12-02 item 3, fixed-form hand-backs | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:53) | both | done: L304 A ring-status.js, landed in the L303 landing | 186c94731 |
| 12-02 item 4, a changed or unregistered hook waits | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:54-55) | both | done: 4a L matches D (02:42), 4b launch-hookcheck; L lands, D gets it at its pull | 186c94731 |
| 12-02 item 5, refusal brake | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:56) | both | declined by measure: 0 runs of 3 refusals in a row in 8,414 tool results on L since 12-04, longest run 2, 25 refusals (p-l304-scope-C §2, b6067d7e4; ruled cef4867a3). His to overrule | - |
| 12-02 item 6, goal budget that pauses | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:57) | both | declined by measure: the breaker already pauses rather than kills, counts output tokens only (about a tenth of weighted spend), and its cap is unset at every start; no measured overspend (p-l304-scope-C §3, b6067d7e4; ruled cef4867a3). His to overrule | - |
| 12-02 item 7, gate rules with block and allow examples tested at load | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:58) | both | declined by measure: our gate rules are code with test files, and drift is item 4's (p-l304-scope-E, 79a120e71; ruled cef4867a3). His to overrule | - |
| 12-02 item 8, an "interrupted" status distinct from "stale" | same (12-02 01:40, handoff_lighthouse_2026-12-02-L.md:59) | both | done: PaneGate::Interrupted, landed after B | 6d70a34bd |
| L303, his newest-order-wins and the open-dialog residuals | "do all, then restart after" (12-06 02:29, librarian/2026-12-06.laptop.md 02:3x) | L then D | done: B newest-order-wins b863b8694, O fc32b21d9, landing fix | 03939d65a |
| L305, this handoff check and this file | "i dont know why, but i am losing in faith in your competency making handoffs between devices" (12-06 02:31, loop/packet_room_handoff_check_2026-12-06.md) | both | done: handoff-check.js and OWED.md, landed | 672bc7eca |
| L304/L303 batch: one landing (P) and one restart | "do all, then restart after" (12-06 02:29, librarian/2026-12-06.laptop.md 02:3x) | L | done: landed and pushed (P); L restarted, handoff-check at 04:1x reads the exe built 09:31Z newer than 03939d65a, hooks DRIFT 0 | 3e95d70a9 |
| D: pull, rebuild and restart (D694, L300 guard, L301 holds) | (loop/handoff_lighthouse_2026-12-06-L.md "D must apply" 1) | D | owed | - |
| D: check the car15-17 line files from l302-lines-2026-12-06 | (loop/handoff_lighthouse_2026-12-06-L.md "D must apply", L302) | D | owed: sha256 against p-d697-handoff-L-A §2 item 4 | - |
| L: install send-gate, inbox-token, session-start, session-end | (loop/handoff_lighthouse_2026-12-05-D.md "L must apply" 1) | L | done at P's L300 sync (handback/p-l300-sync-P_2026-12-06.md:113) | c4dad3120 |
| L: rebuild the app from current main | (loop/handoff_lighthouse_2026-12-05-D.md "L must apply" 2) | L | done: exe 02:21 from d2bc5ea83, process up 02:21:45, checked (librarian 02:2x) | 1aebca3dd |
| L: watch B's first native rings and first cut | (loop/handoff_lighthouse_2026-12-05-D.md "L must apply" 3; handoff_lighthouse_2026-12-06-L.md "Open on L") | L | done, and it found a defect: the cut was pasted and B's context fell (board 10:25Z); B's L306 order was NOT native, "token file is malformed: the pipe name is not a plain name", pasted instead. See the native-door row | f83db9492 |
| L: the full Rust set on the landed code | (loop/handoff_lighthouse_2026-12-06-L.md "Open on L") | L | done: L302 1429/1 (intake red only), and again at the landing, 1444/2 then the §4 fix | fd97ea77c |
| L: P's second-vantage re-run | (loop/handoff_lighthouse_2026-12-06-L.md "Open on L") | L | done: orphan processes stopped by the librarian, 46/46 | 64f5ed0df |
| his: the difficulty slider's two choices | (loop/handoff_lighthouse_2026-12-05-D.md "Open, his"; handback/p-d697-slider-P_2026-12-05.md §3-4) | his | owed: his decision; track builder paused until the room is caught up (his 02:3x) | - |
| his: the launcher plan's six questions | (loop/handoff_lighthouse_2026-12-05-D.md "Open, his"; loop/plan_t180_launcher_2026-12-05.md §5) | his | owed: his decision | - |
| R3, STOP over his draft (D694 stage 0) | (loop/handoff_lighthouse_2026-12-05-D.md "Open, his") | either | owed: needs a hand named | - |
| branch l299-close | (loop/handoff_lighthouse_2026-12-06-L.md item 2: "NOT to be merged: D694 covers them") | - | declined: not to be merged (handback/p-l300-native-diff-B_2026-12-06.md) | - |
| L: LAP gate (one LAP open at a time, a LAP: line, no second lap while one is unlanded), built as mini laps | "i think thats the fix, thank god" (12-06 02:52, librarian/2026-12-06.laptop.md 02:5x; handoff_lighthouse_2026-12-06-L.md "Rule from tonight") | both | done on L: L306 landed at d38316eda (C, A, B, E merged, then E's survivor-3 row f214fcd03; handback/p-l306-landing-P_2026-12-06.md); D's install is in handoff_lighthouse_2026-12-06-L.md, "D must apply" 4 | d38316eda |
| gate: SOURCES gate takes the prose line under SOURCES: as a source unless a blank line follows it; conflicts with the OUTPUT → NEXT trailer | seen 12-06 02:4x and 04:1x (librarian/2026-12-06.laptop.md) | both | owed | - |
| gate: reply-slot matches a Sources command string literally | seen 12-06 (librarian/2026-12-06.laptop.md) | both | owed | - |
| gate: the shown-strings sweep does not read char literals ('"' at main.rs:14262) | handback/p-l303-landing-P_2026-12-06.md §4 | both | owed | - |
| tool: leftovers.js's 120-min line missed 99-min orphans that held the second-vantage cell | librarian/2026-12-06.laptop.md 02:4x (P's L302 close read) | both | owed | - |
| his: the Third Place's fused-sense record | third_place/2026-12-06.laptop.md "02:14" and "02:16" | his | owed: to be planned at his word, not started | - |
| L: the 13 old origin branches (before 12-06), each ruled here before any merge or delete | handoff_lighthouse_2026-12-06-L.md "Old branches" | L | owed: unreviewed | - |
| native door: Claude Code 2.1.337 writes its pipe as \.\pipe\LOCAL\cc-msg-<hex>, and native_door.rs:196-200 parse_token_file refuses the backslash in LOCAL\, so every native post on L falls back to paste | librarian 04:3x, data/inbox-token/12fb81f6….json shape (token not printed); board "NATIVE NOT SENT -> 12fb81f6" rows | both | owed: L307, Rust, a rebuild; D's version to be checked | - |
| handoff-check: a board line, every failure row since the running exe was built (NATIVE NOT SENT, refused, held), OWED until read; the restart word is given only with it in the same turn | "but how could you tell me to restart right after the same mistake made again" (12-06 04:48, librarian/2026-12-06.laptop.md 04:4x) | both | owed: L307, first item, before the next restart word | - |
| tier-gate/lap rule: `Set-Location <dir>; git commit` through PowerShell is not followed, so the packet is not judged (O's F9, pre-existing for the tier rule) | handback/p-l306-read-O_2026-12-06.md F9 | both | owed: L307 | - |
| the one restart on L: after L306, L307 and L308 have all landed and been pushed; the word is given only with handoff-check showing no L row owed except his and D's, and the board-failure line read | "so all lighthouse work must be done before the next restart, no more restarting again" (12-06 05:04, librarian/2026-12-06.laptop.md 05:0x) | L | owed: last | - |
| heavy-run.js took over a 0-minute-old lock as stale because its recorded pid (a launcher that had handed off) was not running, so two harnesses may have shared a slot | handback/p-l306-readE-C_2026-12-06.md §7 (c-l306/mut3.out line 4) | both | owed: L307 | - |
- **L: 88 untracked hand-back evidence paths (pictures, HTML pages; 24,724,985 bytes) from 11-26 to 12-02, on L only** (L) owed: each ruled in L308 (keep on a release, as d697-transfer, or drop); never into git history whole. Found 12-06 06:4x at his "working tree is dirty?" (`git status --short`: 88 `??`, all under exo_memory/handback/). Same class as his 00:23 handoff catch: material that lives on one machine.
- **gate: the shown-strings sweep (`leave_wiring_tests::no_string_the_app_can_show_claims_it_stops_a_restart`) is green by blindness: a bare `'"'` at main.rs:3864 turns it off; it reads about 44% of main.rs's strings** (both) building: L307, A (his 06:47 "fix the problem"): tokenizer fixed and claim_in narrowed, no allowlist. · handback/p-l307-live-A_2026-12-06.md item 1
- **gate: reply-slot/SOURCES count no read for `node -e "require('./x')"` after a `cd`** (both) owed: NIT, not built (real once, 10:25Z; citing the command passes) · handback/p-l307-live-C_2026-12-06.md 1(b')
