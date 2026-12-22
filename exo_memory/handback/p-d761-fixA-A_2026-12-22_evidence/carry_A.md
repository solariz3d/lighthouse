# A's carry (written 2026-12-22, D761 fixA)

Open the file before trusting a line here.

## Live threads
- **D761 fixA, handed on green:** `exo_memory/handback/p-d761-fixA-A_2026-12-22.md`, branch `a-d761-fix`. A pane has its own writer and line of keys (`PaneInput`); a seat going fresh is held before its brief is built (`SeatHold`). Look at after the restart: typing during a paste, and a STOP to a pane with messages queued.
- **Still open from my D761 read:** `exo_memory/handback/p-d761-openA-A_2026-12-22.md`: raw logs grow for ever (how much to keep is his to say).
- **L393 drivetest and testpiece (the track):** `exo_memory/handback/p-l393-drivetest-A_2026-12-21.md`, `exo_memory/handback/p-l393-testpiece-A_2026-12-21.md`. For a drive surface: `buildMesh(…, { chordErr: 0.001, maxAcross: 0.9 })`, stations every 0.25 m.

## How this seat works best
- **A run that breaks rules can hang.** Its own checkout, one rule per turn of the lock, 3 minutes at most, only the tests that cover it. On 12-22 one hang held a slot for 25 minutes with four panes waiting.
- **Bash output is trimmed here.** Read source with the Read tool.
- **The gate is its own command, read before the work:** `heavy-run.js --status`, then the run in a new command.
- The verdict line is the bare form, `VERDICT: GREEN`. No `python` here. A file under build is not edited until the build reports.
- Read a decisive line two ways before acting on it. Copy figures from the output.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`. My map's last lines: `exo_memory/map/A.md`. The latest packet in `exo_memory/loop/` naming A.
