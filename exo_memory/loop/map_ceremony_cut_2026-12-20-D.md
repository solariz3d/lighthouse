# Map: the ceremony cut, 2026-12-20 04:1x D (librarian)

HIS, 00:09 D: "lets run the review cost after B or whatever, then figure that shit out cutting the ceremony BS".
HIS, 04:15 D: "lets cut the ceremony, but do we even know for sure what that means".

## What "ceremony" means here (the definition the measure tests)
A step is ceremony when, over the record, its output neither changed a landing, nor fed a later build, nor caught a real error, and it cost turns or tokens. A step that did any of the three is not ceremony, however annoying. Same test B used on review nodes (p-d745-reads-B :39-45).

## What we know (checked)
1. Review nodes mostly earn their keep: 17 ran D734-D744; 5 changed a landing, 8 fed a build, 4 did neither (scan_D745_2026-12-20.md:33). So "cut the reviews" is NOT supported; cut the 4 kinds that yielded nothing.
2. Gates on 12-19/20: three friction hits, no catches (scan_D745:34-37): scope gate false red, digest gate refused a ring for its pointer form, graph-write gate denied two reads. Plus this seat tonight: the wake gate held a ring until two files were re-read; the NEXT-trailer gate flagged a non-collation ring. Small sample.
3. Outside: on the harness leaderboard (v0.1.20, 25 harnesses, model fixed) a minimal agent (mini-swe-agent) ties the top and most harnesses tie by CI (librarian note 12-20 04:1x). Research: per-step reviewer +89% cost, no accuracy gain, support tickets not coding (research/claude_code_best_practices_2026-12-19.md:23).

## What we do not know (the measure)
- Every gate's denials over the last weeks, each classed catch or friction. Ledgers: push-gate.jsonl, the board's refusal rows, hook logs.
- Chair turns per landed piece: old loop (L 12-05..12-14) vs graph laps (D734 on).
- Per-turn record costs: TIER/SOURCES/NEXT lines, per-turn librarian notes, rings, digests. Count them per landed piece; class each as read-later (someone opened it) or write-only.

## Falsifiers
- If most gate denials over weeks are true catches, the gates stay and the cut is only the form-checks (pointer form, trailer form).
- If chair turns per landed piece did not drop from the old loop to the graph, the graph is not yet the saving; look at what the chair does per turn.

## Run first
One pane, read-only, one hand-back: the three tables above, each row with its source line. TIER: check it — seen at once: yes; cheap to undo: yes (reads only; the cut itself is a later lap, each gate change tested as its tier says).

## Then
The cut list goes to him in plain words: keep / cut / loosen per step, with its row. Gate code changes ride one lap after his word on the list.

## Absent
- No ledger of tokens per node per lap that I know of; the leaderboard-style paired run (plain Claude Code vs a Consonance lap on an open task slice) is filed, not routed (spend).

Written by the librarian seat.
