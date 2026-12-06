# Packet L307 (on L): the native door posts, and handoff-check shows the board's failures; then the one restart

TIER: check it — seen at once: yes; cheap to undo: yes
LAP: L307 — native door fix and the board-failure line

## His words (L, 2026-12-06)
- 05:04 "so all lighthouse work must be done before the next restart, no more restarting again"
- 05:17 "gah, 5 hours of buullshit when we should have been doing track builder, please man lets get this right"

## Amended (05:39, his: "not the shortest path, do all the lighthouse work, no shortcuts")
TIER: prove it (gate) — seen at once: no; cheap to undo: yes. The 05:17 cut is withdrawn; the four gate and tool defects and F9 come back
in, and two of them are gates, so the tier is raised.
TOUCHES: a hook or gate — seen at once: no; cheap to undo: yes.

## Scope: every owed Lighthouse fix on L, then L308 (the old branches), then the one restart
Added mini laps, beside B's and C's below:
- **A, two gates:** (1) the SOURCES gate takes the prose line under `SOURCES:` as a source item unless a blank line follows, and so
  conflicts with the `OUTPUT → NEXT:` trailer (seen 12-06 02:4x, 04:1x, 04:5x: three of tonight's rings refused); (2) the reply-slot
  gate matches a Sources command string literally, and a Read via `node require` of a relative path counted as no read (04:3x).
  Rows red first from tonight's refused texts (C:\Consonance\data\sources-gate.jsonl rings 9a3c5cd29c41, 331aa5729e09, 7afa2dbeddbc).
- **E, the shown-strings sweep** (`leave_wiring_tests::no_string_the_app_can_show_claims_it_stops_a_restart`) learns char literals:
  B's `'"'` at main.rs:14262 hid a string from it (handback/p-l303-landing-P_2026-12-06.md §4). Row: a char-literal quote does not
  end or start a shown string.
- **O, two tools:** (1) `leftovers.js`'s 120-min line missed three 99-min orphans that held the second-vantage cell (librarian
  02:4x); the line takes a held-cell case, not only age; (2) O's F9: `packetsInCommit` does not follow `Set-Location <dir>;` in a
  PowerShell commit (handback/p-l306-read-O_2026-12-06.md F9, case W6).
- **Second reads, crosswise, after every build rings:** C reads A, A reads B, B reads O, O reads E, E reads C. Each varies what the
  author fixed (memory: verify by varying, not repeating).
- **P lands all of it**: Rust full set (B's and E's change Rust) and the JS tests that read every changed file; one rebuild; installs.
  No survivor, red row or open finding is carried past the landing: each is fixed in the lap or ruled, in writing, by the librarian.

