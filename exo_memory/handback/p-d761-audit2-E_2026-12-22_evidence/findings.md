# The findings in full, worst first
Read at 647bf58ee. Every one was judged HOLDS by a critic who did not find it. F7 and F11 are in the hand-back.

## F8. Cost and output-token totals count one model response once per content block
- where: `consonance/src-tauri/src/record.rs:978`
- steps: 1. A pane answers with more than one block (thinking, text, tool use). 2. Claude Code writes one assistant line per block, each repeating the same usage. 3. The tailer adds every line's usage to the totals. 4. The cost shown is too high, and the output-token breaker trips before the cap he set.
- lost: The totals are wrong, and auto-approval pauses early.
- test: Two assistant lines with one message.id and the same usage total one response.
- fix touches: consonance/src-tauri/src/record.rs
- found by: records

## F2. A delivery that fails on one edge of a fan-out writes off the branch that was delivered
- where: `consonance/src-tauri/src/graph.rs:1710`
- steps: 1. Node A has edges to B and C, and hands on green. 2. B's packet is delivered; C's delivery fails because its pane is not awake. 3. finish calls red(), which writes ok:false for A. 4. pass_left leaves out A and everything downstream of A, B included, though B holds its packet and is working. 5. Harmonia is rung without waiting for B, or is told B is downstream of a red and not to land.
- lost: B's result and every node after it.
- test: Fan out A to B and C with delivery failing only for C: pass_left still waits for B, and pass_message does not call B downstream of a red.
- fix touches: consonance/src-tauri/src/graph.rs
- found by: graph

## F21. A message that arrives while a fixed seat is going fresh is written into the session about to be ended
- where: `consonance/src-tauri/src/seats.rs:1606`
- steps: 1. The chair, the librarian or Harmonia has handed off, and the watch finds its inbox and composer empty. 2. The respawn first builds the new brief, which runs several git commands, one over the network. 3. Only then is the seat marked as reopening. 4. A ring or order that arrives in between goes through the ordinary gate and is pasted into the idle old session. 5. That session is ended and the new one starts without it.
- lost: The message, which is recorded as delivered.
- test: A respawn whose brief builder pauses, with a ring sent meanwhile: the ring is held and delivered to the new session.
- fix touches: consonance/src-tauri/src/seats.rs
- found by: seats

## F12. Files the app and its tools write in the data folder have no manifest rule, so a state push and close.js refuse
- where: `consonance/tools/state-sync.js:572`
- steps: 1. In ordinary use the data folder gains fanout-collect.jsonl (a fan-out hand-back), union_receipts.jsonl (a union write) or sealed-<session>.json (a sealed read). 2. state-manifest.json has no row for any of them. 3. state-sync --push or close.js classifies them as unplaced and refuses.
- lost: The state is not published until someone removes the files or adds rows; the way out of a DIVERGED refusal leads into this one.
- test: A data folder holding the three files passes --push --dry-run with the real manifest.
- fix touches: consonance/state-manifest.json
- found by: node tools

## F16. A long handoff list pushes the librarian's whole start text over the 10,000-character cap
- where: `consonance/hooks/sessionstart-body.js:338`
- steps: 1. The librarian's start hook runs handoff-check.js --fast --not-ok. 2. That prints one line per unlanded branch and per owed row, with no total limit. 3. The hook appends it whole. 4. Past about 9,000 characters the hook's output passes the cap, and the whole text is replaced by a file path and a short preview.
- lost: The seat starts without the list, the room line and its note restore.
- test: A 12,000-character check output gives a context of at most 10,000 characters.
- fix touches: consonance/hooks/sessionstart-body.js
- found by: hooks and scripts

## F6. A failing auto-scribe starts a new model call every 20 seconds, with no backoff
- where: `consonance/src-tauri/src/main.rs:2771`
- steps: 1. Auto-distill is on, as it is by default, and six or more board rows are waiting. 2. The model call returns no array (a limit or login message, no network). 3. run_distill returns Err, so last_ms is not updated and the 3-minute wait stays satisfied. 4. The next 20-second tick starts another call with the same rows, for as long as the cause lasts.
- lost: Model usage, with no line anywhere saying it is happening.
- test: With a distill that always fails, no second attempt within 180 s.
- fix touches: consonance/src-tauri/src/main.rs
- found by: start-close and records (both, separately)

## F9. A scribe reply with broken JSON counts as 'nothing worth keeping', and its turns are never retried
- where: `consonance/src-tauri/src/record.rs:1538`
- steps: 1. run_distill gets a reply that holds a '[' but does not parse (an unescaped quote, or cut off). 2. parse_atoms returns an empty list. 3. keep_distilled returns Ok, because it refuses only a reply with no '['. 4. The mark moves on and the page reports 0 kept.
- lost: That batch never reaches atoms.jsonl, and the raw reply is thrown away.
- test: keep_distilled of an array with an unescaped quote returns Err.
- fix touches: consonance/src-tauri/src/record.rs
- found by: records

