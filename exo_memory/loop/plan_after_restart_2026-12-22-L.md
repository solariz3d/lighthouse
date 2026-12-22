# Plan: after the restart (L, 2026-12-22 02:2x, the librarian). **His go: 02:24, "Go".**

His words, 02:21: "so besides whats in motion, maybe we should make a comprehensive plan for after restart". 02:17: "shouldnt we wait for the fast efficiency update and restart before starting this massive job? Its still taking way too long, not the swarms".
This file is the one list. It replaces the "Order" in map_code_audit_2026-12-22-L.md and "The queue after L398" in map_swarm_laps_2026-12-22-L.md; both stay as the detail behind it. The chair splits.

## READ FIRST (copy into every packet, the landing packet too)
The list at the top of `exo_memory/loop/map_code_audit_2026-12-22-L.md`, plus this file's "Standard ways". **Our findings are claims, so they come second** (the leads lock): the packet gives the files and "Done when"; the piece's leads file, `loop/leads_<lap>_<node>_<date>.md`, only names the path of its findings on L: `C:\Consonance\instances\librarian\notes\audit_code_2026-12-22\piece_1.md` to `piece_6.md` (76, 23, 10, 8, 7 and 18 rows). Leave the patterns list in map_code_audit_2026-12-22-L.md (:21-32) out of the packets for the same reason. Nine security rows are held back for lap 2; this repo is public.

## 0. Before anything new
1. L398 lands. 2. L399 lands. 3. Both pushed, checked on disk by the librarian. 4. Hooks installing themselves: his yes, 02:24, "Yes, let it". 5. One restart, hub closed.
**All done. Restarted 03:31, checked 03:3x:** the running app was built 03:31:39 and holds the direct line (`change, pane, path`, asked of the app itself); hooks 42 of 43 live, owed none; models as he set them, librarian window 400k, builders 600k, all ten seats awake. The test message is the ring that opens lap 1.
What it brings: at the landing, Rust in 138 s and JS in 150 s side by side (p-l398-land-R), from 1,178.9 s and 2,177.5 s. So a full Rust run stops being the thing a lap waits on.

## The order, and why it changed
At 02:14 the order was: fixes, then the split. Better: **a few small fixes, the split, then the big fixes.** 58 of the 114 findings that break or risk something are in main.rs, and only one builder can hold that file. Fixes first means five builders wait on one. Split first means the big fixes go side by side. The cost: the waiting-messages fault lives one lap longer. No failed delivery is on the board since 12-01, but a message dropped by closing the app leaves no row, so nobody can say it has not happened. Until lap 2: close the app only when nothing is waiting.

