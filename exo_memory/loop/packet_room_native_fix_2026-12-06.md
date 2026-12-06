# Packet L307 (on L): the native door posts, and handoff-check shows the board's failures; then the one restart

TIER: check it — seen at once: yes; cheap to undo: yes
LAP: L307 — native door fix and the board-failure line

## His words (L, 2026-12-06)
- 05:04 "so all lighthouse work must be done before the next restart, no more restarting again"
- 05:17 "gah, 5 hours of buullshit when we should have been doing track builder, please man lets get this right"

## Scope, cut to what the restart needs
Only the two items that a restart depends on. Everything else owed (the four gate and tool defects, F9, the old branches) needs no
restart, so it waits in OWED.md and does not hold the track builder.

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
- **P, the landing**: merge B then C; Rust full set + handoff-check.test.js + sessionstart-body.test.js; rebuild. Then the
  librarian gives the ONE restart word, with handoff-check's board line in the same reply.

## Registered
- After the restart, the next chair order to B carries no "NATIVE NOT SENT" row on the board. If it does, the fix did nothing, and
  the record says so.