## F22. A hand-off that began with the app's own work turn is read as the keeper talking, so the seat never starts fresh
- where: `consonance/src-tauri/src/cut_at_handback.rs:441`
- steps: 1. Keep-warm finds the librarian or the chair owing work and sends a message that opens with '[work turn'. 2. The seat does it and hands off, and is marked to start fresh. 3. The watch asks begun_by_delivery, and that opening matches none of DELIVERY_LABELS. 4. The turn is read as talk and the marker is withdrawn.
- lost: The seat keeps its old context, and the board says his own message began the turn.
- test: A transcript opened by owed_work_text's output with a matching delivered entry: begun_by_delivery is true.
- fix touches: consonance/src-tauri/src/cut_at_handback.rs
- found by: delivery

## F3. The tests gate reads 'the machine was busy' as a failed test
- where: `consonance/src-tauri/src/graph_gates.rs:499`
- steps: 1. An edge lists tests, and another seat holds the heavy-run slot for more than 30 minutes. 2. heavy-run gives up and exits 3. 3. The gate returns Err for any code that is not 0, and it is not a form fault. 4. The node is red, its pane is retired, and nothing downstream is landed.
- lost: Finished work whose tests never ran; the reason shown is only 'exit 3'.
- test: A fake node_tests returning (3, '') gives an outcome told apart from a failed test.
- fix touches: consonance/src-tauri/src/graph_gates.rs, consonance/src-tauri/src/graph.rs
- found by: graph

## F1. A hand-back named with backslashes is not seen, so the ring can certify a different file
- where: `consonance/src-tauri/src/mcp.rs:4234`
- steps: 1. A seat rings call_librarian, which runs the digest gate. 2. The ring names its hand-back with backslashes and some other .md with forward slashes. 3. pointers_in keeps only tokens that contain '/', so the hand-back is dropped. 4. pointer_in takes the other .md, and the ring goes out with that file's digest.
- lost: The digest the librarian checks is for the wrong file, or missing, and nothing says the hand-back was not hashed.
- test: digest_gate on a ring naming exo_memory\handback\new.md and docs/README.md must name new.md.
- fix touches: consonance/src-tauri/src/mcp.rs
- found by: tool server

## F14. A note row that keeps the holder restarts the ring window, so a correct hand-off is refused
- where: `consonance/tools/lap-row.js:1101`
- steps: 1. The chair holds the lap and rings a pane. 2. It writes a row that keeps the holder as chair. 3. It writes the hand-off row to panes. 4. The window starts at the note row, after the ring, so the row is refused with RING FIRST.
- lost: The row is refused, and the message asks for a second ring, which gives the pane the order twice.
- test: A delivery at t1, a same-holder row at t2 and the hand-off at t3 reads as rung.
- fix touches: consonance/tools/lap-row.js
- found by: node tools

## F23. A ring refused at the door still marks its sender to be started fresh
- where: `consonance/src-tauri/src/delivery.rs:4237`
- steps: 1. The chair's claude has exited and is not being reopened, but its pane is still in the map. 2. The librarian calls call_chair; the door answers Gate and the hand-off marker is written. 3. gate_or_queue returns a refusal and the function returns it. 4. The marker is removed only when a write fails, so it stays. 5. The librarian's turn ends and the watch starts it fresh.
- lost: The ring was not delivered, and the thread that knows it is still owed is set aside.
- test: With the destination's exit gate refusing, the sender has no marker after the call.
- fix touches: consonance/src-tauri/src/delivery.rs
- found by: delivery

## F24. The librarian is not told when a queued update or change for a builder is refused
- where: `consonance/src-tauri/src/pane_exit.rs:124`
- steps: 1. The librarian sends a builder a change; the builder is busy, so it is queued. 2. The pane is closed or its child exits for good, and the message is refused. 3. sender_of knows '[librarian:LIB] ' but not '[librarian:LIB update] ' or '[librarian:LIB change] ', so nobody is told.
- lost: The change never arrives and the librarian does not learn it, while the lap ledger still holds it.
- test: refusal_recipient of a '[librarian:LIB change] ' text names LIB.
- fix touches: consonance/src-tauri/src/pane_exit.rs
- found by: delivery

## F13. With two laps open, the hand-back count can drop dispatches and read 'all in'
- where: `consonance/tools/chain-status.js:1534`
- steps: 1. Lap X is dispatched to panes A and B. 2. Another lap, Y, is filed. 3. X gets a newer row, a dispatch to pane C. 4. The count starts at the newest filing older than X's newest row, which is Y's, so A and B's dispatches are left out. 5. C hands back, and the line reads 1 of 1 in while A and B still owe.
- lost: A wrong count that the chair and keep-warm act on.
- test: That row order with only C posted reads: owing A, B.
- fix touches: consonance/tools/chain-status.js
- found by: node tools

