L380, E: map the retire paths before the build (read only, about 15 min).
LAP: L380 — the long seats go fresh (piece: E's map of the retire paths)
TIER: check it — seen at once: yes (each builder opens the path:line before building on it); cheap to undo: yes (a read, no code)

HIS WORDS, verbatim (librarian, exo_memory/librarian/2026-12-15.laptop.md:108 and :126):
03:59 "we have 4 hours to fix this, I dont care about doing the test of it tonight, unless we get it done fast and right"
04:07 "its not my number to name, its literally your context window"

WHAT IS DECIDED (laptop.md:113-115, :128): the long seats go fresh the way builders already do at hand-back.
  1. Harmonia goes fresh after each landing ring (its call_librarian is its hand-back).
  2. The chair (MAIN) and the librarian (LIB) go fresh when the last request's context is over 150k, and only at a safe turn end: idle, no tool running, after their own ring out. Compact stays 250k.
  3. Restore carries: LIB has [restore] (L379), the chair has exo_memory/pinned/main.md, and Harmonia's carry is unchecked.

WHAT TO MAP, each answer with path:line and a command whose output you paste:
  a. Today's retire triggers: retire.rs mark (:25), on_spawn (:64), filed_after; main.rs start_fixed_seat_lap_close_watch and start_harmonia_lap_close_watch (~11997-12015 and wherever Harmonia's lives). What retires MAIN, LIB and Harmonia now, and did the lap-close retire actually fire after L379's filed row (data/lap.jsonl, the attic, the board)?
  b. The builder hand-back retire path: where a builder's call_librarian writes the marker. Does Harmonia's landing ring pass is_handback_ring, and where is Harmonia excluded from that path today? The smallest change that makes Harmonia retire at its landing ring.
  c. Where the app can read the last request's context size per seat (usage-ledger.jsonl rows, transcript usage fields, the board's context figure near main.rs:17249). Show one live value for MAIN and one for LIB, with its command.
  d. The safe-turn-end signal: what the app already knows of "idle, no tool running, the turn ended", and of "this seat's own ring went out this turn". Name the existing function or hook, or say none exists.
  e. Harmonia's restore: what a fresh Harmonia wakes with, and whether it is enough to land the next hand-back.
  f. Proposed split for the build: disjoint named files for C, O and P, the words for B (docs, CHANGELOG), the tests each touches, the retire tests by name, and the cargo command that runs them. The build must carry no lap ids or room paths in builder code, comments, tests or CHANGELOG.

THE THING TO MEASURE AGAINST: the code at BASE, not this packet. Where the packet's line numbers are wrong, say so and give the right ones.

FILE OWNERSHIP: you write exo_memory/handback/p-l380-retire-map-E_2026-12-15.md and nothing else. No code edits, no commits outside your hand-back, no restart, no build.

Permission to refuse: if the decided shape (150k, safe turn end, Harmonia per landing) is wrong against the code, say so first, with the line that shows it.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on any long run with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

HAND-BACK: exo_memory/handback/p-l380-retire-map-E_2026-12-15.md. Map line at its head: what you read, at which sha, and the one-line answer to b and c. Show checked:/inferred: beside every claim about state.
BASE: C:/Consonance/lighthouse e84804ea77b87fd16826f1da78f327cf1e6d3d55
SOURCES: C:\Consonance\lighthouse\exo_memory\librarian\2026-12-15.laptop.md:108-129 · C:\Consonance\lighthouse\consonance\src-tauri\src\retire.rs:1-110 · C:\Consonance\lighthouse\consonance\src-tauri\src\main.rs:11990-12020 · C:\Consonance\data\lap.jsonl (L379 rows 4187-4205) · C:\Consonance\data\usage-ledger.jsonl (last row)
NEXT: E call_chair with exo_memory/handback/p-l380-retire-map-E_2026-12-15.md when the map is written and committed
