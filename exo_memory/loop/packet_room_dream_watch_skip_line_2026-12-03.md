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

## Read 05:0x (C, `handback/p-dream-watch-skip-line_2026-12-03.md`, git-blob 13d85e7e; read whole) and ruled

- **The fix is two lines** on branch `dream-watch-skip-line` 4ad5d21b2 (the diff read by the librarian: `lastEvent` and `lastReason`
  passed to `buildLine`), with two end-to-end rows: red 41 of 42 before, 42 of 42 after, and a control row that still prints the stall.
- **The librarian's own check did not reach it:** the installed hook and the fixed one, run on L's real state as a prompt hook and as
  a session start, both printed nothing. The hook only prints on a changed state (`dream-watch.js:23`), so this says nothing either
  way. C's rows stand as the proof; the live proof is the first changed state after the landing.
- **Ruled: C takes its own follow-up in the same branch,** red first: the pattern at `dream-watch.js:197` reads "skipped" inside the
  runner's lineage line as a skip, so a lineage line that is the log's last line would print a false stall. One row with that log,
  then the tighter pattern.
- **Then C lands it:** onto room `main` (the branch is on fa07b7c and main has moved; these two files are untouched since), the hook's
  own test file once on the landed tip, and the installed copy `C:\Users\zackn\.claude\shell\dream-watch.js` replaced by the room's
  installer, its sha256 read back. C says how the copy is installed, for D's handoff.

## Closed 05:1x (C's §2, git-blob 9881d873; read whole), with the librarian's own checks

- **Landed and installed.** Checked by the librarian, one run each: the installed `C:\Users\zackn\.claude\shell\dream-watch.js` and
  room main's file are both sha256 `ceb74f46253b6b76…`; main's file passes `lastEvent` at `:317`; `git ls-remote origin
  refs/heads/main` is 96f3daacf (C's push, the gate's "allow"), and main is 1 ahead of it by C's hand-back commit.
- The follow-up: a skip must be followed by its colon (red 42 of 43, then 43 of 43). C counted 96 real skip lines on L, all with it.
- **The live proof is still owed:** the first changed dream state after this. Until one comes, the proof is C's three rows.
- **C's breach, self-reported:** the landed-tip test (about 2 s of node) ran while acs.exe was up; the command printed the count and
  did not stop on it. **The lesson is for the packets:** "read tasklist first" becomes a gate in the same command, for example
  `[ "$(tasklist | grep -i -c acs.exe)" = 0 ] && <the run>`. A count that is printed and not tested protects nothing.
- **For D:** `dev/shell/install.ps1 -Only dream-watch.js` after the pull (written into `loop/handoff_lighthouse_2026-12-02-L.md`).
