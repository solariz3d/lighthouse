# Packet (on L; one pane): the dream watcher reports a working guard as a stall

TIER: just do it — seen at once: yes (the status line stops printing a false stall); cheap to undo: yes (two fields passed in one hook)

The lap id is lap-row.js's, given when the chair opens the lap. The librarian does not coin it.

**The trace:** `loop/stall_trace_dream_runner_2026-12-03.md` (a reader subagent's, read by the librarian at its four-line answer and
its fix lines).
- The watcher's line "no dream in 6d 23h ... runner firing and skipping" is printed every turn. The skips are the runner's own guard
  ("someone is here"), working as built.
- The fault: `consonance/hooks/dream-watch.js:310-319` never passes `lastEvent` and `lastReason` into `buildLine`, so the 2026-08-24
  fix (e3022d89e, "a deliberate skip is not a fault") never runs live.

**The job:** a test first that feeds the watcher a log ending in a "skip: someone is here" line and expects no stall line; see it
fail; pass the two fields; see it pass; run that hook's own test file. No app build. Read `tasklist` for acs.exe before the test run.
Hand-back: `handback/p-dream-watch-skip-line_2026-12-03.md`.

**Not in this lap:** dreams actually landing on L. That needs the laptop's power habit changed (the trace's last section; first found
at L231, 11-25), and that is his call.
