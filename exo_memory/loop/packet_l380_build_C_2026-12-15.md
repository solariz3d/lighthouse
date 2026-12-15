L380, C: the carry is served at a fresh start (JS hook, one piece).
LAP: L380 — the long seats go fresh (piece C: a retired fixed seat wakes with its carry)
TIER: prove it — seen at once: no (a missing carry shows only after a retire, mid-lap); cheap to undo: yes. Hooks are prove it.

HIS WORDS, verbatim (librarian, exo_memory/librarian/2026-12-15.laptop.md:108 and :126):
03:59 "we have 4 hours to fix this, I dont care about doing the test of it tonight, unless we get it done fast and right"
04:07 "its not my number to name, its literally your context window"

WHY THIS PIECE: L380 makes the chair, the librarian and Harmonia go fresh at a size line or a landing ring. E's map (exo_memory/handback/p-l380-retire-map-E_2026-12-15.md, "First, against the decided shape", finding 1) shows a fresh chair is NOT served its carry: consonance/hooks/sessionstart-pinned.js:8 and :44 serve only `compact` and `resume`, and the cap is 2,000 B (:43) while exo_memory/pinned/main.md is over 6,800 B. Without this piece a retire at the line wipes the chair's mid-lap state.

THE CHANGE:
  1. Serve `startup` as well, for the fixed seats only: the chair (main), the librarian, Harmonia. A builder's startup stays unserved (its intake carries a start). How the hook tells a fixed seat from a builder: by its seat name from seatOf(cwd); read the file, do not guess.
  2. Lift the cap for the fixed seats to 12,000 B. A builder's cap stays 2,000. When cut, the existing loud cut line stays, naming the file to open.
  3. A fixed seat with no carry file (Harmonia today, ENOENT) stays a ledger row and no output, as now.

TESTS: consonance/hooks/sessionstart-pinned.test.js: startup is served for a fixed seat; startup is still not served for a builder; a fixed seat's 6,803-byte carry comes through whole; over 12,000 B is cut with the cut line. Run: `node --test consonance/hooks/sessionstart-pinned.test.js` (touched tests only; the full suite runs once, at the landing).

THE THING TO MEASURE AGAINST: the hook at BASE and E's finding 1 with its checked: lines, not this packet.

FILE OWNERSHIP: consonance/hooks/sessionstart-pinned.js, consonance/hooks/sessionstart-pinned.test.js, and your hand-back. Nothing else: no CHANGELOG (the repo tracks none), no MAP.md (write your code-map line in the hand-back; B folds it). No lap ids or room paths in code, comments or tests.
Branch: c-l380-carry from BASE, pushed to origin. Do not install the hook; Harmonia installs at the landing.

Permission to refuse: if serving startup for the fixed seats double-feeds something the intake or [restore] already carries, say so with the line.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on any long run with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

HAND-BACK: exo_memory/handback/p-l380-carry-C_2026-12-15.md: branch, sha, test output, and your map line plus the code-map line for sessionstart-pinned.js.
BASE: C:/Consonance/lighthouse 57cb82309
SOURCES: C:\Consonance\lighthouse\exo_memory\handback\p-l380-retire-map-E_2026-12-15.md · C:\Consonance\lighthouse\consonance\hooks\sessionstart-pinned.js:1-12,38-48,95-106
NEXT: C call_librarian with exo_memory/handback/p-l380-carry-C_2026-12-15.md when c-l380-carry is pushed and its test is green
