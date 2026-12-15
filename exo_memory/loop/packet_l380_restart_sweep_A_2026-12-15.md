L380, A: the RESTART SWEEP (read only, in parallel with E's retire map).
LAP: L380 — the long seats go fresh (piece: every item owed a rebuild or restart on L, swept before the one restart)
TIER: check it — seen at once: yes (the list is read by the librarian against handoff-check before his word is asked); cheap to undo: yes (a read, no code)

HIS WORDS, verbatim (librarian, exo_memory/librarian/2026-12-15.laptop.md:136):
04:12 "why didnt we do all this before restarting the first time? Once we do this i bet there will be something else that comes up making me need to restart even again"
And the standing one handoff-check carries: "so all lighthouse work must be done before the next restart, no more restarting again"

WHAT IS DECIDED (laptop.md:137-139): one restart carries everything owed. The restart word is asked of him only with your list read and handoff-check showing no L app row owed. After it, anything new waits for the next planned restart unless work is broken.

WHAT TO SWEEP: every item that needs a rebuild or a restart on L, landed or held. Each row: the item, its source (path:line or sha), what the restart or rebuild does for it, and a ruling: FOLD into L380 (with what has to land first) or WAITS, NOTHING BREAKS (with the why). At least these:
  1. handoff-check's app row: 612e124af (the L379 restore merge) landed after the running exe (built 2026-12-15T09:29Z).
  2. The fixed-seat Rust floor ruled at 03:4x and served by settings instead (laptop.md, the 03:4x section; 48b1e6795; data/builder-launch.settings.json).
  3. install.ps1:651, the D-only holds as they apply on L (find the file; the line may have moved).
  4. Harmonia's `-Check` exiting 1 with every line ok.
  5. The dispatch-gate hold (L379 rows in data/lap.jsonl; 241abf67b names "the dispatch-gate hold read").
  6. Anything the board (read_board, tonight), LAP.md, or tonight's hand-backs (exo_memory/handback/*2026-12-15*) name as "next restart", "at the restart" or "rebuild". Also each OWED row handoff-check prints, ruled L or not L.
Then the one line that matters: after L380 lands and the list's FOLD rows are in, does anything still owe a restart? Name it or say none.

THE THING TO MEASURE AGAINST: `node consonance/tools/handoff-check.js` at your start (paste its OWED lines), and the code and ledger at BASE, not this packet or the librarian's note.

FILE OWNERSHIP: you write exo_memory/handback/p-l380-restart-sweep-A_2026-12-15.md and nothing else. No code edits, no build, no restart, no install. E owns the retire map (packet_l380_retire_map_E_2026-12-15.md); do not duplicate it, name a crossing if you hit one.

Permission to refuse: if an item cannot be ruled without a run you are not allowed here, say so and park it with what the run would be.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on any long run with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

HAND-BACK: exo_memory/handback/p-l380-restart-sweep-A_2026-12-15.md. Map line at its head: the count of rows, FOLD n / WAITS n / PARKED n, at which sha. Show checked:/inferred: beside every claim about state.
BASE: C:/Consonance/lighthouse 9ba71d634
SOURCES: C:\Consonance\lighthouse\exo_memory\librarian\2026-12-15.laptop.md:136-139 · node C:\Consonance\lighthouse\consonance\tools\handoff-check.js (OWED app 612e124af after exe built 09:29Z; OWED "the one restart on L")
NEXT: A call_chair with exo_memory/handback/p-l380-restart-sweep-A_2026-12-15.md when the sweep is written and committed
