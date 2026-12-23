# The card, in pairs, with the machine alone (A, L, 2026-12-23)

E's two-checkout form of `frame-times`, run from E's worktree by path as E gave it on the board (uncommitted there at the time), 1600x900, 14 stand-in cars, noon, 30 frames a row:

`node C:/consonance-scratch/e-l404-lanes/consonance/benches/bench.js use frame-times --checkouts <first>,<second> --beside checkout --beside-places hub,outside --frames 30 --seat A --out <folder>`

"The change adds" is the second checkout less the first. Read the card column: its clock is a floor (74 % of a planted cost, E), and two openings of the very same page stood 0.03 ms apart on it (E, on the board). The running columns moved between their own spells by more than any difference here, so they say nothing.

## The land alone: 935f8ec beside 69abe24 (05:58:54 to 06:01:40 local, rc 0)
| view | running, shipped | running, changed | the change adds | slow, shipped | slow, changed | by hand: script | card | whole | draws |
|---|---|---|---|---|---|---|---|---|---|
| the hub's own camera | 9.63 | 10.05 | +0.23 | 13.00 | 13.30 | -0.40 | -1.17 | -1.85 | 400 to 400 |
| outside, looking at the hub | 12.68 | 12.83 | +0.14 | 16.20 | 17.70 | +0.20 | -0.47 | +0.00 | 707 to 707 |

running, shipped, moved between its own spells by up to 2.32 ms

## The beams alone: 69abe24 beside 3329808 (to 06:05:36 local, rc 0)
| view | running, shipped | running, changed | the change adds | slow, shipped | slow, changed | by hand: script | card | whole | draws |
|---|---|---|---|---|---|---|---|---|---|
| the hub's own camera | 9.56 | 9.56 | +0.02 | 13.40 | 12.10 | -0.35 | -0.02 | -0.45 | 400 to 400 |
| outside, looking at the hub | 12.62 | 12.14 | -0.48 | 15.10 | 14.50 | -0.25 | +0.02 | -0.10 | 707 to 707 |

running, shipped, moved between its own spells by up to 1.27 ms

## The beams' change, taken out of the branch (it was commit 3329808)
In `app/home/world/hub/sun.js`: `If` added to the names taken from TSL, and in `air`:

`If(len.greaterThan(1e-3), () => { Loop(STEPS, ({ i }) => { acc.addAssign(shadow.tap(ro.add(rd.mul(from.add(i.toFloat().add(j).mul(dt)))))); }); });`

The run that drew it ended with rc 0 and printed no fault, and the draws were the same (400, 707); whether this form of the bench gathers the page's faults I did not check, and no picture of it was compared. Not looked for: a view where it would pay (inferred: from inside every line is in the room, and seen from outside most lines to the hub pass through the room too).