## Lap 1: open the code up (six pieces, no shared files)
| Piece | Files | Done when |
|---|---|---|
| 1. Small fixes, then the split | main.rs, cut_at_handback.rs | **Fixes first, a test each:** never paste into a box that holds text, however long it waits, and show him that a message is waiting (seen live 12-22 03:02:38: Harmonia's ring, held 800 s, was forced into his half-typed line, "read as text on 15, read empty on 3080 of 3095 readings; at the bound: text", and his next Enter sent both; make that board row the test); STOP works from a D lap; a letters or panes file that cannot be read stops, and is never treated as empty; settings load with a byte-order mark. **Then moves only,** a commit per file: base, intake, record, warm, seats, delivery last. Same tests pass before and after; no moved line changed except its visibility. |
| 2. Lap gates | graph_gates.rs, graph_register.rs, lap_holders.rs, the digest and seal parts of mcp.rs | `BRIEF:` line on every hand-back; a list with no research is refused; the gate reads the hand-back it was handed; files never added fail; `Verdict::` in a code quote passes; the digest reads the newer copy; a second lap row without his words is refused when the librarian writes it, not later when the chair sends an order. |
| 3. Buttons | ui/term.js, ui/app.js | the role chip leaves the fixed seats alone; ✕ then wake works; Convene asks only the builders; F5 brings the panes back. |
| 4. Launcher | launch.ps1, restore-main.ps1, rebuild-on-close.ps1 | a changed map file never blocks opening; a damaged exe says so. |
| 5. Tools that delete or replace | landing-train, scratch, janitor, state-sync, handoff-check, ledger-union | each looks before it removes, and refuses when what it finds is newer than its list. handoff-check also reads the owed list's second section, or refuses a list that has one. ledger-union: on a busy machine a writer can remake the file between its two renames, and it stops with EEXIST (seen once 12-22 with 32 cores loaded, 0 of 10 alone; it lost nothing and said so): try again instead of stopping. (heavy-run is out: fixed 12-19, 4c079a7be.) |
| 6. Hooks and the shared helper | consonance/hooks, dev/shell, install.ps1 | one file for the data folder, settings and machine name, carried by the installer; the gaps listed in the full findings, each with a row that shows it. The delete gate, held out of L398 with 8 blocking cases: O's smaller design, starting from those cases. Five hooks run here that the installer does not wire on a fresh machine. |
**The direct line: done before the restart** (his 02:48; built by the librarian, main 4887caa34, live once the app is rebuilt). `send_to_pane` with `change: true`: main.rs `pane_change_plan`, graph.rs `change_target`. First real use is its live test. Falsifier: over the next five laps, a change sent this way is built against the old packet, or a landing checks the old target.
Hard part of piece 1: 29 places in main.rs read main.rs as text, and so do JS tests (send-gate, graph-write-gate, gen-consumer, jev-module, lap-row and maybe more). Give them one helper that reads all the app's files, first, or the move breaks tests while the app still works.

**Also open from L398:** E's packet gate (`origin/e-l398-refusals`; the local branch of that name is the older 15be442f0 and conflicts in GATES.md) was left out for one line. The librarian fixed it and brought the branch up to main (ad629e6fb; 152 of 152 green in the three test files that read it), so it merges clean. **The chair rules first:** E's open question 1, "check it" with a "no" would pass silently for geometry, stored data, deletes and concurrency, which today's gate refuses. Then it lands in piece 6. The librarian's lean, not a ruling: keep today's refusal for those four, by E's own fix (refuse when the title names one of them).

## Lap 2: nothing gets lost (on the new files, side by side)
**Add to the waiting-messages piece:** the seats' letters held for the Third Place's visit hour live in memory too (main.rs `b.held`, KeepWarmVisits), so a restart drops them. Seen 12-22: six were waiting at the restart, saved by hand.
| Piece | Files | Done when |
|---|---|---|
| 1. Waiting messages | delivery.rs, graph.rs | the list is on disk; a message leaves it only after it arrived; close, crash or a seat restart, then reopen: each arrives, a possible repeat says so. A `/` he is typing counts as text. A chair ring to the librarian waits for the turn to end. A message a seat never read is noticed and said. |
| 2. Security and seats | seats.rs, mcp.rs | the list in the private file on L, each with its test. |
| 3. Files and crashes | base.rs, intake.rs, record.rs | every state file is written beside, then swapped; a crash leaves a row on disk. |
| 4. Compact, visits, warm | warm.rs | nothing lands between a compact and its check; the Third Place's answer to Harmonia arrives; **a compact gives a seat its current page** (his 12-22 03:55: "so it doesnt start from compacting, shouldnt it tho?"). Claude Code reloads CLAUDE.md from disk at a compact, but the app writes that file only when it starts the seat, so the seat gets its old page back. Named 11-13 and never built (wake_level2_2026-11-13/00_lap_w_spec.md:31, W1d). Test: change a core, compact a seat that was already awake, and its page holds the change and says which commit it is from. Two things to settle: use the app's own page builder, not a second one in a hook; and cores are read from the release folder, so a change on main has to reach that folder too. |
| 5. Closing | what stays in main.rs | the X says what is still waiting, and can always close the app. |
| 6. Short pages for every seat (added 04:4x) | brief/core/*.md, librarian/core.md, core-names.test.js | his 12-22 04:35: "No brainer there to do it for all seats". Each page: the seat's name, the links with a few words each, his limits, that seat's few job lines. Why and numbers: `research/page_that_makes_a_seat_look_2026-12-22.md`. Drafts are being made on L; each seat reads its own first, the Third Place decides its own; swapped only after L401 has landed. |
| 7. Account address in a command (added 04:4x) | one hook, new file | a command that carries the account's address is refused before it runs, and the refusal does not print the address. Test with an example address read from a fixture. |
Each piece also switches its own file to the one safe lock (114 places in all), so nobody edits every file. Test for that: a crash holding the pane list leaves the other panes working.
**Then restart 2,** hub closed. It carries laps 1 and 2.

## Lap 3: keep it that way
1. A test that fails when a file over 3,000 lines grows.
2. The 20 tools nothing names (6,689 lines): a list he sees, then cut what he says.
3. Tests that cannot fail: fix or delete, by name.
4. Compiler warnings to zero, so a new one is seen.
5. A second, smaller audit: the 60 findings left out and the parts nobody read. **With planted false findings, so the critic can be scored.** Tonight's refuted 0 of 155.
6. Small words: MAP.md:111, the installed SEED.md.

7. Clear the leftovers: 89 evidence paths that are only on L, each kept on a release or dropped; the word he does not like ("retire") in the code's own names, which is cheap once the file is split.

## Found 02:3x at his "what about other lighthouse work that still isnt done or built"
**Settled with him, 02:37:**
- **Lighter builders: dropped.** His question, "who dictates which tools are never used?", was the right one. The list came from one 7-day count that put PowerShell at 0; a recount over the threads we still have shows builders used it 4 times, the last tonight. PowerShell is most of the saving, and the whole saving is about 2% of a builder's usual request (p-l395-fixedstart-E). Not worth losing a tool for.
- **Git block: done on L.** `permissions.deny` in ~/.claude/settings.json: forced pushes, throwing away uncommitted work (`reset --hard`, `clean -f`), erasing the undo history. Tested live: 4 of 4 refused, one inside a loop and one in PowerShell; ordinary git and `--force-with-lease` pass. The docs say such rules hold in bypass mode, and that they are not a wall. D needs the same.
- **16 branches: moved to archive/ on origin,** same commits. The 109 worktrees stay for another day.
**The API key and the Haiku work: after all lighthouse work, once the double week is over** (his 02:37: "we will then set up the api key and haiku setup, since we get 200 every month refreshed"). December's $200 lapses about 12-27. Then: Haiku trims long output by itself; Haiku does the big reads; cheap background jobs, such as a nightly check of the notes (map_credit_lane_2026-12-21-L.md pieces 3 to 5).
**Tried, and did not work:** old notes that come up by themselves when he talks. Four passes; the last found 0 of 3 (D745, librarian/2026-12-18.md:84). It needs a new idea, not another pass.
**Parked or waiting:** the desktop hand (native computer use); Rattle (Windows); the version for everyone, behind on purpose until this one is stable; the Third Place's fused sense, his word to plan it.

## How these laps run
- Two review rounds, then land with the rest listed as open. Only a failing case reopens work.
- Tests for what changed; the full set once, at the landing.
- No measuring the score does not ask for. Builders stay on xhigh, his 02:24 word. The time comes out of the test runs (his 02:25), which L398 fixes, and out of extra rounds.
- The builder reads the code before it reads our guesses (L399).
- A fix starts with a test that shows the fault. If it cannot be shown, it is dropped.

## Standard ways (from search results 12-22; the pages were not opened, so open one before leaning on it)
- **Messages:** save it, send it, and only then mark it sent. A crash between the two sends it twice, so the receiver has to spot repeats (https://microservices.io/patterns/data/transactional-outbox).
- **Files:** write beside, then rename over. On Windows, Rust's rename replaces the old file (https://doc.rust-lang.org/std/fs/fn.rename.html); it can fail while another program holds the file, so try again a few times. **We already have this:** `write_json_atomic`, sync_launch.rs:526, used in one place. Not settled: whether it also needs a flush to disk to survive a power cut.
- **Splitting:** files inside one crate tidy the work; they do not make the build faster, the crate is the unit. The gain here is builders side by side.
- **Crashes:** recover the lock with `into_inner` (https://doc.rust-lang.org/std/sync/struct.PoisonError.html), as `harvest_guard::recover` does. The crash logger must not take a lock itself.

## D, at its next session
Pull and rebuild; windows, models and effort (handoff_lighthouse_2026-12-22-L.md, "D must apply"); the swarm helper; look for the cleanup project in its own chats and push it; why C: still fills, then the 12 TB drive; carrier-drift rows. D opens no Rust lap while L is in laps 1 or 2.

## His to answer
- Answered 02:24: hooks yes, plan go, builders stay on xhigh.
- After lap 3 and the double week: the API key, and yes or no on the Agent SDK.
- Any time: delete the old exes on D; delete the unused publish step; slider; launcher six; R3; fused sense; design/films.
- Before the hub: spiral grade (11.76% today) and lane width (4.6 m).

## Dates
The week's meter resets 12-25 16:00. His one manual reset must be pressed by 12-25 01:59. Double limits end 01-03 18:00. The API credit renews about 12-27.

## After lap 3
The hub, his "save this after lighthouse work". The desktop hand, if native computer use has come out. Rattle when it runs on Windows.

## Falsifiers
- The split was wasted if, over the next five Rust laps, still only one builder at a time works in the app.
- Fewer than 8 of the first 10 faults can be shown by a failing test: the audit was finding stories, stop working from the list.
- If lap 1's piece 1 is still going when the other five are done and landed, the split was too big for one piece: land the files already moved and open lap 2 on those.