## F15. Placing the Third Place's pack overwrites this machine's notes with no backup
- where: `dev/migrate/third-place-place.ps1:107`
- steps: 1. This machine already has files in exo_memory/third_place. 2. The pack from the other machine holds a file of the same name with other text. 3. third-place-place.ps1 -From <folder> -Apply is run. 4. Copy-Item -Force writes over the local file.
- lost: This machine's version of those notes; the folder is git-ignored, so git cannot bring it back.
- test: A different file at the destination: after -Apply its old bytes are in the backup folder.
- fix touches: dev/migrate/third-place-place.ps1
- found by: hooks and scripts

## F10. A reply taller than the pane is never written to the clean transcript
- where: `consonance/src-tauri/src/base.rs:1699`
- steps: 1. A turn's reply is longer than the pane is high, so its prompt row has scrolled off. 2. The turn ends and the watcher reads only the visible rows. 3. latest_prompt finds no prompt row and harvest_once returns false. 4. Screens during the turn are never harvested either.
- lost: The turn is missing from the capture, which feeds the restored scrollback and the warm brief.
- test: An emulator holding a prompt, more reply rows than its height and an empty box: the reply's tail is appended.
- fix touches: consonance/src-tauri/src/base.rs
- found by: records

## F17. The installer takes over a person's own hook when its file has the same name
- where: `dev/shell/install.ps1:1148`
- steps: 1. A person already has their own session-start.js registered on SessionStart, in another folder. 2. They run the installer. 3. Test-SameHook matches any command that contains that file name. 4. The command is pointed at the room's copy, or removed from its group.
- lost: Their hook stops running.
- test: Settings with a session-start.js in another folder still hold that command after an install.
- fix touches: dev/shell/install.ps1
- found by: hooks and scripts

## F20. The scheduled-task shims fail when the profile or repo path has a non-ASCII character
- where: `dev/dream/install_dream.ps1:120`
- steps: 1. The user name or repo path holds a character such as é. 2. The installer writes that path into a .vbs file as UTF-8 with no byte-order mark. 3. wscript reads the file in the ANSI code page, so the path is wrong. 4. Every scheduled run fails, though the installer said it succeeded.
- lost: The nightly dream, the head watch or the second look never runs.
- test: An install from a folder with a non-ASCII name produces a shim that runs.
- fix touches: dev/dream/install_dream.ps1, dev/headwatch/install_headwatch.ps1, dev/vantage/install_vantage.ps1
- found by: hooks and scripts

## F19. The laptop pack leaves Harmonia's conversation behind
- where: `dev/migrate/laptop-to-desktop.ps1:76`
- steps: 1. The pack script's fixed seats are Main, the Librarian and the Third Place. 2. Harmonia has no letter, so letters.json does not add it. 3. With -Apply its transcript is counted as a one-off background session and is not packed.
- lost: The other machine does not get Harmonia's thread.
- test: A profile holding a Harmonia transcript lists it in the dry run.
- fix touches: dev/migrate/laptop-to-desktop.ps1
- found by: hooks and scripts

## F18. Placing the desktop pack can make an older copy of a seat the live one
- where: `dev/migrate/desktop-place.ps1:82`
- steps: 1. The pack holds two copies of one seat's transcript with the same first timestamp, one shorter. 2. The script sorts them by first timestamp only. 3. The tie can go to the shorter copy. 4. That copy is placed as live.
- lost: The seat resumes without its latest turns; the longer file is kept aside.
- test: Two copies with one first timestamp and different last ones: the later is placed.
- fix touches: dev/migrate/desktop-place.ps1
- found by: hooks and scripts

## F4. Two nodes with the same hand-back path register, and the second can never hand on
- where: `consonance/src-tauri/src/graph_register.rs:220`
- steps: 1. A graph names the same handback for nodes n1 (pane A) and n2 (pane B). 2. It registers. 3. B calls hand_on; prepare takes the first node with that path, finds it is A's, and refuses.
- lost: n2 is stuck and Harmonia is never rung, until a fresh registration.
- test: validate on two nodes sharing a handback returns Err.
- fix touches: consonance/src-tauri/src/graph_register.rs
- found by: graph

## F25. The owed work turn tells a builder to use a call that refuses it
- where: `consonance/src-tauri/src/warm.rs:727`
- steps: 1. A builder owes a hand-back when its keep-warm comes due. 2. The message tells it to ring call_librarian with the pointer, or to say there what blocks it. 3. That call is refused for builders, who are told to use hand_on.
- lost: A turn spent on a refused call, and a 'blocked' report that may reach only the refusal row.
- test: The builder's work-turn text names hand_on and not call_librarian.
- fix touches: consonance/src-tauri/src/warm.rs
- found by: delivery

## F5. A graph file with a byte-order mark registers but every use of it is refused
- where: `consonance/src-tauri/src/graph.rs:76`
- steps: 1. The graph file is saved with a BOM. 2. register_graph strips the BOM and accepts it. 3. Root delivery and hand_on parse with parse_graph, which does not strip it, and refuse the file as not a graph.
- lost: The lap does not start until the file is saved and registered again.
- test: parse_graph of a BOM plus a valid graph is Ok.
- fix touches: consonance/src-tauri/src/graph.rs
- found by: graph
