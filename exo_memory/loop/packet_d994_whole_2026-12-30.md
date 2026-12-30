# Packet D994, the whole car, laid ready for the jump and one lap: pane E: ASSETTO

LAP: D994 — the parts joined and the drives over the jump laid ready, not started (graph D994)
INQUIRY: our driver drives the real Mach 6 as an AI car on any track; small finds go on its list
TIER: prove it (stored data) — seen at once: no; cheap to undo: no
SPLIT: Echo the whole car, after the run-up, the jump, the hands and the log; Alpha the line from the road alone beside it; Harmonia the one join; Bravo and Charlie wait for the drive; Oscar and Papa rest

The stored data is his: his game's folders and settings are the same after a run as before. Joining the parts is check it.

## His words
- 30 December, 12:20: "it drove rlly nice and consistent to the jump, but was super ultra slow"
- 30 December, 12:22: "but it cant just be made to drive thunderhead, but any track, its the same shape as that problem, when we attack to fix the thing, instead of the source of what causes it"

READ FIRST:
- the three hand-backs in their own checkouts: `p-d994-runup-A` (`a-d988-rec`), `p-d994-jump-C` (`c-d988-rec`), `p-d994-hands-B` (`b-d988-rec`), and your own `p-d994-log-E`
- no research found for laying a run ready — searched: `exo_memory/research/`, for runs, restore

## What must come out
1. **One branch,** `e-d994-whole`: your log with `a-d994-runup`, `c-d994-jump` and `b-d994-hands` merged in. What misses its part is taken out and named. Alpha's `a-d994-road` is not in it.
2. **The car,** built from it with Alpha's table, and driven outside the game round the whole lap at share 0.7, jump and all: where it goes over an edge, if it does. **Its stabilizer is pinned at -3, not -4** (his word of 12:36, any track; `exo_memory/loop/change_d994_stabilizer_minus3_C_2026-12-30.md`): only our copy, his own car and tune are not touched. The trial and the flight are tried with the same -3 the car has.
3. **Two drives laid ready and NOT started,** each with its own command and stop file:
   - the whole one: from row 10 over the jump, round, and over the start;
   - the short one: from after the landing round over the start, for the case that the jump throws it.
   The real queue, order and car go the whole way on copies of his folders with the stand-in game before you hand on.
4. **The reader** runs at each one's end.
**Wrong if** a run could leave one file of his changed, or the order names anything the car does not carry.

## The game stays shut
The chair's GO comes when this is handed on; his word of 12:13 covers it. The drive does not wait for Harmonia's landing. At the GO, before each start: no game, Content Manager or launcher open, Steam running, nobody else's run going. If his files do not come back SAME, or the game will not open: no more drives, and the board at once. The same spot throws it three times: no more drives there.

## How to work
`C:/consonance-scratch/e-d994` and `C:/consonance-scratch/e-d988-rec`, a NEW branch `e-d994-whole-rec` in the second, from your `e-d994-rec`. The runs in `Z:/consonance/e-d994`; `Z:/consonance/e-d992/store` stays. Commit by named paths, push nothing. The car's own files, his setup and a line read from the track never go into the repository; no lap id, room path or word of his in its code.
You may refuse or change any of this: say why, with what you saw. Some fifteen minutes of work.

## Hand-back
`exo_memory/handback/p-d994-whole-E_2026-12-30.md`, headed ASSETTO, half a page: `VERDICT:` first (GREEN: the branch can be landed and the drive started; it does not mean the car gets round); both start commands, stop files, readers; what is changed since the third drive, in four plain lines; how far you expect it to come and why; what is only tried outside the game; the lines for `driver/README.md` and CHANGELOG.md, all parts together; both BASE lines; `## MAP.md lines for Harmonia`, one line for every file the joined branch adds since ca32833, the others' too, and for every record of yours.

BASE: C:/consonance-scratch/e-d994 ca32833ee812f58e3f1786772c6dab18eeea2cff
BASE: C:/consonance-scratch/e-d988-rec d30e7021001dd9cd7e6e49c0c1bc3014e3cc4db2
SOURCES: C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d993-drive3-E_2026-12-30.md · C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d993-whole-E_2026-12-30.md
NEXT: E hand_on exo_memory/handback/p-d994-whole-E_2026-12-30.md when the whole car has gone round outside the game and both drives lie ready, unstarted
