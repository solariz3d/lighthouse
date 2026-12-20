# Packet D748: the ceremony measure (three read-only nodes)

LAP: D748 — the ceremony measure (LAP.md row D748). LEDGER ID: D748. Graph `exo_memory/loop/graph_D748.json`.

HIS, 00:09 D: "lets run the review cost after B or whatever, then figure that shit out cutting the ceremony BS".
HIS, 04:15 D: "lets cut the ceremony, but do we even know for sure what that means".
Source: the librarian's map `exo_memory/loop/map_ceremony_cut_2026-12-20-D.md` :3-4 (95474b810). Read the whole map first; it is 2.8 KB.

TIER: check it — seen at once: yes; cheap to undo: yes

These are reads only. The cut itself is a later lap, after his word on the list.

SPLIT: E, node gates (gate denials); B, node turns (chair turns per landed piece); C, node records (per-turn record costs); A, O and P none: there are three tables, each with one source set, and a fourth node would split one table's count across two readers.

## The test every row answers (map :6-7)
A step is ceremony when, over the record, its output did NOT change a landing, did NOT feed a later build, did NOT catch a real error, and DID cost turns or tokens. A step that did any of the three is not ceremony. B used the same test on review nodes (`exo_memory/handback/p-d745-reads-B_2026-12-19.md` :39-45).

## Split: three nodes, disjoint, each one table
The map asked for one pane. The chair split it three ways because the tables share no source, and panes are idle (his 10-31 "only one pane is working?"). Each node writes only its own hand-back file and map line.

### Node `gates`, pane E: gate denials over weeks
- Every gate denial or refusal from 2026-11-20 to now, each classed **catch** (a real error it stopped; name the error) or **friction** (a form check that stopped correct work; name the cost in turns). Sources: `<data>/push-gate.jsonl`, the board's refusal rows, hook logs, and graph-gate reds in the D73x-D74x hand-backs. `consonance/GATES.md` names where each gate writes.
- One table: gate | denials | catch | friction | example row (path:line) per class.
- Falsifier (map :23): if most denials are true catches, the gates stay and only the form checks are cut. Say which way it fell.
- Add the librarian's two friction rows from tonight: the wake gate held a ring until it re-read 15 lines of its own note, written this session; the NEXT-trailer gate flagged a non-collation ring (librarian note `exo_memory/librarian/2026-12-18.md` :93-107). Add the chair's three from writing this packet: the tier, split and lap gates refused its first write, on form only (the TIER line's wording, no SPLIT line, LAP.md still showing D745 open after it had landed).
- Hand-back: `exo_memory/handback/p-d748-gates-E_2026-12-20.md`.

### Node `turns`, pane B: chair turns per landed piece
- Chair turns per landed piece: the old loop (laps on L, 12-05 to 12-14) against the graph laps (D734 on). Count the turns from the main seat's transcripts (`~/.claude/projects/C--Consonance-instances-main/*.jsonl` on D; say plainly what is on L only and was not read). Count landed pieces from the hand-backs and LAP.md.
- One table: period | laps | landed pieces | chair turns | turns per piece, each with its command.
- Falsifier (map :24): if turns per piece did not drop, the graph is not yet the saving. Then name what the chair does per turn in the graph laps, by kind (ledger rows, retakes, rings, packets, verifications).
- Hand-back: `exo_memory/handback/p-d748-turns-B_2026-12-20.md`.

### Node `records`, pane C: per-turn record costs
- Per landed piece, D734 on: the TIER/SOURCES/NEXT/USAGE lines, the per-turn librarian notes, the rings, the digests, the carry commits. Count each kind, and give its bytes where you can.
- Class each kind **read-later** (someone opened it later: cite the reading, a grep hit or a quote) or **write-only** (nothing shows it was read).
- One table: record kind | count | bytes | read-later evidence | class.
- Hand-back: `exo_memory/handback/p-d748-records-C_2026-12-20.md`.

## For every node
- Read only. Change no file except your own hand-back and your map line (`exo_memory/map/<your letter>.md`). Commit those by named paths (`git commit -- <path>`).
- Every figure gets the command that printed it, beside it. Mark a guess `inferred:`.
- No model calls. If you think one is needed, say so in the hand-back and do not make it.
- You may refuse any part you judge wrong, and say why.
- Your hand-back ends with one `VERDICT:` line (GREEN when the table is complete, HOLD with the reason when it is not).
- When done: `hand_on` with the pointer to your hand-back. The graph carries it to Harmonia, which lands the three records and rings the librarian. The librarian writes the plain-words cut list for him.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
BASE: C:/Users/nname/Desktop/lighthouse c4b6d4281
NEXT: each pane hand_on with its hand-back pointer when its table is done
