# Stall trace: a landing pane waited 15 min for a ring that went to the librarian (L, 2026-12-06)

## What happened, checked
- The chair's L301 order to P said the landing starts "once B rings" (librarian's ring to the chair, 07:05Z, ruling 5).
- B rang at 07:07:20Z with `call_librarian`. A pane's ring goes only to the librarian, so P never got it.
- The librarian collated it at 01:0x local (07:0xZ) and wrote it into its note (ffae7f25d). It did not ring the chair, reasoning that the chair had already ordered P.
- P and the chair both sat idle from 07:07Z. At 07:22Z his "lemme know when to restart" made the librarian look. On disk: no heavy-run lock, no cargo running, and 7904df61c not on origin/main.

## Source
- An order that waits on "when X rings" names a ring that can't reach the waiting pane. Pane rings route to the librarian only (`mcp.rs`, the address table).
- The only carrier is the librarian's collation ring to the chair. This seat skipped it.

## Fix (rule, this seat)
- When a collated hand-back is what another pane is waiting for, the librarian rings the chair in the same turn, even when the chair's order already names the next step.
- An order names its trigger as "when the librarian rings that X is read", never "when X rings".

## Proving check
- The next order that waits on another pane's result is started within one librarian turn of that result's ring. Read it from the board: ring time against the start of the waiting pane's turn. Over 2 min with the pane idle means the fix did nothing.