## Mini laps (open only after L306 has landed and been pushed)
- **B, the native door** (`consonance/src-tauri/src/native_door.rs`, `parse_token_file` :193-210). Claude Code 2.1.337 writes the
  socket as `\\.\pipe\LOCAL\cc-msg-<hex>`; the check refuses the backslash. Accept one optional `LOCAL\` segment before the plain
  name; keep `pipe` whole for the connect; everything else unchanged. Rows, red first: the LOCAL form parses; `LOCAL\LOCAL\x`,
  `..`, a second backslash and an empty name are still refused. `cargo test --bin consonance` full set (the language changed).
  Evidence: board "NATIVE NOT SENT -> 12fb81f6 … the pipe name is not a plain name" at 08:37Z and 10:26Z; the token file's shape
  checked by the librarian 04:3x (token never printed).
- **C, the board line** in `consonance/tools/handoff-check.js`: read `C:\Consonance\data\board.jsonl` rows newer than the running
  exe's build time; count `NATIVE NOT SENT` and `REFUSED` rows by kind, with the newest of each. Any → `OWED board N failure row(s)
  since the exe was built: …`; none → `OK board`. Must fit `--fast` (tail-read, no full parse of a large file). Rows red first on a
  fixture board.
- **O, the second read** of B's change: run the parse on the real token file shape (masked), and one native post to an idle pane
  after P's rebuild.
- **P, the landing**: merge B then C; Rust full set + handoff-check.test.js + sessionstart-body.test.js; rebuild. The ONE
  restart word comes only after L308 has also landed, with handoff-check's board line in the same reply.

## Registered
- After the restart, the next chair order to B carries no "NATIVE NOT SENT" row on the board. If it does, the fix did nothing, and
  the record says so.

## Amended 06:4x: the room reads reality before it builds (his "do it.", 06:39, to the librarian's proposal)
PARALLEL: "do it." (2026-12-06 06:39 L, his reply to "Say go and I'll send step 0 to O and P while L306 lands"; brief
lighthouse_the_room.md). Step 0 only runs beside L306's landing; it reads and runs, it builds nothing and commits no code.
His words behind it: 06:37 "the room itself should come together to catch each other ... we shouldnt rely on subagents to guide us";
06:31 "having it not interrupt a tool mid run saves us a lot of tokens over the long run, we need to find a way to make it work".
Review behind the native items: research/native_door_review_2026-12-06.md (all three passes).

### Step 0, the live read (beside L306's landing; P is landing L306, so C takes P's share)
- **O, the native door on the real thing.** With a scratch node script (never printing the token), post ONE message by hand through
  B's real token file `C:\Consonance\data\inbox-token\12fb81f6.json`: auth line, then the user line as native_door.rs builds it, PLAIN
  priority. Text: `[chair:MAIN] native door live test (L307 step 0): reply with one line "native received", do nothing else.` Post a
  board line before sending. B is idle, so this checks both the 2.1.337 line format and that an idle interactive seat starts a turn.
  Then the same to one busy scratch interactive session mid-tool, to see the read at the next tool boundary and whether it switches.
  Record: did each render, how framed ("another Claude session"?), how long, and what the seat did. If B never shows it, STOP: the
  format itself is off, and it comes to him before any line is written.
- **C, the two gate defects (A's items).** Reproduce each on tonight's real refused texts (sources-gate.jsonl rings 9a3c5cd29c41,
  331aa5729e09, 7afa2dbeddbc; the reply-slot refusals in this seat's turns). Also judge C's own board-line item against the 13
  NATIVE NOT SENT rows nobody saw.
- **A, the three tool items (E's and O's).** Reproduce the shown-strings sweep missing `'"'` (main.rs:14262), leftovers.js missing a
  99-min orphan that held a cell, and F9 (`Set-Location` in packetsInCommit) on real input.
- Each reader: reproduced (with the command and output) → it stays; not reproduced → it is DROPPED, and says so. Leave to say "do not
  build this" on any item.

### The freeze
No new gate, hook or check in L307 or L308 unless its step-0 read shows a real failure on tonight's board or files. Prefer removing to
adding. The two-round review cap (research/review_convergence_2026-12-06.md) holds.

### B's native piece, rewritten (built only if O's read is green), superseding "Mini laps → B" above
- parse_token_file: the documented, safety-only rule: exact `\.\pipe\` prefix; no `/`, no control character, no empty, `.` or `..`
  segment; at most 256 characters; token non-empty, at most 4096. The 5-character-token row is amended by name (the rule it held was
  our guess, not Claude Code's).
- No Esc to a native seat for an ordinary order (`esc_allowed(letter) = !is_native_door(letter)`, the four sites in the review's code
  pass). A STOP keeps its Esc. Remove `now` and its machinery (his answer: plain priority only, no denial in his name).
- Not read in 30 s while a tool runs → the chair is asked whether to Esc. Never seen by the seat's turn end (cap 600 s) → ONE
  "NATIVE DOOR BROKEN -> <pane>" raised, once per token file. A resend carries a stamp (identical repeats are dropped).
- Seat rule line: a native message headed `[chair:MAIN]` is the room's order.

## Registered (06:4x)
- If L307 lands any item that never worked once against the real thing, step 0 did nothing as a habit, and it becomes a packet line
  the tier gate refuses without (READS-LIVE: and its output path).

## Added 06:5x: his workchain (his 06:49, brief lighthouse_the_room.md)
"starts at lib, then goes to orch, then to panes, THEN BACK TO ORCH IF more work within that lap ... only the real finished landings
come back the lib, while the orch handles the loops that need to keep going around".
- Step 0, read by the librarian 06:5x: every pane ring goes to the librarian today (main.rs ADDRESS_TABLE :15472, one row
  `committee → call_librarian → LIBRARIAN_SID`); panes have no verb that reaches the chair except raise_pull, which waits for his click.
  Measured cost today: 16 pane rings HELD, 1,049 s in all, max 211 s (`grep -a '2026-12-06T' board.jsonl | grep 'pane:' | grep -o 'HELD [0-9]* s'`),
  mostly while the librarian was in a turn with him; and the librarian's window spent on collation, not on the whole picture (06:33).
- Build (Rust, rides L307's one rebuild): an ADDRESS_TABLE row `committee → call_chair → MAIN_SID`, and the pane mount allowed that verb
  (call_chair is librarian-only by mount today). Panes ring the chair with every inner hand-back. The LANDING ring (P's, or whoever
  lands) goes to the librarian with call_librarian. COMMITTEE.md "The hand-back" and the chair's order template say so.
- Guard from the record: on 2026-09-01 a hop between seats invented a premise ("K1 carries a VOID, n=39"; the file said NOT-RUN, n=40,
  journal/2026-09-01.md:169). So the chair reads the hand-back FILE before it re-orders, never the ring's prose; the librarian still
  reads the board, and still rules on anything a pane says is the keeper's to decide.
- Amended 06:5x at his 06:50 ("the orchs main job on paper is to simply route the work, not think and reason about how its mid
  landing"): the chair does not judge mid-lap results. The PACKET carries the loop, written in advance (who builds, who reads, the
  two-round cap, what counts as green). The chair only routes by it: green → the next named step; a BLOCKING finding with a run case,
  inside the cap → back to its builder, then its reader. Anything off the script comes to the librarian: a third round, a finding not
  plainly BLOCKING or NIT, two panes disagreeing, a change to the plan, his decisions, a STOP. The landing comes to the librarian.
- B's step 0 (p-l307-live-B §2-3, 42eb58bee): the seat rule line is struck (a native [chair:MAIN] order is acted on; the harness says
  so). Native orders cannot approve a pending prompt, by the harness. An order whose work edits permission settings, a CLAUDE.md or a
  config goes by paste, since a seat is told to refuse that from a peer.
