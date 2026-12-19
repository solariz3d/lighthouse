# Plan: seats wake small, stay small, reset often (librarian, D, 2026-12-19 09:2x)

HIS, 09:16 D: "gosh darnit, with what is working right now, lets plan then show me how we will fix consonance to work the way we want."
The way he wants, his words: "who you are isnt storage" (12-14 05:22); "it should always be lower and reset after each lap" (12-19 09:12); "optimize our token usage ... while not comprimising our quality" (12-19 02:51); the room runs "without me there" (12-18 22:5x).

## Working now (checked 09:1x, each seat's newest transcript, first and last message.usage)
- Fresh at the lap close for the fixed seats: the chair and the librarian started 09:46Z, after D736 was filed at 09:45Z.
- Fresh at hand-back for panes: C started 09:04Z, after its D736 hand-back. P went fresh at its D737 hand-back (board).
- The graph carries packets and hand-backs: D737's skills→libfloor reached C at 15:09Z with no chair turn.
- Harmonia lands and pushes: D736 GREEN, 40dcc627a.
- A small core with lookup by path beats the long context: L367, 15/15 against 10/15 (`handback/p-libcore-probe-E_2026-12-14.md:119-175`).

## Broken (same read)
- Growth inside a lap. The chair went 46k→122k writing one packet. The librarian went 64k→153k in one conversation. C went 40k→109k in 3 minutes of reading main.rs. Harmonia is fine (40k→41k).
- The start floor is ~40k, about three quarters of it Claude Code's own (`map_usage_floor_2026-12-19-D.md:10`). The librarian starts at 64k.
- Built but not live until the relaunch: the chair opening the next pass on its own, the red route, the verdict gate (`scan_D736_2026-12-19.md:13-14`).

## The plan, in order (the split is the chair's)
1. **Now, D737 (running):** the log trim (A, B adversarial); the unused skills, plugins and agents per seat (E measures, C sets); the librarian's floor and SessionStart trim (C, O); the fixture (P).
2. **Next lap, the batch (`map_restart_batch_2026-12-19-D.md`), plus:**
   - E's ladder up from the 18k read-only probe, if D737 did not run it (`map_usage_floor_2026-12-19-D.md`, last section).
   - **The small bench for the chair and the librarian.** Wide reads go to a reader (the `room-reader` agent exists), so only the answer enters the seat. It trades subagent tokens for parent growth: measure both and keep it only if the total falls.
3. **The one relaunch:** everything above goes live. The "who are you" check, with him typing it. Then measure the first pass after.
4. **Then core potency:** a new sealed probe with unprompted turns, run against the cores as they are and against rewritten cores, before and after.

## His word owed (a cut is his, per seat, by his 11-03 rule)
- **Fresh after dispatch** for the chair. Once the graph is registered, the routing is the app's until Harmonia rings, so the chair could idle at its ~46k start instead of 122k, with its carry file as the restore point. The same for the librarian after a ring. This changes when a fixed seat is cut, so it needs his yes for each seat.
- The fixed-seat fresh line (150k now, `retire.rs:142`): lower only at his number.

## The measures (one command each, against pass 2 as the baseline)
- Start per seat: first-request message.usage. Target: set from E's ladder.
- Peak per seat per lap: the largest message.usage in the lap window. Target: under 100k for every seat but a pane mid-piece.
- Context tokens per landed piece: `usage-median.js` over the pass window (the D731 lesson).
- **Quality, his bar:** a review that should HOLD still HOLDs; no hand-back misses a rule a cut removed; the full suite runs at landing.

TIER: check it — seen at once: no; cheap to undo: yes (each build piece carries its own tier in the packet)
