# Packet D977, the cars' cost: pane R: HUB: close up and nothing loading, is it the cars?

LAP: D765 — the cars' cost, D977 (no graph)
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: Harmonia these runs, having the hub build and the machine's line in hand; Bravo the proto without its paint (D978) and his houses; the others on the Assetto world (D976)

**This is the HUB,** f425c914, which is in his app since 03:28. The cars in Assetto itself are not in it.

## His words
- 27 December, 03:26: "but even close up, thats when it bugs us out, it needs to be able to look straight it at close and not lag, is it even the cars causing it?"
- 26 December, 13:49: "i feel like the new models of the cars for the new update might be what is running resources more than they should, good hypothesis to check"

READ FIRST:
1. C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_new_cars_cost_2026-12-27.md: the librarian's map, its last part ("CHANGED 03:3x") above all
2. C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d765-felt-A_2026-12-23.md: the old set's cost, and how it was taken
3. the research: C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md

## Known
In his log, still, in front, with nothing loading: 8.7 ms a frame in the middle. Our own timing of the hub at rest, alone: 1.8 ms. Nobody has said why.

## What must come out
Each at his car, close, still and then turning, all places in: the middle frame, every frame over 25 ms, and the card's memory.
**First hold, which answers him:**
1. The hub as it is. One flight to a car in it: that is the quiet look this build has not had, so name its frames over 25 ms.
2. The same without any car (`felt.js --without cars`).
**Second hold:**
3. With the old set. 4. Without the protos. 5. Row 1 once more with an ordinary load of ours beside it.
**After the first hold, ring the librarian with one plain line:** is it the cars, or not. It is, if 2 is clearly quicker than 1. If 1 alone is near 2 ms, it was our work beside him.
**The mark:** close at any car, still or turning, the middle frame at 2.8 ms or under and none over 25.
**Wrong if** anything of ours ran beside rows 1 to 4, or places were still coming in while a row was counted.

## How to work
- The bench `world/frame-times`, `felt.js`; the old set is `Z:/ac_backup_2026-12-24` by `--cars-from`. It and his own folder are read, never written.
- **The first hold takes its place in the line now,** behind the runs that already wait there; six minutes at most, so make everything ready before it. If two rows do not fit in six minutes, take row 1, then row 2 in a hold of its own.
- **The second hold waits until Alpha's Assetto world is written.**
- Not while acs.exe or his builder is open. Hidden, muted, BelowNormal, through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js`, with `--on C:/consonance-scratch/one-hidden-hub`.
- No car's name in anything committed: "car 1" to "car N".
- You may refuse or change this: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d977-cars-cost-R_2026-12-27.md`, headed HUB, ten lines at most, the first `VERDICT:`; the rows side by side; the one line for him; what else ran; what is weakest.

BASE: C:/consonance-scratch/r-d765-yard f425c9145489853f4cbd8e092faf4972322c7aee
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_new_cars_cost_2026-12-27.md · C:/consonance-scratch/r-d765-yard-rec/exo_memory/handback/p-d765-hub-build-yard-R_2026-12-27.md
NEXT: Harmonia ring the librarian when rows 1 and 2 are counted
