# Packet: his own data on D for the AI driver (D692). Librarian, D, 2026-12-03 11:3x

TIER: prove it — seen at once: no (a wrong number from a replay looks fine and only shows when the AI misses a jump); cheap to undo: yes (read only; nothing of his is changed)

The proof for a read is a second, independent read, not a test suite: each figure is checked against one other source
(P's ghost read on L, L's floor, or a second replay of the same track). No mutation runs; no new test files.

His words, 11:12 and 11:13 (D): "we beasted last night on the laptop. the ai driver works! Better than I anticipated" / "and here we
have more data to go off of, more replays, more tracks, etc."

**Why D:** L's handoff (`loop/handoff_t180_2026-12-02-L.md`, "05:3x", "06:0x" and "Added 05:4x") names what only D can do: his tunes,
his replays and his rig are here. The AI cars and the harness are on L only; none of this needs them.

**Track labels as on L** (committed files use labels only; the names go to each pane by message, never into a file):
- **L-S4** = the 10.3 km track, 24 pit boxes. On D: 5 replays (newest 71.6 MB, 2026-06-21), tune `please.ini` (2026-06-26), a ghost (2026-06-26).
- **L-S2** = the 21.8 km track, 26 pit boxes, same author. On D: 2 replays (2026-03), tune `1.ini` (2026-09-17).

## Part 1 (one pane): his flight over L-S4's first jump, from the 71.6 MB replay
- Read speed at the lip, pitch, and **his throttle and the turbine's pedal through the air** (L's ghost has no pedals:
  `handback/p-l286-ls4-flight-P_2026-12-03.md`: lip 485 km/h, nose +8° to −15° in 0.9 s). Compare to P's read; say where they differ.
- Also: does the replay's lap take the same road after the first jump as the September walk (L found the walk took a road below)?

## Part 2 (one pane): fit grip, thrust and top speed from his laps on D
- From his replays on D (the R3 set, `handback/p-d690-r3-O_2026-12-02.md`), fit the model's grip, thrust scale and top speed per
  track. L's readings (646 km/h, 0.858) are a floor ("not as locked in" on L).
- **His saved tunes stay unopened except the one L-S4 tune** (the standing rule, `loop/handoff_t180_2026-12-02-L.md:274-276`). So the
  fit is per replay, not per tune; which tune went with which replay is his to say. His fresh laps on the ladder tracks (L's ask)
  need him at the wheel and are not part of this packet.
- Report per track: replay (date, size), top speed reached, the fit, and the gap to L's floor.

## Rules
- Read only: replays, ghosts and tunes are opened, never written. No AC launch. No heavy run while his game or app is up, and the
  check gates the run in the same command: `[ "$(tasklist | grep -i -c acs.exe)" = 0 ] && ...`.
- No other author's track name, no car code and no track geometry in any repo. Hand-backs use the labels.
- Reuse D's own readers first (the blackbox repo, R3's tools).

NEXT: chair dispatches Part 1 and Part 2 to two panes now; each rings the librarian with its hand-back path when done.
