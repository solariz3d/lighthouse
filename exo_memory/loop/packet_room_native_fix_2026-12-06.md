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
